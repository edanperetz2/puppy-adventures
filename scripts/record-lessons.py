"""Generate supplementary, offline speech from fixed curriculum copy only.

Run the script on the output of scripts/lesson-script.mjs. No game state,
family data or browser recordings are inputs. Installed builds use local MP3s.
"""
import argparse
import asyncio
import hashlib
import json
import os
from pathlib import Path

import edge_tts
from edge_tts.network import SSL_CTX

SSL_CTX.load_default_certs()
root = Path(__file__).resolve().parents[1]
folder = root / "dist/assets/lessons"
manifest = root / "scripts/lesson-recordings.json"


async def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("script", type=Path)
    script = json.loads(parser.parse_args().script.read_text())
    folder.mkdir(exist_ok=True)
    records = json.loads(manifest.read_text()) if manifest.exists() else {}
    slots = asyncio.Semaphore(2)
    proxy = os.environ.get("HTTPS_PROXY")

    async def say(key, spec):
        path = folder / (key + ".mp3")
        if path.exists() and records.get(key, {}).get("text") == spec["text"] and records[key]["sha256"] == hashlib.sha256(path.read_bytes()).hexdigest():
            return
        voice = "he-IL-HilaNeural" if spec["lang"] == "he-IL" else "en-US-AvaNeural"
        async with slots:
            for attempt in range(5):
                try:
                    client = edge_tts.Communicate(spec["text"], voice, rate="-12%", proxy=proxy)
                    audio = b"".join([x["data"] async for x in client.stream() if x["type"] == "audio"])
                    if len(audio)<1600:
                        raise ValueError("Truncated speech")
                    break
                except Exception:
                    if attempt == 4:
                        raise
                    await asyncio.sleep(2**attempt)
            path.write_bytes(audio)
            records[key] = dict(spec, voice=voice, rate="-12%", sha256=hashlib.sha256(audio).hexdigest())
            manifest.write_text(json.dumps(records, ensure_ascii=False, sort_keys=True, indent=2)+"\n")
            print(key, len(audio), flush=True)
    await asyncio.gather(*(say(key, spec) for key, spec in script.items()))


if __name__ == "__main__":
    asyncio.run(main())
