import json
import math
import os
import subprocess
import sys
import numpy as np
import onnxruntime as ort
from PIL import Image, ImageDraw, ImageFilter

FPS = 25
FACTORY_DIR = r"C:\Users\shev\Documents\ct4\preview\factory"
AUDIO_PATH = os.path.join(FACTORY_DIR, "cw-divulgacao-central-whatsapp-narration.mp3")
TIMING_PATH = os.path.join(FACTORY_DIR, "cw-divulgacao-central-whatsapp-timing.json")
MODEL_PATH = os.path.join(FACTORY_DIR, "_models", "wav2lip_gan.onnx")

OUT_FULL = os.path.join(FACTORY_DIR, "_tmp_presenter_full.mp4")
OUT_PIP = os.path.join(FACTORY_DIR, "_tmp_presenter_pip.mp4")
PIP_MASK = os.path.join(FACTORY_DIR, "_tmp_pip_mask.png")
PIP_BORDER = os.path.join(FACTORY_DIR, "_tmp_pip_border.png")

PIP_W, PIP_H = 224, 274

# Shots: (filename, face_box (x1, y1, x2, y2), eye_y_center, eye_half_h, pip_crop (x0, y0, crop_w))
SHOT_CONFIGS = {
    "open": {
        "path": os.path.join(FACTORY_DIR, "cw-shot-1-open.jpg"),
        "face_box": (295, 445, 455, 635),
        "eye_y": 514,
        "eye_x_range": (315, 435),
        "pip_crop": (205, 375, 346),
    },
    "closer": {
        "path": os.path.join(FACTORY_DIR, "cw-shot-2-closer.jpg"),
        "face_box": (280, 440, 480, 685),
        "eye_y": 534,
        "eye_x_range": (305, 455),
        "pip_crop": (188, 370, 380),
    },
    "cta": {
        "path": os.path.join(FACTORY_DIR, "cw-shot-3-cta.jpg"),
        "face_box": (295, 445, 455, 635),
        "eye_y": 514,
        "eye_x_range": (315, 435),
        "pip_crop": (205, 375, 346),
    },
}

def load_timeline_and_duration() -> tuple[list[tuple[float, float, str]], float]:
    with open(TIMING_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)
    beats = data["beats"]
    tl = []
    for idx, b in enumerate(beats):
        t0 = float(b["start"]) if idx > 0 else 0.0
        t1 = float(beats[idx + 1]["start"]) if idx + 1 < len(beats) else float(data["total_duration"]) + 1.0
        tl.append((t0, t1, b["shot"]))
    return tl, float(data["total_duration"])


TIMELINE, DEFAULT_DURATION = load_timeline_and_duration()


def hz_to_mel_slaney(freqs: np.ndarray) -> np.ndarray:
    f_min = 0.0
    f_sp = 200.0 / 3
    mels = (freqs - f_min) / f_sp
    min_log_hz = 1000.0
    min_log_mel = (min_log_hz - f_min) / f_sp
    logstep = np.log(6.4) / 27.0
    if np.ndim(freqs) == 0:
        if freqs >= min_log_hz:
            mels = min_log_mel + np.log(freqs / min_log_hz) / logstep
    else:
        idx = freqs >= min_log_hz
        mels[idx] = min_log_mel + np.log(freqs[idx] / min_log_hz) / logstep
    return mels


def mel_to_hz_slaney(mels: np.ndarray) -> np.ndarray:
    f_min = 0.0
    f_sp = 200.0 / 3
    freqs = f_min + f_sp * mels
    min_log_hz = 1000.0
    min_log_mel = (min_log_hz - f_min) / f_sp
    logstep = np.log(6.4) / 27.0
    idx = mels >= min_log_mel
    freqs[idx] = min_log_hz * np.exp(logstep * (mels[idx] - min_log_mel))
    return freqs


def build_mel_filterbank(sr: int = 16000, n_fft: int = 800, n_mels: int = 80, fmin: float = 55.0, fmax: float = 7600.0) -> np.ndarray:
    n_freqs = n_fft // 2 + 1
    fftfreqs = np.linspace(0, sr / 2.0, n_freqs)
    min_mel = hz_to_mel_slaney(np.array(fmin))
    max_mel = hz_to_mel_slaney(np.array(fmax))
    mels = np.linspace(min_mel, max_mel, n_mels + 2)
    mel_f = mel_to_hz_slaney(mels)

    fdiff = np.diff(mel_f)
    ramps = mel_f[:, None] - fftfreqs[None, :]
    weights = np.zeros((n_mels, n_freqs), dtype=np.float32)
    for i in range(n_mels):
        lower = -ramps[i] / fdiff[i]
        upper = ramps[i + 2] / fdiff[i + 1]
        weights[i] = np.maximum(0.0, np.minimum(lower, upper))
    enorm = 2.0 / (mel_f[2 : n_mels + 2] - mel_f[:n_mels])
    weights *= enorm[:, None]
    return weights


def compute_wav2lip_mel_and_energy(audio_path: str, total_frames: int) -> tuple[np.ndarray, np.ndarray]:
    sr = 16000
    n_fft = 800
    hop_size = 200
    win_size = 800
    cmd = ["ffmpeg", "-v", "error", "-i", audio_path, "-f", "f32le", "-ac", "1", "-ar", str(sr), "-"]
    raw = subprocess.check_output(cmd)
    wav = np.frombuffer(raw, dtype=np.float32).copy()

    # Per-frame speech RMS energy for subtle head emphasis
    samples_per_frame = sr // FPS
    energy = np.zeros(total_frames, dtype=np.float32)
    for i in range(total_frames):
        s0 = i * samples_per_frame
        s1 = min(len(wav), s0 + samples_per_frame)
        if s1 > s0:
            energy[i] = float(np.sqrt(np.mean(wav[s0:s1] ** 2)))
    if energy.max() > 0:
        energy = energy / energy.max()

    wav = np.append(wav[0], wav[1:] - 0.97 * wav[:-1])
    pad = n_fft // 2
    wav_padded = np.pad(wav, (pad, pad), mode="reflect")
    window = np.hanning(win_size + 1)[:-1].astype(np.float32)

    n_frames = 1 + (len(wav_padded) - win_size) // hop_size
    frames = np.lib.stride_tricks.as_strided(
        wav_padded,
        shape=(n_frames, win_size),
        strides=(wav_padded.strides[0] * hop_size, wav_padded.strides[0]),
    )
    spec = np.abs(np.fft.rfft(frames * window, n=n_fft))
    mel_basis = build_mel_filterbank(sr=sr, n_fft=n_fft, n_mels=80, fmin=55.0, fmax=7600.0)
    mel = np.dot(mel_basis, spec.T)
    s = 20.0 * np.log10(np.maximum(1e-5, mel)) - 20.0
    norm_s = np.clip((2.0 * 4.0) * ((s + 100.0) / 100.0) - 4.0, -4.0, 4.0)
    return norm_s.astype(np.float32), energy


def get_mel_chunks(mel: np.ndarray, total_frames: int, fps: int) -> np.ndarray:
    mel_step_size = 16
    mel_idx_multiplier = 80.0 / fps
    chunks = []
    for i in range(total_frames):
        start_idx = int(i * mel_idx_multiplier)
        if start_idx + mel_step_size > mel.shape[1]:
            chunk = mel[:, -mel_step_size:]
        else:
            chunk = mel[:, start_idx : start_idx + mel_step_size]
        chunks.append(chunk)
    return np.array(chunks, dtype=np.float32)[:, None, :, :]


def build_mouth_blend_mask(fw: int, fh: int) -> np.ndarray:
    mask = Image.new("L", (fw, fh), 0)
    draw = ImageDraw.Draw(mask)
    cx = fw // 2
    cy = int(fh * 0.72)
    rx = int(fw * 0.36)
    ry = int(fh * 0.24)
    draw.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(radius=9))
    return (np.array(mask, dtype=np.float32) / 255.0)[..., None]


def ensure_pip_assets():
    mask = Image.new("L", (PIP_W, PIP_H), 0)
    d = ImageDraw.Draw(mask)
    d.rounded_rectangle((0, 0, PIP_W - 1, PIP_H - 1), radius=22, fill=255)
    mask.save(PIP_MASK)

    border = Image.new("RGBA", (PIP_W, PIP_H), (0, 0, 0, 0))
    db = ImageDraw.Draw(border)
    db.rounded_rectangle((1, 1, PIP_W - 2, PIP_H - 2), radius=22, outline=(45, 212, 191, 240), width=3)
    border.save(PIP_BORDER)


def apply_subtle_blink(frame_arr: np.ndarray, eye_y: int, eye_x_range: tuple[int, int], blink_amt: float) -> None:
    if blink_amt <= 0.01:
        return
    x0, x1 = eye_x_range
    half_h = 8
    y0, y1 = eye_y - half_h, eye_y + half_h
    band = frame_arr[y0:y1, x0:x1].astype(np.float32)
    # Sample upper eyelid skin tone just above the eye band
    lid_tone = np.mean(frame_arr[y0 - 6 : y0 - 2, x0:x1], axis=0, keepdims=True).astype(np.float32)
    # Vertical Gaussian weight centered at eye_y
    yy = np.linspace(-1.0, 1.0, y1 - y0, dtype=np.float32)[:, None, None]
    w = np.exp(-3.5 * (yy ** 2)) * blink_amt * 0.88
    # Horizontal taper at edges
    xx = np.linspace(-1.0, 1.0, x1 - x0, dtype=np.float32)[None, :, None]
    wx = np.clip(1.0 - (xx ** 4), 0.0, 1.0)
    alpha = w * wx
    frame_arr[y0:y1, x0:x1] = np.clip(band * (1.0 - alpha) + lid_tone * alpha, 0, 255).astype(np.uint8)


def pick_shot(t: float) -> tuple[str, float]:
    for t0, t1, name in TIMELINE:
        if t0 <= t < t1:
            return name, t - t0
    return TIMELINE[-1][2], 0.0


def main():
    duration_sec = float(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_DURATION
    total_frames = int(round(duration_sec * FPS))
    ensure_pip_assets()

    mel, energy = compute_wav2lip_mel_and_energy(AUDIO_PATH, total_frames)
    mel_chunks = get_mel_chunks(mel, total_frames, FPS)

    sess_opts = ort.SessionOptions()
    sess_opts.intra_op_num_threads = 4
    sess = ort.InferenceSession(MODEL_PATH, sess_options=sess_opts, providers=["CPUExecutionProvider"])
    in_source = sess.get_inputs()[0].name
    in_target = sess.get_inputs()[1].name
    out_name = sess.get_outputs()[0].name

    # Precompute Wav2Lip predictions per shot
    shot_data = {}
    for key, cfg in SHOT_CONFIGS.items():
        base_pil = Image.open(cfg["path"]).convert("RGB")
        w, h = base_pil.size
        base_rgb = np.array(base_pil, dtype=np.uint8)
        x1, y1, x2, y2 = cfg["face_box"]
        fw, fh = x2 - x1, y2 - y1
        face_pil = base_pil.crop((x1, y1, x2, y2))
        face_96_rgb = np.array(face_pil.resize((96, 96), Image.Resampling.BILINEAR), dtype=np.float32)
        face_96_bgr = face_96_rgb[:, :, ::-1] / 255.0
        img_masked = face_96_bgr.copy()
        img_masked[48:, :, :] = 0.0
        face_input = np.concatenate([img_masked, face_96_bgr], axis=2)
        face_input = np.transpose(face_input, (2, 0, 1))[None, ...].astype(np.float32)

        preds = []
        batch_size = 32
        for start in range(0, total_frames, batch_size):
            m_batch = mel_chunks[start : start + batch_size]
            f_batch = np.repeat(face_input, len(m_batch), axis=0)
            preds.append(sess.run([out_name], {in_source: m_batch, in_target: f_batch})[0])
        all_preds = np.concatenate(preds, axis=0)

        shot_data[key] = {
            "cfg": cfg,
            "w": w,
            "h": h,
            "base_rgb": base_rgb,
            "orig_face_f": np.array(face_pil, dtype=np.float32),
            "blend_mask": build_mouth_blend_mask(fw, fh),
            "all_preds": all_preds,
        }

    cmd_full = [
        "ffmpeg", "-y", "-f", "rawvideo", "-vcodec", "rawvideo",
        "-s", "720x1280", "-pix_fmt", "rgb24", "-r", str(FPS), "-i", "-",
        "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p",
        OUT_FULL,
    ]
    cmd_pip = [
        "ffmpeg", "-y", "-f", "rawvideo", "-vcodec", "rawvideo",
        "-s", f"{PIP_W}x{PIP_H}", "-pix_fmt", "rgb24", "-r", str(FPS), "-i", "-",
        "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p",
        OUT_PIP,
    ]
    p_full = subprocess.Popen(cmd_full, stdin=subprocess.PIPE)
    p_pip = subprocess.Popen(cmd_pip, stdin=subprocess.PIPE)

    for i in range(total_frames):
        t = i / FPS
        shot_key, local_t = pick_shot(t)
        sd = shot_data[shot_key]
        cfg = sd["cfg"]
        w, h = sd["w"], sd["h"]
        x1, y1, x2, y2 = cfg["face_box"]
        fw, fh = x2 - x1, y2 - y1

        pred_bgr = np.transpose(sd["all_preds"][i], (1, 2, 0))
        pred_rgb_96 = np.clip(pred_bgr[:, :, ::-1] * 255.0, 0, 255).astype(np.uint8)
        pred_face_pil = Image.fromarray(pred_rgb_96).resize((fw, fh), Image.Resampling.BICUBIC)
        pred_face_pil = pred_face_pil.filter(ImageFilter.UnsharpMask(radius=1.0, percent=95, threshold=2))
        pred_face_f = np.array(pred_face_pil, dtype=np.float32)

        blended_face = np.clip(
            sd["orig_face_f"] * (1.0 - sd["blend_mask"]) + pred_face_f * sd["blend_mask"],
            0, 255,
        ).astype(np.uint8)

        frame_arr = sd["base_rgb"].copy()
        frame_arr[y1:y2, x1:x2] = blended_face

        # Natural eye blink every ~2.9s (duration ~0.16s)
        blink_phase = (t + 0.6) % 2.9
        if blink_phase < 0.16:
            blink_amt = math.sin(math.pi * (blink_phase / 0.16))
            apply_subtle_blink(frame_arr, cfg["eye_y"], cfg["eye_x_range"], blink_amt)

        pil_frame = Image.fromarray(frame_arr)

        # Dynamic Ken Burns push-in + speech-reactive micro head motion
        e = float(energy[i])
        zoom = 1.03 + 0.045 * min(1.0, local_t / 4.0)
        sway_y = 3.2 * math.sin(2.0 * math.pi * t / 3.1) - 3.5 * e
        sway_x = 2.0 * math.sin(2.0 * math.pi * t / 4.3)

        full_crop_w = int(w / zoom)
        full_crop_h = int(h / zoom)
        fx0 = int(max(0, min(w - full_crop_w, (w - full_crop_w) * 0.5 + sway_x)))
        fy0 = int(max(0, min(h - full_crop_h, (h - full_crop_h) * 0.34 + sway_y)))
        full_img = pil_frame.crop((fx0, fy0, fx0 + full_crop_w, fy0 + full_crop_h)).resize(
            (720, 1280), Image.Resampling.BILINEAR
        )
        p_full.stdin.write(full_img.tobytes())

        pc_x0, pc_y0, pip_crop_w = cfg["pip_crop"]
        pip_crop_h = int(round(pip_crop_w * PIP_H / PIP_W))
        px0 = int(max(0, min(w - pip_crop_w, pc_x0 + sway_x * 0.8)))
        py0 = int(max(0, min(h - pip_crop_h, pc_y0 + sway_y * 0.8)))
        pip_img = pil_frame.crop((px0, py0, px0 + pip_crop_w, py0 + pip_crop_h)).resize(
            (PIP_W, PIP_H), Image.Resampling.BILINEAR
        )
        p_pip.stdin.write(pip_img.tobytes())

    p_full.stdin.close()
    p_pip.stdin.close()
    rc1 = p_full.wait()
    rc2 = p_pip.wait()
    if rc1 != 0 or rc2 != 0:
        raise RuntimeError(f"ffmpeg failed: full={rc1}, pip={rc2}")
    print("OK MULTI-SHOT WAV2LIP", OUT_FULL, OUT_PIP, "frames=", total_frames)


if __name__ == "__main__":
    main()
