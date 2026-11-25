#!/usr/bin/env bun
/**
 * Ordo Realitas VTT — Cloudflare Quick Tunnel Helper (Cross-Platform Bun)
 * Gera um link HTTPS público temporário (trycloudflare.com) sem abrir portas no roteador.
 */
import { spawn } from "bun";
import { writeFileSync, mkdirSync } from "fs";
import { join, resolve } from "path";

const BASE_DIR = resolve(import.meta.dir, "..");
const DATA_DIR = join(BASE_DIR, "data");
const TUNNEL_FILE = join(DATA_DIR, "tunnel_info.json");
mkdirSync(DATA_DIR, { recursive: true });

function writeTunnelInfo(active, url = null) {
  const info = {
    active,
    url,
    updatedAt: new Date().toISOString().replace("T", " ").slice(0, 19),
    timestamp: Date.now() / 1000,
  };
  writeFileSync(TUNNEL_FILE, JSON.stringify(info, null, 2), "utf-8");
}

const port = process.env.PORT || "8080";
const targetUrl = `http://localhost:${port}`;
console.log(`[TUNNEL] Iniciando Cloudflare Quick Tunnel para ${targetUrl}...`);
writeTunnelInfo(false, null);

let proc;
try {
  proc = spawn(["cloudflared", "tunnel", "--url", targetUrl], {
    stdout: "pipe",
    stderr: "pipe",
  });
} catch (err) {
  console.error("\n❌ 'cloudflared' não foi encontrado no sistema.");
  console.error("   Instale gratuitamente em: https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/");
  process.exit(1);
}

const cleanup = () => {
  console.log("\n[TUNNEL] Encerrando túnel público e limpando status local...");
  writeTunnelInfo(false, null);
  try { proc.kill(); } catch (_) {}
  process.exit(0);
};

process.on("SIGINT", cleanup);
process.on("SIGTERM", cleanup);

const urlRegex = /https:\/\/[a-zA-Z0-9-]+\.trycloudflare\.com/;
let foundUrl = null;

async function watchStream(stream) {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const text = decoder.decode(value, { stream: true });
    if (!foundUrl) {
      const m = text.match(urlRegex);
      if (m) {
        foundUrl = m[0];
        writeTunnelInfo(true, foundUrl);
        console.log("\n============================================================");
        console.log(`🚀 TÚNEL ONLINE ATIVO: ${foundUrl}`);
        console.log(`📋 Copie o link acima (ou pelo topo do Lobby) para seus amigos!`);
        console.log("============================================================\n");
      }
    }
  }
}

await Promise.all([watchStream(proc.stdout), watchStream(proc.stderr)]);
writeTunnelInfo(false, null);
