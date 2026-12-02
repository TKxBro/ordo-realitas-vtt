<div align="center">

# 🛡️ Ordo Realitas // Terminal C.R.I.S. & Virtual Tabletop

**Mesa Virtual (VTT) auto-hospedável, gratuita e open-source para sessões de _Ordem Paranormal RPG (v1.3)_ e _Sobrevivendo ao Horror_.**

[![Runtime Bun](https://img.shields.io/badge/Runtime-Bun_%E2%89%A5_1.0-f5c451?style=for-the-badge&logo=bun&logoColor=0b0d12)](https://bun.sh)
[![Multiplayer WebSocket](https://img.shields.io/badge/Multiplayer-WebSocket_%2B_WebRTC-38bdf8?style=for-the-badge)](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API)
[![Sistemas Isolados](https://img.shields.io/badge/Sistemas-Ordem_1.3_%7C_Sobrevivendo_ao_Horror-ef4444?style=for-the-badge)](#%EF%B8%8F-isolamento-de-sistemas-ordem-13-vs-sobrevivendo-ao-horror)
[![Self-Hosted](https://img.shields.io/badge/Privacidade-100%25_Self--Hosted-10b981?style=for-the-badge)](#-privacidade-e-seguran%C3%A7a-por-padr%C3%A3o)
[![Licença MIT](https://img.shields.io/badge/Licen%C3%A7a-MIT-a855f7?style=for-the-badge)](./LICENSE)

<br />

### 🎬 Trailer Oficial

<a href="https://github.com/TKxBro/ordo-realitas-vtt/releases/download/v1.0.0/ordo-realitas-vtt-trailer.mp4" title="Clique para assistir/baixar o Trailer Oficial em 1080p com áudio">
  <img src="docs/ordo-realitas-vtt-trailer-preview.webp" alt="Trailer Oficial — Ordo Realitas VTT" width="100%" />
</a>

<br />

[![Assistir Trailer Oficial 1080p com Áudio](https://img.shields.io/badge/🎬_Trailer_Oficial_(1080p_MP4_com_Áudio)-f5c451?style=for-the-badge)](https://github.com/TKxBro/ordo-realitas-vtt/releases/download/v1.0.0/ordo-realitas-vtt-trailer.mp4)
[![Ver Arquivo no Repositório](https://img.shields.io/badge/📁_Ver_MP4_no_Repo-docs%2Ftrailer.mp4-1e293b?style=for-the-badge)](./docs/ordo-realitas-vtt-trailer.mp4)

</div>

---

## 📖 Sobre o Projeto

O **Ordo Realitas VTT** transforma o computador do Mestre em um servidor completo de campanha — sem mensalidades, sem contas externas obrigatórias e sem limites de armazenamento de mapas, tokens ou trilhas sonoras. Basta iniciar o servidor local e enviar o link (na mesma rede Wi-Fi/LAN, VPN ou via túnel HTTPS gratuito) junto com o código da operação (`ORD-XXX`) para que os jogadores entrem direto pelo navegador no PC ou celular.

---

## ✨ Principais Recursos

| Módulo | O que está incluso |
| :--- | :--- |
| 🗺️ **Mesa Tática & Fog of War** | Grid configurável (`1.5m`), Névoa de Guerra com pincel de revelação/ocultação em tempo real, múltiplos cenários por campanha, régua e sincronização instantânea via WebSocket. |
| 🧍 **Tokens Duplos (Silhueta ou Círculo PFP)** | Alterne livremente entre **Círculo com Retrato (PFP)** com anel da classe ou **Silhueta em Pé do Personagem** projetada sobre base tática isométrica, com troca automática entre **5 estados visuais** (*Normal, Ferido, Machucado, Insano e Morrendo*). |
| 📁 **Dossiês C.R.I.S. & Rolador Oficial** | Ficha completa integrada à mesa com pentágono de atributos, perícias `(ATR)d20kh1` (ou menor dado em atributo `0`), cálculo exato de crítico (multiplicando apenas os dados base da arma), condições oficiais e Grimório com teste de *O Custo do Paranormal* (`DT 20 + PE`). |
| ⚖️ **Isolamento Estrito de Sistemas** | Suporte dedicado tanto ao **Livro Básico v1.3** (26 origens, NEX 0%–99%, SAN + PE) quanto ao suplemento **Sobrevivendo ao Horror** (20 novas origens exclusivas, classe *Sobrevivente* Estágios 1–5 com trilhas próprias e opção de *Pontos de Determinação — PD*), sem misturar fichas de sistemas diferentes na mesma operação. |
| 🔐 **Cofre de Perfis Persistentes** | Sistema de contas locais salvas em disco no servidor com **PIN opcional (SHA-256)**, chave de recuperação (`ORDO-XXXX-XXXX`) e exportação/importação de backup `.ordo-profile.json` em 1 clique — ninguém perde fichas ao limpar o navegador ou trocar de PC/celular. |
| 🧶 **Mural Investigativo Interativo** | Quadro estilo detetive com fios coloridos por categoria (Conflito, Suspeita, Canônico, Paranormal, Ponta Solta), busca instantânea, filtros e envio de pistas (*handouts*) para a tela dos jogadores. |
| 🎙️ **Voz/Vídeo P2P + Soundboard SFX** | Sala tática WebRTC integrada na lateral da mesa, player sincronizado de música ambiente e Soundboard destacável (*pop-out*) para sustos e efeitos sonoros. |

---

## 🖼️ Galeria da Interface

| Mesa Tática (Tokens em Silhueta & Círculo PFP) | Mural Investigativo C.R.I.S. |
| :---: | :---: |
| ![Mesa Tática](docs/screenshots/02-tabletop-tactical.png) | ![Mural Investigativo](docs/screenshots/03-mural-investigativo.png) |

| Bestiário de Ameaças & Relíquias | Recrutamento C.R.I.S. (Isolamento de Sistemas) |
| :---: | :---: |
| ![Bestiário C.R.I.S.](docs/screenshots/04-cris-bestiario.png) | ![Wizard de Sistemas](docs/screenshots/05-wizard-sistemas.png) |

<details>
<summary><b>🔐 Ver Cofre do Investigador (Perfis Salvos, PIN & Backup .JSON)</b></summary>
<br />
<img src="docs/screenshots/06-cofre-perfis.png" alt="Cofre de Perfis Salvos" width="100%" />
</details>

---

## 🚀 Como Baixar e Hospedar em 2 Minutos

O servidor utiliza o runtime ultraleve **[Bun](https://bun.sh)** (zero pacotes externos pesados para instalar — o servidor HTTP e WebSocket roda nativamente).

### 1. Instale o Bun (apenas na máquina de quem vai hospedar)

- **Windows (PowerShell):**
  ```powershell
  powershell -c "irm bun.sh/install.ps1 | iex"
  ```
- **Linux / macOS (Terminal):**
  ```bash
  curl -fsSL https://bun.sh/install | bash
  ```

### 2. Baixe o Repositório

```bash
git clone https://github.com/TKxBro/ordo-realitas-vtt.git
cd ordo-realitas-vtt
```
*(Ou clique em **Code → Download ZIP** no topo desta página e extraia a pasta).*

### 3. Inicie o Servidor

- **No Windows:** dê dois cliques em **`start.bat`** (ou rode `bun run start` no terminal).
- **No Linux / macOS:**
  ```bash
  ./run.sh
  ```

Pronto! Abra o navegador em:
👉 **`http://localhost:8080/lobby.html`**

> Na primeira execução, o servidor cria automaticamente seu banco local `data/tabletop_data.json` a partir do pacote inicial (`data/tabletop_data.seed.json`) já com campanhas demonstrativas, agentes canônicos, monstros e pistas prontos para testar.

---

## 🌐 Como Jogar Online com os Amigos (Sem Abrir Portas no Roteador)

 Seus amigos **não precisam instalar nada** — eles acessam apenas pelo navegador (Chrome, Firefox, Edge ou Safari mobile). Você tem **3 formas seguras e gratuitas** de conectá-los à sua mesa:

### Opção A — Cloudflare Quick Tunnel (Mais Prático • Link HTTPS Temporário)
Gera um endereço aleatório `https://xxxx-xxxx.trycloudflare.com` que dura apenas enquanto seu terminal estiver aberto — não expõe portas permanentes no seu roteador e já habilita HTTPS para câmera/microfone WebRTC.

1. Instale o utilitário gratuito [`cloudflared`](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/):
   - **Windows:** `winget install --id Cloudflare.cloudflared`
   - **macOS:** `brew install cloudflared`
   - **Arch / Manjaro:** `sudo pacman -S cloudflared`
   - **Ubuntu / Debian:** baixe o `.deb` oficial no link acima.
2. Inicie o VTT já com túnel integrado:
   - **Linux / macOS:** `./run.sh --tunnel`
   - **Windows:** `start.bat --tunnel` *(ou rode `bun run tunnel` em um segundo terminal)*
3. O link público aparecerá no terminal **e no botão de status no topo do Lobby** para copiar em 1 clique!
4. Envie o link + o **Código de Convite da Campanha** (ex.: `ORD-772`, visível no botão **Convite** da Mesa Tática) aos jogadores.

### Opção B — Rede Privada Mesh (Tailscale / Radmin VPN / ZeroTier)
Se preferir que o servidor nunca gere nenhum link externo na internet e fique restrito exclusivamente aos computadores/celulares do seu grupo:
1. Conecte o grupo na mesma rede [Tailscale](https://tailscale.com/) ou [Radmin VPN](https://www.radmin-vpn.com/).
2. Inicie o servidor normalmente (`./run.sh` ou `start.bat`).
3. Compartilhe seu IP da VPN com a porta `:8080` (ex.: `http://100.x.y.z:8080/lobby.html`).

### Opção C — Mesma Rede Wi-Fi / Sessão Presencial (LAN)
Em mesas presenciais (TV/monitor na mesa + celulares dos jogadores como fichas C.R.I.S.): basta abrir `http://SEU-IP-LOCAL:8080/lobby.html` nos dispositivos conectados ao mesmo Wi-Fi.

---

## 🗂️ Estrutura do Projeto

```text
ordo-realitas-vtt/
├── server.js                  # Servidor HTTP + WebSocket em tempo real + API do Cofre de Perfis (Bun)
├── run.sh / start.bat         # Inicializadores de 1 clique (Linux/macOS e Windows)
├── scripts/
│   ├── tunnel.js              # Gerenciador cross-platform de Cloudflare Quick Tunnel (Bun)
│   └── tunnel_manager.py      # Alternativa em Python para o Quick Tunnel
├── data/
│   ├── tabletop_data.seed.json # Dados canônicos iniciais copiados no primeiro boot
│   ├── base_canon_graph.json  # Grafo base de evidências do Mural Investigativo
│   ├── profiles/              # Cofre local de perfis salvos (ignorado no Git)
│   ├── uploads/               # Retratos e mapas enviados pelos usuários (ignorado no Git)
│   └── sfx/                   # Áudios personalizados do Soundboard (ignorado no Git)
└── web/
    ├── lobby.html / lobby.js  # Terminal de Recepção, Cofre de Perfis e Wizard C.R.I.S.
    ├── tabletop.html          # Mesa Tática VTT (Canvas 2D, Fog of War, Combate, WebRTC)
    ├── tabletop-cris.html     # Terminal Mestre C.R.I.S. (Pastas de Agentes, Bestiário e Props)
    ├── index.html             # Mural Investigativo de Evidências e Teorias
    ├── sfx-popout.html        # Janela destacável de Soundboard do Mestre
    └── modules/               # Motores modulares de regras, rituais, condições, dados e áudio
```

---

## 🔒 Privacidade e Segurança por Padrão

Este repositório foi projetado para **auto-hospedagem limpa e segura**:
- **Zero exposição por padrão:** Todos os dados vivos da sua mesa (`data/tabletop_data.json`), perfis (`data/profiles/`), imagens enviadas (`data/uploads/`), sons (`data/sfx/`) e status de túnel (`data/tunnel_info.json`) ficam estritamente na sua máquina e estão protegidos no `.gitignore`.
- **Proteção do Cofre de Perfis:** O acesso HTTP estático direto a `/data/profiles/` retorna `403 Forbidden`; hashes de PIN nunca saem do servidor e as gravações utilizam escrita atômica (`.tmp` → `rename`) com backup automático `.bak`.
- **Túneis efêmeros:** Ao fechar o terminal (`Ctrl+C`), qualquer Quick Tunnel temporário é encerrado imediatamente.

---

## 📜 Créditos e Aviso Legal

Este é um projeto de fã **gratuito, independente e sem fins lucrativos**, distribuído sob a [Licença MIT](./LICENSE).
*Ordem Paranormal RPG* e *Sobrevivendo ao Horror* são propriedades intelectuais de **Rafael "Cellbit" Lange** e **Jambô Editora**. Para consultar as regras completas e apoiar os criadores, adquira os livros oficiais na [Jambô Editora](https://jamboeditora.com.br/).
