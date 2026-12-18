import math
import os
import subprocess
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

FPS = 30
FACTORY_DIR = r"C:\Users\shev\Documents\ct4\preview\factory"
AUDIO_PATH = os.path.join(FACTORY_DIR, "cw-divulgacao-central-whatsapp-narration.mp3")

IMG_PATHS = [
    os.path.join(FACTORY_DIR, "cw-divulgacao-viseme-closed.jpg"),  # 0.00
    os.path.join(FACTORY_DIR, "cw-divulgacao-viseme-mid.jpg"),     # 0.35
    os.path.join(FACTORY_DIR, "cw-divulgacao-feliz-1.jpg"),        # 0.70
    os.path.join(FACTORY_DIR, "cw-divulgacao-viseme-open.jpg"),    # 1.00
]

OUT_FULL = os.path.join(FACTORY_DIR, "_tmp_presenter_full.mp4")
OUT_PIP = os.path.join(FACTORY_DIR, "_tmp_presenter_pip.mp4")


def load_audio_envelope(audio_path: str, duration_sec: float, fps: int) -> np.ndarray:
    sr = 16000
    cmd = [
        "ffmpeg", "-v", "error", "-i", audio_path,
        "-f", "f32le", "-ac", "1", "-ar", str(sr), "-"
    ]
    raw = subprocess.check_output(cmd)
    samples = np.frombuffer(raw, dtype=np.float32)

    total_frames = int(round(duration_sec * fps))
    win_half = int(0.022 * sr)  # 44ms window
    raw_env = np.zeros(total_frames, dtype=np.float32)

    for i in range(total_frames):
        center = int((i / fps) * sr)
        a = max(0, center - win_half)
        b = min(len(samples), center + win_half)
        if b <= a:
            continue
        seg = samples[a:b]
        rms = float(np.sqrt(np.mean(seg * seg)))
        # Add slight high-freq articulation sensitivity
        diff_rms = float(np.sqrt(np.mean(np.diff(seg) ** 2))) if len(seg) > 2 else 0.0
        raw_env[i] = rms + 0.35 * diff_rms

    active = raw_env[raw_env > 0.015]
    ref = float(np.percentile(active, 92)) if len(active) > 0 else 0.1
    norm = np.clip((raw_env - 0.012) / max(ref - 0.012, 1e-4), 0.0, 1.0)

    # Asymmetric envelope follower for natural speech articulation
    smooth = np.zeros_like(norm)
    cur = 0.0
    for i, val in enumerate(norm):
        alpha = 0.68 if val > cur else 0.44
        cur = cur + alpha * (val - cur)
        smooth[i] = cur
    return smooth


def build_mouth_mask(w: int, h: int, cx: int = 385, cy: int = 580, rx: int = 92, ry: int = 78) -> np.ndarray:
    mask_img = Image.new("L", (w, h), 0)
    draw = ImageDraw.Draw(mask_img)
    draw.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=255)
    mask_img = mask_img.filter(ImageFilter.GaussianBlur(radius=18))
    return (np.array(mask_img, dtype=np.float32) / 255.0)[..., None]


def blend_viseme(base: np.ndarray, visemes: list[np.ndarray], mask: np.ndarray, openness: float) -> np.ndarray:
    # Map [0, 1] -> 4 viseme keyframes at [0.0, 0.35, 0.70, 1.0]
    stops = [0.0, 0.35, 0.70, 1.0]
    if openness <= stops[0]:
        mouth_rgb = visemes[0]
    elif openness >= stops[-1]:
        mouth_rgb = visemes[-1]
    else:
        idx = 0
        for k in range(len(stops) - 1):
            if stops[k] <= openness <= stops[k + 1]:
                idx = k
                break
        t = (openness - stops[idx]) / (stops[idx + 1] - stops[idx])
        mouth_rgb = visemes[idx] * (1.0 - t) + visemes[idx + 1] * t

    out = base * (1.0 - mask) + mouth_rgb * mask
    return np.clip(out, 0, 255).astype(np.uint8)


def main():
    duration_sec = float(sys.argv[1]) if len(sys.argv) > 1 else 39.08
    total_frames = int(round(duration_sec * FPS))

    imgs = [np.array(Image.open(p).convert("RGB"), dtype=np.float32) for p in IMG_PATHS]
    h, w, _ = imgs[0].shape  # 1344 x 756
    base = imgs[2]  # cw-divulgacao-feliz-1.jpg
    mask = build_mouth_mask(w, h)
    env = load_audio_envelope(AUDIO_PATH, duration_sec, FPS)

    # Fullscreen ffmpeg pipe (720x1280)
    cmd_full = [
        "ffmpeg", "-y", "-f", "rawvideo", "-vcodec", "rawvideo",
        "-s", "720x1280", "-pix_fmt", "rgb24", "-r", str(FPS), "-i", "-",
        "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p",
        OUT_FULL,
    ]
    # PiP ffmpeg pipe (224x274)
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
        openness = float(env[i])
        frame_arr = blend_viseme(base, imgs, mask, openness)
        pil_frame = Image.fromarray(frame_arr)

        # Subtle natural breathing / speaking sway
        sway_y = 3.0 * math.sin(2.0 * math.pi * t / 3.8)
        sway_x = 1.5 * math.sin(2.0 * math.pi * t / 5.2)

        # Fullscreen crop: slight zoom-in (1.08x) centered on upper body/face
        full_crop_w = int(w / 1.08)
        full_crop_h = int(h / 1.08)
        fx0 = int(max(0, min(w - full_crop_w, (w - full_crop_w) * 0.5 + sway_x)))
        fy0 = int(max(0, min(h - full_crop_h, (h - full_crop_h) * 0.35 + sway_y)))
        full_img = pil_frame.crop((fx0, fy0, fx0 + full_crop_w, fy0 + full_crop_h)).resize(
            (720, 1280), Image.Resampling.BILINEAR
        )
        p_full.stdin.write(full_img.tobytes())

        # PiP crop: tight portrait around face & shoulders (aspect 224:274 ~ 0.8175)
        pip_crop_w = 344
        pip_crop_h = int(round(pip_crop_w * pip_h / pip_w))  # 421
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
    print("OK", OUT_FULL, OUT_PIP, "frames=", total_frames)


if __name__ == "__main__":
    main()
