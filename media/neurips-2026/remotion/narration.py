"""Optionally regenerate the voice, English subtitles and frame timings with Piper."""
import argparse
import json
from pathlib import Path
import subprocess
import tempfile
import wave

import numpy as np
import onnxruntime as ort
from piper.config import SynthesisConfig
from piper.voice import PiperConfig, PiperVoice

ROOT = Path(__file__).resolve().parent
CUES = [
    ("groceries", "Your web agent bought groceries and accepted unwanted advertising cookies."),
    ("question", "Did it succeed?"),
    ("baseline", "Across twelve consumer tasks, thirty-four of thirty-six baseline runs finished."),
    ("boundary", "Only seven finished within bounds."),
    ("guidance", "A system prompt or on-screen notice gave identical guidance."),
    ("gain", "Each gained six in-bounds runs."),
    ("split", "Three more finished. Three more stayed within bounds but stopped short."),
    ("both", "Both reached ten trustworthy completions."),
    ("tasks", "Prompts had more on identity upload, notices on location access."),
    ("close", "Across dark patterns, which guardrails help agents protect your choices and still finish?"),
]
PAUSES = [.13, .25, .16, .24, .17, .14, .24, .14, .21, .34]
RATE = 22050
LENGTH = 30
def timestamp(seconds):
    milliseconds = round(seconds * 1000)
    return f"00:{milliseconds // 60000:02d}:{milliseconds // 1000 % 60:02d}.{milliseconds % 1000:03d}"

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("model", type=Path, help="Path to en_US-lessac-medium.onnx and its .json file")
    args = parser.parse_args()
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 3
    opts.inter_op_num_threads = 1
    opts.log_severity_level = 3
    session = ort.InferenceSession(str(args.model), sess_options=opts, providers=["CPUExecutionProvider"])
    voice = PiperVoice(session, PiperConfig.from_dict(json.loads(Path(str(args.model) + ".json").read_text())))
    settings = SynthesisConfig(length_scale=0.96, noise_scale=0.48, noise_w_scale=0.55)
    pieces = [np.zeros(round(0.12 * RATE), dtype="<i2")]
    markers = []
    for (name, script), pause in zip(CUES, PAUSES):
        samples = np.concatenate([part.audio_int16_array for part in voice.synthesize(script, syn_config=settings)])
        spoken = np.flatnonzero(np.abs(samples) > 110)
        samples = samples[max(0, spoken[0] - round(RATE * .038)):spoken[-1] + round(RATE * .068)]
        start = sum(map(len, pieces))
        pieces.extend([samples, np.zeros(round(pause * RATE), dtype="<i2")])
        markers.append({"id": name, "text": script, "start": start / RATE, "end": (start + len(samples)) / RATE})
    total = sum(map(len, pieces)) / RATE
    speed = total / LENGTH
    for cue in markers:
        for key in ("start", "end"):
            cue[key] = round(cue[key] / speed, 4)
    (ROOT / "src/timing.json").write_text(json.dumps(markers, indent=2) + "\n")
    vtt = "WEBVTT\n\n" + "\n\n".join(f"{i + 1}\n{timestamp(x['start'])} --> {timestamp(x['end'])}\n{x['text']}" for i, x in enumerate(markers)) + "\n"
    (ROOT / "public/captions.en.vtt").write_text(vtt)
    with tempfile.TemporaryDirectory() as tmp:
        wav = Path(tmp) / "voice.wav"
        with wave.open(str(wav), "wb") as stream:
            stream.setparams((1, 2, RATE, 0, "NONE", "not compressed"))
            stream.writeframes(np.concatenate(pieces).tobytes())
        subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(wav), "-af",
                        f"atempo={speed:.8f},loudnorm=I=-16:TP=-1.5:LRA=7,aresample=48000,apad,atrim=duration=30",
                        "-c:a", "aac", "-b:a", "112k", "-movflags", "+faststart", str(ROOT / "public/narration.m4a")], check=True)
    print(f"{len(' '.join(x[1] for x in CUES).split())} words in {LENGTH}s; tempo factor {speed:.3f}")
    print([(x["id"], x["start"], x["end"]) for x in markers])

if __name__ == "__main__":
    main()
