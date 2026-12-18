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
IMG_PATH = os.path.join(FACTORY_DIR, "cw-divulgacao-feliz-1.jpg")
MODEL_PATH = os.path.join(FACTORY_DIR, "_models", "wav2lip_gan.onnx")

OUT_FULL = os.path.join(FACTORY_DIR, "_tmp_presenter_full.mp4")
OUT_PIP = os.path.join(FACTORY_DIR, "_tmp_presenter_pip.mp4")

# Calibrated face bounding box on cw-divulgacao-feliz-1.jpg (756x1344)
FACE_BOX = (295, 435, 465, 633)  # x1, y1, x2, y2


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


def compute_wav2lip_mel(audio_path: str) -> np.ndarray:
    sr = 16000
    n_fft = 800
    hop_size = 200
    win_size = 800
    cmd = ["ffmpeg", "-v", "error", "-i", audio_path, "-f", "f32le", "-ac", "1", "-ar", str(sr), "-"]
    raw = subprocess.check_output(cmd)
    wav = np.frombuffer(raw, dtype=np.float32).copy()

    # Pre-emphasis 0.97
    wav = np.append(wav[0], wav[1:] - 0.97 * wav[:-1])

    # Center-padded STFT
    pad = n_fft // 2
    wav_padded = np.pad(wav, (pad, pad), mode="reflect")
    window = np.hanning(win_size + 1)[:-1].astype(np.float32)

    n_frames = 1 + (len(wav_padded) - win_size) // hop_size
    frames = np.lib.stride_tricks.as_strided(
        wav_padded,
        shape=(n_frames, win_size),
        strides=(wav_padded.strides[0] * hop_size, wav_padded.strides[0]),
    )
    spec = np.abs(np.fft.rfft(frames * window, n=n_fft))  # (n_frames, 401)
    mel_basis = build_mel_filterbank(sr=sr, n_fft=n_fft, n_mels=80, fmin=55.0, fmax=7600.0)
    mel = np.dot(mel_basis, spec.T)  # (80, n_frames)

    # Amp to dB + normalize
    s = 20.0 * np.log10(np.maximum(1e-5, mel)) - 20.0
    norm_s = np.clip((2.0 * 4.0) * ((s + 100.0) / 100.0) - 4.0, -4.0, 4.0)
    return norm_s.astype(np.float32)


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
    return np.array(chunks, dtype=np.float32)[:, None, :, :]  # (N, 1, 80, 16)


def build_mouth_blend_mask(fw: int, fh: int) -> np.ndarray:
    # Feathered mask over lower face (mouth + jaw) inside the face box
    mask = Image.new("L", (fw, fh), 0)
    draw = ImageDraw.Draw(mask)
    cx = fw // 2
    cy = int(fh * 0.72)
    rx = int(fw * 0.36)
    ry = int(fh * 0.24)
    draw.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(radius=10))
    return (np.array(mask, dtype=np.float32) / 255.0)[..., None]


def main():
    duration_sec = float(sys.argv[1]) if len(sys.argv) > 1 else 39.08
    total_frames = int(round(duration_sec * FPS))

    base_pil = Image.open(IMG_PATH).convert("RGB")
    w, h = base_pil.size  # 756 x 1344
    base_rgb = np.array(base_pil, dtype=np.uint8)

    x1, y1, x2, y2 = FACE_BOX
    fw, fh = x2 - x1, y2 - y1
    face_pil = base_pil.crop((x1, y1, x2, y2))
    face_96_rgb = np.array(face_pil.resize((96, 96), Image.Resampling.BILINEAR), dtype=np.float32)
    # Wav2Lip expects BGR in [0, 1], shape (1, 6, 96, 96)
    face_96_bgr = face_96_rgb[:, :, ::-1] / 255.0
    img_masked = face_96_bgr.copy()
    img_masked[48:, :, :] = 0.0
    face_input = np.concatenate([img_masked, face_96_bgr], axis=2)  # (96, 96, 6)
    face_input = np.transpose(face_input, (2, 0, 1))[None, ...].astype(np.float32)  # (1, 6, 96, 96)

    mel = compute_wav2lip_mel(AUDIO_PATH)
    mel_chunks = get_mel_chunks(mel, total_frames, FPS)

    sess_opts = ort.SessionOptions()
    sess_opts.intra_op_num_threads = 4
    sess = ort.InferenceSession(MODEL_PATH, sess_options=sess_opts, providers=["CPUExecutionProvider"])
    in_source = sess.get_inputs()[0].name
    in_target = sess.get_inputs()[1].name
    out_name = sess.get_outputs()[0].name

    # Run batched ONNX inference for speed
    batch_size = 32
    preds = []
    for start in range(0, total_frames, batch_size):
        m_batch = mel_chunks[start : start + batch_size]
        f_batch = np.repeat(face_input, len(m_batch), axis=0)
        out = sess.run([out_name], {in_source: m_batch, in_target: f_batch})[0]  # (B, 3, 96, 96)
        preds.append(out)
    all_preds = np.concatenate(preds, axis=0)  # (N, 3, 96, 96) BGR [0, 1]

    blend_mask = build_mouth_blend_mask(fw, fh)
    orig_face_f = np.array(face_pil, dtype=np.float32)

    cmd_full = [
        "ffmpeg", "-y", "-f", "rawvideo", "-vcodec", "rawvideo",
        "-s", "720x1280", "-pix_fmt", "rgb24", "-r", str(FPS), "-i", "-",
        "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p",
        OUT_FULL,
    ]
    pip_w, pip_h = 224, 274
    cmd_pip = [
        "ffmpeg", "-y", "-f", "rawvideo", "-vcodec", "rawvideo",
        "-s", f"{pip_w}x{pip_h}", "-pix_fmt", "rgb24", "-r", str(FPS), "-i", "-",
        "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p",
        OUT_PIP,
    ]
    p_full = subprocess.Popen(cmd_full, stdin=subprocess.PIPE)
    p_pip = subprocess.Popen(cmd_pip, stdin=subprocess.PIPE)

    for i in range(total_frames):
        t = i / FPS
        pred_bgr = np.transpose(all_preds[i], (1, 2, 0))
        pred_rgb_96 = np.clip(pred_bgr[:, :, ::-1] * 255.0, 0, 255).astype(np.uint8)
        pred_face_pil = Image.fromarray(pred_rgb_96).resize((fw, fh), Image.Resampling.BICUBIC)
        pred_face_pil = pred_face_pil.filter(ImageFilter.UnsharpMask(radius=1.0, percent=85, threshold=2))
        pred_face_f = np.array(pred_face_pil, dtype=np.float32)

        blended_face = np.clip(orig_face_f * (1.0 - blend_mask) + pred_face_f * blend_mask, 0, 255).astype(np.uint8)

        frame_arr = base_rgb.copy()
        frame_arr[y1:y2, x1:x2] = blended_face
        pil_frame = Image.fromarray(frame_arr)

        # Subtle natural breathing sway
        sway_y = 2.5 * math.sin(2.0 * math.pi * t / 3.8)
        sway_x = 1.2 * math.sin(2.0 * math.pi * t / 5.2)

        full_crop_w = int(w / 1.08)
        full_crop_h = int(h / 1.08)
        fx0 = int(max(0, min(w - full_crop_w, (w - full_crop_w) * 0.5 + sway_x)))
        fy0 = int(max(0, min(h - full_crop_h, (h - full_crop_h) * 0.35 + sway_y)))
        full_img = pil_frame.crop((fx0, fy0, fx0 + full_crop_w, fy0 + full_crop_h)).resize(
            (720, 1280), Image.Resampling.BILINEAR
        )
        p_full.stdin.write(full_img.tobytes())

        pip_crop_w = 344
        pip_crop_h = int(round(pip_crop_w * pip_h / pip_w))
        px0 = int(max(0, min(w - pip_crop_w, 208 + sway_x * 0.7)))
        py0 = int(max(0, min(h - pip_crop_h, 368 + sway_y * 0.7)))
        pip_img = pil_frame.crop((px0, py0, px0 + pip_crop_w, py0 + pip_crop_h)).resize(
            (pip_w, pip_h), Image.Resampling.BILINEAR
        )
        p_pip.stdin.write(pip_img.tobytes())

    p_full.stdin.close()
    p_pip.stdin.close()
    rc1 = p_full.wait()
    rc2 = p_pip.wait()
    if rc1 != 0 or rc2 != 0:
        raise RuntimeError(f"ffmpeg failed: full={rc1}, pip={rc2}")
    print("OK WAV2LIP", OUT_FULL, OUT_PIP, "frames=", total_frames)


if __name__ == "__main__":
    main()
