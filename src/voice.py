# Narration with Kokoro TTS on CPU: one 24 kHz mono WAV per line, plus clips.json with each clip's
# duration and (when Kokoro reports them) word start times.
#   python src/voice.py <request.json>
# request.json: {"voice": "am_fenrir", "dir": "<out dir>", "lines": [{"id": "l1", "spoken": "..."}]}
# Lines are cached by voice + spoken text (cache.json), so a re-run only generates changed lines.
# Prints progress only ("voice 3/40"), never the text.
import hashlib, json, os, sys, warnings

warnings.filterwarnings("ignore")
SR = 24000


def log(msg):
    print(msg, flush=True)


def trim(a, keep_head=0.05, keep_tail=0.3):
    # cut leading/trailing near-silence (Kokoro sometimes leaves a little), keep a short natural tail
    import numpy as np
    if not len(a):
        return a, 0.0
    hop = int(SR * 0.02)
    env = np.abs(a[: len(a) // hop * hop]).reshape(-1, hop).max(axis=1)
    if not len(env) or env.max() <= 0:
        return a, 0.0
    loud = np.nonzero(env > env.max() * 0.01)[0]
    if not len(loud):
        return a, 0.0
    s = max(0, loud[0] * hop - int(SR * keep_head))
    e = min(len(a), (loud[-1] + 1) * hop + int(SR * keep_tail))
    return a[s:e], s / SR


def main(req_path):
    req = json.load(open(req_path))
    out = req["dir"]
    voice = req.get("voice") or "am_fenrir"
    speed = float(req.get("speed") or 1.0)
    os.makedirs(out, exist_ok=True)
    cache_f = os.path.join(out, "cache.json")
    cache = json.load(open(cache_f)) if os.path.exists(cache_f) else {}

    todo = []
    for l in req["lines"]:
        key = hashlib.sha1(f"{voice}|{speed}|{l['spoken']}".encode()).hexdigest()[:16]
        wav = os.path.join(out, f"{l['id']}.wav")
        if cache.get(l["id"], {}).get("key") != key or not os.path.exists(wav):
            todo.append((l, key, wav))
    log(f"voice: {len(todo)} of {len(req['lines'])} lines to generate")

    if todo:
        import numpy as np, soundfile as sf, torch
        try:
            from loguru import logger
            logger.remove()
        except Exception:
            pass
        torch.set_num_threads(max(1, os.cpu_count() or 1))
        from kokoro import KPipeline
        lang = voice[0] if voice[0] in "abefhijpz" else "a"
        local = os.environ.get("KOKORO_DIR")
        if local:
            # model and voices from a local copy (lab renders fetch it from our Blob), no Hugging Face calls
            from kokoro import KModel
            model = KModel(repo_id="hexgrad/Kokoro-82M", config=os.path.join(local, "config.json"), model=os.path.join(local, "kokoro-v1_0.pth")).eval()
            pipe = KPipeline(lang_code=lang, repo_id="hexgrad/Kokoro-82M", model=model)
            voice = os.path.join(local, "voices", f"{voice}.pt")
        else:
            pipe = KPipeline(lang_code=lang, repo_id="hexgrad/Kokoro-82M")
        for n, (l, key, wav) in enumerate(todo, 1):
            parts, words, offset = [], [], 0.0
            for r in pipe(l["spoken"], voice=voice, speed=speed, split_pattern=r"\n+"):
                audio = r.audio if hasattr(r, "audio") else r[2]
                if audio is None:
                    continue
                audio = audio.detach().cpu().numpy() if hasattr(audio, "detach") else np.asarray(audio)
                for tok in getattr(r, "tokens", None) or []:
                    ts = getattr(tok, "start_ts", None)
                    txt = (getattr(tok, "text", "") or "").strip()
                    if ts is not None and txt and any(ch.isalnum() for ch in txt):
                        words.append([txt, round(offset + float(ts), 3)])
                parts.append(audio.astype("float32"))
                offset += len(audio) / SR
            a = np.concatenate(parts) if parts else np.zeros(int(SR * 0.5), dtype="float32")
            a, head = trim(a)
            words = [[w, round(max(0.0, s - head), 3)] for w, s in words]
            sf.write(wav, a, SR, subtype="PCM_16")
            cache[l["id"]] = {"key": key, "dur": round(len(a) / SR, 3), "words": words}
            json.dump(cache, open(cache_f, "w"))
            log(f"voice {n}/{len(todo)}")

    clips = {l["id"]: {"dur": cache[l["id"]]["dur"], "words": cache[l["id"]].get("words") or []} for l in req["lines"]}
    json.dump(clips, open(os.path.join(out, "clips.json"), "w"))
    log(f"voice: {sum(c['dur'] for c in clips.values()):.1f}s of narration")


if __name__ == "__main__":
    main(sys.argv[1])
