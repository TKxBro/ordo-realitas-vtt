import { file } from "bun";
import { existsSync, readFileSync, writeFileSync, mkdirSync, unlinkSync, readdirSync, renameSync, copyFileSync } from "fs";
import { writeFile, rename } from "fs/promises";
import { join, resolve } from "path";

const PORT = parseInt(process.env.PORT || "8080", 10);
const BASE_DIR = resolve(import.meta.dir);
const DATA_DIR = join(BASE_DIR, "data");
const DATA_FILE = join(DATA_DIR, "tabletop_data.json");
const SEED_DATA_FILE = join(DATA_DIR, "tabletop_data.seed.json");
const TUNNEL_INFO_FILE = join(DATA_DIR, "tunnel_info.json");
const PROFILES_DIR = join(DATA_DIR, "profiles");
const UPLOADS_DIR = join(DATA_DIR, "uploads");
const SFX_DIR = join(DATA_DIR, "sfx");

if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
if (!existsSync(PROFILES_DIR)) mkdirSync(PROFILES_DIR, { recursive: true });
if (!existsSync(UPLOADS_DIR)) mkdirSync(UPLOADS_DIR, { recursive: true });
if (!existsSync(SFX_DIR)) mkdirSync(SFX_DIR, { recursive: true });

// In-memory room tracking: campaignId -> Map(clientId -> memberData)
const roomMembers = new Map();
// In-memory ambient audio state: campaignId -> activeAudioPayload
const roomAudioState = new Map();

function getRoomAudioPayload(campId) {
  if (!roomAudioState.has(campId)) return null;
  const st = roomAudioState.get(campId);
  let seekSeconds = 0;
  if (st.startedAt) {
    if (st.isPaused && st.pausedAt) {
      seekSeconds = Math.max(0, Math.floor((st.pausedAt - st.startedAt) / 1000) + (st.startPosition || 0));
    } else {
      seekSeconds = Math.max(0, Math.floor((Date.now() - st.startedAt) / 1000) + (st.startPosition || 0));
    }
  }
  return JSON.stringify({ ...st, seekSeconds });
}

// ============================================================================
// PERSISTÊNCIA ATÔMICA COM CACHE EM MEMÓRIA E DEBOUNCE ASSÍNCRONO
// ============================================================================
let cachedCampaignsData = null;
let saveDebounceTimer = null;
let isWritingCampaignsData = false;
let pendingWriteAfterCurrent = false;

function getCampaignsData() {
  if (cachedCampaignsData) return cachedCampaignsData;
  try {
    if (!existsSync(DATA_FILE) && existsSync(SEED_DATA_FILE)) {
      copyFileSync(SEED_DATA_FILE, DATA_FILE);
      console.log("📦 Dados iniciais semeados a partir de data/tabletop_data.seed.json");
    }
    if (existsSync(DATA_FILE)) {
      cachedCampaignsData = JSON.parse(readFileSync(DATA_FILE, "utf-8"));
      return cachedCampaignsData;
    }
  } catch (err) {
    console.error("Erro ao ler tabletop_data.json:", err);
  }
  cachedCampaignsData = { campaigns: [], characters: {} };
  return cachedCampaignsData;
}

async function flushCampaignsDataAsync() {
  if (!cachedCampaignsData) return;
  if (isWritingCampaignsData) {
    pendingWriteAfterCurrent = true;
    return;
  }
  isWritingCampaignsData = true;
  try {
    const tmpFile = `${DATA_FILE}.tmp`;
    const serialized = JSON.stringify(cachedCampaignsData, null, 2);
    await writeFile(tmpFile, serialized, "utf-8");
    await rename(tmpFile, DATA_FILE);
  } catch (err) {
    console.error("Erro na gravação assíncrona de tabletop_data.json:", err);
  } finally {
    isWritingCampaignsData = false;
    if (pendingWriteAfterCurrent) {
      pendingWriteAfterCurrent = false;
      scheduleCampaignsWrite(150);
    }
  }
}

function scheduleCampaignsWrite(delayMs = 350) {
  if (saveDebounceTimer) clearTimeout(saveDebounceTimer);
  saveDebounceTimer = setTimeout(() => {
    saveDebounceTimer = null;
    flushCampaignsDataAsync();
  }, delayMs);
}

function saveCampaignsData(data, immediate = false) {
  cachedCampaignsData = data;
  if (immediate) {
    if (saveDebounceTimer) {
      clearTimeout(saveDebounceTimer);
      saveDebounceTimer = null;
    }
    try {
      const tmpFile = `${DATA_FILE}.tmp`;
      writeFileSync(tmpFile, JSON.stringify(data, null, 2), "utf-8");
      renameSync(tmpFile, DATA_FILE);
      return true;
    } catch (err) {
      console.error("Erro ao salvar tabletop_data.json:", err);
      return false;
    }
  }
  scheduleCampaignsWrite(350);
  return true;
}

// ============================================================================
// EXTRAÇÃO DE IMAGENS BASE64 PARA ARQUIVOS EM DISCO (/data/uploads/)
// ============================================================================
function sha256Hex(input) {
  const hasher = new Bun.CryptoHasher("sha256");
  hasher.update(String(input));
  return hasher.digest("hex");
}

function saveBase64ImageToDisk(dataUrl) {
  if (typeof dataUrl !== "string" || !dataUrl.startsWith("data:image/")) return dataUrl;
  const match = dataUrl.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/);
  if (!match) return dataUrl;
  let ext = match[1].toLowerCase();
  if (ext === "jpeg") ext = "jpg";
  if (ext === "svg+xml") ext = "svg";
  if (!["webp", "png", "jpg", "gif", "svg"].includes(ext)) ext = "png";
  const b64 = match[2];
  const hash = sha256Hex(b64).slice(0, 20);
  const fileName = `img_${hash}.${ext}`;
  const fullPath = join(UPLOADS_DIR, fileName);
  if (!existsSync(fullPath)) {
    writeFileSync(fullPath, Buffer.from(b64, "base64"));
  }
  return `/data/uploads/${fileName}`;
}

function sanitizeCharacterForStorage(char) {
  if (!char || typeof char !== "object") return char;
  const copy = { ...char };
  const imgKeys = [
    "image",
    "figureImage",
    "sheetPictureURL",
    "sheetPictureHurtURL",
    "sheetPictureDyingURL",
    "sheetPictureDisturbedURL",
    "sheetPictureCrazyURL"
  ];
  for (const k of imgKeys) {
    if (typeof copy[k] === "string" && copy[k].startsWith("data:image/")) {
      copy[k] = saveBase64ImageToDisk(copy[k]);
    }
  }
  return copy;
}

// ============================================================================
// COFRE DE PERFIS PERSISTENTES (ORDO REALITAS PROFILE VAULT)
// ============================================================================
function sanitizeProfileId(rawId) {
  const cleaned = String(rawId || "")
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, "")
    .slice(0, 48);
  return cleaned || ("usr_" + Math.random().toString(36).slice(2, 10));
}

function getProfileFilePath(profileId) {
  return join(PROFILES_DIR, `${sanitizeProfileId(profileId)}.json`);
}

function generateRecoveryKey() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const seg = () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  return `ORDO-${seg()}-${seg()}`;
}

function readProfileRecord(profileId) {
  const fp = getProfileFilePath(profileId);
  if (!existsSync(fp)) return null;
  try {
    return JSON.parse(readFileSync(fp, "utf-8"));
  } catch (err) {
    console.error(`Erro ao ler perfil ${profileId}:`, err);
    return null;
  }
}

function writeProfileRecord(record) {
  if (!record || !record.profile || !record.profile.id) return false;
  const pid = sanitizeProfileId(record.profile.id);
  record.profile.id = pid;
  if (typeof record.profile.avatar === "string" && record.profile.avatar.startsWith("data:image/")) {
    record.profile.avatar = saveBase64ImageToDisk(record.profile.avatar);
  }
  if (Array.isArray(record.characters)) {
    record.characters = record.characters.map(c => {
      const cleaned = sanitizeCharacterForStorage(c);
      if (cleaned) cleaned.ownerProfileId = pid;
      return cleaned;
    });
  }
  record.updatedAt = new Date().toISOString();

  const fp = getProfileFilePath(pid);
  const tmp = `${fp}.tmp`;
  const bak = `${fp}.bak`;
  try {
    if (existsSync(fp)) {
      try { copyFileSync(fp, bak); } catch (_) {}
    }
    writeFileSync(tmp, JSON.stringify(record, null, 2), "utf-8");
    renameSync(tmp, fp);
    return true;
  } catch (err) {
    console.error(`Erro ao gravar cofre do perfil ${pid}:`, err);
    return false;
  }
}

function listPublicProfiles() {
  try {
    const files = readdirSync(PROFILES_DIR).filter(f => f.endsWith(".json") && !f.startsWith("_"));
    const items = [];
    for (const f of files) {
      try {
        const rec = JSON.parse(readFileSync(join(PROFILES_DIR, f), "utf-8"));
        if (!rec || !rec.profile || !rec.profile.id) continue;
        const chars = Array.isArray(rec.characters) ? rec.characters : [];
        const camps = Array.isArray(rec.campaigns) ? rec.campaigns : [];
        const gmCount = camps.filter(c => c && (c.gm_id === rec.profile.id || c.creatorId === rec.profile.id)).length;
        items.push({
          id: rec.profile.id,
          codename: rec.profile.codename || "Investigador",
          rank: rec.profile.rank || "Investigador // NEX 5%",
          avatar: rec.profile.avatar || "assets/thumbnails/arthur_cervero.webp",
          hasPin: Boolean(rec.pinHash),
          agentsCount: chars.length,
          campaignsCount: gmCount,
          updatedAt: rec.updatedAt || rec.createdAt || null
        });
      } catch (_) {}
    }
    items.sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));
    return items;
  } catch (_) {
    return [];
  }
}

function mergeTabletopLiveCharactersIntoProfile(record) {
  if (!record || !Array.isArray(record.characters)) return record;
  const tableData = getCampaignsData();
  const liveChars = tableData.characters || {};
  record.characters = record.characters.map(ch => {
    if (ch && ch.id && liveChars[ch.id]) {
      return { ...ch, ...liveChars[ch.id], ownerProfileId: record.profile.id };
    }
    return ch;
  });
  return record;
}

function syncProfileCharactersIntoTabletop(record) {
  if (!record || !Array.isArray(record.characters) || record.characters.length === 0) return;
  const data = getCampaignsData();
  data.characters = data.characters || {};
  let touched = false;
  for (const ch of record.characters) {
    if (ch && ch.id) {
      data.characters[ch.id] = { ...(data.characters[ch.id] || {}), ...ch, ownerProfileId: record.profile.id };
      touched = true;
    }
  }
  if (touched) saveCampaignsData(data);
}

function syncCharacterIntoOwnerProfile(charId, updatedChar) {
  if (!charId || !updatedChar) return;
  const ownerId = updatedChar.ownerProfileId;
  if (ownerId) {
    const rec = readProfileRecord(ownerId);
    if (rec && Array.isArray(rec.characters)) {
      const idx = rec.characters.findIndex(c => c && c.id === charId);
      if (idx !== -1) {
        rec.characters[idx] = { ...rec.characters[idx], ...updatedChar, ownerProfileId: ownerId };
        writeProfileRecord(rec);
        return;
      }
    }
  }
  // Fallback: procura em perfis caso ownerProfileId ainda não tenha sido vinculado
  try {
    const files = readdirSync(PROFILES_DIR).filter(f => f.endsWith(".json") && !f.startsWith("_"));
    for (const f of files) {
      const rec = JSON.parse(readFileSync(join(PROFILES_DIR, f), "utf-8"));
      if (rec && Array.isArray(rec.characters)) {
        const idx = rec.characters.findIndex(c => c && c.id === charId);
        if (idx !== -1) {
          rec.characters[idx] = { ...rec.characters[idx], ...updatedChar, ownerProfileId: rec.profile.id };
          writeProfileRecord(rec);
          break;
        }
      }
    }
  } catch (_) {}
}

function getTunnelInfo() {
  try {
    if (existsSync(TUNNEL_INFO_FILE)) {
      return JSON.parse(readFileSync(TUNNEL_INFO_FILE, "utf-8"));
    }
  } catch (_) {}
  return { active: false, url: null, startedAt: null };
}

console.log(`👁️ Iniciando Ordo Realitas Tactical Server em http://0.0.0.0:${PORT}`);

const server = Bun.serve({
  port: PORT,
  fetch(req, server) {
    const url = new URL(req.url);
    const pathname = url.pathname;

    // 1. WebSocket Upgrade on /ws or upgrade header
    if (pathname === "/ws" || req.headers.get("upgrade")?.toLowerCase() === "websocket") {
      const clientId = crypto.randomUUID();
      const success = server.upgrade(req, {
        data: {
          id: clientId,
          campaignId: null,
          userId: null,
          userName: null,
          characterId: null,
          isGM: false,
          // Conexão feita direto na máquina do servidor (sem passar pelo túnel Cloudflare)
          isHostMachine: !req.headers.get("cf-connecting-ip"),
          joinedAt: Date.now()
        }
      });
      if (success) return undefined;
      return new Response("WebSocket Upgrade Failed", { status: 400 });
    }

    // CORS Headers for API
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (req.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    // 2. REST API Endpoints
    // GET /api/status
    if (pathname === "/api/status") {
      const tunnel = getTunnelInfo();
      let totalConnected = 0;
      for (const m of roomMembers.values()) totalConnected += m.size;
      return Response.json({
        status: "online",
        port: PORT,
        uptime: process.uptime(),
        connectedClients: totalConnected,
        activeRooms: roomMembers.size,
        tunnel
      }, { headers: corsHeaders });
    }

    // GET /api/rooms (Diagnóstico em tempo real das salas ativas)
    if (pathname === "/api/rooms") {
      const rooms = {};
      for (const [rId, rMap] of roomMembers.entries()) {
        rooms[rId] = [...rMap.values()].map(m => ({
          clientId: m.id,
          userId: m.userId,
          userName: m.userName,
          characterId: m.characterId,
          isGM: m.isGM,
          isCamOn: m.isCamOn,
          isMicOn: m.isMicOn
        }));
      }
      return Response.json(rooms, { headers: corsHeaders });
    }

    // GET /api/tunnel
    if (pathname === "/api/tunnel") {
      return Response.json(getTunnelInfo(), { headers: corsHeaders });
    }

    // =========================================================================
    // API DO COFRE DE PERFIS PERSISTENTES (/api/profiles/* & /api/upload_image)
    // =========================================================================
    if (pathname === "/api/upload_image" && req.method === "POST") {
      return req.json().then(body => {
        const raw = body?.dataUrl || body?.image || "";
        if (!raw || typeof raw !== "string" || !raw.startsWith("data:image/")) {
          return Response.json({ success: false, error: "Imagem base64 inválida." }, { status: 400, headers: corsHeaders });
        }
        const urlPath = saveBase64ImageToDisk(raw);
        return Response.json({ success: true, url: urlPath }, { headers: corsHeaders });
      }).catch(err => Response.json({ success: false, error: String(err) }, { status: 400, headers: corsHeaders }));
    }

    if (pathname === "/api/profiles" && req.method === "GET") {
      return Response.json({ success: true, profiles: listPublicProfiles() }, { headers: corsHeaders });
    }

    if (pathname === "/api/profiles/register" && req.method === "POST") {
      return req.json().then(body => {
        const rawProfile = body?.profile || {};
        const codename = String(rawProfile.codename || body?.codename || "").trim() || "Investigador";
        const rank = String(rawProfile.rank || body?.rank || "Investigador // NEX 5%").trim();
        const avatar = rawProfile.avatar || body?.avatar || "assets/thumbnails/arthur_cervero.webp";
        const requestedId = sanitizeProfileId(rawProfile.id || body?.id || ("usr_" + Math.random().toString(36).slice(2, 9)));
        const existing = readProfileRecord(requestedId);

        // Se já existir com PIN e o cliente não tiver o sessionToken válido, gera novo ID único para evitar colisão
        let finalId = requestedId;
        if (existing && existing.pinHash) {
          const tok = String(body?.sessionToken || "");
          if (!tok || existing.sessionToken !== tok) {
            finalId = "usr_" + Math.random().toString(36).slice(2, 9);
          }
        }

        const rawPin = String(body?.pin || "").trim();
        const pinHash = rawPin.length >= 3 ? sha256Hex(`ordo_pin::${finalId}::${rawPin}`) : null;
        const recoveryKey = existing?.recoveryKey || generateRecoveryKey();
        const sessionToken = existing?.sessionToken || crypto.randomUUID();

        const record = {
          version: 1,
          createdAt: existing?.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          pinHash,
          recoveryKeyHash: sha256Hex(`ordo_rec::${recoveryKey.toUpperCase()}`),
          recoveryKeyHint: recoveryKey,
          sessionToken,
          profile: {
            id: finalId,
            codename,
            rank,
            avatar
          },
          characters: Array.isArray(body?.characters) ? body.characters : (existing?.characters || []),
          campaigns: Array.isArray(body?.campaigns) ? body.campaigns : (existing?.campaigns || [])
        };

        writeProfileRecord(record);
        syncProfileCharactersIntoTabletop(record);

        return Response.json({
          success: true,
          profile: { ...record.profile, hasPin: Boolean(record.pinHash) },
          characters: record.characters,
          campaigns: record.campaigns,
          sessionToken: record.sessionToken,
          recoveryKey,
          updatedAt: record.updatedAt
        }, { headers: corsHeaders });
      }).catch(err => Response.json({ success: false, error: String(err) }, { status: 400, headers: corsHeaders }));
    }

    if (pathname === "/api/profiles/login" && req.method === "POST") {
      return req.json().then(body => {
        const pid = sanitizeProfileId(body?.profileId || body?.id || "");
        const rec = readProfileRecord(pid);
        if (!rec) {
          return Response.json({ success: false, error: "Perfil não encontrado no servidor." }, { status: 404, headers: corsHeaders });
        }

        if (rec.pinHash) {
          const providedToken = String(body?.sessionToken || "").trim();
          const providedPin = String(body?.pin || "").trim();
          const providedRecovery = String(body?.recoveryKey || "").trim().toUpperCase();

          const tokenOk = providedToken && rec.sessionToken && providedToken === rec.sessionToken;
          const pinOk = providedPin && sha256Hex(`ordo_pin::${pid}::${providedPin}`) === rec.pinHash;
          const recOk = providedRecovery && (
            (rec.recoveryKeyHash && sha256Hex(`ordo_rec::${providedRecovery}`) === rec.recoveryKeyHash) ||
            (rec.recoveryKeyHint && providedRecovery === String(rec.recoveryKeyHint).toUpperCase())
          );

          if (!tokenOk && !pinOk && !recOk) {
            return Response.json({
              success: false,
              requiresPin: true,
              error: "PIN ou Chave de Recuperação incorretos para este perfil."
            }, { status: 401, headers: corsHeaders });
          }
        }

        if (!rec.sessionToken) {
          rec.sessionToken = crypto.randomUUID();
        }
        mergeTabletopLiveCharactersIntoProfile(rec);
        writeProfileRecord(rec);

        return Response.json({
          success: true,
          profile: { ...rec.profile, hasPin: Boolean(rec.pinHash) },
          characters: rec.characters || [],
          campaigns: rec.campaigns || [],
          sessionToken: rec.sessionToken,
          recoveryKey: rec.recoveryKeyHint || null,
          updatedAt: rec.updatedAt
        }, { headers: corsHeaders });
      }).catch(err => Response.json({ success: false, error: String(err) }, { status: 400, headers: corsHeaders }));
    }

    if (pathname === "/api/profiles/sync" && req.method === "POST") {
      return req.json().then(body => {
        const rawProf = body?.profile;
        if (!rawProf || !rawProf.id) {
          return Response.json({ success: false, error: "Dados de perfil ausentes." }, { status: 400, headers: corsHeaders });
        }
        const pid = sanitizeProfileId(rawProf.id);
        let rec = readProfileRecord(pid);

        if (rec && rec.pinHash) {
          const providedToken = String(body?.sessionToken || "").trim();
          const providedPin = String(body?.pin || "").trim();
          const tokenOk = providedToken && rec.sessionToken === providedToken;
          const pinOk = providedPin && sha256Hex(`ordo_pin::${pid}::${providedPin}`) === rec.pinHash;
          if (!tokenOk && !pinOk) {
            return Response.json({ success: false, requiresPin: true, error: "Sessão expirada ou PIN inválido para sincronizar este perfil." }, { status: 401, headers: corsHeaders });
          }
        }

        const recoveryKey = rec?.recoveryKeyHint || generateRecoveryKey();
        const sessionToken = rec?.sessionToken || crypto.randomUUID();
        let nextPinHash = rec?.pinHash || null;
        if (body?.newPin !== undefined) {
          const np = String(body.newPin || "").trim();
          nextPinHash = np.length >= 3 ? sha256Hex(`ordo_pin::${pid}::${np}`) : null;
        }

        rec = {
          version: 1,
          createdAt: rec?.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          pinHash: nextPinHash,
          recoveryKeyHash: rec?.recoveryKeyHash || sha256Hex(`ordo_rec::${recoveryKey.toUpperCase()}`),
          recoveryKeyHint: recoveryKey,
          sessionToken,
          profile: {
            id: pid,
            codename: String(rawProf.codename || "Investigador").trim(),
            rank: String(rawProf.rank || "Investigador // NEX 5%").trim(),
            avatar: rawProf.avatar || "assets/thumbnails/arthur_cervero.webp"
          },
          characters: Array.isArray(body?.characters) ? body.characters : (rec?.characters || []),
          campaigns: Array.isArray(body?.campaigns) ? body.campaigns : (rec?.campaigns || [])
        };

        writeProfileRecord(rec);
        syncProfileCharactersIntoTabletop(rec);

        return Response.json({
          success: true,
          profile: { ...rec.profile, hasPin: Boolean(rec.pinHash) },
          characters: rec.characters,
          sessionToken: rec.sessionToken,
          recoveryKey: rec.recoveryKeyHint,
          updatedAt: rec.updatedAt
        }, { headers: corsHeaders });
      }).catch(err => Response.json({ success: false, error: String(err) }, { status: 400, headers: corsHeaders }));
    }

    // GET /api/campaigns
    if (pathname === "/api/campaigns" && req.method === "GET") {
      const data = getCampaignsData();
      return Response.json(data.campaigns || [], { headers: corsHeaders });
    }

    // POST /api/campaigns (Create new campaign)
    if (pathname === "/api/campaigns" && req.method === "POST") {
      return req.json().then(body => {
        const data = getCampaignsData();
        const campId = body.id || ("camp_" + Date.now());
        const code = (body.code || "ORD-" + Math.floor(100 + Math.random() * 900)).toUpperCase();
        const newCamp = {
          id: campId,
          code: code,
          name: body.title || body.name || "Nova Investigação",
          title: body.title || body.name || "Nova Investigação",
          description: body.description || "Operação Confidencial da Ordo Realitas",
          creatorId: body.creatorId || "master",
          creatorName: body.creatorName || "Mestre",
          gm_id: body.creatorId || "master",
          active_scenario_id: body.active_scenario_id || "chale_carpazinha",
          active_scenario_title: body.active_scenario_title || "Chalé de Carpazinha (Interior)",
          game_mode: body.game_mode || "comum",
          created_at: new Date().toISOString(),
          scenarios: [
            {
              id: "chale_carpazinha",
              title: "Chalé de Carpazinha (Interior)",
              map_image: "assets/maps/mansao_interior.webp",
              grid_size: 64,
              width: 1024,
              height: 1024,
              player_spawn: { x: 160, y: 736 },
              fog_enabled: true
            }
          ],
          players: body.characterId ? [body.characterId] : []
        };
        data.campaigns = data.campaigns || [];
        const existingIdx = data.campaigns.findIndex(c => c.id === campId || (c.code && c.code.toUpperCase() === code));
        if (existingIdx !== -1) {
          data.campaigns[existingIdx] = { ...data.campaigns[existingIdx], ...newCamp };
        } else {
          data.campaigns.push(newCamp);
        }
        saveCampaignsData(data);
        return Response.json({ success: true, campaign: newCamp }, { headers: corsHeaders });
      }).catch(err => {
        return Response.json({ success: false, error: String(err) }, { status: 400, headers: corsHeaders });
      });
    }

    // POST /api/join_campaign (Validate code and return campaign)
    if (pathname === "/api/join_campaign" && req.method === "POST") {
      return req.json().then(body => {
        const queryCode = (body.code || "").trim().toUpperCase();
        const campId = body.campaignId || body.id || "";
        const data = getCampaignsData();
        const found = (data.campaigns || []).find(c => 
          (queryCode && c.code && c.code.toUpperCase() === queryCode) ||
          (campId && c.id === campId) ||
          c.id === body.code
        );
        if (!found) {
          return Response.json({ success: false, error: "Campanha não encontrada para o código informado." }, { status: 404, headers: corsHeaders });
        }

        // If player character provided, bind permanently to campaign
        if (body.character && body.character.id) {
          const cleaned = sanitizeCharacterForStorage(body.character);
          if (body.userId && !cleaned.ownerProfileId) cleaned.ownerProfileId = sanitizeProfileId(body.userId);
          data.characters = data.characters || {};
          data.characters[cleaned.id] = cleaned;
          if (!found.players) found.players = [];
          if (!found.players.includes(cleaned.id)) {
            found.players.push(cleaned.id);
          }
          saveCampaignsData(data, true);
          syncCharacterIntoOwnerProfile(cleaned.id, cleaned);
        }

        return Response.json({ success: true, campaign: found }, { headers: corsHeaders });
      }).catch(err => {
        return Response.json({ success: false, error: String(err) }, { status: 400, headers: corsHeaders });
      });
    }

    // POST /api/save_character (Persist user character to shared campaign data)
    if (pathname === "/api/save_character" && req.method === "POST") {
      return req.json().then(body => {
        const rawChar = body.character;
        if (!rawChar || !rawChar.id) {
          return Response.json({ success: false, error: "Objeto de personagem inválido." }, { status: 400, headers: corsHeaders });
        }
        const char = sanitizeCharacterForStorage(rawChar);
        const data = getCampaignsData();
        data.characters = data.characters || {};
        data.characters[char.id] = char;
        if (body.campaignId) {
          const camp = (data.campaigns || []).find(c => c.id === body.campaignId);
          if (camp) {
            camp.players = camp.players || [];
            if (!camp.players.includes(char.id)) camp.players.push(char.id);
          }
        }
        saveCampaignsData(data, true);
        syncCharacterIntoOwnerProfile(char.id, char);
        return Response.json({ success: true, character: char }, { headers: corsHeaders });
      }).catch(err => {
        return Response.json({ success: false, error: String(err) }, { status: 400, headers: corsHeaders });
      });
    }

    // POST /api/cris/fetch-url (Puxa ficha pública do crisordemparanormal.com via Firestore REST API)
    if (pathname === "/api/cris/fetch-url" && req.method === "POST") {
      return req.json().then(async body => {
        const input = String(body?.urlOrId || "").trim();
        if (!input) {
          return Response.json({ success: false, error: "Informe o link ou ID da ficha do C.R.I.S." }, { status: 400, headers: corsHeaders });
        }

        // Extrai ID de URLs como https://crisordemparanormal.com/agente/<ID> ou /agente/stream/<ID>
        let docId = input;
        const urlMatch = input.match(/\/agente\/(?:[^/]+\/)*([A-Za-z0-9_-]{6,})/);
        if (urlMatch && urlMatch[1]) {
          docId = urlMatch[1];
        } else if (input.includes("/")) {
          const parts = input.split(/[/?#]/).filter(Boolean);
          docId = parts[parts.length - 1] || input;
        }
        docId = docId.replace(/[^A-Za-z0-9_-]/g, "");

        if (!docId || docId.length < 6) {
          return Response.json({ success: false, error: "ID de agente inválido. Use um link como https://crisordemparanormal.com/agente/..." }, { status: 400, headers: corsHeaders });
        }

        const firestoreUrl = `https://firestore.googleapis.com/v1/projects/cris-ordem-paranormal/databases/(default)/documents/characters/${encodeURIComponent(docId)}`;
        const fsResp = await fetch(firestoreUrl, {
          headers: { "Accept": "application/json" }
        });

        if (fsResp.status === 403 || fsResp.status === 401) {
          return Response.json({
            success: false,
            requiresBookmarklet: true,
            error: "Esta ficha no C.R.I.S é privada ou exige sessão autenticada. Use o Bookmarklet de 1 clique na aba do C.R.I.S para exportar o JSON!"
          }, { status: 403, headers: corsHeaders });
        }

        if (fsResp.status === 404) {
          return Response.json({
            success: false,
            error: "Ficha não encontrada no C.R.I.S. Verifique se o link ou ID está correto."
          }, { status: 404, headers: corsHeaders });
        }

        if (!fsResp.ok) {
          return Response.json({
            success: false,
            error: `Erro ao consultar o C.R.I.S (HTTP ${fsResp.status}). Tente exportar via Bookmarklet.`
          }, { status: 502, headers: corsHeaders });
        }

        const fsDoc = await fsResp.json();
        const parseFsVal = (val) => {
          if (!val || typeof val !== "object") return null;
          if ("nullValue" in val) return null;
          if ("booleanValue" in val) return Boolean(val.booleanValue);
          if ("integerValue" in val) return parseInt(val.integerValue, 10);
          if ("doubleValue" in val) return Number(val.doubleValue);
          if ("stringValue" in val) return String(val.stringValue);
          if ("timestampValue" in val) return String(val.timestampValue);
          if ("arrayValue" in val) {
            const arr = val.arrayValue?.values || [];
            return arr.map(parseFsVal);
          }
          if ("mapValue" in val) {
            const out = {};
            const fields = val.mapValue?.fields || {};
            for (const [k, v] of Object.entries(fields)) {
              out[k] = parseFsVal(v);
            }
            return out;
          }
          return null;
        };

        const rawCharacter = parseFsVal({ mapValue: { fields: fsDoc.fields || {} } }) || {};
        rawCharacter.id = rawCharacter.id || docId;
        rawCharacter.crisOriginalId = docId;

        return Response.json({ success: true, rawCharacter }, { headers: corsHeaders });
      }).catch(err => {
        return Response.json({ success: false, error: `Falha ao importar do C.R.I.S: ${err.message || err}` }, { status: 500, headers: corsHeaders });
      });
    }

    // POST /api/delete_campaign
    if (pathname === "/api/delete_campaign" && req.method === "POST") {
      return req.json().then(body => {
        const campId = body.campaignId;
        if (!campId) {
          return Response.json({ success: false, error: "ID de campanha ausente." }, { status: 400, headers: corsHeaders });
        }
        const data = getCampaignsData();
        data.campaigns = (data.campaigns || []).filter(c => c.id !== campId && c.code !== campId);
        saveCampaignsData(data);
        return Response.json({ success: true, campaignId: campId }, { headers: corsHeaders });
      }).catch(err => {
        return Response.json({ success: false, error: String(err) }, { status: 400, headers: corsHeaders });
      });
    }

    // SFX Helper: Resolve Freesound links & download remote audio locally for zero-latency, CORS-free playback
    async function resolveAndStoreSfxAudio(rawUrl, soundId) {
      let finalAudioUrl = rawUrl;
      let detectedTitle = null;

      if (rawUrl && typeof rawUrl === "string" && rawUrl.includes("freesound.org")) {
        try {
          console.log(`[SFX Freesound] Resolving: ${rawUrl}`);
          const pageRes = await fetch(rawUrl, {
            headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36" }
          });
          if (pageRes.ok) {
            const html = await pageRes.text();
            const staticMatch = html.match(/data-static-file-url=["']([^"']+)["']/i);
            const mp3Match = html.match(/data-mp3=["']([^"']+)["']/i);
            const streamMatch = html.match(/twitter:player:stream["']\s+content=["']([^"']+)["']/i);
            const titleMatch = html.match(/<meta\s+property=["']og:audio:title["']\s+content=["']([^"']+)["']/i) 
                            || html.match(/<meta\s+name=["']twitter:title["']\s+content=["']([^"']+)["']/i)
                            || html.match(/<title>([^<]+)<\/title>/i);
            
            if (titleMatch && titleMatch[1]) {
              detectedTitle = titleMatch[1].replace(/\s*\|\s*Freesound.*$/i, "").trim();
            }

            const candidate = (staticMatch && staticMatch[1]) || (mp3Match && mp3Match[1]) || (streamMatch && streamMatch[1]);
            if (candidate) {
              finalAudioUrl = candidate;
              console.log(`[SFX Freesound] Extracted audio URL: ${candidate}`);
            }
          }
        } catch (e) {
          console.warn("[SFX Freesound Resolve Error]", e);
        }
      }

      // Se for URL remota (http/https), faz download local para data/sfx/ para evitar CORS e falhas
      if (finalAudioUrl && typeof finalAudioUrl === "string" && (finalAudioUrl.startsWith("http://") || finalAudioUrl.startsWith("https://"))) {
        try {
          console.log(`[SFX Download] Downloading remote audio: ${finalAudioUrl}`);
          const audioRes = await fetch(finalAudioUrl, {
            headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" }
          });
          if (audioRes.ok) {
            const sfxDir = join(BASE_DIR, "data", "sfx");
            if (!existsSync(sfxDir)) mkdirSync(sfxDir, { recursive: true });

            let ext = ".mp3";
            const lower = finalAudioUrl.toLowerCase();
            if (lower.includes(".wav")) ext = ".wav";
            else if (lower.includes(".ogg")) ext = ".ogg";
            else if (lower.includes(".webm")) ext = ".webm";

            const fileName = `${soundId}${ext}`;
            const filePath = join(sfxDir, fileName);
            const arrayBuf = await audioRes.arrayBuffer();
            writeFileSync(filePath, Buffer.from(arrayBuf));
            console.log(`[SFX Download Success] Saved ${arrayBuf.byteLength} bytes to ${fileName}`);
            return { localUrl: `/data/sfx/${fileName}`, fileName, detectedTitle };
          }
        } catch (err) {
          console.warn("[SFX Remote Download Failed, using fallback URL]", err);
        }
      }

      return { localUrl: finalAudioUrl, fileName: null, detectedTitle };
    }

    // GET /api/sfx (List custom sound effects)
    if (pathname === "/api/sfx" && req.method === "GET") {
      const sfxFile = join(BASE_DIR, "data", "sfx_custom.json");
      let list = [];
      try {
        if (existsSync(sfxFile)) {
          list = JSON.parse(readFileSync(sfxFile, "utf-8"));
        }
      } catch (_) {}
      return Response.json(list, { headers: corsHeaders });
    }

    // GET /api/sfx/categories (List categories)
    if (pathname === "/api/sfx/categories" && req.method === "GET") {
      const catFile = join(BASE_DIR, "data", "sfx_categories.json");
      const defaultCats = [
        { id: "paranormal", name: "🩸 Outro Lado" },
        { id: "tension", name: "🏚️ Tensão & Ambiente" },
        { id: "combat", name: "⚔️ Combate" },
        { id: "custom", name: "📁 Geral / Outros" }
      ];
      let storedCats = [];
      try {
        if (existsSync(catFile)) {
          storedCats = JSON.parse(readFileSync(catFile, "utf-8"));
        }
      } catch (_) {}

      // Combina defaults com categorias customizadas criadas pelo mestre
      const allCats = [...defaultCats];
      for (const sc of storedCats) {
        if (!allCats.some(c => c.id === sc.id)) {
          allCats.push(sc);
        }
      }
      return Response.json(allCats, { headers: corsHeaders });
    }

    // POST /api/sfx/categories (Create new category)
    if (pathname === "/api/sfx/categories" && req.method === "POST") {
      return (async () => {
        try {
          const body = await req.json();
          const rawName = String(body.name || "").trim();
          if (!rawName) {
            return Response.json({ success: false, error: "Nome da categoria obrigatório." }, { status: 400, headers: corsHeaders });
          }

          const catId = body.id || ("cat_" + rawName.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "_").slice(0, 20));
          const catIcon = String(body.icon || "🏷️").trim();
          const newCategory = { id: catId, name: `${catIcon} ${rawName.replace(/^[^\w\s]+\s*/, "")}`.trim() };

          const catFile = join(BASE_DIR, "data", "sfx_categories.json");
          let storedCats = [];
          try {
            if (existsSync(catFile)) storedCats = JSON.parse(readFileSync(catFile, "utf-8"));
          } catch (_) {}

          if (!storedCats.some(c => c.id === catId)) {
            storedCats.push(newCategory);
            writeFileSync(catFile, JSON.stringify(storedCats, null, 2));
          }

          return Response.json({ success: true, category: newCategory }, { headers: corsHeaders });
        } catch (err) {
          return Response.json({ success: false, error: String(err) }, { status: 500, headers: corsHeaders });
        }
      })();
    }

    // POST /api/sfx/upload (Upload or save custom SFX)
    if (pathname === "/api/sfx/upload" && req.method === "POST") {
      return (async () => {
        try {
          const contentType = req.headers.get("content-type") || "";
          let item = null;

          if (contentType.includes("multipart/form-data")) {
            const formData = await req.formData();
            const audioFile = formData.get("audio");
            const existingId = String(formData.get("id") || "").trim();
            const id = existingId || ("sfx_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6));
            let name = String(formData.get("name") || "Novo SFX").trim();
            const category = String(formData.get("category") || "custom").trim();
            const icon = String(formData.get("icon") || "🔊").trim();
            const hotkey = String(formData.get("hotkey") || "").trim().toUpperCase();
            const volume = parseFloat(formData.get("volume") || "1.0");
            const listenMode = String(formData.get("listenMode") || "general").trim() === "listen" ? "listen" : "general";
            const listenDt = Math.max(1, Math.min(99, parseInt(formData.get("listenDt") || "15", 10) || 15));

            if (!audioFile || typeof audioFile.arrayBuffer !== "function") {
              return Response.json({ success: false, error: "Arquivo de áudio não enviado." }, { status: 400, headers: corsHeaders });
            }

            let ext = ".mp3";
            const originalName = audioFile.name || "";
            if (originalName.endsWith(".wav")) ext = ".wav";
            else if (originalName.endsWith(".ogg")) ext = ".ogg";
            else if (originalName.endsWith(".webm")) ext = ".webm";

            const fileName = `${id}${ext}`;
            const sfxDir = join(BASE_DIR, "data", "sfx");
            if (!existsSync(sfxDir)) mkdirSync(sfxDir, { recursive: true });
            const filePath = join(sfxDir, fileName);

            const buffer = Buffer.from(await audioFile.arrayBuffer());
            writeFileSync(filePath, buffer);

            item = {
              id,
              name,
              category,
              icon,
              hotkey,
              volume: isNaN(volume) ? 1.0 : volume,
              listenMode,
              listenDt,
              url: `/data/sfx/${fileName}`,
              fileName,
              createdAt: Date.now()
            };
          } else {
            const body = await req.json();
            const id = body.id || ("sfx_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6));
            let rawUrl = body.url;

            if (body.base64) {
              const sfxDir = join(BASE_DIR, "data", "sfx");
              if (!existsSync(sfxDir)) mkdirSync(sfxDir, { recursive: true });
              const ext = body.ext || ".mp3";
              const fileName = `${id}${ext}`;
              const filePath = join(sfxDir, fileName);
              const b64Data = body.base64.replace(/^data:audio\/[a-z0-9]+;base64,/, "");
              writeFileSync(filePath, Buffer.from(b64Data, "base64"));
              rawUrl = `/data/sfx/${fileName}`;
            }

            if (!rawUrl) {
              return Response.json({ success: false, error: "URL ou arquivo de áudio necessário." }, { status: 400, headers: corsHeaders });
            }

            // Resolve links remotos (Freesound, CDN, etc.) e faz download local
            const resolved = await resolveAndStoreSfxAudio(rawUrl, id);
            let soundName = (body.name || "").trim();
            if (!soundName && resolved.detectedTitle) {
              soundName = resolved.detectedTitle;
            }
            if (!soundName) soundName = "Novo SFX";

            const listenMode = body.listenMode === "listen" ? "listen" : "general";
            const listenDt = Math.max(1, Math.min(99, parseInt(body.listenDt ?? 15, 10) || 15));

            item = {
              id,
              name: soundName,
              category: body.category || "custom",
              icon: body.icon || "🔊",
              hotkey: (body.hotkey || "").toUpperCase(),
              volume: typeof body.volume === "number" ? body.volume : 1.0,
              listenMode,
              listenDt,
              url: resolved.localUrl,
              fileName: resolved.fileName || null,
              createdAt: Date.now()
            };
          }

          const sfxFile = join(BASE_DIR, "data", "sfx_custom.json");
          let list = [];
          try {
            if (existsSync(sfxFile)) list = JSON.parse(readFileSync(sfxFile, "utf-8"));
          } catch (_) {}

          list = list.filter(s => s && s.id !== item.id);
          list.push(item);
          writeFileSync(sfxFile, JSON.stringify(list, null, 2));

          return Response.json({ success: true, sfx: item }, { headers: corsHeaders });
        } catch (err) {
          return Response.json({ success: false, error: String(err) }, { status: 500, headers: corsHeaders });
        }
      })();
    }

    // POST /api/sfx/edit (Edit existing custom SFX metadata or replace audio)
    if (pathname === "/api/sfx/edit" && req.method === "POST") {
      return (async () => {
        try {
          const contentType = req.headers.get("content-type") || "";
          const sfxFile = join(BASE_DIR, "data", "sfx_custom.json");
          let list = [];
          try {
            if (existsSync(sfxFile)) list = JSON.parse(readFileSync(sfxFile, "utf-8"));
          } catch (_) {}

          let id = "";
          let name = "";
          let category = "";
          let icon = "";
          let hotkey = "";
          let volume = 1.0;
          let listenMode = null;
          let listenDt = null;
          let newUrl = "";
          let audioFile = null;

          if (contentType.includes("multipart/form-data")) {
            const formData = await req.formData();
            id = String(formData.get("id") || "").trim();
            name = String(formData.get("name") || "").trim();
            category = String(formData.get("category") || "").trim();
            icon = String(formData.get("icon") || "").trim();
            hotkey = String(formData.get("hotkey") || "").trim().toUpperCase();
            volume = parseFloat(formData.get("volume") || "1.0");
            if (formData.has("listenMode")) {
              listenMode = String(formData.get("listenMode") || "").trim() === "listen" ? "listen" : "general";
            }
            if (formData.has("listenDt")) {
              listenDt = Math.max(1, Math.min(99, parseInt(formData.get("listenDt") || "15", 10) || 15));
            }
            audioFile = formData.get("audio");
          } else {
            const body = await req.json();
            id = String(body.id || "").trim();
            name = String(body.name || "").trim();
            category = String(body.category || "").trim();
            icon = String(body.icon || "").trim();
            hotkey = String(body.hotkey || "").trim().toUpperCase();
            volume = typeof body.volume === "number" ? body.volume : 1.0;
            if (body.listenMode !== undefined) {
              listenMode = body.listenMode === "listen" ? "listen" : "general";
            }
            if (body.listenDt !== undefined) {
              listenDt = Math.max(1, Math.min(99, parseInt(body.listenDt, 10) || 15));
            }
            newUrl = String(body.url || "").trim();
          }

          if (!id) {
            return Response.json({ success: false, error: "ID do SFX é obrigatório." }, { status: 400, headers: corsHeaders });
          }

          const existingIndex = list.findIndex(s => s && s.id === id);
          if (existingIndex === -1) {
            return Response.json({ success: false, error: "SFX não encontrado." }, { status: 404, headers: corsHeaders });
          }

          const target = list[existingIndex];
          if (name) target.name = name;
          if (category) target.category = category;
          if (icon) target.icon = icon;
          target.hotkey = hotkey;
          if (!isNaN(volume)) target.volume = volume;
          if (listenMode !== null) target.listenMode = listenMode;
          if (listenDt !== null) target.listenDt = listenDt;

          // Se enviou novo arquivo de áudio substituto
          if (audioFile && typeof audioFile.arrayBuffer === "function") {
            const sfxDir = join(BASE_DIR, "data", "sfx");
            if (!existsSync(sfxDir)) mkdirSync(sfxDir, { recursive: true });

            let ext = ".mp3";
            const originalName = audioFile.name || "";
            if (originalName.endsWith(".wav")) ext = ".wav";
            else if (originalName.endsWith(".ogg")) ext = ".ogg";
            else if (originalName.endsWith(".webm")) ext = ".webm";

            const fileName = `${id}${ext}`;
            const filePath = join(sfxDir, fileName);
            writeFileSync(filePath, Buffer.from(await audioFile.arrayBuffer()));
            target.url = `/data/sfx/${fileName}`;
            target.fileName = fileName;
          } else if (newUrl && newUrl !== target.url) {
            // Se enviou nova URL de áudio
            const resolved = await resolveAndStoreSfxAudio(newUrl, id);
            target.url = resolved.localUrl;
            if (resolved.fileName) target.fileName = resolved.fileName;
          }

          target.updatedAt = Date.now();
          list[existingIndex] = target;
          writeFileSync(sfxFile, JSON.stringify(list, null, 2));

          return Response.json({ success: true, sfx: target }, { headers: corsHeaders });
        } catch (err) {
          return Response.json({ success: false, error: String(err) }, { status: 500, headers: corsHeaders });
        }
      })();
    }

    // POST /api/sfx/delete (Delete custom SFX)
    if (pathname === "/api/sfx/delete" && req.method === "POST") {
      return req.json().then(body => {
        const id = body.id;
        if (!id) {
          return Response.json({ success: false, error: "ID obrigatório." }, { status: 400, headers: corsHeaders });
        }
        const sfxFile = join(BASE_DIR, "data", "sfx_custom.json");
        let list = [];
        try {
          if (existsSync(sfxFile)) list = JSON.parse(readFileSync(sfxFile, "utf-8"));
        } catch (_) {}
        const target = list.find(s => s && s.id === id);
        if (target && target.url && target.url.startsWith("/data/sfx/")) {
          const filePath = join(BASE_DIR, target.url.slice(1));
          try { if (existsSync(filePath)) unlinkSync(filePath); } catch (_) {}
        }
        list = list.filter(s => s && s.id !== id);
        writeFileSync(sfxFile, JSON.stringify(list, null, 2));
        return Response.json({ success: true, id }, { headers: corsHeaders });
      }).catch(err => {
        return Response.json({ success: false, error: String(err) }, { status: 400, headers: corsHeaders });
      });
    }

    // GET /api/playlist-info?list=PLAYLIST_ID
    if (pathname === "/api/playlist-info" && req.method === "GET") {
      const listId = url.searchParams.get("list");
      if (!listId) {
        return Response.json({ success: false, error: "Parâmetro list obrigatório." }, { status: 400, headers: corsHeaders });
      }

      return (async () => {
        try {
          const ytRes = await fetch(`https://www.youtube.com/playlist?list=${listId}`, {
            headers: {
              "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
            }
          });
          const html = await ytRes.text();
          const tracks = [];

          // Extração 1: Formato lockupViewModel moderno do YouTube
          const parts = html.split("lockupViewModel");
          for (let i = 1; i < parts.length && tracks.length < 60; i++) {
            const p = parts[i];
            const vMatch = p.match(/"videoId":"([a-zA-Z0-9_-]{11})"/);
            const tMatch = p.match(/"title":\{"content":"([^"]+)"/);
            if (vMatch && tMatch) {
              if (!tracks.some(t => t.videoId === vMatch[1])) {
                tracks.push({ index: tracks.length, videoId: vMatch[1], title: tMatch[1] });
              }
            }
          }

          // Extração 2: playlistVideoRenderer clássico
          if (tracks.length === 0) {
            const regex = /"playlistVideoRenderer":\{"videoId":"([^"]+)".*?"title":\{.*?"text":"([^"]+)"/g;
            let m;
            while ((m = regex.exec(html)) !== null && tracks.length < 60) {
              if (!tracks.some(t => t.videoId === m[1])) {
                tracks.push({ index: tracks.length, videoId: m[1], title: m[2] });
              }
            }
          }

          // Extração 3: Links href watch?v=
          if (tracks.length === 0) {
            const hrefRegex = /href="\/watch\?v=([a-zA-Z0-9_-]{11})&amp;list=[^"]+".*?title="([^"]+)"/g;
            let m;
            while ((m = hrefRegex.exec(html)) !== null && tracks.length < 60) {
              if (!tracks.some(t => t.videoId === m[1])) {
                tracks.push({ index: tracks.length, videoId: m[1], title: m[2] });
              }
            }
          }

          return Response.json({
            success: true,
            playlistId: listId,
            count: tracks.length,
            tracks
          }, { headers: corsHeaders });
        } catch (err) {
          return Response.json({ success: false, error: String(err), tracks: [] }, { status: 500, headers: corsHeaders });
        }
      })();
    }

    // 3. Static File Serving
    let reqPath = pathname;
    if (reqPath === "/" || reqPath === "/index.html") {
      // Redirect to /web/lobby.html so relative paths resolve cleanly
      return Response.redirect("/web/lobby.html", 302);
    }
    if (reqPath === "/web" || reqPath === "/web/") {
      return Response.redirect("/web/lobby.html", 302);
    }

    let filePath = join(BASE_DIR, reqPath.startsWith("/") ? reqPath.slice(1) : reqPath);

    // Trava de segurança rigorosa contra Directory Traversal (impede acesso fora de BASE_DIR)
    const resolvedPath = resolve(filePath);
    if (!resolvedPath.startsWith(BASE_DIR)) {
      return new Response("403: Acesso Proibido // Ordo Realitas Security Violation", { status: 403 });
    }

    // Bloqueia acesso a arquivos ocultos, backups e ao diretório privado de cofres de perfis (/data/profiles/)
    if (
      pathname.includes("/.") ||
      pathname.endsWith(".bak.json") ||
      pathname.endsWith(".bak") ||
      pathname.endsWith(".tmp") ||
      pathname.startsWith("/data/profiles")
    ) {
      return new Response("403: Arquivo Restrito // Cofre Ordo Realitas", { status: 403 });
    }

    // If file doesn't exist at root, check inside web/ as fallback!
    if (!existsSync(filePath)) {
      const fallbackInWeb = join(BASE_DIR, "web", reqPath.startsWith("/") ? reqPath.slice(1) : reqPath);
      if (existsSync(fallbackInWeb) && resolve(fallbackInWeb).startsWith(BASE_DIR)) {
        filePath = fallbackInWeb;
      }
    }

    // If directory, try index.html
    if (existsSync(filePath) && !filePath.includes(".")) {
      const idx = join(filePath, "index.html");
      if (existsSync(idx)) filePath = idx;
    }

    if (existsSync(filePath)) {
      const f = file(filePath);
      const isImmutableMedia = pathname.startsWith("/data/uploads/") || /\.(webp|png|jpg|jpeg|svg|mp3|ogg|wav|woff2)$/i.test(pathname);
      return new Response(f, {
        headers: {
          ...corsHeaders,
          "Cache-Control": isImmutableMedia ? "public, max-age=86400" : "no-cache"
        }
      });
    }

    return new Response(`404: Arquivo '${pathname}' não encontrado`, { status: 404 });
  },

  websocket: {
    open(ws) {
      // New connection ready
    },

    message(ws, rawMessage) {
      let msg;
      try {
        msg = typeof rawMessage === "string" ? JSON.parse(rawMessage) : JSON.parse(new TextDecoder().decode(rawMessage));
      } catch (e) {
        return;
      }

      const client = ws.data;

      // Handle JOIN_ROOM
      if (msg.type === "JOIN_ROOM") {
        // Canonicalize room ID: if user passes code (ORD-XXX), prefix (osnf_xxx), or ID, map to canonical ID
        let queryRoom = String(msg.campaignId || "default").trim();
        const qUpper = queryRoom.toUpperCase();
        const qLower = queryRoom.toLowerCase();
        if (qUpper === "ORD-772" || qLower === "osnf" || qLower.startsWith("osnf_")) queryRoom = "osnf";
        else if (qUpper === "ORD-404" || qLower === "desconjuracao" || qLower.startsWith("desconjuracao_")) queryRoom = "desconjuracao";
        else if (qUpper === "ORD-666" || qLower === "calamidade" || qLower.startsWith("calamidade_")) queryRoom = "calamidade";
        else if (qUpper === "ORD-109" || qLower === "quarentena" || qLower.startsWith("quarentena_")) queryRoom = "quarentena";

        const data = getCampaignsData();
        const matchedCamp = (data.campaigns || []).find(c => 
          c.id === queryRoom || (c.code && c.code.toUpperCase() === queryRoom.toUpperCase())
        );
        const campId = matchedCamp ? matchedCamp.id : queryRoom;

        // Só remove da sala anterior se o cliente estiver mudando para OUTRA campanha diferente!
        const oldCamp = client.campaignId;
        if (oldCamp && oldCamp !== campId) {
          ws.unsubscribe("campaign_" + oldCamp);
          const oldMap = roomMembers.get(oldCamp);
          if (oldMap) {
            oldMap.delete(client.id);
            broadcastMembers(oldCamp);
          }
        }

        if (!roomMembers.has(campId)) {
          roomMembers.set(campId, new Map());
        }
        const campMap = roomMembers.get(campId);

        const baseUserId = String(msg.baseUserId || msg.userId || "guest");
        const tabId = String(msg.tabId || msg.userId || client.id);
        const rawUserName = String(msg.rawUserName || msg.userName || "Investigador").replace(/\s*\(Mestre\)\s*$/i, "").trim();

        console.log(`[JOIN_ROOM] room=${campId} user=${baseUserId} tab=${tabId} name="${ msg.userName }" char=${msg.characterId} isGM=${msg.isGM}`);

        // Remove conexões antigas (reload F5) da mesma aba/sessão ou mesmo userId deste cliente
        for (const [prevId, prevClient] of campMap.entries()) {
          const sameTab = (prevClient.tabId && prevClient.tabId === tabId);
          const sameUser = (baseUserId !== "guest" && baseUserId !== "user_guest" && prevClient.baseUserId === baseUserId);
          if (prevId !== client.id && (sameTab || sameUser)) {
            campMap.delete(prevId);
            try { prevClient.ws?.close(); } catch (_) {}
          }
        }

        // Helper para construir ficha de jogador caso precise entrar como Jogador (garantindo que nunca colida com outro player já na sala!)
        const takenChars = new Set([...campMap.values()].filter(m => m.id !== client.id && !m.isGM).map(m => m.characterId).filter(Boolean));
        const resolveFallbackPlayerChar = (targetBaseId, targetRawName, fbChar) => {
          if (fbChar && fbChar.id && fbChar.id !== "master" && !takenChars.has(fbChar.id)) {
            fbChar.category = "player";
            return fbChar;
          }
          const genId = "agent_" + targetBaseId.replace(/[^a-zA-Z0-9]/g, "_");
          if (data.characters?.[genId] && !takenChars.has(genId)) {
            return data.characters[genId];
          }
          const finalId = takenChars.has(genId) ? `${genId}_${Math.random().toString(36).slice(2, 6)}` : genId;
          return {
            id: finalId,
            name: targetRawName || "Investigador",
            category: "player",
            class: "Especialista",
            className: "Especialista",
            origin: "Investigador",
            nex: "50%",
            hp: 24,
            max_hp: 24,
            currentPv: 24,
            maxPv: 24,
            san: 20,
            max_san: 20,
            currentSan: 20,
            maxSan: 20,
            pe: 6,
            max_pe: 6,
            currentPe: 6,
            maxPe: 6,
            defense: 14,
            attributes: { dex: 2, str: 1, int: 3, pre: 2, con: 2 },
            attributesMap: { AGI: 2, FOR: 1, INT: 3, PRE: 2, VIG: 2 },
            image: "assets/thumbnails/cesar_oliveira_cohen.webp",
            sheetPictureURL: "assets/thumbnails/cesar_oliveira_cohen.webp"
          };
        };

        client.campaignId = campId;
        client.userId = msg.userId || baseUserId;
        client.baseUserId = baseUserId;
        client.tabId = tabId;
        client.rawUserName = rawUserName;
        client.fallbackCharacter = msg.fallbackCharacter || null;
        client.characterId = msg.characterId || null;
        client.character = msg.character || null;

        let wantsGM = Boolean(msg.isGM);
        let gmDowngraded = false;
        let activeGmName = "Mestre";

        // Verifica se já existe outro Mestre conectado nesta sala
        const existingGM = [...campMap.values()].find(m => m.isGM && m.id !== client.id);

        if (wantsGM) {
          if (existingGM) {
            // Se já existia um Mestre na sala (ex: aba anterior, reload ou conexão em background),
            // a nova conexão explícita de Mestre assume o comando da mesa e encerra a anterior
            console.log(`[JOIN_ROOM] Novo Mestre assumindo mesa ${campId}. Substituindo Mestre anterior (id=${existingGM.id}, user=${existingGM.userName}).`);
            campMap.delete(existingGM.id);
            try {
              existingGM.ws?.send(JSON.stringify({
                type: 'SYSTEM_NOTIFICATION',
                message: 'Outra aba ou dispositivo assumiu o comando de Mestre desta mesa.'
              }));
              existingGM.ws?.close();
            } catch (_) {}
          }
        }

        if (wantsGM) {
          client.isGM = true;
          client.characterId = "master";
          client.character = null;
          client.userName = `${rawUserName} (Mestre)`;
          if (matchedCamp && (!matchedCamp.gm_id || matchedCamp.gm_id === "master" || client.isHostMachine)) {
            matchedCamp.gm_id = baseUserId;
            matchedCamp.creatorId = baseUserId;
            matchedCamp.creatorName = rawUserName;
            saveCampaignsData(data);
          }
        } else {
          client.isGM = false;
          const charAlreadyTaken = Boolean(client.characterId && takenChars.has(client.characterId));
          if (!client.character || !client.characterId || client.characterId === "master" || charAlreadyTaken || (client.characterId === "arthur_cervero" && msg.fallbackCharacter && msg.fallbackCharacter.id && msg.fallbackCharacter.id !== "arthur_cervero")) {
            const pChar = resolveFallbackPlayerChar(baseUserId, rawUserName, msg.fallbackCharacter);
            client.characterId = pChar.id;
            client.character = pChar;
          }
          client.character.category = "player";
          client.userName = client.character.name || rawUserName || "Investigador";
        }

        client.isCamOn = Boolean(msg.isCamOn);
        client.isMicOn = Boolean(msg.isMicOn);
        client.handRaised = Boolean(msg.handRaised);
        client.ws = ws;

        // Se o cliente possui ficha de personagem, persiste em tabletop_data.json e garante token no cenário ativo
        let activeScenObj = null;
        if (matchedCamp && Array.isArray(matchedCamp.scenarios) && matchedCamp.scenarios.length > 0) {
          activeScenObj = matchedCamp.scenarios.find(s => s.id === matchedCamp.active_scenario_id) || matchedCamp.scenarios[0];
          matchedCamp.active_scenario_id = activeScenObj.id;
        }

        if (!client.isGM && client.character && client.characterId) {
          data.characters = data.characters || {};
          data.characters[client.characterId] = client.character;
          if (matchedCamp) {
            matchedCamp.players = matchedCamp.players || [];
            if (!matchedCamp.players.includes(client.characterId)) {
              matchedCamp.players.push(client.characterId);
            }
          }
          saveCampaignsData(data);
        }

        ws.subscribe("campaign_" + campId);
        campMap.set(client.id, client);

        // Notify client of their assigned ID, role, and live persisted map/scenario/fog state
        ws.send(JSON.stringify({
          type: "JOINED_SUCCESS",
          clientId: client.id,
          campaignId: campId,
          isGM: client.isGM,
          gmDowngraded: gmDowngraded,
          gmName: activeGmName,
          assignedCharacterId: client.characterId,
          assignedCharacter: client.character,
          activeScenarioId: activeScenObj ? activeScenObj.id : (matchedCamp?.active_scenario_id || null),
          scenarioTokens: activeScenObj && Array.isArray(activeScenObj.tokens) ? activeScenObj.tokens : null,
          fogState: activeScenObj?.fog_state || null,
          membraneState: matchedCamp?.membrane_state || data?.membrane_state || "estavel"
        }));

        // Send current room members directly to the joined client
        ws.send(getRoomMembersSyncPayload(campId));

        // Envia estado ativo de áudio/música com timestamp de reprodução sincronizado se houver faixa tocando na sala
        const initialAudioPayload = getRoomAudioPayload(campId);
        if (initialAudioPayload) {
          try {
            ws.send(initialAudioPayload);
          } catch (_) {}
        }

        // Broadcast updated room members to everyone in this campaign room
        broadcastMembers(campId);
        return;
      }

      // Handle Relay Broadcasts within the campaign room
      const campId = client.campaignId;
      if (!campId) return;

      // Handle Media State Updates (Camera & Mic status)
      if (msg.type === "MEDIA_STATE_UPDATE") {
        if (msg.isCamOn !== undefined) client.isCamOn = Boolean(msg.isCamOn);
        if (msg.isMicOn !== undefined) client.isMicOn = Boolean(msg.isMicOn);
        broadcastMembers(campId);
        return;
      }

      // Sincronização e Persistência em Memória da Trilha de Áudio/Ambiência da Sala
      if (msg.type.startsWith("AMBIENT_AUDIO_") && msg.type !== "REQUEST_AUDIO_STATE") {
        if (!client.isGM) {
          console.warn(`[Security] Jogador não-mestre (${client.userName}) tentou alterar áudio global (${msg.type}). Ação bloqueada.`);
          return;
        }
      }

      if (msg.type === "AMBIENT_AUDIO_PLAY") {
        const audioData = {
          ...msg,
          startedAt: msg.startedAt || Date.now(),
          startPosition: msg.startPosition || 0,
          isPaused: false
        };
        roomAudioState.set(campId, audioData);
      } else if (msg.type === "AMBIENT_AUDIO_STOP") {
        roomAudioState.delete(campId);
      } else if (msg.type === "AMBIENT_AUDIO_PAUSE") {
        const st = roomAudioState.get(campId);
        if (st && !st.isPaused) {
          st.isPaused = true;
          st.pausedAt = Date.now();
        }
      } else if (msg.type === "AMBIENT_AUDIO_RESUME") {
        const st = roomAudioState.get(campId);
        if (st && st.isPaused && st.pausedAt) {
          const pausedDuration = Date.now() - st.pausedAt;
          st.startedAt = (st.startedAt || Date.now()) + pausedDuration;
          st.isPaused = false;
          delete st.pausedAt;
        }
      } else if (msg.type === "AMBIENT_AUDIO_VOLUME") {
        const st = roomAudioState.get(campId);
        if (st && msg.volume !== undefined) st.volume = msg.volume;
      } else if (msg.type === "AMBIENT_AUDIO_PLAYLIST_NAV") {
        const st = roomAudioState.get(campId);
        if (st) {
          st.startedAt = Date.now();
          st.startPosition = 0;
          if (msg.videoId) st.videoId = msg.videoId;
          if (msg.playlistIndex !== undefined) st.playlistIndex = msg.playlistIndex;
        }
      } else if (msg.type === "AMBIENT_AUDIO_TIME_SYNC" || msg.type === "AMBIENT_AUDIO_SYNC_TIME") {
        const st = roomAudioState.get(campId);
        const curTime = (typeof msg.currentTime === "number") ? msg.currentTime : msg.seekSeconds;
        if (st && typeof curTime === "number") {
          st.startedAt = Date.now() - Math.floor(curTime * 1000);
          st.startPosition = 0;
          if (msg.videoId) st.videoId = msg.videoId;
          if (msg.playlistIndex !== undefined) st.playlistIndex = msg.playlistIndex;
        }
      } else if (msg.type === "REQUEST_AUDIO_STATE") {
        const audioPayload = getRoomAudioPayload(campId);
        if (audioPayload) {
          try {
            ws.send(audioPayload);
          } catch (_) {}
        }
        return;
      }

      // Handle Hand Raise state
      if (msg.type === "HAND_RAISE") {
        client.handRaised = Boolean(msg.handRaised);
      }

      // Travas de Segurança para Ações Exclusivas de Mestre
      if (msg.type === "HANDOUT_BROADCAST" || msg.type === "COMBAT_START" || msg.type === "COMBAT_END" || msg.type === "GM_MUTE_PLAYER" || msg.type === "GM_SET_PRIVATE_AUDIO" || msg.type === "SFX_TRIGGER" || msg.type === "REVEAL_SECRET_ROLL") {
        if (!client.isGM) {
          console.warn(`[Security] Jogador não-mestre (${client.userName}) tentou executar ação de Mestre (${msg.type}). Ação bloqueada.`);
          return;
        }
      }

      // Rolagens Ocultas do Mestre (Monstros, Dano de Criaturas, Dados de Mundo e Testes de NPCs)
      if (msg.type === "BATTLE_LOG_ENTRY" || msg.type === "CRIS_ROLL" || msg.type === "DICE_ROLL") {
        const isSecret = Boolean(msg.isSecret || msg.entry?.isSecret || msg.gmOnly);
        if (isSecret) {
          if (!client.isGM) {
            console.warn(`[Security] Jogador não-mestre (${client.userName}) tentou emitir rolagem secreta.`);
            return;
          }
          // Encaminha APENAS para outros Mestres na mesma sala (co-mestres)
          const room = roomMembers.get(campId);
          if (room) {
            for (const m of room.values()) {
              if (m.isGM && m.id !== client.id && m.ws) {
                try { m.ws.send(JSON.stringify(msg)); } catch (_) {}
              }
            }
          }
          // Não transmite para jogadores na sala geral!
          return;
        }
      }

      // Revelação de Rolagem Oculta aos Jogadores (Disparada pelo Mestre via botão 'Revelar')
      if (msg.type === "REVEAL_SECRET_ROLL") {
        server.publish("campaign_" + campId, JSON.stringify({
          type: "REVEAL_SECRET_ROLL",
          rollId: msg.rollId,
          entry: msg.entry,
          sender: { clientId: client.id, isGM: true, userName: client.userName }
        }));
        return;
      }

      // Disparo de Efeito Sonoro (SFX) pelo Mestre — Suporta Modo Geral ou Teste de Escutar (Percepção) + Ducking
      if (msg.type === "SFX_TRIGGER") {
        const sfxVol = (typeof msg.volume === "number") ? msg.volume : 1.0;
        const sfxDur = Number(msg.duration) || 2.0;
        const sfxDucking = msg.ducking !== false;
        const listenMode = msg.listenMode === "listen" ? "listen" : "general";
        const listenDt = Math.max(1, Math.min(99, parseInt(msg.listenDt ?? 15, 10) || 15));

        if (listenMode !== "listen") {
          server.publish("campaign_" + campId, JSON.stringify({
            type: "SFX_TRIGGER",
            sfxId: msg.sfxId,
            name: msg.name,
            url: msg.url,
            volume: sfxVol,
            duration: sfxDur,
            ducking: sfxDucking,
            listenMode: "general",
            sender: { clientId: client.id, isGM: true, userName: client.userName }
          }));
          return;
        }

        // Modo "Escutar": roda Teste de Escutar (Percepção / PRE) para todos os players presentes na sala
        const room = roomMembers.get(campId);
        const data = getCampaignsData();
        const camp = (data.campaigns || []).find(c => c.id === campId);
        const activeScen = camp?.scenarios?.find(s => s.id === camp.active_scenario_id) || camp?.scenarios?.[0];
        const scenTokens = Array.isArray(activeScen?.tokens) ? activeScen.tokens : [];

        // Agrupa conexões não-GM por jogador/personagem único (evita dupla rolagem se tiver 2 abas abertas)
        const playerGroups = new Map();
        const gmConnections = [];
        if (room) {
          for (const m of room.values()) {
            if (m.isGM) {
              gmConnections.push(m);
            } else {
              const key = m.characterId || m.baseUserId || m.userId || m.id;
              if (!playerGroups.has(key)) playerGroups.set(key, []);
              playerGroups.get(key).push(m);
            }
          }
        }

        const results = [];
        for (const [groupKey, members] of playerGroups.entries()) {
          const rep = members[0];
          const charId = rep.characterId;
          const liveChar = (charId && data.characters?.[charId]) ? data.characters[charId] : (rep.character || null);
          const charName = liveChar?.name || rep.userName || "Investigador";

          // Verifica condição Surdo (falha automática em testes de Percepção para ouvir — OPRPG Apêndice)
          const tok = charId ? scenTokens.find(t => t && t.character_id === charId) : null;
          const conds = [
            ...(Array.isArray(tok?.conditions) ? tok.conditions : []),
            ...(Array.isArray(liveChar?.conditions) ? liveChar.conditions : [])
          ].map(c => (typeof c === "string" ? c : (c?.id || c?.name || "")).toLowerCase());
          const isDeaf = conds.some(c => c.includes("surdo"));

          let rollEntry;
          if (isDeaf) {
            rollEntry = {
              playerKey: groupKey,
              characterId: charId || null,
              playerName: rep.userName || charName,
              characterName: charName,
              skillName: "Escutar (Percepção)",
              attrVal: 0,
              dice: [],
              naturalDie: 0,
              bonus: 0,
              total: 0,
              dt: listenDt,
              isDeaf: true,
              passed: false,
              formulaText: "Surdo (Falha Automática)"
            };
          } else {
            const preRaw = liveChar?.attributes?.pre ?? liveChar?.attributes?.PRE ?? 1;
            const attrVal = parseInt(preRaw, 10);
            const safePre = isNaN(attrVal) ? 1 : attrVal;
            const diceCount = safePre > 0 ? safePre : Math.abs(safePre) + 2;

            const skills = Array.isArray(liveChar?.skills) ? liveChar.skills : [];
            const sk = skills.find(s => (s.name || "").toLowerCase() === "escutar")
                    || skills.find(s => {
                      const nm = (s.name || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
                      return nm === "percepcao";
                    });
            const bonus = sk
              ? ((parseInt(sk.bonus ?? sk.trainingDegree ?? 0, 10) || 0) + (parseInt(sk.otherBonus ?? sk.other ?? 0, 10) || 0))
              : 0;

            const rolls = [];
            for (let i = 0; i < diceCount; i++) {
              rolls.push(Math.floor(Math.random() * 20) + 1);
            }
            const naturalDie = safePre > 0 ? Math.max(...rolls) : Math.min(...rolls);
            const total = naturalDie + bonus;
            const passed = total >= listenDt;
            const bonusStr = bonus === 0 ? "" : (bonus > 0 ? ` + ${bonus}` : ` - ${Math.abs(bonus)}`);

            rollEntry = {
              playerKey: groupKey,
              characterId: charId || null,
              playerName: rep.userName || charName,
              characterName: charName,
              skillName: sk?.name || "Percepção",
              attrVal: safePre,
              dice: rolls,
              naturalDie,
              bonus,
              total,
              dt: listenDt,
              isDeaf: false,
              passed,
              formulaText: `[${rolls.join(", ")}]${bonusStr} = ${total}`
            };
          }

          results.push(rollEntry);

          // Entrega seletiva: APENAS quem passou recebe o áudio SFX_TRIGGER!
          for (const m of members) {
            if (!m.ws) continue;
            try {
              if (rollEntry.passed) {
                m.ws.send(JSON.stringify({
                  type: "SFX_TRIGGER",
                  sfxId: msg.sfxId,
                  name: msg.name,
                  url: msg.url,
                  volume: sfxVol,
                  duration: sfxDur,
                  ducking: sfxDucking,
                  listenMode: "listen",
                  listenDt,
                  personalListenRoll: rollEntry,
                  sender: { clientId: client.id, isGM: true, userName: client.userName }
                }));
              } else {
                // Quem falhou NÃO recebe a URL nem o disparo do áudio — apenas o resultado do próprio teste de Escutar!
                m.ws.send(JSON.stringify({
                  type: "SFX_LISTEN_SELF_RESULT",
                  listenDt,
                  personalListenRoll: rollEntry,
                  sender: { clientId: client.id, isGM: true, userName: client.userName }
                }));
              }
            } catch (_) {}
          }
        }

        // Envia relatório completo para todos os Mestres conectados na sala
        const reportPayload = JSON.stringify({
          type: "SFX_LISTEN_REPORT",
          sfxId: msg.sfxId,
          name: msg.name,
          listenDt,
          results,
          passedCount: results.filter(r => r.passed).length,
          totalPlayers: results.length
        });
        for (const gm of gmConnections) {
          if (gm.ws) {
            try { gm.ws.send(reportPayload); } catch (_) {}
          }
        }
        return;
      }

      // Trava de Segurança: Apenas o Diretor de Campo (Mestre) pode mudar de cenário!
      if (msg.type === "SCENARIO_CHANGE") {
        if (!client.isGM) {
          console.warn(`[Security] Jogador não-mestre (${client.userName}) tentou alterar cenário. Ação bloqueada.`);
          return;
        }
        // Atualiza o cenário ativo da campanha, persiste tokens e névoa em tabletop_data.json
        const data = getCampaignsData();
        const camp = (data.campaigns || []).find(c => c.id === campId);
        if (camp && msg.scenarioId) {
          camp.active_scenario_id = msg.scenarioId;
          const targetScen = (camp.scenarios || []).find(s => s.id === msg.scenarioId);
          if (targetScen) {
            camp.active_scenario_title = targetScen.title;
            if (Array.isArray(msg.tokens)) {
              targetScen.tokens = msg.tokens;
            }
            if (msg.fogState) {
              targetScen.fog_state = msg.fogState;
            }
            msg.tokens = targetScen.tokens || [];
            msg.fogState = targetScen.fog_state || { allRevealed: false, strokes: [] };
            msg.scenarioTitle = targetScen.title;
          }
          saveCampaignsData(data);
        }
      }

      // Persistência em Tempo Real do Mapa (F5 mantém posições, tokens invocados, vitais e névoa!)
      if (msg.type === "TOKEN_MOVE") {
        const data = getCampaignsData();
        const camp = (data.campaigns || []).find(c => c.id === campId);
        const scen = camp?.scenarios?.find(s => s.id === (msg.scenarioId || camp.active_scenario_id)) || camp?.scenarios?.[0];
        if (scen) {
          scen.tokens = Array.isArray(scen.tokens) ? scen.tokens : [];
          const tok = scen.tokens.find(t => t && (t.id === msg.tokenId || (msg.characterId && t.character_id === msg.characterId)));
          if (tok) {
            tok.x = msg.x;
            tok.y = msg.y;
          } else if (msg.token && typeof msg.token === "object") {
            scen.tokens.push(msg.token);
          }
          saveCampaignsData(data);
        }
      }

      if (msg.type === "TOKEN_UPDATE") {
        const data = getCampaignsData();
        const camp = (data.campaigns || []).find(c => c.id === campId);
        const scen = camp?.scenarios?.find(s => s.id === (msg.scenarioId || camp.active_scenario_id)) || camp?.scenarios?.[0];
        let changed = false;
        if (scen && Array.isArray(scen.tokens)) {
          const tok = scen.tokens.find(t => t && (t.id === msg.tokenId || (msg.characterId && t.character_id === msg.characterId)));
          if (tok) {
            if (msg.hp !== undefined) tok.hp = msg.hp;
            if (msg.max_hp !== undefined) tok.max_hp = msg.max_hp;
            if (msg.san !== undefined) tok.san = msg.san;
            if (msg.max_san !== undefined) tok.max_san = msg.max_san;
            if (msg.pe !== undefined) tok.pe = msg.pe;
            if (msg.size !== undefined) tok.size = msg.size;
            if (msg.rotation !== undefined) tok.rotation = msg.rotation;
            if (msg.visible_to_players !== undefined) tok.visible_to_players = msg.visible_to_players;
            if (msg.layer !== undefined) tok.layer = msg.layer;
            if (msg.isDead !== undefined) tok.isDead = msg.isDead;
            if (msg.isInsane !== undefined) tok.isInsane = msg.isInsane;
            if (msg.tokenShape !== undefined) tok.tokenShape = msg.tokenShape;
            if (msg.figureImage !== undefined) tok.figureImage = msg.figureImage;
            changed = true;
          }
        }
        if (msg.characterId && data.characters && data.characters[msg.characterId]) {
          const ch = data.characters[msg.characterId];
          if (msg.hp !== undefined) { ch.hp = msg.hp; ch.currentPv = msg.hp; }
          if (msg.san !== undefined) { ch.san = msg.san; ch.currentSan = msg.san; }
          if (msg.pe !== undefined) { ch.pe = msg.pe; ch.currentPe = msg.pe; }
          if (msg.isDead !== undefined) ch.isDead = msg.isDead;
          if (msg.isInsane !== undefined) ch.isInsane = msg.isInsane;
          if (msg.tokenShape !== undefined) ch.defaultTokenShape = msg.tokenShape;
          if (msg.figureImage !== undefined) ch.figureImage = saveBase64ImageToDisk(msg.figureImage);
          syncCharacterIntoOwnerProfile(msg.characterId, ch);
          changed = true;
        }
        if (changed) saveCampaignsData(data);
      }

      if (msg.type === "UPDATE_CHARACTER" && msg.charId && msg.character) {
        const data = getCampaignsData();
        data.characters = data.characters || {};
        const cleaned = sanitizeCharacterForStorage(msg.character);
        data.characters[msg.charId] = { ...(data.characters[msg.charId] || {}), ...cleaned };
        saveCampaignsData(data);
        syncCharacterIntoOwnerProfile(msg.charId, data.characters[msg.charId]);
      }

      if (msg.type === "VITAL_UPDATE" && msg.charId && msg.stat) {
        const data = getCampaignsData();
        const ch = data.characters && data.characters[msg.charId];
        if (ch && msg.current !== undefined) {
          if (msg.stat === "pv" || msg.stat === "hp") { ch.hp = msg.current; ch.currentPv = msg.current; }
          else if (msg.stat === "san") { ch.san = msg.current; ch.currentSan = msg.current; }
          else if (msg.stat === "pe") { ch.pe = msg.current; ch.currentPe = msg.current; }
          else if (msg.stat === "pd") { ch.pd = msg.current; ch.currentPd = msg.current; }
          saveCampaignsData(data);
          syncCharacterIntoOwnerProfile(msg.charId, ch);
        }
      }

      if (msg.type === "TOKEN_DELETE") {
        if (!client.isGM) return;
        const data = getCampaignsData();
        const camp = (data.campaigns || []).find(c => c.id === campId);
        const scen = camp?.scenarios?.find(s => s.id === (msg.scenarioId || camp.active_scenario_id)) || camp?.scenarios?.[0];
        if (scen && Array.isArray(scen.tokens)) {
          scen.tokens = scen.tokens.filter(t => t && t.id !== msg.tokenId && (!msg.characterId || t.character_id !== msg.characterId));
          saveCampaignsData(data);
        }
      }

      if (msg.type === "MAP_TOKENS_SYNC") {
        if (!client.isGM) return;
        const data = getCampaignsData();
        const camp = (data.campaigns || []).find(c => c.id === campId);
        const scen = camp?.scenarios?.find(s => s.id === (msg.scenarioId || camp.active_scenario_id)) || camp?.scenarios?.[0];
        if (scen && Array.isArray(msg.tokens)) {
          scen.tokens = msg.tokens;
          saveCampaignsData(data);
        }
      }

      if (msg.type === "FOG_UPDATE") {
        if (!client.isGM) return;
        const data = getCampaignsData();
        const camp = (data.campaigns || []).find(c => c.id === campId);
        const scen = camp?.scenarios?.find(s => s.id === (msg.scenarioId || camp.active_scenario_id)) || camp?.scenarios?.[0];
        if (scen) {
          scen.fog_state = scen.fog_state || { allRevealed: false, strokes: [] };
          if (msg.action === "clear") {
            scen.fog_state = { allRevealed: true, strokes: [] };
          } else if (msg.action === "hide_all") {
            scen.fog_state = { allRevealed: false, strokes: [] };
          } else if (msg.action === "reveal_brush" || msg.action === "hide_brush") {
            if (msg.action === "hide_brush") scen.fog_state.allRevealed = false;
            scen.fog_state.strokes = Array.isArray(scen.fog_state.strokes) ? scen.fog_state.strokes : [];
            scen.fog_state.strokes.push({
              action: msg.action,
              x: Math.round(Number(msg.x) || 0),
              y: Math.round(Number(msg.y) || 0),
              r: Math.round(Number(msg.r) || 90)
            });
            if (scen.fog_state.strokes.length > 600) {
              scen.fog_state.strokes = scen.fog_state.strokes.slice(-600);
            }
          }
          saveCampaignsData(data);
        }
      }

      const roomTopic = "campaign_" + campId;

      // Attach sender info
      msg.sender = {
        clientId: client.id,
        userId: client.userId,
        userName: client.userName,
        characterId: client.characterId,
        isGM: client.isGM
      };

      // Direct Peer Messaging exclusivo para WebRTC Signaling (OFFER, ANSWER, ICE)
      const isWebRTC = typeof msg.type === "string" && msg.type.startsWith("WEBRTC_");
      if (msg.targetClientId && isWebRTC) {
        const room = roomMembers.get(campId);
        if (room) {
          const targetClient = room.get(msg.targetClientId);
          if (targetClient && targetClient.ws) {
            targetClient.ws.send(JSON.stringify(msg));
            return;
          }
        }
      }

      // Trava de Segurança: Apenas o Mestre pode mutar jogadores, iniciar conversa privada ou alterar o Estado da Membrana
      if (msg.type === "GM_MUTE_PLAYER" || msg.type === "GM_SET_PRIVATE_AUDIO" || msg.type === "MEMBRANE_STATE_UPDATE") {
        if (!client.isGM) {
          console.warn(`[Security] Jogador não-mestre (${client.userName}) tentou usar ${msg.type}. Ação bloqueada.`);
          return;
        }
      }

      if (msg.type === "MEMBRANE_STATE_UPDATE" && msg.membraneState) {
        const validStates = new Set(["intacta", "estavel", "danificada", "arruinada", "rompida"]);
        const nextMem = validStates.has(String(msg.membraneState)) ? String(msg.membraneState) : "estavel";
        msg.membraneState = nextMem;
        const data = getCampaignsData();
        if (data) {
          data.membrane_state = nextMem;
          const camp = (data.campaigns || []).find(c => c.id === campId);
          if (camp) camp.membrane_state = nextMem;
          saveCampaignsData(data);
        }
      }

      // Se for comando de mutar do Mestre (GM_MUTE_PLAYER), atualiza o estado do player no servidor e sincroniza
      if (msg.type === "GM_MUTE_PLAYER") {
        const room = roomMembers.get(campId);
        if (room) {
          for (const c of room.values()) {
            if (c.id === msg.targetClientId || c.characterId === msg.targetCharacterId || c.userId === msg.targetUserId) {
              c.isMicOn = false;
            }
          }
          broadcastMembers(campId);
        }
      }

      // Envio direcionado de Evidência / Handout para um único jogador específico
      if (msg.type === "HANDOUT_BROADCAST" && (msg.targetClientId || msg.targetCharacterId || msg.targetUserId)) {
        const room = roomMembers.get(campId);
        if (room) {
          for (const m of room.values()) {
            const matchesTarget =
              (msg.targetClientId && m.id === msg.targetClientId) ||
              (msg.targetCharacterId && m.characterId === msg.targetCharacterId) ||
              (msg.targetUserId && m.userId === msg.targetUserId);
            const isOtherGM = m.isGM && m.id !== client.id;
            if ((matchesTarget || isOtherGM) && m.ws) {
              try { m.ws.send(JSON.stringify(msg)); } catch (_) {}
            }
          }
        }
        return;
      }

      // Broadcast to other clients in the same campaign room
      ws.publish(roomTopic, JSON.stringify(msg));
    },

    close(ws) {
      const client = ws.data;
      const campId = client.campaignId;
      if (campId && roomMembers.has(campId)) {
        const map = roomMembers.get(campId);
        map.delete(client.id);
        if (map.size === 0) {
          roomMembers.delete(campId);
        } else {
          broadcastMembers(campId);
        }
      }
    }
  }
});

function getRoomMembersSyncPayload(campId) {
  const map = roomMembers.get(campId);
  const members = [];
  if (map) {
    for (const m of map.values()) {
      members.push({
        clientId: m.id,
        userId: m.userId,
        userName: m.userName,
        characterId: m.characterId,
        character: m.character,
        isGM: m.isGM,
        isCamOn: Boolean(m.isCamOn),
        isMicOn: Boolean(m.isMicOn),
        handRaised: Boolean(m.handRaised),
        joinedAt: m.joinedAt
      });
    }
  }

  return JSON.stringify({
    type: "ROOM_MEMBERS_SYNC",
    campaignId: campId,
    totalCount: members.length,
    members: members
  });
}

function broadcastMembers(campId) {
  const payload = getRoomMembersSyncPayload(campId);
  server.publish("campaign_" + campId, payload);
}

console.log(`✅ Servidor Ordo Realitas ativo e pronto na porta ${PORT}!`);
