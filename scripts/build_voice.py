#!/usr/bin/env python3
"""Dựng lời thuyết minh bằng Piper (giọng vi_VN-vais1000-medium, bộ dữ liệu VAIS-1000, CC BY 4.0).

    node --experimental-strip-types scripts/voice_text.ts loi.json
    python3 scripts/build_voice.py loi.json giong.onnx [phần/tổng]     # dựng mp3, bỏ qua tệp chưa đổi lời
    python3 scripts/build_voice.py --gop                               # gộp thành public/data/loi/index.json

Mỗi địa điểm một tệp mp3. Trong index.json, `cues[khoá][đoạn]` = [bắt đầu, độ dài từng câu…] theo giây; `hash[khoá]` là dấu của lời gốc.
"""
import json, pathlib, subprocess, sys
import numpy as np

OUT = pathlib.Path(__file__).parent.parent / "public/data/loi"; TMP = OUT / ".phan"
GAP, PART = 0.32, 0.6


def trim(a, sr):
    """Bỏ khoảng lặng đầu, cuối câu, chừa 30 ms."""
    k = np.flatnonzero(np.abs(a) > 0.012)
    return a[max(0, k[0] - sr * 3 // 100): k[-1] + sr * 6 // 100] if len(k) else a[:0]


def main():
    if sys.argv[1] == "--gop":
        rows = {f.stem: json.loads(f.read_text()) for f in sorted(TMP.glob("*.json"))}
        (OUT / "index.json").write_text(json.dumps({"cues": {k: v["cues"] for k, v in rows.items()}, "hash": {k: v["hash"] for k, v in rows.items()}}, separators=(",", ":")))
        print(len(rows), "tệp"); return
    from piper import PiperVoice, SynthesisConfig
    data = json.loads(pathlib.Path(sys.argv[1]).read_text()); voice = PiperVoice.load(sys.argv[2]); cfg = SynthesisConfig(length_scale=1.06); sr = voice.config.sample_rate
    i, n = map(int, (sys.argv[3] if len(sys.argv) > 3 else "0/1").split("/")); TMP.mkdir(parents=True, exist_ok=True)
    for key in sorted(data)[i::n]:
        s, meta = data[key], TMP / f"{key}.json"
        if meta.exists() and (OUT / f"{key}.mp3").exists() and json.loads(meta.read_text())["hash"] == s["hash"]: continue
        chunks, cues, t = [], [], 0.0
        for part in s["parts"]:
            row = [round(t, 2)]
            for text in part:
                a = trim(np.concatenate([c.audio_float_array for c in voice.synthesize(text, cfg)]), sr); d = len(a) / sr + GAP; chunks += [a, np.zeros(int(GAP * sr), np.float32)]; row.append(round(d, 2)); t += d
            chunks.append(np.zeros(int(PART * sr), np.float32)); t += PART; cues.append(row)
        a = np.concatenate(chunks); a = a / max(0.01, float(np.abs(a).max())) * 0.89
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "32k", "-write_xing", "0", str(OUT / f"{key}.mp3")], input=a.astype(np.float32).tobytes(), check=True)
        meta.write_text(json.dumps({"hash": s["hash"], "cues": cues}))


main()
