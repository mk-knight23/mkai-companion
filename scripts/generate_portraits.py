#!/usr/bin/env python3
"""
MKAI Companion — generate real AI portraits for the 5 companions.

Waits for the SD1.5 checkpoint download to finish, starts ComfyUI if needed,
generates one consistent portrait per companion (stable seed per character),
and saves them to public/companions/<id>.png so the app shows REAL AI images
instead of SVG placeholders.
"""
import json
import math
import os
import subprocess
import sys
import time
import urllib.parse
import urllib.request

COMFY = "http://127.0.0.1:8188"
COMFY_DIR = os.path.expanduser("~/mkai-tools/ComfyUI")
VENV_PY = os.path.expanduser("~/mkai-tools/comfy-venv/bin/python")
CKPT = os.path.join(COMFY_DIR, "models/checkpoints", "Realistic_Vision_V5.1_fp16-no-ema.safetensors")
VAE = "vae-ft-mse-840000-ema-pruned.safetensors"
OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "companions")
EXPECTED_CKPT_BYTES = 2132625894

COMPANIONS = {
    "scarlett": {
        "prompt": "portrait of a gorgeous 30 year old woman with vivid crimson red hair, emerald green eyes, confident smirk, wearing a black silk robe over red lace lingerie, elegant, bedroom, studio lighting, photorealistic, highly detailed face, masterpiece, best quality",
        "negative": "bad anatomy, extra fingers, deformed, lowres, worst quality, blurry, watermark, text, ugly, disfigured",
    },
    "svetlana": {
        "prompt": "portrait of a beautiful 28 year old woman with long dark chestnut hair, hazel eyes with gold flecks, soft warm smile, wearing an elegant silk slip, candlelight, luxurious bedroom, photorealistic, highly detailed face, masterpiece, best quality",
        "negative": "bad anatomy, extra fingers, deformed, lowres, worst quality, blurry, watermark, text, ugly, disfigured",
    },
    "yuki": {
        "prompt": "portrait of a cute anime girl with neon pink twin pigtails, big violet eyes, cat ear headphones, oversized hoodie, blushing, high quality anime illustration, detailed face, masterpiece, best quality",
        "negative": "bad anatomy, extra fingers, deformed, lowres, worst quality, blurry, watermark, text, ugly, disfigured",
    },
    "nyra": {
        "prompt": "portrait of a beautiful anime catgirl with long silver-white hair, amber cat slit eyes, small cat ears, silver collar with a bell, gentle soft smile, fantasy art, high quality, detailed face, masterpiece, best quality",
        "negative": "bad anatomy, extra fingers, deformed, lowres, worst quality, blurry, watermark, text, ugly, disfigured",
    },
    "hina": {
        "prompt": "portrait of a sweet cute girl with pastel pink side ponytail, big amber eyes, oversized hoodie and thigh-high socks, shy smile, soft lighting, photorealistic, highly detailed face, masterpiece, best quality",
        "negative": "bad anatomy, extra fingers, deformed, lowres, worst quality, blurry, watermark, text, ugly, disfigured",
    },
}


def stable_seed(seed_str):
    h = 7
    for c in seed_str:
        h = (h * 31 + ord(c)) & 0xFFFFFFFF
    return abs(h) % 100_000_000


def post_json(url, data):
    req = urllib.request.Request(url, data=json.dumps(data).encode(), headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode())


def get(url):
    with urllib.request.urlopen(url, timeout=30) as r:
        return r.read()


def build_workflow(cid, prompt, negative):
    seed = stable_seed(cid)
    return {
        "3": {
            "class_type": "KSampler",
            "inputs": {
                "seed": seed,
                "steps": 26,
                "cfg": 7.0,
                "sampler_name": "euler",
                "scheduler": "normal",
                "denoise": 1.0,
                "model": ["4", 0],
                "positive": ["6", 0],
                "negative": ["7", 0],
                "latent_image": ["5", 0],
            },
        },
        "4": {"class_type": "CheckpointLoaderSimple", "inputs": {"ckpt_name": os.path.basename(CKPT)}},
        "5": {"class_type": "EmptyLatentImage", "inputs": {"width": 512, "height": 640, "batch_size": 1}},
        "6": {"class_type": "CLIPTextEncode", "inputs": {"text": prompt, "clip": ["4", 1]}},
        "7": {"class_type": "CLIPTextEncode", "inputs": {"text": negative, "clip": ["4", 1]}},
        "8": {"class_type": "VAEDecode", "inputs": {"samples": ["3", 0], "vae": ["10", 0]}},
        "9": {"class_type": "SaveImage", "inputs": {"filename_prefix": f"mkai-{cid}", "images": ["8", 0]}},
        "10": {"class_type": "VAELoader", "inputs": {"vae_name": VAE}},
    }


def wait_for_checkpoint():
    print("Waiting for the SD1.5 checkpoint download to finish…")
    while True:
        try:
            size = os.path.getsize(CKPT)
        except OSError:
            size = 0
        if size >= EXPECTED_CKPT_BYTES * 0.98:
            print(f"Checkpoint ready ({size / 1e9:.2f} GB).")
            return
        print(f"  checkpoint: {size / 1e6:.0f} MB / {EXPECTED_CKPT_BYTES / 1e6:.0f} MB")
        time.sleep(20)


def ensure_comfyui():
    try:
        get(COMFY + "/system_stats")
        print("ComfyUI already running.")
        return
    except Exception:
        pass
    print("Starting ComfyUI…")
    log = open(os.path.expanduser("/tmp/comfyui.log"), "a")
    subprocess.Popen([VENV_PY, "main.py", "--port", "8188"], cwd=COMFY_DIR, stdout=log, stderr=log)
    for _ in range(90):
        time.sleep(2)
        try:
            get(COMFY + "/system_stats")
            print("ComfyUI is online.")
            return
        except Exception:
            continue
    sys.exit("ComfyUI did not start in time — check /tmp/comfyui.log")


def main():
    wait_for_checkpoint()
    ensure_comfyui()
    os.makedirs(OUT_DIR, exist_ok=True)

    for cid, cfg in COMPANIONS.items():
        print(f"Generating portrait: {cid} …")
        workflow = build_workflow(cid, cfg["prompt"], cfg["negative"])
        try:
            result = post_json(COMFY + "/prompt", {"prompt": workflow, "client_id": f"mkai-portrait-{cid}"})
            prompt_id = result["prompt_id"]
        except Exception as e:
            print(f"  submit failed: {e}")
            continue

        image = None
        for _ in range(120):
            time.sleep(2)
            try:
                hist = json.loads(get(COMFY + f"/history/{prompt_id}").decode())
                outputs = hist.get(prompt_id, {}).get("outputs", {})
                images = outputs.get("9", {}).get("images", [])
                if images:
                    img = images[0]
                    image = get(
                        COMFY
                        + f"/view?filename={urllib.parse.quote(img['filename'])}"
                        + f"&subfolder={urllib.parse.quote(img['subfolder'])}&type={img['type']}"
                    )
                    break
            except Exception:
                continue
        if image:
            out = os.path.join(OUT_DIR, f"{cid}.png")
            with open(out, "wb") as f:
                f.write(image)
            print(f"  saved {out} ({len(image) / 1024:.0f} KB)")
        else:
            print(f"  timed out for {cid}")

    print("Done. Portraits are live at public/companions/*.png")


if __name__ == "__main__":
    main()

