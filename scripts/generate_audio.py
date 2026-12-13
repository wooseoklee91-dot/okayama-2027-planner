#!/usr/bin/env python3
"""
Generate AI neural voice MP3 files for Okayama 2027 Planner using edge-tts.
Reads exact narration scripts from src/data/regionGuides.js + src/utils/audioNarration.js
and src/data/japanesePhrases.js via Node.js so there is zero regex drift.
"""
import argparse
import asyncio
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "public" / "audio"
STORIES_DIR = AUDIO_DIR / "stories"
PHRASES_DIR = AUDIO_DIR / "phrases"
MANIFEST_PATH = AUDIO_DIR / "manifest.json"


def extract_items_via_node():
    js_code = """
import { REGION_GUIDES } from './src/data/regionGuides.js';
import { JAPANESE_PHRASES } from './src/data/japanesePhrases.js';
import { buildStoryNarrationText, cleanJapaneseForSpeech } from './src/utils/audioNarration.js';

const stories = REGION_GUIDES.map((g) => ({
  id: g.id,
  text: buildStoryNarrationText(g),
}));
const phrases = JAPANESE_PHRASES.map((p) => ({
  id: p.id,
  text: cleanJapaneseForSpeech(p.jp),
}));
console.log(JSON.stringify({ stories, phrases }));
"""
    res = subprocess.run(
        ["node", "--input-type=module", "-e", js_code],
        cwd=str(ROOT),
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=True,
    )
    return json.loads(res.stdout)


async def synth_one(edge_tts, text, voice, rate, out_path, force=False, dry_run=False):
    if out_path.exists() and not force:
        return "skipped"
    if dry_run:
        return "dry-run"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    communicate = edge_tts.Communicate(text, voice, rate=rate)
    await communicate.save(str(out_path))
    return "generated"


async def main_async(args):
    data = extract_items_via_node()
    stories = data["stories"]
    phrases = data["phrases"]

    if args.dry_run:
        print(f"[DRY-RUN] Stories: {len(stories)}, Phrases: {len(phrases)}")
        for s in stories:
            print(f"  story {s['id']}: {len(s['text'])} chars")
        for p in phrases[:3]:
            print(f"  phrase {p['id']}: {p['text']}")
        return

    import edge_tts

    manifest = {"stories": {}, "phrases": {}}
    tasks = []

    for s in stories:
        out = STORIES_DIR / f"{s['id']}.mp3"
        manifest["stories"][s["id"]] = f"./audio/stories/{s['id']}.mp3"
        tasks.append(synth_one(edge_tts, s["text"], args.ko_voice, args.ko_rate, out, args.force, args.dry_run))

    for p in phrases:
        out = PHRASES_DIR / f"{p['id']}.mp3"
        manifest["phrases"][p["id"]] = f"./audio/phrases/{p['id']}.mp3"
        tasks.append(synth_one(edge_tts, p["text"], args.jp_voice, args.jp_rate, out, args.force, args.dry_run))

    results = await asyncio.gather(*tasks)
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    gen = sum(1 for r in results if r == "generated")
    skp = sum(1 for r in results if r == "skipped")
    print(f"Done: {gen} generated, {skp} skipped (total {len(results)}). Manifest: {MANIFEST_PATH}")


def main():
    parser = argparse.ArgumentParser(description="Generate AI MP3 audio for Okayama 2027 Planner")
    parser.add_argument("--ko-voice", default="ko-KR-SunHiNeural")
    parser.add_argument("--jp-voice", default="ja-JP-NanamiNeural")
    parser.add_argument("--ko-rate", default="-4%")
    parser.add_argument("--jp-rate", default="-6%")
    parser.add_argument("--force", action="store_true", help="Overwrite existing MP3 files")
    parser.add_argument("--dry-run", action="store_true", help="Parse and print counts without calling edge-tts")
    args = parser.parse_args()
    asyncio.run(main_async(args))


if __name__ == "__main__":
    main()
