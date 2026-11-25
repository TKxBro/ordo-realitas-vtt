#!/usr/bin/env python3
import subprocess
import re
import time
import json
import os
import signal
import sys

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")
TUNNEL_FILE = os.path.join(DATA_DIR, "tunnel_info.json")
os.makedirs(DATA_DIR, exist_ok=True)

proc = None

def write_tunnel_info(active, url=None):
    info = {
        "active": active,
        "url": url,
        "updatedAt": time.strftime("%Y-%m-%d %H:%M:%S"),
        "timestamp": time.time()
    }
    with open(TUNNEL_FILE, "w", encoding="utf-8") as f:
        json.dump(info, f, indent=2)
    print(f"[TUNNEL] Status gravado em {TUNNEL_FILE}: active={active}, url={url}")

def cleanup(sig=None, frame=None):
    global proc
    print("\n[TUNNEL] Encerrando Cloudflare Tunnel...")
    write_tunnel_info(False, None)
    if proc:
        try:
            proc.terminate()
            proc.wait(timeout=3)
        except Exception:
            try:
                proc.kill()
            except Exception:
                pass
    sys.exit(0)

signal.signal(signal.SIGINT, cleanup)
signal.signal(signal.SIGTERM, cleanup)

def main():
    global proc
    port = os.environ.get("PORT", "8080")
    target_url = f"http://localhost:{port}"
    print(f"[TUNNEL] Iniciando Cloudflare Quick Tunnel para {target_url}...")
    write_tunnel_info(False, None)

    cmd = ["cloudflared", "tunnel", "--url", target_url]
    proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, bufsize=1)

    url_found = None
    pattern = re.compile(r"https://[a-zA-Z0-9-]+\.trycloudflare\.com")

    for line in proc.stdout:
        line_clean = line.strip()
        m = pattern.search(line_clean)
        if m and not url_found:
            url_found = m.group(0)
            print(f"🚀 [TUNNEL ATIVO] Link Público Gratuito: {url_found}")
            write_tunnel_info(True, url_found)

    print("[TUNNEL] Processo cloudflared finalizado.")
    write_tunnel_info(False, None)

if __name__ == "__main__":
    main()
