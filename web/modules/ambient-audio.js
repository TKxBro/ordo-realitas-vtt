/**
 * =====================================================================
 * AMBIENT AUDIO & SOUNDTRACK MODULE - ORDEM PARANORMAL TACTICAL VTT
 * web/modules/ambient-audio.js
 *
 * Módulo de Trilha Sonora, Ambiência Procedural e Efeitos Sincronizados.
 * Suporta sintetizadores procedurais via Web Audio API (sem dependências externas)
 * e reprodução de links diretos de áudio (MP3, OGG, WebM).
 * =====================================================================
 */

(function () {
  'use strict';

  // -------------------------------------------------------------------
  // 1. CONFIGURAÇÕES E ESTADO DO MÓDULO
  // -------------------------------------------------------------------
  const PRESET_TRACKS = [
    {
      id: 'rain_wind',
      title: 'Investigação Silenciosa (Chuva & Vento)',
      icon: '🌧️',
      desc: 'Ruído rosa filtrado com chuva constante, gotas estocásticas e rajadas de vento noturno.',
      isProcedural: true,
      themeClass: 'theme-investigation'
    },
    {
      id: 'blood_tension',
      title: 'Tensão Paranormal (Dissonância Sangue)',
      icon: '🩸',
      desc: 'Sub-bass drone a 45Hz com batimentos binaurais e cluster dissonante de terror.',
      isProcedural: true,
      themeClass: 'theme-blood'
    },
    {
      id: 'ordo_combat',
      title: 'Combate Ordo Realitas (Pulsação Tensa)',
      icon: '⚔️',
      desc: 'Batida percussiva sintética procedural (lub-dub tático a 104 BPM com sub-pulso de combate).',
      isProcedural: true,
      themeClass: 'theme-combat'
    },
    {
      id: 'other_side_frequency',
      title: 'Ecos do Outro Lado (Frequência & Fita)',
      icon: '👁️',
      desc: 'Frequência paranormal com pitch drift suave, ruído de fita cassete e ressonância espectral.',
      isProcedural: true,
      themeClass: 'theme-paranormal'
    }
  ];

  const YOUTUBE_PRESETS = [
    {
      id: 'yt_chuva_misterio',
      title: 'Chuva & Mistério Noir (YouTube)',
      videoId: 'mPZkdNFkNps',
      icon: '🌧️',
      desc: 'Chuva constante e trovões distantes para cenas lentas de investigação e laudos.',
      themeClass: 'theme-investigation'
    },
    {
      id: 'yt_terror_outrolado',
      title: 'Terror & Outro Lado (YouTube)',
      videoId: 'FWn8x3GTmCU',
      icon: '🩸',
      desc: 'Drones obscuros, frequências graves e tensão psicológica do Paranormal (Arkham Nights).',
      themeClass: 'theme-blood'
    },
    {
      id: 'yt_combate_epico',
      title: 'Combate Épico Paranormal (YouTube)',
      videoId: '1CpvOcYdCU8',
      icon: '⚔️',
      desc: 'Batidas táticas e percussão orquestral de alta adrenalina para confrontos.',
      themeClass: 'theme-combat'
    },
    {
      id: 'yt_investigacao_docs',
      title: 'Enigmas & Documentos (YouTube)',
      videoId: 'WPni755-Krg',
      icon: '👁️',
      desc: 'Sinos, cordas sutis e atmosfera para decifração de pistas e enigmas.',
      themeClass: 'theme-paranormal'
    }
  ];

  function parseMediaUrl(rawUrl) {
    if (!rawUrl) return null;
    const str = String(rawUrl).trim();

    // 1. YouTube (Playlist, Vídeos, Shorts, Music)
    // Detecta parâmetro de playlist (?list= ou &list=)
    let ytListId = null;
    const listMatch = str.match(/[?&]list=([a-zA-Z0-9_-]+)/i);
    if (listMatch) {
      ytListId = listMatch[1];
    }

    const ytVideoRegex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?|shorts)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i;
    const ytVideoMatch = str.match(ytVideoRegex);
    const ytVideoId = ytVideoMatch ? ytVideoMatch[1] : null;

    if (ytListId || ytVideoId) {
      const isPlaylist = Boolean(ytListId);
      let embedUrl = '';
      let title = '';

      if (ytListId && ytVideoId) {
        embedUrl = `https://www.youtube.com/embed/${ytVideoId}?list=${ytListId}&autoplay=1&enablejsapi=1&version=3`;
        title = `YouTube: Vídeo + Playlist`;
      } else if (ytListId) {
        embedUrl = `https://www.youtube.com/embed/videoseries?list=${ytListId}&autoplay=1&enablejsapi=1&version=3`;
        title = `YouTube: Playlist (${ytListId.slice(0, 10)}...)`;
      } else {
        embedUrl = `https://www.youtube.com/embed/${ytVideoId}?autoplay=1&enablejsapi=1&version=3`;
        title = `YouTube (${ytVideoId})`;
      }

      return {
        type: 'youtube',
        videoId: ytVideoId,
        playlistId: ytListId,
        isPlaylist,
        originalUrl: str,
        embedUrl,
        title
      };
    }

    // 2. Spotify (track, playlist, album, episode, show)
    const spRegex = /open\.spotify\.com\/(?:intl-[a-z0-9_-]+\/)?(track|playlist|album|episode|show)\/([a-zA-Z0-9]+)/i;
    const spMatch = str.match(spRegex);
    if (spMatch) {
      const kind = spMatch[1].toLowerCase();
      const id = spMatch[2];
      const isPlaylist = (kind === 'playlist' || kind === 'album');
      const kindLabel = kind === 'playlist' ? 'Playlist' : (kind === 'album' ? 'Álbum' : (kind === 'track' ? 'Faixa' : kind.toUpperCase()));

      return {
        type: 'spotify',
        kind,
        spotifyId: id,
        isPlaylist,
        originalUrl: str,
        embedUrl: `https://open.spotify.com/embed/${kind}/${id}?utm_source=generator&theme=0`,
        title: `Spotify (${kindLabel})`
      };
    }

    // 3. Link de Áudio Direto (MP3, OGG, WebM)
    let filename = 'Áudio Externo';
    try {
      const pathname = new URL(str).pathname;
      const fn = pathname.split('/').pop();
      if (fn) filename = decodeURIComponent(fn);
    } catch (e) {}

    return {
      type: 'direct',
      isPlaylist: false,
      originalUrl: str,
      title: filename
    };
  }
  const state = {
    audioCtx: null,
    masterGainNode: null,
    localGainNode: null,
    masterVolume: 0.7, // 0.0 - 1.0 (controlado pelo GM na sala)
    localVolume: 0.8,  // 0.0 - 1.0 (controlado pelo usuário individualmente)
    isLocallyMuted: false,
    isPlaying: false,
    isPaused: false,
    currentTrack: null, // { id, title, isProcedural, soundUrl, isLoop }
    activeProceduralCleanup: null,
    activeAudioElement: null,
    audioSourceNode: null,
    hasUnlockedAudio: false,
    dom: {},

    // Sincronização avançada de YouTube & Playlist
    currentVideoId: null,
    playlistIndex: 0,
    playlistId: null,
    localCurrentTime: 0,
    masterCurrentTime: 0,
    playerState: -1,
    pendingSyncTime: null,
    duckRatio: 1.0
  };

  let duckTimer = null;

  function applyDucking(durationSeconds = 2.0, duckRatio = 0.25) {
    state.duckRatio = Math.max(0.1, Math.min(1.0, duckRatio));

    // 1. YouTube ducking
    applyYouTubeVolume();

    // 2. WebAudio procedural ducking
    if (state.masterGainNode && state.audioCtx) {
      try {
        const now = state.audioCtx.currentTime;
        const ducked = state.masterVolume * state.duckRatio;
        state.masterGainNode.gain.cancelScheduledValues(now);
        state.masterGainNode.gain.setTargetAtTime(ducked, now, 0.05);
      } catch (_) {}
    }

    // 3. Direct HTMLAudioElement ducking
    if (state.activeAudioElement) {
      try {
        state.activeAudioElement.volume = Math.max(0, Math.min(1, state.masterVolume * state.localVolume * state.duckRatio));
      } catch (_) {}
    }

    if (duckTimer) clearTimeout(duckTimer);
    duckTimer = setTimeout(() => {
      restoreDucking();
    }, Math.max(400, Math.round(durationSeconds * 1000)));
  }

  function restoreDucking() {
    state.duckRatio = 1.0;
    applyYouTubeVolume();

    if (state.masterGainNode && state.audioCtx) {
      try {
        const now = state.audioCtx.currentTime;
        state.masterGainNode.gain.cancelScheduledValues(now);
        state.masterGainNode.gain.setTargetAtTime(state.masterVolume, now, 0.25);
      } catch (_) {}
    }

    if (state.activeAudioElement) {
      try {
        state.activeAudioElement.volume = Math.max(0, Math.min(1, state.masterVolume * state.localVolume));
      } catch (_) {}
    }
  }

  // Restaura preferências locais salvas
  try {
    const savedVol = localStorage.getItem('tabletop_ambient_local_vol');
    if (savedVol !== null) state.localVolume = Math.max(0, Math.min(1, parseFloat(savedVol)));
    const savedMute = localStorage.getItem('tabletop_ambient_local_mute');
    if (savedMute !== null) state.isLocallyMuted = (savedMute === 'true');
  } catch (err) {
    console.warn('[AmbientAudio] Erro ao carregar localStorage:', err);
  }

  // -------------------------------------------------------------------
  // 2. WEB AUDIO CONTEXT & GERENCIAMENTO DE GRAFOS
  // -------------------------------------------------------------------
  function getAudioContext() {
    if (!state.audioCtx) {
      const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtxClass) {
        console.error('[AmbientAudio] Web Audio API não suportada neste navegador.');
        return null;
      }
      state.audioCtx = new AudioCtxClass();

      // Master Gain (Volume da Sessão definido pelo Mestre)
      state.masterGainNode = state.audioCtx.createGain();
      state.masterGainNode.gain.setValueAtTime(state.masterVolume, state.audioCtx.currentTime);

      // Local Gain (Volume do Jogador Local + Mudo Local)
      state.localGainNode = state.audioCtx.createGain();
      const initialEffectiveLocal = state.isLocallyMuted ? 0 : state.localVolume;
      state.localGainNode.gain.setValueAtTime(initialEffectiveLocal, state.audioCtx.currentTime);

      // Roteamento: Fontes -> masterGain -> localGain -> destination
      state.masterGainNode.connect(state.localGainNode);
      state.localGainNode.connect(state.audioCtx.destination);
    }
    return state.audioCtx;
  }

  function applyLocalGainSmooth() {
    if (!state.localGainNode || !state.audioCtx) return;
    const target = state.isLocallyMuted ? 0 : state.localVolume;
    const now = state.audioCtx.currentTime;
    state.localGainNode.gain.cancelScheduledValues(now);
    state.localGainNode.gain.setTargetAtTime(target, now, 0.05);
  }

  function applyMasterGainSmooth() {
    if (!state.masterGainNode || !state.audioCtx) return;
    const dRatio = (typeof state.duckRatio === 'number') ? state.duckRatio : 1.0;
    const now = state.audioCtx.currentTime;
    state.masterGainNode.gain.cancelScheduledValues(now);
    state.masterGainNode.gain.setTargetAtTime(state.masterVolume * dRatio, now, 0.05);
  }

  // Desbloqueio suave de política de áudio
  function unlockAudioContext() {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().then(() => {
        state.hasUnlockedAudio = true;
        updateUI();
      }).catch(err => console.warn('[AmbientAudio] Resume failed:', err));
    } else {
      state.hasUnlockedAudio = true;
      updateUI();
    }
  }

  ['click', 'touchstart', 'keydown'].forEach(evt => {
    window.addEventListener(evt, unlockAudioContext, { passive: true, once: true });
  });

  // -------------------------------------------------------------------
  // 3. UTILITÁRIOS SINTÉTICOS DE ÁUDIO PROCEDURAL
  // -------------------------------------------------------------------

  /**
   * Gera um AudioBuffer contendo ruído rosa em estéreo
   */
  function createPinkNoiseBuffer(ctx, durationSeconds = 4) {
    const bufferSize = Math.floor(ctx.sampleRate * durationSeconds);
    const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);

    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.76160 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
        b6 = white * 0.115926;
      }
    }
    return buffer;
  }

  // -------------------------------------------------------------------
  // 4. SINTETIZADORES PROCEDURAIS TEMÁTICOS
  // -------------------------------------------------------------------

  /**
   * Faixa 1: 🌧️ Investigação Silenciosa (Chuva & Vento)
   */
  function startProceduralRainAndWind(ctx, destinationNode) {
    const cleanupFns = [];
    const masterTrackGain = ctx.createGain();
    masterTrackGain.gain.setValueAtTime(0.001, ctx.currentTime);
    masterTrackGain.gain.exponentialRampToValueAtTime(0.7, ctx.currentTime + 1.5);
    masterTrackGain.connect(destinationNode);

    const pinkBuffer = createPinkNoiseBuffer(ctx, 4);

    // --- Camada de Vento ---
    const windSource = ctx.createBufferSource();
    windSource.buffer = pinkBuffer;
    windSource.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'lowpass';
    windFilter.frequency.setValueAtTime(260, ctx.currentTime);
    windFilter.Q.setValueAtTime(2.5, ctx.currentTime);

    // LFO para rajadas de vento suaves
    const windLFO = ctx.createOscillator();
    windLFO.frequency.setValueAtTime(0.12, ctx.currentTime); // ~8s ciclo
    const windLFOGain = ctx.createGain();
    windLFOGain.gain.setValueAtTime(180, ctx.currentTime); // Modula freq 100Hz - 440Hz
    windLFO.connect(windLFOGain);
    windLFOGain.connect(windFilter.frequency);

    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.4, ctx.currentTime);

    windSource.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(masterTrackGain);

    windSource.start();
    windLFO.start();

    cleanupFns.push(() => {
      try { windSource.stop(); } catch (e) {}
      try { windLFO.stop(); } catch (e) {}
      windSource.disconnect();
      windFilter.disconnect();
      windLFO.disconnect();
      windLFOGain.disconnect();
    });

    // --- Camada de Chuva ---
    const rainSource = ctx.createBufferSource();
    rainSource.buffer = pinkBuffer;
    rainSource.loop = true;

    const rainBandpass = ctx.createBiquadFilter();
    rainBandpass.type = 'bandpass';
    rainBandpass.frequency.setValueAtTime(1100, ctx.currentTime);
    rainBandpass.Q.setValueAtTime(1.1, ctx.currentTime);

    const rainHighpass = ctx.createBiquadFilter();
    rainHighpass.type = 'highpass';
    rainHighpass.frequency.setValueAtTime(400, ctx.currentTime);

    const rainGain = ctx.createGain();
    rainGain.gain.setValueAtTime(0.5, ctx.currentTime);

    rainSource.connect(rainBandpass);
    rainBandpass.connect(rainHighpass);
    rainHighpass.connect(rainGain);
    rainGain.connect(masterTrackGain);

    rainSource.start();

    cleanupFns.push(() => {
      try { rainSource.stop(); } catch (e) {}
      rainSource.disconnect();
      rainBandpass.disconnect();
      rainHighpass.disconnect();
    });

    // --- Gotas Estocásticas ---
    let dropsActive = true;
    function scheduleNextDrop() {
      if (!dropsActive) return;
      const delay = 120 + Math.random() * 300;
      setTimeout(() => {
        if (!dropsActive) return;
        try {
          const osc = ctx.createOscillator();
          const dropGain = ctx.createGain();
          const freq = 3400 + Math.random() * 2200;
          const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(freq * 0.4, ctx.currentTime + 0.035);

          dropGain.gain.setValueAtTime(0.001, ctx.currentTime);
          dropGain.gain.exponentialRampToValueAtTime(0.04 + Math.random() * 0.03, ctx.currentTime + 0.003);
          dropGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.035);

          if (pan) {
            pan.pan.setValueAtTime((Math.random() * 2 - 1) * 0.8, ctx.currentTime);
            osc.connect(dropGain);
            dropGain.connect(pan);
            pan.connect(masterTrackGain);
          } else {
            osc.connect(dropGain);
            dropGain.connect(masterTrackGain);
          }

          osc.start();
          osc.stop(ctx.currentTime + 0.04);
        } catch (e) {}
        scheduleNextDrop();
      }, delay);
    }
    scheduleNextDrop();

    cleanupFns.push(() => {
      dropsActive = false;
      try {
        masterTrackGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.3);
        setTimeout(() => masterTrackGain.disconnect(), 400);
      } catch (e) {}
    });

    return () => {
      cleanupFns.forEach(fn => { try { fn(); } catch (e) {} });
    };
  }

  /**
   * Faixa 2: 🩸 Tensão Paranormal (Dissonância Sangue)
   */
  function startProceduralBloodTension(ctx, destinationNode) {
    const cleanupFns = [];
    const masterTrackGain = ctx.createGain();
    masterTrackGain.gain.setValueAtTime(0.001, ctx.currentTime);
    masterTrackGain.gain.exponentialRampToValueAtTime(0.65, ctx.currentTime + 2.0);
    masterTrackGain.connect(destinationNode);

    // --- Sub-Bass Binaural (44Hz e 45.5Hz gerando batimento de 1.5Hz) ---
    const subOsc1 = ctx.createOscillator();
    subOsc1.type = 'sine';
    subOsc1.frequency.setValueAtTime(44.0, ctx.currentTime);

    const subOsc2 = ctx.createOscillator();
    subOsc2.type = 'sine';
    subOsc2.frequency.setValueAtTime(45.5, ctx.currentTime);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.45, ctx.currentTime);

    subOsc1.connect(subGain);
    subOsc2.connect(subGain);
    subGain.connect(masterTrackGain);

    subOsc1.start();
    subOsc2.start();

    cleanupFns.push(() => {
      try { subOsc1.stop(); } catch (e) {}
      try { subOsc2.stop(); } catch (e) {}
      subOsc1.disconnect();
      subOsc2.disconnect();
      subGain.disconnect();
    });

    // --- Cluster Dissonante (Tritono e Segunda Menor de Terror) ---
    // A2 (110Hz), Bb2 (116.54Hz - atrito), Eb3 (155.56Hz - trítono)
    const pitches = [110.0, 116.54, 155.56];
    const dissonantGain = ctx.createGain();
    dissonantGain.gain.setValueAtTime(0.22, ctx.currentTime);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(280, ctx.currentTime);
    filter.Q.setValueAtTime(3.2, ctx.currentTime);

    // LFO varrendo lentamente o filtro ressonante
    const filterLFO = ctx.createOscillator();
    filterLFO.frequency.setValueAtTime(0.05, ctx.currentTime); // ~20s ciclo
    const filterLFOGain = ctx.createGain();
    filterLFOGain.gain.setValueAtTime(140, ctx.currentTime);
    filterLFO.connect(filterLFOGain);
    filterLFOGain.connect(filter.frequency);
    filterLFO.start();

    const oscs = pitches.map(p => {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(p, ctx.currentTime);
      o.connect(filter);
      o.start();
      return o;
    });

    filter.connect(dissonantGain);
    dissonantGain.connect(masterTrackGain);

    cleanupFns.push(() => {
      oscs.forEach(o => { try { o.stop(); } catch (e) {} o.disconnect(); });
      try { filterLFO.stop(); } catch (e) {}
      filterLFO.disconnect();
      filterLFOGain.disconnect();
      filter.disconnect();
      dissonantGain.disconnect();
      try {
        masterTrackGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.3);
        setTimeout(() => masterTrackGain.disconnect(), 400);
      } catch (e) {}
    });

    return () => {
      cleanupFns.forEach(fn => { try { fn(); } catch (e) {} });
    };
  }

  /**
   * Faixa 3: ⚔️ Combate Ordo Realitas (Pulsação Tensa)
   */
  function startProceduralCombatPulse(ctx, destinationNode) {
    const cleanupFns = [];
    const masterTrackGain = ctx.createGain();
    masterTrackGain.gain.setValueAtTime(0.001, ctx.currentTime);
    masterTrackGain.gain.exponentialRampToValueAtTime(0.7, ctx.currentTime + 1.2);
    masterTrackGain.connect(destinationNode);

    // Drone de fundo tenso (Dó menor / Ré menor)
    const bedOsc = ctx.createOscillator();
    bedOsc.type = 'triangle';
    bedOsc.frequency.setValueAtTime(73.42, ctx.currentTime); // D2
    const bedFilter = ctx.createBiquadFilter();
    bedFilter.type = 'lowpass';
    bedFilter.frequency.setValueAtTime(220, ctx.currentTime);
    const bedGain = ctx.createGain();
    bedGain.gain.setValueAtTime(0.3, ctx.currentTime);

    bedOsc.connect(bedFilter);
    bedFilter.connect(bedGain);
    bedGain.connect(masterTrackGain);
    bedOsc.start();

    cleanupFns.push(() => {
      try { bedOsc.stop(); } catch (e) {}
      bedOsc.disconnect();
      bedFilter.disconnect();
      bedGain.disconnect();
    });

    // Pulsação Rítmica (Heartbeat lub-dub e percussão sintética a 104 BPM = ~576ms)
    let isPulseRunning = true;
    const intervalMs = 576;

    function triggerLubDub() {
      if (!isPulseRunning) return;
      try {
        const now = ctx.currentTime;

        // Lub (Batimento 1)
        const kick1 = ctx.createOscillator();
        const kick1Gain = ctx.createGain();
        kick1.type = 'sine';
        kick1.frequency.setValueAtTime(135, now);
        kick1.frequency.exponentialRampToValueAtTime(38, now + 0.15);

        kick1Gain.gain.setValueAtTime(0.001, now);
        kick1Gain.gain.exponentialRampToValueAtTime(0.65, now + 0.006);
        kick1Gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

        kick1.connect(kick1Gain);
        kick1Gain.connect(masterTrackGain);
        kick1.start(now);
        kick1.stop(now + 0.2);

        // Dub (Batimento 2 - 160ms depois)
        const dubTime = now + 0.16;
        const kick2 = ctx.createOscillator();
        const kick2Gain = ctx.createGain();
        kick2.type = 'sine';
        kick2.frequency.setValueAtTime(105, dubTime);
        kick2.frequency.exponentialRampToValueAtTime(34, dubTime + 0.12);

        kick2Gain.gain.setValueAtTime(0.001, dubTime);
        kick2Gain.gain.exponentialRampToValueAtTime(0.48, dubTime + 0.006);
        kick2Gain.gain.exponentialRampToValueAtTime(0.001, dubTime + 0.14);

        kick2.connect(kick2Gain);
        kick2Gain.connect(masterTrackGain);
        kick2.start(dubTime);
        kick2.stop(dubTime + 0.16);
      } catch (e) {}
    }

    triggerLubDub();
    const pulseIntervalId = setInterval(triggerLubDub, intervalMs);

    cleanupFns.push(() => {
      isPulseRunning = false;
      clearInterval(pulseIntervalId);
      try {
        masterTrackGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.25);
        setTimeout(() => masterTrackGain.disconnect(), 350);
      } catch (e) {}
    });

    return () => {
      cleanupFns.forEach(fn => { try { fn(); } catch (e) {} });
    };
  }

  /**
   * Faixa 4: 👁️ Ecos do Outro Lado (Frequência & Fita)
   */
  function startProceduralOtherSide(ctx, destinationNode) {
    const cleanupFns = [];
    const masterTrackGain = ctx.createGain();
    masterTrackGain.gain.setValueAtTime(0.001, ctx.currentTime);
    masterTrackGain.gain.exponentialRampToValueAtTime(0.6, ctx.currentTime + 1.8);
    masterTrackGain.connect(destinationNode);

    // Camada de Ruído de Fita / Estática EVP
    const pinkBuffer = createPinkNoiseBuffer(ctx, 4);
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = pinkBuffer;
    noiseSource.loop = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'highpass';
    noiseFilter.frequency.setValueAtTime(2400, ctx.currentTime);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.18, ctx.currentTime);

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(masterTrackGain);
    noiseSource.start();

    cleanupFns.push(() => {
      try { noiseSource.stop(); } catch (e) {}
      noiseSource.disconnect();
      noiseFilter.disconnect();
      noiseGain.disconnect();
    });

    // Frequência Paranormal com Pitch Drift (280Hz - 340Hz)
    const carrierOsc = ctx.createOscillator();
    carrierOsc.type = 'sine';
    carrierOsc.frequency.setValueAtTime(310, ctx.currentTime);

    // LFO lento para drift
    const driftLFO = ctx.createOscillator();
    driftLFO.frequency.setValueAtTime(0.08, ctx.currentTime);
    const driftGain = ctx.createGain();
    driftGain.gain.setValueAtTime(28, ctx.currentTime);
    driftLFO.connect(driftGain);
    driftGain.connect(carrierOsc.frequency);
    driftLFO.start();

    // Harmônico de ressonância metálica
    const peakFilter = ctx.createBiquadFilter();
    peakFilter.type = 'peaking';
    peakFilter.frequency.setValueAtTime(1850, ctx.currentTime);
    peakFilter.Q.setValueAtTime(4.0, ctx.currentTime);
    peakFilter.gain.setValueAtTime(8, ctx.currentTime);

    const carrierGain = ctx.createGain();
    carrierGain.gain.setValueAtTime(0.24, ctx.currentTime);

    carrierOsc.connect(peakFilter);
    peakFilter.connect(carrierGain);
    carrierGain.connect(masterTrackGain);
    carrierOsc.start();

    cleanupFns.push(() => {
      try { carrierOsc.stop(); } catch (e) {}
      try { driftLFO.stop(); } catch (e) {}
      carrierOsc.disconnect();
      driftLFO.disconnect();
      driftGain.disconnect();
      peakFilter.disconnect();
      carrierGain.disconnect();
      try {
        masterTrackGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.3);
        setTimeout(() => masterTrackGain.disconnect(), 400);
      } catch (e) {}
    });

    return () => {
      cleanupFns.forEach(fn => { try { fn(); } catch (e) {} });
    };
  }

  // -------------------------------------------------------------------
  // 5. MOTOR DE REPRODUÇÃO LOCAL
  // -------------------------------------------------------------------
  function getPersistentEmbedHost() {
    let host = document.getElementById('ambient-persistent-embed-host');
    if (!host) {
      host = document.createElement('div');
      host.id = 'ambient-persistent-embed-host';
      host.className = 'ambient-persistent-embed-host';
      document.body.appendChild(host);
    }
    return host;
  }

  function sendYouTubeCommand(funcName, args = []) {
    const iframe = document.getElementById('ambient-yt-iframe');
    if (iframe && iframe.contentWindow) {
      try {
        iframe.contentWindow.postMessage(JSON.stringify({
          event: 'command',
          func: funcName,
          args: args || []
        }), '*');
      } catch (e) {}
    }
  }

  function applyYouTubeVolume() {
    const dRatio = (typeof state.duckRatio === 'number') ? state.duckRatio : 1.0;
    const effectiveVol = state.isLocallyMuted ? 0 : Math.round(state.masterVolume * state.localVolume * dRatio * 100);
    sendYouTubeCommand('setVolume', [effectiveVol]);
  }

  function isGmUser() {
    if (typeof window.isGM === 'function') return window.isGM();
    if (window.TabletopState) {
      if (typeof window.TabletopState.isAuthorizedGM === 'boolean') {
        return window.TabletopState.isAuthorizedGM && (window.TabletopState.mode === 'gm');
      }
      if (window.TabletopState.mode) return window.TabletopState.mode === 'gm';
    }
    return Boolean(document.body.classList.contains('mode-gm'));
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Playlist State & Track Cache
  let cachedPlaylistTracks = [];
  let currentLoadedPlaylistId = null;
  let isPlaylistDrawerOpen = true;

  async function loadPlaylistTracks(playlistId) {
    if (!playlistId) return;
    if (currentLoadedPlaylistId === playlistId && cachedPlaylistTracks.length > 0) {
      renderPlaylistTracksUI(false);
      return;
    }
    currentLoadedPlaylistId = playlistId;
    cachedPlaylistTracks = [];
    renderPlaylistTracksUI(true);

    try {
      const res = await fetch(`/api/playlist-info?list=${encodeURIComponent(playlistId)}`);
      const data = await res.json();
      if (data && data.success && Array.isArray(data.tracks) && data.tracks.length > 0) {
        cachedPlaylistTracks = data.tracks;
      }
    } catch (e) {
      console.warn('[AmbientAudio] Erro ao carregar faixas da playlist:', e);
    }
    renderPlaylistTracksUI(false);
  }

  function renderPlaylistTracksUI(isLoading = false) {
    const containers = [
      document.getElementById('ambient-playlist-items-scroll'),
      document.getElementById('ambient-modal-playlist-items-scroll')
    ];
    const badgeDocks = [
      document.getElementById('playlist-track-count-badge'),
      document.getElementById('modal-track-count-badge')
    ];

    const countText = cachedPlaylistTracks.length > 0 ? `(${cachedPlaylistTracks.length})` : '';
    badgeDocks.forEach(b => {
      if (b) b.textContent = countText;
    });

    containers.forEach(container => {
      if (!container) return;
      if (isLoading) {
        container.innerHTML = '<div class="playlist-loading-state">⏳ Carregando faixas da playlist...</div>';
        return;
      }
      if (!cachedPlaylistTracks || cachedPlaylistTracks.length === 0) {
        container.innerHTML = '<div class="playlist-empty-state">Nenhuma faixa encontrada na playlist pública.</div>';
        return;
      }

      container.innerHTML = cachedPlaylistTracks.map(track => {
        const isActive = (state.playlistIndex === track.index);
        return `
          <div class="playlist-item-row ${isActive ? 'is-active' : ''}" data-index="${track.index}" data-videoid="${escapeHtml(track.videoId)}">
            <span class="item-idx">#${track.index + 1}</span>
            <span class="item-title" title="${escapeHtml(track.title)}">${escapeHtml(track.title)}</span>
            ${isActive ? '<span class="item-tag-playing">▶ TOCANDO</span>' : ''}
          </div>
        `;
      }).join('');

      container.querySelectorAll('.playlist-item-row').forEach(row => {
        row.addEventListener('click', (e) => {
          e.stopPropagation();
          const idx = parseInt(row.getAttribute('data-index'), 10);
          const vId = row.getAttribute('data-videoid');
          selectPlaylistTrack(idx, vId);
        });
      });

      const activeEl = container.querySelector('.playlist-item-row.is-active');
      if (activeEl) {
        setTimeout(() => activeEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 50);
      }
    });
  }

  let isNavigatingPlaylist = false;
  let navPlaylistTimer = null;

  function markPlaylistNavigation() {
    isNavigatingPlaylist = true;
    if (navPlaylistTimer) clearTimeout(navPlaylistTimer);
    navPlaylistTimer = setTimeout(() => {
      isNavigatingPlaylist = false;
    }, 4000);
  }

  function selectPlaylistTrack(targetIndex, targetVideoId) {
    if (!isGmUser()) {
      if (typeof window.showToast === 'function') {
        window.showToast('🔒 Apenas o Mestre pode alterar a faixa da playlist da sala.', 'warning', 3000);
      }
      return;
    }
    markPlaylistNavigation();
    state.playlistIndex = targetIndex;
    const track = cachedPlaylistTracks[targetIndex];
    const resolvedVideoId = targetVideoId || (track ? track.videoId : state.currentVideoId);
    if (resolvedVideoId) state.currentVideoId = resolvedVideoId;
    if (state.currentTrack) {
      state.currentTrack.startedAt = Date.now();
      state.currentTrack.startPosition = 0;
    }

    if (resolvedVideoId) {
      sendYouTubeCommand('loadVideoById', [resolvedVideoId, 0]);
    } else {
      sendYouTubeCommand('playVideoAt', [targetIndex]);
    }
    setTimeout(() => {
      sendYouTubeCommand('seekTo', [0, true]);
      sendYouTubeCommand('playVideo');
    }, 150);

    renderPlaylistTracksUI(false);

    if (typeof window.broadcastSocketAction === 'function') {
      window.broadcastSocketAction({
        type: 'AMBIENT_AUDIO_PLAYLIST_NAV',
        action: 'jump',
        playlistIndex: targetIndex,
        videoId: resolvedVideoId || state.currentVideoId,
        playlistId: state.playlistId,
        seekSeconds: 0,
        startedAt: Date.now()
      });
    }

    const trackObj = cachedPlaylistTracks.find(t => t.index === targetIndex || t.videoId === resolvedVideoId);
    if (typeof window.showToast === 'function') {
      window.showToast(`Playlist: Sincronizando "${trackObj?.title || 'Faixa ' + (targetIndex + 1)}"`, 'info');
    }
  }

  function triggerPlaylistNav(action) {
    if (action === 'next') {
      state.playlistIndex = (state.playlistIndex || 0) + 1;
    } else if (action === 'prev') {
      state.playlistIndex = Math.max(0, (state.playlistIndex || 0) - 1);
    }
    const matchedTrack = cachedPlaylistTracks[state.playlistIndex];
    const targetVideoId = matchedTrack ? matchedTrack.videoId : null;
    selectPlaylistTrack(state.playlistIndex, targetVideoId);
  }

  // Heartbeat do relógio mestre para sincronização contínua com zero delay
  let gmHeartbeatInterval = null;
  function startGmSyncHeartbeat() {
    if (gmHeartbeatInterval) clearInterval(gmHeartbeatInterval);
    gmHeartbeatInterval = setInterval(() => {
      if (!isGmUser() || !state.isPlaying || state.isPaused) return;

      if (state.currentTrack && state.currentTrack.mediaType === 'youtube') {
        sendYouTubeCommand('getCurrentTime');

        let exactTime = state.localCurrentTime;
        if (!exactTime || exactTime <= 0) {
          if (state.currentTrack.startedAt) {
            exactTime = Math.max(0, (Date.now() - state.currentTrack.startedAt) / 1000 + (state.currentTrack.startPosition || 0));
          }
        }

        if (typeof window.broadcastSocketAction === 'function') {
          window.broadcastSocketAction({
            type: 'AMBIENT_AUDIO_TIME_SYNC',
            currentTime: exactTime || 0,
            videoId: state.currentVideoId,
            playlistIndex: state.playlistIndex,
            playlistId: state.playlistId,
            startedAt: state.currentTrack ? state.currentTrack.startedAt : Date.now(),
            t: Date.now()
          });
        }
      } else if (state.activeAudioElement && !state.activeAudioElement.paused) {
        if (typeof window.broadcastSocketAction === 'function') {
          window.broadcastSocketAction({
            type: 'AMBIENT_AUDIO_TIME_SYNC',
            currentTime: state.activeAudioElement.currentTime || 0,
            t: Date.now()
          });
        }
      }
    }, 2000);
  }

  // Monitor e corretor de drift para jogadores / celular (zero atraso)
  let clientSyncInterval = null;
  function startClientSyncWatchdog() {
    if (clientSyncInterval) clearInterval(clientSyncInterval);
    clientSyncInterval = setInterval(() => {
      if (isGmUser() || !state.isPlaying || state.isPaused || !state.currentTrack) return;

      if (state.currentTrack.mediaType === 'youtube' && state.playerState === 1 && state.currentTrack.startedAt) {
        const expectedTime = (Date.now() - state.currentTrack.startedAt) / 1000 + (state.currentTrack.startPosition || 0);
        const cur = state.localCurrentTime || 0;
        if (cur > 0) {
          const drift = Math.abs(expectedTime - cur);
          if (drift > 1.2) {
            console.log(`[AmbientAudio] Drift no player (${drift.toFixed(2)}s). Alinhando para ${expectedTime.toFixed(2)}s`);
            sendYouTubeCommand('seekTo', [expectedTime, true]);
          }
        }
      }
    }, 2500);
  }

  // Listener para capturar mensagens e estado emitidos pelo YouTube iframe
  window.addEventListener('message', (event) => {
    try {
      const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
      if (!data) return;

      const isGm = isGmUser();

      if (data.event === 'infoDelivery' || data.event === 'initialDelivery') {
        const info = data.info;
        if (!info) return;

        if (typeof info.currentTime === 'number') {
          state.localCurrentTime = info.currentTime;
          if (isGm) {
            state.masterCurrentTime = info.currentTime;
          }
        }

        if (info.playerState !== undefined) {
          state.playerState = info.playerState;
          if (info.playerState === 1 && !isGm) {
            if (state.pendingSyncTime !== null) {
              const syncT = state.pendingSyncTime;
              state.pendingSyncTime = null;
              sendYouTubeCommand('seekTo', [syncT, true]);
            } else if (state.currentTrack && state.currentTrack.startedAt) {
              // Verifica se o início da reprodução no celular atrasou devido ao buffering
              const expectedTime = (Date.now() - state.currentTrack.startedAt) / 1000 + (state.currentTrack.startPosition || 0);
              const cur = (typeof info.currentTime === 'number') ? info.currentTime : (state.localCurrentTime || 0);
              const lag = expectedTime - cur;
              if (lag > 0.8) {
                console.log(`[AmbientAudio] Player buffering finalizado com atraso de ${lag.toFixed(2)}s. Sincronizando relógio imediatamente.`);
                sendYouTubeCommand('seekTo', [expectedTime, true]);
                sendYouTubeCommand('playVideo');
              }
            }
          }
        }

        if (info.videoData && info.videoData.video_id) {
          const newVid = info.videoData.video_id;
          const oldVid = state.currentVideoId;
          state.currentVideoId = newVid;

          if (!isNavigatingPlaylist && info.playlistIndex !== undefined && info.playlistIndex >= 0) {
            state.playlistIndex = info.playlistIndex;
          }

          // Se for o GM e a música mudou na playlist automaticamente ao final de uma faixa
          if (isGm && oldVid && newVid !== oldVid && state.isPlaying && !isNavigatingPlaylist) {
            if (state.currentTrack) {
              state.currentTrack.startedAt = Date.now();
              state.currentTrack.startPosition = 0;
            }
            if (typeof window.broadcastSocketAction === 'function') {
              window.broadcastSocketAction({
                type: 'AMBIENT_AUDIO_PLAYLIST_NAV',
                action: 'jump',
                videoId: newVid,
                playlistIndex: state.playlistIndex,
                playlistId: state.playlistId,
                seekSeconds: 0,
                startedAt: Date.now()
              });
            }
          }
          renderPlaylistTracksUI(false);
        }

        if (!isNavigatingPlaylist && info.playlistIndex !== undefined && info.playlistIndex >= 0) {
          state.playlistIndex = info.playlistIndex;
          renderPlaylistTracksUI(false);
        }

        if (info.videoData && info.videoData.title && state.currentTrack) {
          const ytTitle = info.videoData.title;
          const hostTitleEl = document.querySelector('.ambient-embed-title');
          if (hostTitleEl && !hostTitleEl.textContent.includes(ytTitle)) {
            hostTitleEl.textContent = ytTitle;
            hostTitleEl.title = ytTitle;
          }
        }
      }
    } catch (e) {}
  });

  function renderEmbedPlayer(mediaInfo, seekSeconds = 0) {
    const host = getPersistentEmbedHost();
    const modalContainer = document.getElementById('ambient-embed-container');

    if (!mediaInfo) {
      host.innerHTML = '';
      host.style.display = 'none';
      if (modalContainer) {
        modalContainer.innerHTML = '';
        modalContainer.style.display = 'none';
      }
      return;
    }

    host.style.display = 'block';
    host.classList.remove('is-minimized');

    // Constrói o player no container persistente (para nunca cortar áudio ao fechar modal)
    if (mediaInfo.type === 'youtube') {
      let ytSrc = mediaInfo.embedUrl;
      if (!ytSrc) {
        if (state.playlistId) {
          ytSrc = `https://www.youtube.com/embed/${state.currentVideoId || 'videoseries'}?list=${state.playlistId}&autoplay=1&enablejsapi=1&version=3`;
        } else {
          ytSrc = `https://www.youtube.com/embed/${mediaInfo.videoId}?autoplay=1&enablejsapi=1&version=3`;
        }
      }
      if (seekSeconds > 0) {
        ytSrc += (ytSrc.includes('?') ? '&' : '?') + `start=${Math.floor(seekSeconds)}`;
      }

      const isGm = isGmUser();
      const closeTitle = isGm ? 'Parar reprodução global da mesa (Mestre)' : 'Ocultar player visual (o áudio continua)';

      host.innerHTML = `
        <div class="ambient-embed-card embed-yt">
          <div class="ambient-embed-header">
            <span class="ambient-embed-badge badge-yt">🔴 YouTube ${mediaInfo.isPlaylist ? 'Playlist' : 'Sincronizado'}</span>
            <span class="ambient-embed-title" title="${mediaInfo.title}">${mediaInfo.title}</span>
            <div class="ambient-embed-tools">
              <button id="btn-toggle-yt-dock" class="btn-embed-tool" type="button" title="Minimizar / Restaurar visual">📺</button>
              <button id="btn-close-yt-dock" class="btn-embed-tool" type="button" title="${closeTitle}">✕</button>
            </div>
          </div>
          ${mediaInfo.isPlaylist ? `
            <div class="ambient-embed-playlist-bar">
              <button id="btn-yt-playlist-prev" class="btn-playlist-nav" type="button" title="${isGm ? 'Faixa Anterior' : 'Faixa Anterior (Apenas Mestre)'}" ${isGm ? '' : 'style="opacity: 0.6;"'}>⏮ Anterior</button>
              <button id="btn-toggle-playlist-drawer" class="btn-playlist-toggle-drawer" type="button" title="Alternar Lista de Músicas">
                📑 Faixas <span id="playlist-track-count-badge"></span> ${isPlaylistDrawerOpen ? '▴' : '▾'}
              </button>
              <button id="btn-yt-playlist-next" class="btn-playlist-nav" type="button" title="${isGm ? 'Próxima Faixa' : 'Próxima Faixa (Apenas Mestre)'}" ${isGm ? '' : 'style="opacity: 0.6;"'}>Próxima ⏭</button>
            </div>
            <div id="ambient-playlist-drawer" class="ambient-playlist-drawer ${isPlaylistDrawerOpen ? '' : 'is-collapsed'}">
              <div class="ambient-playlist-drawer-header">
                <span class="drawer-title">LISTA DE REPRODUÇÃO</span>
                <span class="drawer-hint">Toque para selecionar faixa</span>
              </div>
              <div id="ambient-playlist-items-scroll" class="ambient-playlist-items-scroll">
                <div class="playlist-loading-state">Carregando faixas da playlist...</div>
              </div>
            </div>
          ` : ''}
          <div class="ambient-embed-iframe-wrap">
            <iframe id="ambient-yt-iframe" src="${ytSrc}" width="100%" height="${mediaInfo.isPlaylist ? '180' : '160'}" frameborder="0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>
          </div>
        </div>
      `;

      // Handlers de navegação da playlist no card flutuante
      if (mediaInfo.isPlaylist) {
        const prevBtn = host.querySelector('#btn-yt-playlist-prev');
        if (prevBtn) {
          prevBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (!isGmUser()) {
              if (typeof window.showToast === 'function') {
                window.showToast('🔒 Apenas o Mestre pode alterar as faixas da playlist da mesa.', 'warning', 3000);
              }
              return;
            }
            triggerPlaylistNav('prev');
          });
        }
        const nextBtn = host.querySelector('#btn-yt-playlist-next');
        if (nextBtn) {
          nextBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (!isGmUser()) {
              if (typeof window.showToast === 'function') {
                window.showToast('🔒 Apenas o Mestre pode alterar as faixas da playlist da mesa.', 'warning', 3000);
              }
              return;
            }
            triggerPlaylistNav('next');
          });
        }
        const drawerToggleBtn = host.querySelector('#btn-toggle-playlist-drawer');
        const drawerEl = host.querySelector('#ambient-playlist-drawer');
        if (drawerToggleBtn && drawerEl) {
          drawerToggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            isPlaylistDrawerOpen = !isPlaylistDrawerOpen;
            drawerEl.classList.toggle('is-collapsed', !isPlaylistDrawerOpen);
            drawerToggleBtn.innerHTML = `📑 Faixas <span id="playlist-track-count-badge">${cachedPlaylistTracks.length > 0 ? '(' + cachedPlaylistTracks.length + ')' : ''}</span> ${isPlaylistDrawerOpen ? '▴' : '▾'}`;
          });
        }
        if (mediaInfo.playlistId) {
          loadPlaylistTracks(mediaInfo.playlistId);
        }
      }

      const ytIframe = host.querySelector('#ambient-yt-iframe');
      if (ytIframe) {
        ytIframe.onload = () => {
          try {
            ytIframe.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1 }), '*');
          } catch (e) {}
          if (state.playlistIndex > 0) {
            sendYouTubeCommand('playVideoAt', [state.playlistIndex]);
          }
          if (seekSeconds > 0) {
            sendYouTubeCommand('seekTo', [seekSeconds, true]);
            sendYouTubeCommand('playVideo');
          }
          setTimeout(() => applyYouTubeVolume(), 300);
          setTimeout(() => {
            applyYouTubeVolume();
            if (state.playlistIndex > 0) sendYouTubeCommand('playVideoAt', [state.playlistIndex]);
            if (seekSeconds > 0) sendYouTubeCommand('seekTo', [seekSeconds, true]);
          }, 800);
          setTimeout(() => {
            if (seekSeconds > 0) sendYouTubeCommand('seekTo', [seekSeconds, true]);
          }, 1800);
        };
      }

    } else if (mediaInfo.type === 'spotify') {
      const isSpPlaylist = Boolean(mediaInfo.isPlaylist);
      const defaultHeight = isSpPlaylist ? '352' : '152';
      const isGmSp = isGmUser();
      const closeTitleSp = isGmSp ? 'Parar reprodução global da mesa (Mestre)' : 'Ocultar player visual (o áudio continua)';

      host.innerHTML = `
        <div class="ambient-embed-card embed-spotify">
          <div class="ambient-embed-header">
            <span class="ambient-embed-badge badge-spotify">🟢 Spotify ${isSpPlaylist ? 'Playlist' : 'Player'}</span>
            <span class="ambient-embed-title" title="${mediaInfo.title}">${mediaInfo.title}</span>
            <div class="ambient-embed-tools">
              ${isSpPlaylist ? `<button id="btn-toggle-spotify-height" class="btn-embed-tool" type="button" title="Alternar Tamanho da Lista (Expandir / Compactar)">↕</button>` : ''}
              <button id="btn-toggle-yt-dock" class="btn-embed-tool" type="button" title="Minimizar / Restaurar">📺</button>
              <button id="btn-close-yt-dock" class="btn-embed-tool" type="button" title="${closeTitleSp}">✕</button>
            </div>
          </div>
          <div class="ambient-embed-iframe-wrap spotify-wrap ${isSpPlaylist ? 'is-playlist' : ''}">
            <iframe id="ambient-spotify-iframe" src="${mediaInfo.embedUrl}" width="100%" height="${defaultHeight}" frameborder="0" allowtransparency="true" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="eager"></iframe>
          </div>
          <div class="ambient-spotify-hint">
            <span class="spotify-hint-icon">💡</span>
            <span>${isSpPlaylist ? 'Playlist Spotify: Toque em qualquer faixa acima para tocar no seu navegador.' : 'Toque no botão <strong>▶ Play</strong> acima para reproduzir no seu navegador.'}</span>
          </div>
        </div>
      `;

      if (isSpPlaylist) {
        const toggleHeightBtn = host.querySelector('#btn-toggle-spotify-height');
        const spWrap = host.querySelector('.spotify-wrap');
        const spIframe = host.querySelector('#ambient-spotify-iframe');
        if (toggleHeightBtn && spWrap && spIframe) {
          toggleHeightBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            spWrap.classList.toggle('is-collapsed');
            const isCollapsed = spWrap.classList.contains('is-collapsed');
            spIframe.height = isCollapsed ? '152' : '352';
          });
        }
      }
    }

    // Botões de minimizar e fechar do dock flutuante
    const toggleBtn = host.querySelector('#btn-toggle-yt-dock');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        host.classList.toggle('is-minimized');
      });
    }

    const closeBtn = host.querySelector('#btn-close-yt-dock');
    if (closeBtn) {
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (isGmUser()) {
          // Apenas o Mestre pode parar a reprodução da mesa para todos
          broadcastStop();
        } else {
          // Jogador: fecha/oculta apenas o seu dock visual localmente para não cobrir o mapa;
          // o áudio de fundo continua tocando e a música da sala NÃO é interrompida!
          host.style.display = 'none';
          host.dataset.playerDismissed = 'true';
          if (typeof window.showToast === 'function') {
            window.showToast('📺 Player de vídeo minimizado. O som continua tocando (controle o volume no player inferior).', 'info', 3000);
          }
        }
      });
    }

    // No modal do Mestre, exibe banner informativo com controles se for playlist
    if (modalContainer) {
      modalContainer.style.display = 'block';
      modalContainer.innerHTML = `
        <div class="ambient-modal-active-banner ${mediaInfo.type === 'youtube' ? 'banner-yt' : 'banner-spotify'}">
          <span class="ambient-modal-active-icon">${mediaInfo.type === 'youtube' ? '🔴' : '🟢'}</span>
          <div class="ambient-modal-active-text">
            <strong>${mediaInfo.title}</strong>
            <span>${mediaInfo.isPlaylist ? 'Playlist ativa sincronizada para todos os agentes na sessão' : 'Reproduzindo sincronizado em segundo plano para todos os agentes'}</span>
          </div>
          ${mediaInfo.isPlaylist && mediaInfo.type === 'youtube' ? `
            <div class="ambient-modal-playlist-tools">
              <button id="btn-modal-yt-prev" class="ambient-btn-mini-nav" type="button" title="Faixa Anterior">⏮ Anterior</button>
              <button id="btn-modal-yt-next" class="ambient-btn-mini-nav" type="button" title="Próxima Faixa">Próxima ⏭</button>
            </div>
          ` : ''}
          <button id="btn-modal-stop-embed" class="ambient-btn-mini-stop" type="button">⏹ Parar</button>
        </div>
        ${mediaInfo.isPlaylist && mediaInfo.type === 'youtube' ? `
          <div class="ambient-playlist-drawer in-modal">
            <div class="ambient-playlist-drawer-header">
              <span class="drawer-title">FAIXAS DA PLAYLIST SINCRONIZADA</span>
              <span class="drawer-hint">Clique em qualquer música para sincronizar a mesa</span>
            </div>
            <div id="ambient-modal-playlist-items-scroll" class="ambient-playlist-items-scroll">
              <div class="playlist-loading-state">Carregando faixas da playlist...</div>
            </div>
          </div>
        ` : ''}
      `;

      if (mediaInfo.isPlaylist && mediaInfo.type === 'youtube') {
        const mPrev = modalContainer.querySelector('#btn-modal-yt-prev');
        if (mPrev) {
          mPrev.addEventListener('click', () => triggerPlaylistNav('prev'));
        }
        const mNext = modalContainer.querySelector('#btn-modal-yt-next');
        if (mNext) {
          mNext.addEventListener('click', () => triggerPlaylistNav('next'));
        }
        renderPlaylistTracksUI(false);
      }

      const stopBtn = modalContainer.querySelector('#btn-modal-stop-embed');
      if (stopBtn) {
        stopBtn.addEventListener('click', () => broadcastStop());
      }
    }
  }

  function playTrackLocally(trackPayload) {
    const ctx = getAudioContext();

    // Se já havia algo tocando, interrompe suavemente primeiro
    stopTrackLocally(false);

    state.isPlaying = true;
    state.isPaused = false;
    state.currentTrack = trackPayload;

    if (trackPayload.volume !== undefined && trackPayload.volume !== null) {
      state.masterVolume = Math.max(0, Math.min(1, parseFloat(trackPayload.volume)));
      applyMasterGainSmooth();
    }

    // Calcula timestamp decorrido (seekSeconds) para sincronizar exatamente onde a música está
    let seekSeconds = 0;
    if (typeof trackPayload.seekSeconds === 'number' && trackPayload.seekSeconds > 0) {
      seekSeconds = trackPayload.seekSeconds;
    } else if (trackPayload.startedAt) {
      seekSeconds = Math.max(0, Math.floor((Date.now() - trackPayload.startedAt) / 1000) + (trackPayload.startPosition || 0));
    }

    const parsedMedia = trackPayload.soundUrl ? parseMediaUrl(trackPayload.soundUrl) : null;
    const mediaType = trackPayload.mediaType || (trackPayload.isProcedural ? 'procedural' : null) || parsedMedia?.type || 'direct';

    if (mediaType === 'youtube') {
      const mediaInfo = parsedMedia || {
        type: 'youtube',
        videoId: trackPayload.videoId,
        playlistId: trackPayload.playlistId,
        isPlaylist: Boolean(trackPayload.isPlaylist || trackPayload.playlistId),
        embedUrl: trackPayload.embedUrl || (trackPayload.videoId ? `https://www.youtube.com/embed/${trackPayload.videoId}?autoplay=1&enablejsapi=1&version=3` : ''),
        title: trackPayload.trackTitle
      };

      state.currentVideoId = mediaInfo.videoId || trackPayload.videoId || null;
      state.playlistId = mediaInfo.playlistId || trackPayload.playlistId || null;
      state.playlistIndex = trackPayload.playlistIndex !== undefined ? trackPayload.playlistIndex : (state.playlistIndex || 0);

      renderEmbedPlayer(mediaInfo, seekSeconds);

      if (isGmUser()) {
        startGmSyncHeartbeat();
      } else {
        startClientSyncWatchdog();
      }

      if (state.playlistId) {
        loadPlaylistTracks(state.playlistId);
      }
    } else if (mediaType === 'spotify') {
      const mediaInfo = parsedMedia || {
        type: 'spotify',
        kind: trackPayload.kind || 'track',
        isPlaylist: Boolean(trackPayload.isPlaylist || parsedMedia?.isPlaylist),
        embedUrl: trackPayload.embedUrl || parsedMedia?.embedUrl,
        title: trackPayload.trackTitle
      };
      renderEmbedPlayer(mediaInfo, seekSeconds);
    } else if (trackPayload.isProcedural || mediaType === 'procedural') {
      // Gerador sintetizado WebAudio local
      renderEmbedPlayer(null);
      if (ctx) {
        const dest = state.masterGainNode;
        if (trackPayload.trackId === 'rain_wind') {
          state.activeProceduralCleanup = startProceduralRainAndWind(ctx, dest);
        } else if (trackPayload.trackId === 'blood_tension') {
          state.activeProceduralCleanup = startProceduralBloodTension(ctx, dest);
        } else if (trackPayload.trackId === 'ordo_combat') {
          state.activeProceduralCleanup = startProceduralCombatPulse(ctx, dest);
        } else if (trackPayload.trackId === 'other_side_frequency') {
          state.activeProceduralCleanup = startProceduralOtherSide(ctx, dest);
        } else {
          console.warn('[AmbientAudio] ID de faixa procedural desconhecida:', trackPayload.trackId);
        }
      }
    } else if (trackPayload.soundUrl) {
      // Áudio externo direto via tag <audio> conectada ao grafo WebAudio
      renderEmbedPlayer(null);
      try {
        const audio = new Audio();
        audio.src = trackPayload.soundUrl;
        audio.crossOrigin = 'anonymous';
        audio.loop = (trackPayload.isLoop !== false);

        state.activeAudioElement = audio;

        if (seekSeconds > 0) {
          const applySeek = () => {
            try {
              if (audio.duration && seekSeconds < audio.duration) {
                audio.currentTime = seekSeconds;
              } else if (!audio.duration) {
                audio.currentTime = seekSeconds;
              }
            } catch (e) {}
          };
          audio.addEventListener('loadedmetadata', applySeek, { once: true });
          audio.addEventListener('canplay', applySeek, { once: true });
        }

        if (ctx) {
          try {
            const sourceNode = ctx.createMediaElementSource(audio);
            sourceNode.connect(state.masterGainNode);
            state.audioSourceNode = sourceNode;
          } catch (corsErr) {
            audio.volume = state.masterVolume * (state.isLocallyMuted ? 0 : state.localVolume);
          }
        }

        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise.catch(err => {
            console.warn('[AmbientAudio] Reprodução de áudio externo bloqueada:', err);
            updateUI();
          });
        }
      } catch (err) {
        console.error('[AmbientAudio] Erro ao carregar URL externa:', err);
        if (typeof window.showToast === 'function') {
          window.showToast('Erro ao carregar link de áudio: ' + err.message, 'error');
        }
      }
    }

    updateUI();
  }
  function stopTrackLocally(clearCurrentTrack = true) {
    if (gmHeartbeatInterval) {
      clearInterval(gmHeartbeatInterval);
      gmHeartbeatInterval = null;
    }
    if (clientSyncInterval) {
      clearInterval(clientSyncInterval);
      clientSyncInterval = null;
    }
    renderEmbedPlayer(null);

    if (state.activeProceduralCleanup) {
      try { state.activeProceduralCleanup(); } catch (e) {}
      state.activeProceduralCleanup = null;
    }

    if (state.activeAudioElement) {
      try {
        state.activeAudioElement.pause();
        state.activeAudioElement.src = '';
        state.activeAudioElement.load();
      } catch (e) {}
      state.activeAudioElement = null;
    }

    if (state.audioSourceNode) {
      try { state.audioSourceNode.disconnect(); } catch (e) {}
      state.audioSourceNode = null;
    }

    state.isPlaying = false;
    state.isPaused = false;
    if (clearCurrentTrack) {
      state.currentTrack = null;
    }
    updateUI();
  }
  function pauseTrackLocally() {
    if (!state.isPlaying) return;
    state.isPaused = true;
    sendYouTubeCommand('pauseVideo');
    if (state.activeAudioElement) {
      state.activeAudioElement.pause();
    } else if (state.audioCtx && state.masterGainNode) {
      state.masterGainNode.gain.setTargetAtTime(0.0001, state.audioCtx.currentTime, 0.1);
    }
    updateUI();
  }

  function resumeTrackLocally() {
    if (!state.isPlaying || !state.isPaused) return;
    state.isPaused = false;
    sendYouTubeCommand('playVideo');
    if (state.activeAudioElement) {
      state.activeAudioElement.play().catch(e => console.warn(e));
    }
    applyMasterGainSmooth();
    applyYouTubeVolume();
    updateUI();
  }

  function setMasterVolumeLocally(vol) {
    state.masterVolume = Math.max(0, Math.min(1, parseFloat(vol)));
    const dRatio = (typeof state.duckRatio === 'number') ? state.duckRatio : 1.0;
    applyMasterGainSmooth();
    if (state.activeAudioElement && !state.audioSourceNode) {
      state.activeAudioElement.volume = Math.max(0, Math.min(1, state.masterVolume * (state.isLocallyMuted ? 0 : state.localVolume) * dRatio));
    }
    applyYouTubeVolume();
    updateUI();
  }

  function setLocalVolume(vol) {
    state.localVolume = Math.max(0, Math.min(1, parseFloat(vol)));
    const dRatio = (typeof state.duckRatio === 'number') ? state.duckRatio : 1.0;
    try {
      localStorage.setItem('tabletop_ambient_local_vol', String(state.localVolume));
    } catch (e) {}
    applyLocalGainSmooth();
    if (state.activeAudioElement && !state.audioSourceNode) {
      state.activeAudioElement.volume = Math.max(0, Math.min(1, state.masterVolume * (state.isLocallyMuted ? 0 : state.localVolume) * dRatio));
    }
    applyYouTubeVolume();
    updateUI();
  }

  function toggleLocalMute() {
    state.isLocallyMuted = !state.isLocallyMuted;
    const dRatio = (typeof state.duckRatio === 'number') ? state.duckRatio : 1.0;
    try {
      localStorage.setItem('tabletop_ambient_local_mute', String(state.isLocallyMuted));
    } catch (e) {}
    applyLocalGainSmooth();
    if (state.activeAudioElement && !state.audioSourceNode) {
      state.activeAudioElement.volume = Math.max(0, Math.min(1, state.masterVolume * (state.isLocallyMuted ? 0 : state.localVolume) * dRatio));
    }
    if (state.isLocallyMuted) {
      sendYouTubeCommand('mute');
    } else {
      sendYouTubeCommand('unMute');
      applyYouTubeVolume();
    }
    updateUI();
  }
  // -------------------------------------------------------------------
  // 6. SINCRONIZAÇÃO EM TEMPO REAL VIA WEBSOCKET
  // -------------------------------------------------------------------
  function broadcastPlay(trackPayload) {
    if (!isGmUser()) {
      console.warn('Ambient Audio: Jogador tentou disparar broadcastPlay. Apenas o Mestre pode iniciar áudio da sala.');
      return;
    }
    const startedAt = trackPayload.startedAt || Date.now();
    const payloadWithTime = {
      ...trackPayload,
      startedAt,
      startPosition: trackPayload.startPosition || 0
    };
    if (typeof window.broadcastSocketAction === 'function') {
      window.broadcastSocketAction({
        type: 'AMBIENT_AUDIO_PLAY',
        trackId: payloadWithTime.trackId,
        trackTitle: payloadWithTime.trackTitle,
        mediaType: payloadWithTime.mediaType || (payloadWithTime.isProcedural ? 'procedural' : 'direct'),
        videoId: payloadWithTime.videoId || null,
        playlistId: payloadWithTime.playlistId || null,
        isPlaylist: Boolean(payloadWithTime.isPlaylist),
        embedUrl: payloadWithTime.embedUrl || null,
        isProcedural: Boolean(payloadWithTime.isProcedural),
        soundUrl: payloadWithTime.soundUrl || null,
        isLoop: payloadWithTime.isLoop !== false,
        startedAt,
        startPosition: payloadWithTime.startPosition || 0,
        volume: state.masterVolume
      });
    }
    playTrackLocally(payloadWithTime);
  }
  function broadcastStop() {
    if (!isGmUser()) {
      console.warn('Ambient Audio: Jogador tentou disparar broadcastStop. Apenas o Mestre pode parar o áudio da mesa.');
      stopTrackLocally(true);
      return;
    }
    if (typeof window.broadcastSocketAction === 'function') {
      window.broadcastSocketAction({
        type: 'AMBIENT_AUDIO_STOP'
      });
    }
    stopTrackLocally(true);
  }

  function broadcastVolume(newVolume) {
    if (!isGmUser()) {
      console.warn('Ambient Audio: Jogador tentou disparar broadcastVolume. Ajustando apenas volume local.');
      setLocalVolume(newVolume);
      return;
    }
    state.masterVolume = Math.max(0, Math.min(1, parseFloat(newVolume)));
    if (typeof window.broadcastSocketAction === 'function') {
      window.broadcastSocketAction({
        type: 'AMBIENT_AUDIO_VOLUME',
        volume: state.masterVolume
      });
    }
    setMasterVolumeLocally(state.masterVolume);
  }

  function handleIncomingSocketMessage(msg) {
    if (!msg || !msg.type) return;

    if (msg.type === 'AMBIENT_AUDIO_PLAY') {
      playTrackLocally({
        trackId: msg.trackId,
        trackTitle: msg.trackTitle || 'Ambiência Desconhecida',
        mediaType: msg.mediaType || (msg.isProcedural ? 'procedural' : 'direct'),
        videoId: msg.videoId || null,
        playlistId: msg.playlistId || null,
        isPlaylist: Boolean(msg.isPlaylist),
        embedUrl: msg.embedUrl || null,
        isProcedural: Boolean(msg.isProcedural),
        soundUrl: msg.soundUrl || null,
        isLoop: msg.isLoop !== false,
        startedAt: msg.startedAt,
        startPosition: msg.startPosition,
        seekSeconds: msg.seekSeconds,
        volume: (msg.volume !== undefined && msg.volume !== null) ? msg.volume : state.masterVolume
      });
    } else if (msg.type === 'AMBIENT_AUDIO_STOP') {
      stopTrackLocally(true);
    } else if (msg.type === 'AMBIENT_AUDIO_PAUSE') {
      pauseTrackLocally();
    } else if (msg.type === 'AMBIENT_AUDIO_RESUME') {
      resumeTrackLocally();
    } else if (msg.type === 'AMBIENT_AUDIO_VOLUME') {
      if (msg.volume !== undefined && msg.volume !== null) {
        setMasterVolumeLocally(msg.volume);
      }
    } else if (msg.type === 'AMBIENT_AUDIO_PLAYLIST_NAV') {
      if (isGmUser()) return; // Mestre já disparou localmente
      markPlaylistNavigation();

      if (msg.playlistIndex !== undefined && msg.playlistIndex >= 0) {
        state.playlistIndex = msg.playlistIndex;
      }
      if (msg.videoId) {
        state.currentVideoId = msg.videoId;
      }
      if (msg.playlistId) {
        state.playlistId = msg.playlistId;
      }
      if (state.currentTrack) {
        state.currentTrack.startedAt = msg.startedAt || Date.now();
        state.currentTrack.startPosition = 0;
      }

      if (msg.videoId) {
        sendYouTubeCommand('loadVideoById', [msg.videoId, msg.seekSeconds || 0]);
      } else if (msg.playlistIndex !== undefined && msg.playlistIndex >= 0) {
        sendYouTubeCommand('playVideoAt', [msg.playlistIndex]);
      } else if (msg.action === 'next') {
        sendYouTubeCommand('nextVideo');
      } else if (msg.action === 'prev') {
        sendYouTubeCommand('previousVideo');
      }

      sendYouTubeCommand('seekTo', [0, true]);
      sendYouTubeCommand('playVideo');

      if (state.playlistId) {
        loadPlaylistTracks(state.playlistId);
      } else {
        renderPlaylistTracksUI(false);
      }

      if (typeof window.showToast === 'function') {
        window.showToast(msg.action === 'next' ? 'Playlist: Avançando faixa sincronizada...' : (msg.action === 'prev' ? 'Playlist: Faixa anterior...' : 'Playlist: Nova faixa sincronizada...'), 'info');
      }
    } else if (msg.type === 'AMBIENT_AUDIO_TIME_SYNC' || msg.type === 'AMBIENT_AUDIO_SYNC_TIME') {
      if (isGmUser()) return; // Mestre é a fonte do relógio

      const targetTime = (typeof msg.currentTime === 'number') ? msg.currentTime : msg.seekSeconds;

      // Mantém startedAt do player calibrado com o relógio do mestre
      if (typeof targetTime === 'number' && state.currentTrack) {
        state.currentTrack.startedAt = Date.now() - Math.floor(targetTime * 1000);
        state.currentTrack.startPosition = 0;
      }

      // 1. Sincronização contínua do YouTube
      if (state.currentTrack && state.currentTrack.mediaType === 'youtube') {
        // Se o mestre está em um vídeo diferente da playlist
        if (msg.videoId && state.currentVideoId && msg.videoId !== state.currentVideoId) {
          state.currentVideoId = msg.videoId;
          if (msg.playlistIndex !== undefined) state.playlistIndex = msg.playlistIndex;
          sendYouTubeCommand('loadVideoById', [msg.videoId, targetTime || 0]);
          return;
        }

        // Se o índice da playlist divergiu
        if (msg.playlistIndex !== undefined && msg.playlistIndex >= 0 && state.playlistIndex !== msg.playlistIndex) {
          state.playlistIndex = msg.playlistIndex;
          sendYouTubeCommand('playVideoAt', [msg.playlistIndex]);
        }

        // Se o tempo divergiu por mais de 1.2s
        if (typeof targetTime === 'number') {
          const diff = Math.abs((state.localCurrentTime || 0) - targetTime);
          if (diff > 1.2) {
            if (state.playerState !== 1) {
              state.pendingSyncTime = targetTime;
            }
            sendYouTubeCommand('seekTo', [targetTime, true]);
            sendYouTubeCommand('playVideo');
          }
        }
      } else if (state.activeAudioElement && !state.activeAudioElement.paused && typeof targetTime === 'number') {
        const diff = Math.abs(state.activeAudioElement.currentTime - targetTime);
        if (diff > 1.2) {
          state.activeAudioElement.currentTime = targetTime;
        }
      }
    } else if (msg.type === 'REQUEST_AUDIO_STATE') {
      if (isGmUser() && state.isPlaying && state.currentTrack && typeof window.broadcastSocketAction === 'function') {
        const p = state.currentTrack;
        window.broadcastSocketAction({
          type: 'AMBIENT_AUDIO_PLAY',
          trackId: p.trackId,
          trackTitle: p.trackTitle,
          mediaType: p.mediaType,
          videoId: p.videoId,
          playlistId: p.playlistId,
          isPlaylist: p.isPlaylist,
          embedUrl: p.embedUrl,
          isProcedural: p.isProcedural,
          soundUrl: p.soundUrl,
          isLoop: p.isLoop,
          startedAt: p.startedAt,
          startPosition: p.startPosition,
          volume: state.masterVolume
        });
      }
    }
  }

  // Registra o handler modular no tabletop
  if (typeof window.registerTabletopMessageHandler === 'function') {
    window.registerTabletopMessageHandler(handleIncomingSocketMessage);
  } else {
    window.TabletopMessageHandlers = window.TabletopMessageHandlers || [];
    window.TabletopMessageHandlers.push(handleIncomingSocketMessage);
  }

  // -------------------------------------------------------------------
  // 7. CONSTRUÇÃO E INJEÇÃO DOS ELEMENTOS DOM
  // -------------------------------------------------------------------
  function buildDOM() {
    // 1. Botão do Header [ 🎵 Ambiência ]
    let hudBtn = document.getElementById('btn-hud-ambient-audio');
    if (!hudBtn) {
      const hudBar = document.querySelector('.map-floating-hud');
      if (hudBar) {
        hudBtn = document.createElement('button');
        hudBtn.id = 'btn-hud-ambient-audio';
        hudBtn.className = 'btn-hud-icon btn-ambient-hud gm-only';
        hudBtn.title = 'Controle de Trilha e Ambiência da Sessão';
        hudBtn.type = 'button';
        hudBtn.innerHTML = `
          <span class="ambient-icon">🎵</span>
          <span class="ambient-label">Ambiência</span>
          <span class="ambient-live-dot" id="ambient-hud-dot" style="display: none;"></span>
        `;
        // Insere preferencialmente ao lado do botão de dados ou no final da barra
        const diceBtn = document.getElementById('btn-quick-dice');
        if (diceBtn && diceBtn.parentNode === hudBar) {
          hudBar.insertBefore(hudBtn, diceBtn);
        } else {
          hudBar.appendChild(hudBtn);
        }
      }
    }
    state.dom.hudBtn = hudBtn;
    state.dom.hudDot = document.getElementById('ambient-hud-dot');

    // 2. Modal / Drawer do Mestre
    let modal = document.getElementById('ambient-audio-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'ambient-audio-modal';
      modal.className = 'ambient-modal-backdrop';
      modal.innerHTML = `
        <div class="ambient-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="ambient-modal-title">
          <!-- Header -->
          <div class="ambient-modal-header">
            <div class="ambient-header-left">
              <span class="ambient-header-tag">ORD-AUDIO // v1.0</span>
              <h3 class="ambient-header-title" id="ambient-modal-title">SISTEMA DE AMBIÊNCIA // ORDO</h3>
            </div>
            <button id="btn-ambient-modal-close" class="ambient-btn-close" type="button" title="Fechar Painel">✕</button>
          </div>

          <!-- Status Banner -->
          <div class="ambient-status-banner">
            <div class="ambient-status-info">
              <span id="ambient-status-pill" class="ambient-status-pill status-stopped">● PARADO</span>
              <span id="ambient-status-track" class="ambient-status-track-name">Nenhuma faixa ativa</span>
            </div>
          </div>

          <!-- Body -->
          <div class="ambient-modal-body">
            <!-- Player Embutido Ativo (YouTube / Spotify) -->
            <div id="ambient-embed-container" class="ambient-embed-container" style="display: none;"></div>

            <!-- Seção: URL Personalizada (YouTube, Spotify, MP3) -->
            <div class="ambient-custom-box-section">
              <div class="ambient-section-title">Colar Link (YouTube, Spotify ou Áudio Direto)</div>
              <div class="ambient-url-box">
                <div class="ambient-url-row">
                  <input type="text" id="ambient-custom-url-input" class="ambient-input-url" placeholder="Cole link do YouTube (watch/youtu.be), Spotify ou MP3 direto..." autocomplete="off" />
                  <button id="btn-ambient-play-url" class="ambient-btn-play-link" type="button">▶ Tocar Link</button>
                </div>
                <div id="ambient-url-detection-badge" class="ambient-url-detection-badge" style="display: none;"></div>
                <div class="ambient-url-options">
                  <label class="ambient-checkbox-label">
                    <input type="checkbox" id="ambient-custom-loop" checked />
                    <span>Repetir em loop contínuo</span>
                  </label>
                  <span class="ambient-sync-label">Sincroniza em tempo real com todos na mesa</span>
                </div>
              </div>
            </div>

            <!-- Seção: Trilhas Recomendadas (YouTube) -->
            <div>
              <div class="ambient-section-title">Trilhas Recomendadas (YouTube Sincronizado)</div>
              <div class="ambient-tracks-grid" id="ambient-youtube-presets-container">
                ${YOUTUBE_PRESETS.map(track => `
                  <div class="ambient-track-card ${track.themeClass}" data-track-id="${track.id}">
                    <div class="ambient-track-info">
                      <div class="ambient-track-icon">${track.icon}</div>
                      <div class="ambient-track-details">
                        <div class="ambient-track-title-row">
                          <span class="ambient-track-name">${track.title}</span>
                          <span class="ambient-tech-badge badge-yt">YouTube HD</span>
                        </div>
                        <p class="ambient-track-desc">${track.desc}</p>
                      </div>
                    </div>
                    <button class="ambient-btn-track-play ambient-btn-yt-preset" data-yt-id="${track.videoId}" data-track-id="${track.id}" data-track-title="${track.title}" type="button">
                      ▶ Tocar
                    </button>
                  </div>
                `).join('')}
              </div>
            </div>

            <!-- Seção: Ambiências Sintetizadas (Procedural WebAudio) -->
            <div>
              <div class="ambient-section-title">Ambiências Procedurais (Web Audio API Local)</div>
              <div class="ambient-tracks-grid" id="ambient-presets-container">
                ${PRESET_TRACKS.map(track => `
                  <div class="ambient-track-card ${track.themeClass}" data-track-id="${track.id}">
                    <div class="ambient-track-info">
                      <div class="ambient-track-icon">${track.icon}</div>
                      <div class="ambient-track-details">
                        <div class="ambient-track-title-row">
                          <span class="ambient-track-name">${track.title}</span>
                          <span class="ambient-tech-badge">Procedural</span>
                        </div>
                        <p class="ambient-track-desc">${track.desc}</p>
                      </div>
                    </div>
                    <button class="ambient-btn-track-play ambient-btn-procedural-preset" data-track-id="${track.id}" type="button">
                      ▶ Tocar
                    </button>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <!-- Footer: Controles Gerais -->
          <div class="ambient-modal-footer">
            <div class="ambient-volume-control-group">
              <span class="ambient-volume-label">🔊 Master Sessão:</span>
              <input type="range" id="ambient-master-slider" class="ambient-slider-master" min="0" max="100" value="70" />
              <span id="ambient-master-vol-val" class="ambient-volume-val">70%</span>
            </div>
            <div class="ambient-footer-actions">
              <button id="btn-ambient-pause-all" class="ambient-btn-footer ambient-btn-pause" type="button">⏸ Pausar</button>
              <button id="btn-ambient-stop-all" class="ambient-btn-footer ambient-btn-stop-all" type="button">⏹ Parar Geral</button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
    }
    state.dom.modal = modal;

    // 3. Player Flutuante do Jogador (Mobile & PC)
    let playerPill = document.getElementById('ambient-player-pill');
    if (!playerPill) {
      playerPill = document.createElement('div');
      playerPill.id = 'ambient-player-pill';
      playerPill.className = 'ambient-player-pill is-hidden';
      playerPill.innerHTML = `
        <div class="ambient-pill-equalizer" title="Equalizador de Ambiência">
          <span></span><span></span><span></span>
        </div>
        <div class="ambient-pill-info">
          <span id="ambient-pill-title" class="ambient-pill-title">Sem ambiência</span>
          <span id="ambient-pill-status" class="ambient-pill-status">Ordo Realitas</span>
        </div>
        <div class="ambient-pill-controls">
          <button id="btn-ambient-pill-mute" class="ambient-btn-pill-mute" type="button" title="Silenciar ambiência apenas para você (não afeta chamadas de voz)">
            🔊
          </button>
          <input type="range" id="ambient-pill-local-slider" class="ambient-slider-local" min="0" max="100" value="80" title="Seu volume de ambiência local" />
          <button id="btn-ambient-pill-gm" class="ambient-btn-pill-open-gm gm-only" type="button" title="Abrir Painel do Mestre">
            ⚙️
          </button>
        </div>
      `;
      document.body.appendChild(playerPill);
    }
    state.dom.playerPill = playerPill;
    state.dom.pillTitle = document.getElementById('ambient-pill-title');
    state.dom.pillStatus = document.getElementById('ambient-pill-status');
    state.dom.pillMuteBtn = document.getElementById('btn-ambient-pill-mute');
    state.dom.pillSlider = document.getElementById('ambient-pill-local-slider');
    state.dom.pillGmBtn = document.getElementById('btn-ambient-pill-gm');

    bindEvents();
    updateUI();
  }

  // -------------------------------------------------------------------
  // 8. EVENT LISTENERS
  // -------------------------------------------------------------------
  function bindEvents() {
    // Abrir/Fechar Modal
    if (state.dom.hudBtn) {
      state.dom.hudBtn.addEventListener('click', () => {
        unlockAudioContext();
        openModal();
      });
    }

    const closeBtn = document.getElementById('btn-ambient-modal-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', closeModal);
    }

    if (state.dom.modal) {
      state.dom.modal.addEventListener('click', (e) => {
        if (e.target === state.dom.modal) closeModal();
      });
    }

    // Botões de Play das Faixas Presets
    const presetsContainer = document.getElementById('ambient-presets-container');
    if (presetsContainer) {
      presetsContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('.ambient-btn-track-play');
        if (!btn) return;
        unlockAudioContext();

        const trackId = btn.getAttribute('data-track-id');
        const preset = PRESET_TRACKS.find(t => t.id === trackId);
        if (!preset) return;

        // Se a mesma faixa já estiver tocando, age como Stop; caso contrário, toca
        if (state.isPlaying && state.currentTrack && state.currentTrack.trackId === trackId) {
          broadcastStop();
        } else {
          broadcastPlay({
            trackId: preset.id,
            trackTitle: preset.title,
            isProcedural: true,
            isLoop: true
          });
        }
      });
    }

    // Presets do YouTube
    document.querySelectorAll('.ambient-btn-yt-preset').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        unlockAudioContext();
        const videoId = btn.getAttribute('data-yt-id');
        const trackId = btn.getAttribute('data-track-id');
        const title = btn.getAttribute('data-track-title');

        if (state.isPlaying && state.currentTrack && state.currentTrack.trackId === trackId) {
          broadcastStop();
        } else {
          broadcastPlay({
            trackId: trackId,
            trackTitle: title,
            mediaType: 'youtube',
            videoId: videoId,
            embedUrl: `https://www.youtube.com/embed/${videoId}?autoplay=1&enablejsapi=1`,
            isProcedural: false,
            isLoop: true
          });
        }
      });
    });

    // Detecção em tempo real e Botão Tocar Link Customizado (YouTube, Spotify, MP3)
    const btnPlayUrl = document.getElementById('btn-ambient-play-url');
    const inputUrl = document.getElementById('ambient-custom-url-input');
    const checkLoop = document.getElementById('ambient-custom-loop');
    const badgeEl = document.getElementById('ambient-url-detection-badge');

    if (inputUrl && badgeEl) {
      inputUrl.addEventListener('input', () => {
        const raw = inputUrl.value.trim();
        if (!raw) {
          badgeEl.style.display = 'none';
          return;
        }
        const parsed = parseMediaUrl(raw);
        badgeEl.style.display = 'inline-block';
        if (parsed.type === 'youtube') {
          badgeEl.className = 'ambient-url-detection-badge badge-yt';
          if (parsed.isPlaylist) {
            badgeEl.textContent = `🔴 YouTube Playlist Detectada (${parsed.playlistId.slice(0, 10)}...)`;
          } else {
            badgeEl.textContent = `🔴 YouTube Vídeo Detectado: ID ${parsed.videoId}`;
          }
        } else if (parsed.type === 'spotify') {
          badgeEl.className = 'ambient-url-detection-badge badge-spotify';
          badgeEl.textContent = `🟢 Spotify Detectado: ${parsed.isPlaylist ? 'PLAYLIST / ÁLBUM' : parsed.kind.toUpperCase()}`;
        } else {
          badgeEl.className = 'ambient-url-detection-badge badge-direct';
          badgeEl.textContent = `🎵 Áudio Direto Detectado: ${parsed.title}`;
        }
      });
    }

    if (btnPlayUrl && inputUrl) {
      btnPlayUrl.addEventListener('click', () => {
        unlockAudioContext();
        const rawUrl = inputUrl.value.trim();
        if (!rawUrl) {
          if (typeof window.showToast === 'function') {
            window.showToast('Cole um link do YouTube, Spotify ou link direto de áudio', 'warning');
          }
          inputUrl.focus();
          return;
        }

        const parsed = parseMediaUrl(rawUrl);
        broadcastPlay({
          trackId: (parsed.type === 'youtube' ? 'yt_' : (parsed.type === 'spotify' ? 'sp_' : 'custom_')) + Date.now(),
          trackTitle: parsed.title,
          mediaType: parsed.type,
          videoId: parsed.videoId || null,
          playlistId: parsed.playlistId || null,
          isPlaylist: Boolean(parsed.isPlaylist),
          embedUrl: parsed.embedUrl || null,
          isProcedural: false,
          soundUrl: rawUrl,
          isLoop: checkLoop ? checkLoop.checked : true,
          startedAt: Date.now(),
          startPosition: 0
        });

        if (typeof window.showToast === 'function') {
          window.showToast(`Iniciando ${parsed.title}...`, 'info');
        }
      });
    }

    // Slider de Volume Mestre (Broadcast)
    const masterSlider = document.getElementById('ambient-master-slider');
    const masterVolVal = document.getElementById('ambient-master-vol-val');
    if (masterSlider) {
      masterSlider.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value) / 100;
        if (masterVolVal) masterVolVal.textContent = Math.round(val * 100) + '%';
        setMasterVolumeLocally(val);
      });
      masterSlider.addEventListener('change', (e) => {
        const val = parseFloat(e.target.value) / 100;
        broadcastVolume(val);
      });
    }

    // Botões de Ação Geral do Mestre (Pause e Stop)
    const btnPauseAll = document.getElementById('btn-ambient-pause-all');
    if (btnPauseAll) {
      btnPauseAll.addEventListener('click', () => {
        if (!state.isPlaying) return;
        if (state.isPaused) {
          resumeTrackLocally();
          if (typeof window.broadcastSocketAction === 'function') {
            window.broadcastSocketAction({ type: 'AMBIENT_AUDIO_RESUME' });
          }
        } else {
          pauseTrackLocally();
          if (typeof window.broadcastSocketAction === 'function') {
            window.broadcastSocketAction({ type: 'AMBIENT_AUDIO_PAUSE' });
          }
        }
      });
    }

    const btnStopAll = document.getElementById('btn-ambient-stop-all');
    if (btnStopAll) {
      btnStopAll.addEventListener('click', () => {
        broadcastStop();
      });
    }

    // Player Flutuante: Mute Local
    if (state.dom.pillMuteBtn) {
      state.dom.pillMuteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        unlockAudioContext();
        toggleLocalMute();
      });
    }

    // Player Flutuante: Slider Local (interação fluida de toque e arraste)
    if (state.dom.pillSlider) {
      state.dom.pillSlider.addEventListener('click', (e) => e.stopPropagation());
      const onSliderChange = (e) => {
        unlockAudioContext();
        const val = parseFloat(e.target.value) / 100;
        setLocalVolume(val);
      };
      state.dom.pillSlider.addEventListener('input', onSliderChange);
      state.dom.pillSlider.addEventListener('change', onSliderChange);
    }

    // Player Flutuante: Botão GM / Abrir Modal
    if (state.dom.pillGmBtn) {
      state.dom.pillGmBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        unlockAudioContext();
        openModal();
      });
    }

    // Se o player pill estiver no modo "needs-gesture", toque destrava o áudio
    if (state.dom.playerPill) {
      state.dom.playerPill.addEventListener('click', (e) => {
        if (state.dom.playerPill.classList.contains('needs-gesture')) {
          unlockAudioContext();
        } else {
          // Clique no pill alterna exibição do visualizador do embed
          const host = document.getElementById('ambient-persistent-embed-host');
          if (host && host.innerHTML) {
            host.classList.toggle('is-minimized');
          }
        }
      });
    }
  }

  function openModal() {
    if (!state.dom.modal) return;
    state.dom.modal.classList.add('is-open');
    updateUI();
  }

  function closeModal() {
    if (!state.dom.modal) return;
    state.dom.modal.classList.remove('is-open');
  }

  // -------------------------------------------------------------------
  // 9. ATUALIZAÇÃO REATIVA DE INTERFACE
  // -------------------------------------------------------------------
  function updateUI() {
    const isPlaying = state.isPlaying && !state.isPaused;
    const currentTrackId = state.currentTrack ? state.currentTrack.trackId : null;
    const currentTrackTitle = state.currentTrack ? state.currentTrack.trackTitle : 'Nenhuma faixa ativa';

    // 1. Botão do Header
    if (state.dom.hudBtn) {
      state.dom.hudBtn.classList.toggle('is-playing', isPlaying);
    }
    if (state.dom.hudDot) {
      state.dom.hudDot.style.display = isPlaying ? 'inline-block' : 'none';
    }

    // 2. Status no Modal
    const statusPill = document.getElementById('ambient-status-pill');
    const statusTrack = document.getElementById('ambient-status-track');
    if (statusPill && statusTrack) {
      if (state.isPlaying) {
        if (state.isPaused) {
          statusPill.className = 'ambient-status-pill status-paused';
          statusPill.textContent = '⏸ PAUSADO';
        } else {
          statusPill.className = 'ambient-status-pill status-playing';
          statusPill.textContent = '● TOCANDO';
        }
        statusTrack.textContent = currentTrackTitle;
      } else {
        statusPill.className = 'ambient-status-pill status-stopped';
        statusPill.textContent = '● PARADO';
        statusTrack.textContent = 'Nenhuma faixa ativa';
      }
    }

    // Cards das Faixas
    document.querySelectorAll('.ambient-track-card').forEach(card => {
      const trackId = card.getAttribute('data-track-id');
      const isActive = (state.isPlaying && currentTrackId === trackId);
      card.classList.toggle('is-active', isActive);

      const playBtn = card.querySelector('.ambient-btn-track-play');
      if (playBtn) {
        if (isActive) {
          playBtn.textContent = '⏹ Parar';
        } else {
          playBtn.textContent = '▶ Tocar';
        }
      }
    });

    // Slider Master no Modal
    const masterSlider = document.getElementById('ambient-master-slider');
    const masterVolVal = document.getElementById('ambient-master-vol-val');
    if (masterSlider && document.activeElement !== masterSlider) {
      masterSlider.value = Math.round(state.masterVolume * 100);
    }
    if (masterVolVal) {
      masterVolVal.textContent = Math.round(state.masterVolume * 100) + '%';
    }

    const btnPauseAll = document.getElementById('btn-ambient-pause-all');
    if (btnPauseAll) {
      btnPauseAll.textContent = state.isPaused ? '▶ Retomar' : '⏸ Pausar';
      btnPauseAll.classList.toggle('is-paused', Boolean(state.isPaused));
    }

    // 3. Player Flutuante do Jogador
    if (state.dom.playerPill) {
      // Exibe quando houver faixa ou quando estiver tocando
      const showPill = state.isPlaying || Boolean(state.currentTrack);
      state.dom.playerPill.classList.toggle('is-hidden', !showPill);
      state.dom.playerPill.classList.toggle('is-playing', isPlaying);

      // Verificação de desbloqueio de áudio (autoplay restriction)
      const isBlocked = (state.audioCtx && state.audioCtx.state === 'suspended' && state.isPlaying);
      state.dom.playerPill.classList.toggle('needs-gesture', isBlocked);

      if (state.dom.pillTitle) {
        if (isBlocked) {
          state.dom.pillTitle.textContent = '🎵 Toque para ativar som';
        } else {
          state.dom.pillTitle.textContent = currentTrackTitle;
        }
      }

      if (state.dom.pillStatus) {
        if (isBlocked) {
          state.dom.pillStatus.textContent = 'Áudio pausado pelo navegador';
        } else if (state.isPaused) {
          state.dom.pillStatus.textContent = 'Pausado pelo Mestre';
        } else if (state.isLocallyMuted) {
          state.dom.pillStatus.textContent = 'Silenciado localmente';
        } else {
          state.dom.pillStatus.textContent = 'Ambiência Sincronizada';
        }
      }

      if (state.dom.pillMuteBtn) {
        state.dom.pillMuteBtn.classList.toggle('is-muted', state.isLocallyMuted);
        state.dom.pillMuteBtn.textContent = state.isLocallyMuted ? '🔇' : '🔊';
      }

      if (state.dom.pillSlider && document.activeElement !== state.dom.pillSlider) {
        state.dom.pillSlider.value = Math.round(state.localVolume * 100);
      }
    }

    updateMediaSession();
  }

  function updateMediaSession() {
    if (!('mediaSession' in navigator)) return;
    try {
      if (!state.isPlaying || !state.currentTrack) {
        navigator.mediaSession.playbackState = 'none';
        return;
      }

      const track = state.currentTrack;
      const title = track.trackTitle || track.title || 'Música da Campanha';
      const artwork = track.videoId
        ? [
            { src: `https://img.youtube.com/vi/${track.videoId}/hqdefault.jpg`, sizes: '480x360', type: 'image/jpeg' },
            { src: '/assets/icon.svg', sizes: '512x512', type: 'image/svg+xml' }
          ]
        : [{ src: '/assets/icon.svg', sizes: '512x512', type: 'image/svg+xml' }];

      navigator.mediaSession.metadata = new MediaMetadata({
        title: title,
        artist: 'Ordo Realitas VTT',
        album: 'Trilha Paranormal',
        artwork: artwork
      });

      navigator.mediaSession.playbackState = state.isPaused ? 'paused' : 'playing';

      navigator.mediaSession.setActionHandler('play', () => {
        if (state.isPaused) resumeTrackLocally();
      });
      navigator.mediaSession.setActionHandler('pause', () => {
        if (state.isPlaying && !state.isPaused) pauseTrackLocally();
      });
      navigator.mediaSession.setActionHandler('stop', () => {
        stopTrackLocally(false);
      });
      navigator.mediaSession.setActionHandler('nexttrack', () => {
        triggerPlaylistNav('next');
      });
      navigator.mediaSession.setActionHandler('previoustrack', () => {
        triggerPlaylistNav('prev');
      });
    } catch (e) {
      console.warn('[AmbientAudio] MediaSession error:', e);
    }
  }

  // -------------------------------------------------------------------
  // 10. INICIALIZAÇÃO
  // -------------------------------------------------------------------
  function init() {
    buildDOM();
    updateUI();

    // Solicita ao servidor e ao mestre a faixa ativa caso o usuário tenha acabado de entrar na sala
    setTimeout(() => {
      if (typeof window.broadcastSocketAction === 'function') {
        window.broadcastSocketAction({ type: 'REQUEST_AUDIO_STATE' });
      }
    }, 400);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // -------------------------------------------------------------------
  // 11. API PÚBLICA PARA EXTENSÕES E VERIFICAÇÃO AUTOMATIZADA
  // -------------------------------------------------------------------
  window.ambientAudio = {
    get state() { return state; },
    getState: () => state,
    get audioContext() { return getAudioContext(); },
    PRESET_TRACKS,
    YOUTUBE_PRESETS,
    parseMediaUrl,
    playTrack: playTrackLocally,
    stopTrack: stopTrackLocally,
    broadcastPlay,
    broadcastStop,
    broadcastVolume,
    selectPlaylistTrack,
    loadPlaylistTracks,
    setMasterVolume: setMasterVolumeLocally,
    setLocalVolume,
    toggleLocalMute,
    applyDucking,
    restoreDucking,
    openModal,
    closeModal,
    unlockAudio: unlockAudioContext
  };

  window.AmbientAudio = window.ambientAudio;

})();
