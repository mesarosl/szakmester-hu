"""Generate short, native hu-HU greetings without music or imitation speech."""
import asyncio
import json
import subprocess
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "generated-artifacts/ibox/native-hu-greetings"
PUBLIC = ROOT / "artifacts/szakmester/public/media/ibox"
GREETINGS = {
    "reggel": "Jó reggelt! Legyen szép napja!",
    "napelo": "Jó napot! Legyen szép napja!",
    "nap": "Jó napot! Kellemes délutánt!",
    "este": "Jó estét! Szép estét kívánok!",
}


def ffmpeg(source, target, filters):
    subprocess.run(
        ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(source),
         "-af", filters, "-ar", "24000", "-ac", "1", str(target)],
        check=True,
    )


def duration(path):
    return float(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "csv=p=0", str(path)], text=True,
    ))


async def main():
    OUT.mkdir(parents=True, exist_ok=True)
    report = []
    # Sequential requests keep this tiny, reproducible catalog bounded.
    for key, text in GREETINGS.items():
        raw = OUT / f"{key}-original.mp3"
        if not raw.exists():
            await edge_tts.Communicate(
                text, voice="hu-HU-NoemiNeural", rate="-5%"
            ).save(str(raw))
        trimmed = OUT / f"{key}-trimmed.wav"
        # Shorten pauses, not words. Never truncate a greeting to meet the cap.
        ffmpeg(raw, trimmed,
               "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-45dB:"
               "start_silence=0.04:stop_periods=-1:stop_duration=0.18:"
               "stop_threshold=-45dB:stop_silence=0.08")
        seconds = duration(trimmed)
        tempo = max(1.0, seconds / 2.80)
        # The source deliberately speaks 5% slowly; this cap is at most
        # about 19% above normal delivery, with pitch unchanged.
        if tempo > 1.25:
            raise RuntimeError(f"{key}: greeting too long without unnatural acceleration")
        target = PUBLIC / f"szakmester-magyarorszag-koszones-{key}.mp3"
        ffmpeg(trimmed, target,
               f"atempo={tempo:.6f},loudnorm=I=-26:TP=-8:LRA=7,"
               "afade=t=in:d=0.03,apad=whole_dur=3,atrim=duration=3,"
               "afade=t=out:st=2.92:d=0.08")
        assert 2.99 <= duration(target) <= 3.10
        report.append({"key": key, "text": text, "voice": "hu-HU-NoemiNeural",
                       "speech_seconds": seconds, "tempo": tempo,
                       "file_seconds": duration(target), "target_lufs": -26})
    (OUT / "generation.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(json.dumps(report, ensure_ascii=False))


if __name__ == "__main__":
    asyncio.run(main())
