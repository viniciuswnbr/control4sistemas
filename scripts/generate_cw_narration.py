import asyncio
import json
import os
import subprocess
import edge_tts

FACTORY_DIR = r"C:\Users\shev\Documents\ct4\preview\factory"
OUT_MP3 = os.path.join(FACTORY_DIR, "cw-divulgacao-central-whatsapp-narration.mp3")
OUT_SRT = os.path.join(FACTORY_DIR, "cw-divulgacao-central-whatsapp-narration.srt")
OUT_TIMING = os.path.join(FACTORY_DIR, "cw-divulgacao-central-whatsapp-timing.json")

VOICE = "pt-BR-FranciscaNeural"
RATE = "+13%"

BEATS = [
    {
        "id": "hook_15_abas",
        "spoken": "Ainda usando quinze abas de WhatsApp abertas e perdendo cliente por não ver a mensagem a tempo?",
        "subtitle": "Ainda usando <strong>15 abas de WhatsApp</strong> e perdendo mensagem?",
        "shot": "open",
        "mode": "fullscreen_presenter",
    },
    {
        "id": "solucao_central",
        "spoken": "Conheça a Central WhatsApp da Control 4 Sistemas: todos os seus números oficiais em uma única janela no computador.",
        "subtitle": "<strong>Central WhatsApp</strong>: todos os números oficiais em <strong>1 janela</strong>.",
        "shot": "closer",
        "mode": "app_intro",
    },
    {
        "id": "badge_nome_cor",
        "spoken": "Cada conta tem nome, cor própria e badge em tempo real. Chegou mensagem nova, o alerta acende na hora!",
        "subtitle": "<strong>Nome, cor própria</strong> e <strong>badge em tempo real</strong>.",
        "shot": "closer",
        "mode": "app_badge",
    },
    {
        "id": "ctrl_divisorias_recolher",
        "spoken": "Troque de número com Ctrl um a nove, ajuste a divisória do seu jeito e recolha a lista mantendo ícones e badges visíveis.",
        "subtitle": "<strong>Ctrl+1..9</strong>, <strong>divisória ajustável</strong> e barra <strong>recolhível</strong>.",
        "shot": "closer",
        "mode": "app_features",
    },
    {
        "id": "uso_feliz",
        "spoken": "Atendimento ágil, leve e organizado, com tudo sob controle!",
        "subtitle": "Atendimento <strong>ágil, leve</strong> e tudo sob controle!",
        "shot": "closer",
        "mode": "fullscreen_presenter",
    },
    {
        "id": "preco_e_juliana",
        "spoken": "Ativação única de cento e quarenta e sete reais, mais quarenta e sete por mês. Fale com a Juliana no WhatsApp doze, nove oito oito seis zero, zero sete quatro seis!",
        "subtitle": "<strong>R$ 147</strong> + <strong>R$ 47/mês</strong> · Juliana: <strong>+55 12 98860-0746</strong>",
        "shot": "cta",
        "mode": "closing",
    },
]


def fmt_srt_time(sec: float) -> str:
    ms = int(round(sec * 1000))
    h = ms // 3600000
    ms %= 3600000
    m = ms // 60000
    ms %= 60000
    s = ms // 1000
    ms %= 1000
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def ffprobe_duration(path: str) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", path],
        text=True,
    ).strip()
    return float(out)


async def synth_beat(idx: int, beat: dict) -> dict:
    tmp_mp3 = os.path.join(FACTORY_DIR, f"_tmp_beat_{idx}.mp3")
    comm = edge_tts.Communicate(beat["spoken"], VOICE, rate=RATE, boundary="WordBoundary")
    words = []
    with open(tmp_mp3, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                words.append({
                    "text": chunk["text"],
                    "offset": chunk["offset"] / 10_000_000.0,
                    "duration": chunk["duration"] / 10_000_000.0,
                })
    dur = ffprobe_duration(tmp_mp3)
    return {"tmp_mp3": tmp_mp3, "dur": dur, "words": words}


async def main():
    os.makedirs(FACTORY_DIR, exist_ok=True)
    beat_results = []
    for i, b in enumerate(BEATS):
        res = await synth_beat(i, b)
        beat_results.append(res)

    # Concatenate with a tiny 0.12s breath gap between beats (and 0.15s pad at end)
    # Build ffmpeg filter_complex concat so MP3 frames are seamlessly decoded and re-encoded as 1 clean CBR/VBR mp3
    inputs = []
    filter_parts = []
    gap = 0.12
    t_cursor = 0.0
    timeline_beats = []

    for i, (b, res) in enumerate(zip(BEATS, beat_results)):
        inputs.extend(["-i", res["tmp_mp3"]])
        start_t = t_cursor
        end_t = start_t + res["dur"]
        words_abs = [
            {
                "text": w["text"],
                "start": round(start_t + w["offset"], 3),
                "end": round(start_t + w["offset"] + w["duration"], 3),
            }
            for w in res["words"]
        ]
        timeline_beats.append({
            "id": b["id"],
            "start": round(start_t, 3),
            "end": round(end_t, 3),
            "dur": round(res["dur"], 3),
            "shot": b["shot"],
            "mode": b["mode"],
            "subtitle": b["subtitle"],
            "spoken": b["spoken"],
            "words": words_abs,
        })
        if i < len(BEATS) - 1:
            filter_parts.append(f"[{i}:a]apad=pad_dur={gap}[a{i}]")
            t_cursor = end_t + gap
        else:
            filter_parts.append(f"[{i}:a]apad=pad_dur=0.15[a{i}]")
            t_cursor = end_t + 0.15

    concat_inputs = "".join(f"[a{i}]" for i in range(len(BEATS)))
    filter_complex = ";".join(filter_parts) + f";{concat_inputs}concat=n={len(BEATS)}:v=0:a=1[aout]"

    subprocess.check_call(
        ["ffmpeg", "-y", *inputs, "-filter_complex", filter_complex, "-map", "[aout]", "-c:a", "libmp3lame", "-b:a", "192k", OUT_MP3],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    for res in beat_results:
        if os.path.exists(res["tmp_mp3"]):
            os.remove(res["tmp_mp3"])

    total_dur = ffprobe_duration(OUT_MP3)

    # Write SRT
    srt_lines = []
    for i, tb in enumerate(timeline_beats, 1):
        clean_sub = tb["subtitle"].replace("<strong>", "").replace("</strong>", "")
        srt_lines.append(f"{i}\n{fmt_srt_time(tb['start'])} --> {fmt_srt_time(tb['end'])}\n{clean_sub}\n")
    with open(OUT_SRT, "w", encoding="utf-8") as f:
        f.write("\n".join(srt_lines))

    payload = {
        "voice": VOICE,
        "rate": RATE,
        "total_duration": round(total_dur, 3),
        "beats": timeline_beats,
    }
    with open(OUT_TIMING, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)

    print(json.dumps({"ok": True, "total_duration": total_dur, "beats": [(b["id"], b["start"], b["end"]) for b in timeline_beats]}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    asyncio.run(main())
