/**
 * ORDEM PARANORMAL - TABLETOP CANVAS ENGINE
 * High-performance battlemap, grid snapping, token management,
 * layer masking, and interactive fog of war.
 */

class TabletopCanvas {
  constructor(canvasElement) {
    this.canvas = canvasElement;
    this.ctx = canvasElement.getContext('2d', { alpha: false });

    // Viewport camera
    this.panX = 200;
    this.panY = 100;
    this.scale = 0.85;
    this.minScale = 0.2;
    this.maxScale = 3.0;

    // Grid configuration
    this.showGrid = true;
    this.gridSize = 60;
    this.gridColor = 'rgba(255, 255, 255, 0.12)';

    // State & Layers
    this.isGM = true;
    this.activeLayer = 'tokens'; // 'tokens', 'gm_hidden', 'fog'
    this.fogEnabled = true;

    // Map & Tokens data
    this.mapImage = null;
    this.mapWidth = 1800;
    this.mapHeight = 1200;
    this.tokens = [];
    this.selectedToken = null;
    this.hoveredToken = null;

    // Fog of war mask (Offscreen canvas mask)
    this.fogCanvas = document.createElement('canvas');
    this.fogCtx = this.fogCanvas.getContext('2d');
    this.fogBrushSize = 90;
    this.isFogPainting = false;
    this.fogAllRevealed = false;
    this.gmFogStrokes = [];
    this._lastFogBroadcast = 0;

    // Dragging & Interaction State Machine (Atlas VTT & Roll20)
    this.isPanning = false;
    this.pendingToken = null;
    this.dragStartScreen = { x: 0, y: 0 };
    this.dragStartWorld = { x: 0, y: 0 };
    this.dragStartPos = null;
    this.dragOffset = { x: 0, y: 0 };
    this.hasMovedPastThreshold = false;
    this.dragThreshold = 5; // 5px threshold to separate clicks from dragging
    this.isDraggingToken = false;
    this.draggedToken = null;
    this.isSpacePressed = false;
    this.lastMouse = { x: 0, y: 0 };

    // Image Caching & Token Shape Default ('circle' | 'figure')
    this.imageCache = new Map();
    this.defaultTokenShape = (typeof localStorage !== 'undefined' && localStorage.getItem('ordo_default_token_shape')) || 'circle';
    this._rafId = null;

    // Callbacks
    this.onTokenSelected = null;
    this.onTokenHovered = null;
    this.onTokenMoved = null;
    this.onTokenTransform = null;
    this.onTokenContextMenu = null;
    this.onMapChanged = null;
    this.onFogAction = null;

    // Initialize
    this._drawFrame = this._drawFrame.bind(this);
    this.render = this.requestRender.bind(this);
    this.resize();
    this.setupEventListeners();
    this.requestRender();
  }

  requestRender() {
    if (this._rafId !== null) return;
    this._rafId = requestAnimationFrame(this._drawFrame);
  }

  preloadImageUrl(url) {
    if (!url || this.imageCache.has(url)) return;
    const img = new Image();
    img.src = url;
    img.onload = () => {
      this.imageCache.set(url, img);
      this.requestRender();
    };
    img.onerror = () => {
      if (!url.startsWith('/') && !url.startsWith('data:') && !url.startsWith('http')) {
        const retryImg = new Image();
        retryImg.src = '/' + url;
        retryImg.onload = () => {
          this.imageCache.set(url, retryImg);
          this.requestRender();
        };
      }
    };
  }

  getTokenShape(tok) {
    if (!tok) return 'circle';
    if (tok.tokenShape === 'figure' || tok.tokenShape === 'circle') return tok.tokenShape;
    return this.defaultTokenShape || 'circle';
  }

  getTokenVisualHeight(tok) {
    const size = (tok && tok.size) || this.gridSize;
    if (this.getTokenShape(tok) !== 'figure') return size;
    const src = (tok && (tok.figureImage || tok.image)) || '';
    const img = this.imageCache.get(src);
    if (img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
      const ratio = img.naturalHeight / img.naturalWidth;
      if (ratio > 1.15) {
        return Math.min(size * 1.52, size * Math.min(1.52, ratio * 0.85));
      }
    }
    return size * 1.2;
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    this.dpr = dpr;
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.canvas.width = Math.round(rect.width * dpr);
    this.canvas.height = Math.round(rect.height * dpr);
    this.width = rect.width;
    this.height = rect.height;
    this.requestRender();
  }

  /* -------------------------------------------------------------
     Coordinate Space Transforms
  ------------------------------------------------------------- */
  screenToWorld(sx, sy) {
    return {
      x: (sx - this.panX) / this.scale,
      y: (sy - this.panY) / this.scale
    };
  }

  worldToScreen(wx, wy) {
    return {
      x: wx * this.scale + this.panX,
      y: wy * this.scale + this.panY
    };
  }

  getGridCenter(worldX, worldY, tokenSize = 60) {
    const grid = this.gridSize;
    const cells = Math.max(1, Math.round(tokenSize / grid));
    const cellX = Math.floor(worldX / grid);
    const cellY = Math.floor(worldY / grid);
    const centerX = cellX * grid + (cells * grid) / 2;
    const centerY = cellY * grid + (cells * grid) / 2;
    return { x: centerX, y: centerY };
  }

  snapToGrid(val) {
    return Math.floor(val / this.gridSize) * this.gridSize + (this.gridSize / 2);
  }

  /* -------------------------------------------------------------
     Token Motion & Eased Glide (Atlas VTT TokenGlide)
  ------------------------------------------------------------- */
  glideTokenTo(token, targetX, targetY, duration = 120) {
    if (!token) return;
    if (token._glideAnimId) {
      cancelAnimationFrame(token._glideAnimId);
      token._glideAnimId = null;
    }

    const startX = token.x;
    const startY = token.y;
    const dist = Math.hypot(targetX - startX, targetY - startY);

    // If practically already at target (< 1px), apply immediately
    if (dist < 1) {
      token.x = targetX;
      token.y = targetY;
      if (this.onTokenMoved) this.onTokenMoved(token);
      if (this.onTokenTransform) this.onTokenTransform(token);
      return;
    }

    const startTime = performance.now();

    const step = (currentTime) => {
      const elapsed = currentTime - startTime;
      const t = Math.min(1, elapsed / duration);
      // easeOutQuad curve: smooth deceleration into the target cell
      const ease = 1 - (1 - t) * (1 - t);

      token.x = startX + (targetX - startX) * ease;
      token.y = startY + (targetY - startY) * ease;
      this.requestRender();

      if (this.onTokenTransform) {
        this.onTokenTransform(token);
      }

      if (t < 1) {
        token._glideAnimId = requestAnimationFrame(step);
      } else {
        token.x = targetX;
        token.y = targetY;
        token._glideAnimId = null;
        if (token.type === 'player' && (this.isGM || !this.localPlayerId || token.character_id === this.localPlayerId || token.id === 'tok_' + this.localPlayerId)) {
          this.revealFogAt(token.x, token.y, (this.gridSize || 64) * 3.0);
        }
        if (this.onTokenMoved) this.onTokenMoved(token);
        if (this.onTokenTransform) this.onTokenTransform(token);
      }
    };

    token._glideAnimId = requestAnimationFrame(step);
  }

  snapTokenCenter(token, smooth = true) {
    if (!token) return;
    const center = this.getGridCenter(token.x, token.y, token.size || this.gridSize);
    if (smooth) {
      this.glideTokenTo(token, center.x, center.y, 120);
    } else {
      token.x = center.x;
      token.y = center.y;
      if (this.onTokenMoved) this.onTokenMoved(token);
      if (this.onTokenTransform) this.onTokenTransform(token);
    }
  }

  removeToken(tok) {
    if (tok && tok._glideAnimId) {
      cancelAnimationFrame(tok._glideAnimId);
      tok._glideAnimId = null;
    }
    const idx = this.tokens.indexOf(tok);
    if (idx !== -1) {
      this.tokens.splice(idx, 1);
      if (this.selectedToken === tok) this.selectedToken = null;
      if (this.onTokenSelected) this.onTokenSelected(null);
      this.render();
    }
  }

  /* -------------------------------------------------------------
     Map Loading & Fog Initialization
  ------------------------------------------------------------- */
  loadMap(mapData) {
    this.gridSize = mapData.grid_size || 60;
    this.mapWidth = mapData.width || 1800;
    this.mapHeight = mapData.height || 1200;

    // Setup fog of war offscreen canvas
    this.fogCanvas.width = this.mapWidth;
    this.fogCanvas.height = this.mapHeight;
    if (mapData.fog_state) {
      this.applyFogState(mapData.fog_state);
    } else {
      this.fogAllRevealed = false;
      this.gmFogStrokes = [];
      this.resetFog(true);
      this.syncPlayerVision(false);
    }

    // Load map image
    const img = new Image();
    img.src = mapData.image_url;
    img.onload = () => {
      this.mapImage = img;
      this.centerView();
      if (this.fogAllRevealed) {
        this.resetFog(false);
      } else {
        this.syncPlayerVision(false);
      }
      if (this.onMapChanged) this.onMapChanged(mapData);
    };
  }

  loadCustomMapFile(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.src = e.target.result;
      img.onload = () => {
        this.mapImage = img;
        this.mapWidth = img.naturalWidth || 1800;
        this.mapHeight = img.naturalHeight || 1200;
        this.fogCanvas.width = this.mapWidth;
        this.fogCanvas.height = this.mapHeight;
        this.resetFog(false);
        this.centerView();
      };
    };
    reader.readAsDataURL(file);
  }

  resetFog(hideAll = true) {
    this.fogAllRevealed = !hideAll;
    const ctx = this.fogCtx;
    ctx.clearRect(0, 0, this.fogCanvas.width, this.fogCanvas.height);
    if (hideAll) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.94)';
      ctx.fillRect(0, 0, this.fogCanvas.width, this.fogCanvas.height);
    }
    this.render();
  }

  applyFogState(fogState) {
    if (!fogState || typeof fogState !== 'object') return;
    this.fogAllRevealed = Boolean(fogState.allRevealed);
    this.gmFogStrokes = Array.isArray(fogState.strokes) ? fogState.strokes.slice() : [];
    if (this.fogAllRevealed) {
      this.resetFog(false);
    } else {
      this.resetFog(true);
      this.gmFogStrokes.forEach(s => {
        if (s.action === 'hide_brush') this.hideFogAt(s.x, s.y, s.r || 90);
        else this.revealFogAt(s.x, s.y, s.r || 90);
      });
      this.syncPlayerVision(false);
    }
  }

  applyFogStroke(stroke) {
    if (!stroke) return;
    if (!this.gmFogStrokes) this.gmFogStrokes = [];
    this.gmFogStrokes.push(stroke);
    if (stroke.action === 'hide_brush') {
      this.fogAllRevealed = false;
      this.hideFogAt(stroke.x, stroke.y, stroke.r || 90);
    } else {
      this.revealFogAt(stroke.x, stroke.y, stroke.r || 90);
    }
    this.render();
  }

  syncPlayerVision(resetMask = false) {
    if (this.fogAllRevealed) {
      this.fogCtx.clearRect(0, 0, this.fogCanvas.width, this.fogCanvas.height);
      this.render();
      return;
    }
    if (resetMask && this.fogCanvas.width > 0 && this.fogCanvas.height > 0) {
      this.resetFog(true);
      (this.gmFogStrokes || []).forEach(s => {
        if (s.action === 'hide_brush') this.hideFogAt(s.x, s.y, s.r || 90);
        else this.revealFogAt(s.x, s.y, s.r || 90);
      });
    }
    this.tokens.forEach(tok => {
      if (tok.type === 'player') {
        if (this.isGM || !this.localPlayerId || tok.character_id === this.localPlayerId || tok.id === 'tok_' + this.localPlayerId) {
          this.revealFogAt(tok.x, tok.y, (this.gridSize || 64) * 3.0);
        }
      }
    });
    this.render();
  }

  revealFogAt(worldX, worldY, radius = 100) {
    const ctx = this.fogCtx;
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    const grad = ctx.createRadialGradient(worldX, worldY, radius * 0.4, worldX, worldY, radius);
    grad.addColorStop(0, 'rgba(0, 0, 0, 1)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(worldX, worldY, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  hideFogAt(worldX, worldY, radius = 100) {
    const ctx = this.fogCtx;
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.94)';
    ctx.beginPath();
    ctx.arc(worldX, worldY, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  centerView() {
    this.scale = Math.min(this.width / this.mapWidth, this.height / this.mapHeight) * 0.95;
    this.panX = (this.width - this.mapWidth * this.scale) / 2;
    this.panY = (this.height - this.mapHeight * this.scale) / 2;
    this.requestRender();
  }

  /* -------------------------------------------------------------
     Tokens Management
  ------------------------------------------------------------- */
  setTokens(tokens) {
    this.tokens = tokens;
    this.syncPlayerVision(false);
    // Preload token avatar & figure images
    tokens.forEach(tok => {
      if (tok.image) this.preloadImageUrl(tok.image);
      if (tok.figureImage) this.preloadImageUrl(tok.figureImage);
    });
    this.requestRender();
  }

  hitTestToken(wx, wy) {
    // Top-to-bottom check supporting both 'circle' and tall 'figure' standees
    const minHitScreenPx = 28;
    const minHitWorld = minHitScreenPx / Math.max(0.1, this.scale);

    for (let i = this.tokens.length - 1; i >= 0; i--) {
      const tok = this.tokens[i];
      if (!this.isGM && (!tok.visible_to_players || tok.layer === 'gm_hidden')) {
        continue;
      }
      const size = tok.size || this.gridSize;
      const halfSize = Math.max(size / 2, minHitWorld);
      const hitTolerance = 10 / Math.max(0.1, this.scale);
      const isFigure = this.getTokenShape(tok) === 'figure';
      const topReach = isFigure ? Math.max(halfSize, this.getTokenVisualHeight(tok) - size * 0.25) : halfSize;

      if (Math.abs(wx - tok.x) <= halfSize + hitTolerance &&
          wy >= (tok.y - topReach - hitTolerance) &&
          wy <= (tok.y + halfSize + hitTolerance)) {
        return tok;
      }
    }
    return null;
  }

  /* -------------------------------------------------------------
     Event Listeners (Pan, Zoom, Drag, Fog Paint)
  ------------------------------------------------------------- */
  setupEventListeners() {
    window.addEventListener('resize', () => {
      this.resize();
      if (this.onTokenTransform && this.selectedToken) this.onTokenTransform(this.selectedToken);
    });

    // Spacebar Map Navigation (Pans when Space + Drag)
    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.code === 'Space' && !e.repeat) {
        this.isSpacePressed = true;
        if (!this.isDraggingToken) {
          this.canvas.style.cursor = 'grab';
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'Space') {
        this.isSpacePressed = false;
        if (!this.isDraggingToken && !this.isPanning) {
          this.canvas.style.cursor = 'default';
        }
      }
    });

    // Mouse Down
    this.canvas.addEventListener('mousedown', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      this.lastMouse = { x: mx, y: my };

      const world = this.screenToWorld(mx, my);

      // 1. Fog Brush Painting Mode (GM only)
      if (this.isGM && this.activeLayer === 'fog') {
        this.isFogPainting = true;
        if (e.button === 0) {
          this.revealFogAt(world.x, world.y, this.fogBrushSize);
          const stroke = { action: 'reveal_brush', x: Math.round(world.x), y: Math.round(world.y), r: this.fogBrushSize };
          this.gmFogStrokes.push(stroke);
          if (this.onFogAction) this.onFogAction(stroke);
        } else if (e.button === 2) {
          this.fogAllRevealed = false;
          this.hideFogAt(world.x, world.y, this.fogBrushSize);
          const stroke = { action: 'hide_brush', x: Math.round(world.x), y: Math.round(world.y), r: this.fogBrushSize };
          this.gmFogStrokes.push(stroke);
          if (this.onFogAction) this.onFogAction(stroke);
        }
        return;
      }

      // 2. Spacebar + Click or Middle Click = Forced Map Pan
      if (this.isSpacePressed || e.button === 1) {
        this.isPanning = true;
        this.canvas.parentElement.classList.add('grabbing');
        this.canvas.style.cursor = 'grabbing';
        return;
      }

      // 3. Left Click: Token Interaction or Background Pan
      if (e.button === 0) {
        const hit = this.hitTestToken(world.x, world.y);
        if (hit) {
          // Cancel any ongoing glide animation on this token
          if (hit._glideAnimId) {
            cancelAnimationFrame(hit._glideAnimId);
            hit._glideAnimId = null;
          }

          // PRINCÍPIO 2 (Atlas VTT): Congelar Pan completamente ao interagir com token
          this.isPanning = false;

          // PRINCÍPIO 1 (Atlas VTT): Limiar de 5px. NÃO inicia arrasto imediatamente.
          this.pendingToken = hit;
          this.dragStartScreen = { x: mx, y: my };
          this.dragStartWorld = { x: world.x, y: world.y };
          this.dragOffset = { x: world.x - hit.x, y: world.y - hit.y };
          this.hasMovedPastThreshold = false;
          this.isDraggingToken = false;
          this.draggedToken = null;
          return;
        } else {
          // Clique em espaço vazio: limpa seleção e inicia Pan suave do mapa
          this.selectedToken = null;
          this.pendingToken = null;
          this.hasMovedPastThreshold = false;
          this.isDraggingToken = false;
          this.draggedToken = null;
          if (this.onTokenSelected) this.onTokenSelected(null);
          if (this.onTokenTransform) this.onTokenTransform(null);

          this.isPanning = true;
          this.canvas.parentElement.classList.add('grabbing');
          this.canvas.style.cursor = 'grabbing';
        }
      }
    });

    // Mouse Move
    window.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const dx = mx - this.lastMouse.x;
      const dy = my - this.lastMouse.y;
      this.lastMouse = { x: mx, y: my };

      const world = this.screenToWorld(mx, my);

      if (this.isFogPainting) {
        const now = performance.now();
        if (e.buttons === 1) {
          this.revealFogAt(world.x, world.y, this.fogBrushSize);
          if (now - this._lastFogBroadcast > 40) {
            this._lastFogBroadcast = now;
            const stroke = { action: 'reveal_brush', x: Math.round(world.x), y: Math.round(world.y), r: this.fogBrushSize };
            this.gmFogStrokes.push(stroke);
            if (this.onFogAction) this.onFogAction(stroke);
          }
        } else if (e.buttons === 2) {
          this.fogAllRevealed = false;
          this.hideFogAt(world.x, world.y, this.fogBrushSize);
          if (now - this._lastFogBroadcast > 40) {
            this._lastFogBroadcast = now;
            const stroke = { action: 'hide_brush', x: Math.round(world.x), y: Math.round(world.y), r: this.fogBrushSize };
            this.gmFogStrokes.push(stroke);
            if (this.onFogAction) this.onFogAction(stroke);
          }
        }
        return;
      }

      // PRINCÍPIO 1 & 2 (Atlas VTT): Teste do Limiar de 5px & Arrastar Token
      if (this.pendingToken) {
        if (!this.hasMovedPastThreshold) {
          const dist = Math.hypot(mx - this.dragStartScreen.x, my - this.dragStartScreen.y);
          if (dist >= this.dragThreshold) {
            // Em modo Player, só pode arrastar o próprio token
            const canMove = this.isGM || (this.localPlayerId && this.pendingToken.character_id === this.localPlayerId);
            if (!canMove) {
              this.pendingToken = null;
              return;
            }

            // Ultrapassou o limiar de 5px -> Inicia o arrasto
            this.hasMovedPastThreshold = true;
            this.isDraggingToken = true;
            this.draggedToken = this.pendingToken;
            this.selectedToken = this.pendingToken;
            this.dragStartPos = { x: this.pendingToken.x, y: this.pendingToken.y };

            // Trazer para o topo da lista de renderização
            const idx = this.tokens.indexOf(this.pendingToken);
            if (idx !== -1) {
              this.tokens.splice(idx, 1);
              this.tokens.push(this.pendingToken);
            }

            this.canvas.style.cursor = 'grabbing';
            if (this.onTokenSelected) this.onTokenSelected(this.pendingToken);
            if (this.onTokenTransform) this.onTokenTransform(this.pendingToken);
          }
        }

        if (this.hasMovedPastThreshold && this.draggedToken) {
          this.draggedToken.x = world.x - this.dragOffset.x;
          this.draggedToken.y = world.y - this.dragOffset.y;
          this.canvas.style.cursor = 'grabbing';
          this.requestRender();
          if (this.onTokenTransform) this.onTokenTransform(this.draggedToken);
          return; // Trava para não rodar pan ou hover
        }
      }

      // Pan do Mapa (só roda se não houver interação ativa de token)
      if (this.isPanning && !this.pendingToken && !this.isDraggingToken) {
        this.panX += dx;
        this.panY += dy;
        this.canvas.style.cursor = 'grabbing';
        this.requestRender();
        if (this.onTokenTransform && this.selectedToken) this.onTokenTransform(this.selectedToken);
        return;
      }

      // Detecção de Hover e Atualização de Cursor
      if (!this.isPanning && !this.isDraggingToken) {
        const hovered = this.hitTestToken(world.x, world.y);
        if (hovered !== this.hoveredToken) {
          this.hoveredToken = hovered;
          this.requestRender();
          if (this.onTokenHovered) this.onTokenHovered(hovered);
        }

        if (this.isGM && this.activeLayer === 'fog') {
          this.canvas.style.cursor = 'crosshair';
          this.requestRender();
        } else if (this.isSpacePressed) {
          this.canvas.style.cursor = 'grab';
        } else if (hovered) {
          const canMove = this.isGM || (this.localPlayerId && hovered.character_id === this.localPlayerId);
          this.canvas.style.cursor = canMove ? 'grab' : 'pointer';
        } else {
          this.canvas.style.cursor = 'default';
        }
      }
    });

    // Mouse Up
    window.addEventListener('mouseup', (e) => {
      // PRINCÍPIO 1: Clique limpo se o mouse moveu menos de 5px (sem microdeslocamento)
      if (this.pendingToken && !this.hasMovedPastThreshold) {
        const clickedToken = this.pendingToken;
        this.selectedToken = clickedToken;

        const idx = this.tokens.indexOf(clickedToken);
        if (idx !== -1) {
          this.tokens.splice(idx, 1);
          this.tokens.push(clickedToken);
        }

        if (this.onTokenSelected) this.onTokenSelected(clickedToken);
        if (this.onTokenTransform) this.onTokenTransform(clickedToken);
      }

      // PRINCÍPIO 3 (Atlas VTT): Token Glide - Interpolação suave ao centro da grade
      if (this.isDraggingToken && this.draggedToken) {
        const tok = this.draggedToken;
        if (!e.shiftKey) {
          const center = this.getGridCenter(tok.x, tok.y, tok.size || this.gridSize);
          this.glideTokenTo(tok, center.x, center.y, 120);
        } else {
          // Placement livre segurando Shift
          if (this.onTokenMoved) this.onTokenMoved(tok);
          if (this.onTokenTransform) this.onTokenTransform(tok);
        }
      }

      // Reset total dos estados de arraste
      this.pendingToken = null;
      this.hasMovedPastThreshold = false;
      this.isDraggingToken = false;
      this.draggedToken = null;
      this.dragStartPos = null;
      this.isPanning = false;
      this.isFogPainting = false;
      this.canvas.parentElement.classList.remove('grabbing');
      this.canvas.style.cursor = this.isSpacePressed ? 'grab' : 'default';
      this.requestRender();
    });

    // Right Click (Context Menu on Tokens or Fog paint)
    this.canvas.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      if (this.isGM && this.activeLayer === 'fog') return;

      const rect = this.canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const world = this.screenToWorld(mx, my);
      const hit = this.hitTestToken(world.x, world.y);

      if (hit) {
        this.selectedToken = hit;
        if (this.onTokenSelected) this.onTokenSelected(hit);
        if (this.onTokenTransform) this.onTokenTransform(hit);
        if (this.onTokenContextMenu) {
          this.onTokenContextMenu(hit, e.clientX, e.clientY);
        }
      }
    });

    // Keyboard Navigation & Shortcuts for Tokens
    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (!this.selectedToken) return;
      const canControl = this.isGM || (this.localPlayerId && (this.selectedToken.character_id === this.localPlayerId || this.selectedToken.id === 'tok_' + this.localPlayerId));
      if (!canControl) return;

      // Delete / Backspace removes token (only GM can delete tokens)
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (this.isGM && this.selectedToken) {
          const removedTok = this.selectedToken;
          this.removeToken(removedTok);
          if (this.onTokenDeleted) this.onTokenDeleted(removedTok);
          if (this.onTokenTransform) this.onTokenTransform(null);
        }
        return;
      }

      // 'R' key rotates token by 45 degrees
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        this.selectedToken.rotation = ((this.selectedToken.rotation || 0) + 45) % 360;
        this.render();
        return;
      }

      // Arrow keys nudge by 1 grid cell
      const step = this.gridSize;
      let moved = false;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this.selectedToken.x -= step;
        moved = true;
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        this.selectedToken.x += step;
        moved = true;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        this.selectedToken.y -= step;
        moved = true;
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        this.selectedToken.y += step;
        moved = true;
      }
      if (moved) {
        if (this.selectedToken.type === 'player') {
          this.revealFogAt(this.selectedToken.x, this.selectedToken.y, (this.gridSize || 64) * 3.0);
        }
        this.requestRender();
        if (this.onTokenMoved) this.onTokenMoved(this.selectedToken);
        if (this.onTokenTransform) this.onTokenTransform(this.selectedToken);
      }
    });

    // Wheel Zoom
    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const rect = this.canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      const world = this.screenToWorld(mx, my);
      const zoomFactor = e.deltaY < 0 ? 1.12 : 0.89;
      const newScale = Math.min(this.maxScale, Math.max(this.minScale, this.scale * zoomFactor));

      if (newScale !== this.scale) {
        this.scale = newScale;
        this.panX = mx - world.x * this.scale;
        this.panY = my - world.y * this.scale;
        this.requestRender();
        if (this.onTokenTransform && this.selectedToken) {
          this.onTokenTransform(this.selectedToken);
        }
      }
    }, { passive: false });

    // ----------------------------------------------------
    // TOUCH EVENT LISTENERS (SUPORTE NATIVO MOBILE & TABLET — DRIFT-FREE PINCH + LONG PRESS + FOG)
    // ----------------------------------------------------
    this.canvas.style.touchAction = 'none';
    let touchStartDist = null;
    let touchStartScale = this.scale;
    let touchPinchWorld = null;
    let longPressTimer = null;

    this.canvas.addEventListener('touchstart', (e) => {
      if (longPressTimer) { clearTimeout(longPressTimer); longPressTimer = null; }
      if (e.touches.length === 1) {
        const t = e.touches[0];
        const rect = this.canvas.getBoundingClientRect();
        const mx = t.clientX - rect.left;
        const my = t.clientY - rect.top;
        this.lastMouse = { x: mx, y: my };
        const world = this.screenToWorld(mx, my);

        if (this.isGM && this.activeLayer === 'fog') {
          this.isFogPainting = true;
          this.revealFogAt(world.x, world.y, this.fogBrushSize);
          const stroke = { action: 'reveal_brush', x: Math.round(world.x), y: Math.round(world.y), r: this.fogBrushSize };
          this.gmFogStrokes.push(stroke);
          if (this.onFogAction) this.onFogAction(stroke);
          this.requestRender();
          return;
        }

        const hit = this.hitTestToken(world.x, world.y);
        if (hit) {
          if (hit._glideAnimId) {
            cancelAnimationFrame(hit._glideAnimId);
            hit._glideAnimId = null;
          }
          this.isPanning = false;
          this.pendingToken = hit;
          this.dragStartScreen = { x: mx, y: my };
          this.dragStartWorld = { x: world.x, y: world.y };
          this.dragOffset = { x: world.x - hit.x, y: world.y - hit.y };
          this.hasMovedPastThreshold = false;
          this.isDraggingToken = false;
          this.draggedToken = null;
          longPressTimer = setTimeout(() => {
            if (this.pendingToken === hit && !this.hasMovedPastThreshold && this.onTokenContextMenu) {
              this.selectedToken = hit;
              this.requestRender();
              if (this.onTokenSelected) this.onTokenSelected(hit);
              this.onTokenContextMenu(hit, t.clientX, t.clientY);
              this.pendingToken = null;
            }
          }, 520);
        } else {
          this.selectedToken = null;
          this.pendingToken = null;
          this.hasMovedPastThreshold = false;
          this.isDraggingToken = false;
          this.draggedToken = null;
          this.requestRender();
          if (this.onTokenSelected) this.onTokenSelected(null);
          if (this.onTokenTransform) this.onTokenTransform(null);
          this.isPanning = true;
        }
      } else if (e.touches.length === 2) {
        this.isPanning = false;
        this.isFogPainting = false;
        this.pendingToken = null;
        this.isDraggingToken = false;
        const t1 = e.touches[0];
        const t2 = e.touches[1];
        touchStartDist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
        touchStartScale = this.scale;
        const rect = this.canvas.getBoundingClientRect();
        const midX = (t1.clientX + t2.clientX) / 2 - rect.left;
        const midY = (t1.clientY + t2.clientY) / 2 - rect.top;
        touchPinchWorld = this.screenToWorld(midX, midY);
      }
    }, { passive: false });

    this.canvas.addEventListener('touchmove', (e) => {
      if (e.cancelable) e.preventDefault();
      if (e.touches.length === 1) {
        const t = e.touches[0];
        const rect = this.canvas.getBoundingClientRect();
        const mx = t.clientX - rect.left;
        const my = t.clientY - rect.top;
        const dx = mx - this.lastMouse.x;
        const dy = my - this.lastMouse.y;
        this.lastMouse = { x: mx, y: my };
        const world = this.screenToWorld(mx, my);

        if (this.isFogPainting && this.isGM && this.activeLayer === 'fog') {
          this.revealFogAt(world.x, world.y, this.fogBrushSize);
          const now = performance.now();
          if (now - this._lastFogBroadcast > 40) {
            this._lastFogBroadcast = now;
            const stroke = { action: 'reveal_brush', x: Math.round(world.x), y: Math.round(world.y), r: this.fogBrushSize };
            this.gmFogStrokes.push(stroke);
            if (this.onFogAction) this.onFogAction(stroke);
          }
          this.requestRender();
          return;
        }

        if (this.pendingToken) {
          if (!this.hasMovedPastThreshold) {
            const dist = Math.hypot(mx - this.dragStartScreen.x, my - this.dragStartScreen.y);
            if (dist >= this.dragThreshold) {
              if (longPressTimer) { clearTimeout(longPressTimer); longPressTimer = null; }
              const canMove = this.isGM || (this.localPlayerId && (this.pendingToken.character_id === this.localPlayerId || this.pendingToken.id === 'tok_' + this.localPlayerId));
              if (!canMove) {
                this.pendingToken = null;
                return;
              }
              this.hasMovedPastThreshold = true;
              this.isDraggingToken = true;
              this.draggedToken = this.pendingToken;
              this.selectedToken = this.pendingToken;
              this.dragStartPos = { x: this.pendingToken.x, y: this.pendingToken.y };
              if (this.onTokenSelected) this.onTokenSelected(this.pendingToken);
            }
          }

          if (this.isDraggingToken && this.draggedToken) {
            const canMove = this.isGM || (this.localPlayerId && (this.draggedToken.character_id === this.localPlayerId || this.draggedToken.id === 'tok_' + this.localPlayerId));
            if (canMove) {
              this.draggedToken.x = world.x - this.dragOffset.x;
              this.draggedToken.y = world.y - this.dragOffset.y;
              this.requestRender();
              if (this.onTokenTransform) this.onTokenTransform(this.draggedToken);
            }
          }
          return;
        }

        if (this.isPanning) {
          this.panX += dx;
          this.panY += dy;
          this.requestRender();
          if (this.onTokenTransform && this.selectedToken) {
            this.onTokenTransform(this.selectedToken);
          }
        }
      } else if (e.touches.length === 2 && touchStartDist && touchPinchWorld) {
        if (longPressTimer) { clearTimeout(longPressTimer); longPressTimer = null; }
        const t1 = e.touches[0];
        const t2 = e.touches[1];
        const currentDist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
        const factor = currentDist / (touchStartDist || 1);
        const newScale = Math.min(this.maxScale, Math.max(this.minScale, touchStartScale * factor));

        const rect = this.canvas.getBoundingClientRect();
        const mx = (t1.clientX + t2.clientX) / 2 - rect.left;
        const my = (t1.clientY + t2.clientY) / 2 - rect.top;

        this.scale = newScale;
        this.panX = mx - touchPinchWorld.x * this.scale;
        this.panY = my - touchPinchWorld.y * this.scale;
        this.requestRender();
        if (this.onTokenTransform && this.selectedToken) {
          this.onTokenTransform(this.selectedToken);
        }
      }
    }, { passive: false });

    window.addEventListener('touchend', () => {
      if (longPressTimer) { clearTimeout(longPressTimer); longPressTimer = null; }
      touchStartDist = null;
      touchPinchWorld = null;
      this.isFogPainting = false;
      if (this.pendingToken && !this.hasMovedPastThreshold) {
        const clickedToken = this.pendingToken;
        this.selectedToken = clickedToken;
        const idx = this.tokens.indexOf(clickedToken);
        if (idx !== -1) {
          this.tokens.splice(idx, 1);
          this.tokens.push(clickedToken);
        }
        if (this.onTokenSelected) this.onTokenSelected(clickedToken);
        if (this.onTokenTransform) this.onTokenTransform(clickedToken);
      }

      if (this.isDraggingToken && this.draggedToken) {
        const tok = this.draggedToken;
        const center = this.getGridCenter(tok.x, tok.y, tok.size || this.gridSize);
        this.glideTokenTo(tok, center.x, center.y, 120);
        if (this.onTokenMoved) this.onTokenMoved(tok);
        if (this.onTokenTransform) this.onTokenTransform(tok);
      }

      this.pendingToken = null;
      this.hasMovedPastThreshold = false;
      this.isDraggingToken = false;
      this.draggedToken = null;
      this.dragStartPos = null;
      this.isPanning = false;
      this.requestRender();
    });

    // Drag and Drop Map Files
    const dropZone = document.getElementById('map-drop-zone');
    const container = this.canvas.parentElement;

    container.addEventListener('dragover', (e) => {
      e.preventDefault();
      if (dropZone) dropZone.classList.add('active');
    });

    container.addEventListener('dragleave', (e) => {
      if (e.relatedTarget === null && dropZone) {
        dropZone.classList.remove('active');
      }
    });

    container.addEventListener('drop', (e) => {
      e.preventDefault();
      if (dropZone) dropZone.classList.remove('active');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        this.loadCustomMapFile(e.dataTransfer.files[0]);
      }
    });
  }

  /* -------------------------------------------------------------
     EVENT-DRIVEN BATTLEMAP RENDERER (0% IDLE CPU/GPU)
  ------------------------------------------------------------- */
  _drawFrame() {
    this._rafId = null;
    const ctx = this.ctx;
    const dpr = this.dpr;

    // Reset transform & clear
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0a0e14';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Apply Camera transform
    ctx.setTransform(
      this.scale * dpr, 0,
      0, this.scale * dpr,
      this.panX * dpr, this.panY * dpr
    );

    // 1. Layer 0: Battlemap Background
    if (this.mapImage && this.mapImage.complete) {
      ctx.drawImage(this.mapImage, 0, 0, this.mapWidth, this.mapHeight);
    } else {
      ctx.fillStyle = '#10141a';
      ctx.fillRect(0, 0, this.mapWidth, this.mapHeight);
    }

    // 2. Layer 1: Tactical Square Grid
    if (this.showGrid) {
      this.drawGrid(ctx);
    }

    // 3. Layer 2 & 3: Tokens (Players & Monsters — 'circle' PFP or 'figure' Character Silhouette)
    this.drawTokens(ctx);

    // 4. Layer 4: Fog of War
    if (this.fogEnabled) {
      ctx.save();
      ctx.globalAlpha = this.isGM ? 0.65 : 1.0;
      ctx.drawImage(this.fogCanvas, 0, 0);
      ctx.restore();
    }

    // 5. Active GM Fog Brush Cursor
    if (this.isGM && this.activeLayer === 'fog') {
      const world = this.screenToWorld(this.lastMouse.x, this.lastMouse.y);
      ctx.save();
      ctx.strokeStyle = '#ecc246';
      ctx.lineWidth = 2 / this.scale;
      ctx.beginPath();
      ctx.arc(world.x, world.y, this.fogBrushSize, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  drawGrid(ctx) {
    ctx.save();
    ctx.strokeStyle = this.gridColor;
    ctx.lineWidth = 1;

    ctx.beginPath();
    for (let x = 0; x <= this.mapWidth; x += this.gridSize) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.mapHeight);
    }
    for (let y = 0; y <= this.mapHeight; y += this.gridSize) {
      ctx.moveTo(0, y);
      ctx.lineTo(this.mapWidth, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  drawTokens(ctx) {
    // A. Highlighted Grid Snap Target Cell & Dynamic Distance Ruler (When dragging a token)
    if (this.isDraggingToken && this.draggedToken) {
      const snapCenter = this.getGridCenter(this.draggedToken.x, this.draggedToken.y, this.draggedToken.size || this.gridSize);
      const cells = Math.max(1, Math.round((this.draggedToken.size || this.gridSize) / this.gridSize));
      const boxSize = cells * this.gridSize;
      const boxX = snapCenter.x - boxSize / 2;
      const boxY = snapCenter.y - boxSize / 2;

      // 1. Grid Snap Box Preview
      ctx.save();
      ctx.fillStyle = 'rgba(241, 196, 15, 0.16)';
      ctx.fillRect(boxX, boxY, boxSize, boxSize);
      ctx.strokeStyle = '#f1c40f';
      ctx.lineWidth = 2.5 / this.scale;
      ctx.setLineDash([5 / this.scale, 5 / this.scale]);
      ctx.strokeRect(boxX, boxY, boxSize, boxSize);

      // 2. Distance Measurement Ruler (C.R.I.S / Roll20 Laser Line)
      if (this.dragStartPos) {
        const startCenter = this.getGridCenter(this.dragStartPos.x, this.dragStartPos.y, this.draggedToken.size || this.gridSize);
        const distPx = Math.hypot(snapCenter.x - startCenter.x, snapCenter.y - startCenter.y);
        const squares = Math.round(distPx / this.gridSize);
        const meters = (squares * 1.5).toFixed(1);

        if (squares > 0) {
          // Laser line
          ctx.beginPath();
          ctx.moveTo(startCenter.x, startCenter.y);
          ctx.lineTo(snapCenter.x, snapCenter.y);
          ctx.strokeStyle = '#c9a227';
          ctx.lineWidth = 3 / this.scale;
          ctx.setLineDash([6 / this.scale, 4 / this.scale]);
          ctx.stroke();

          // Distance Pill
          const midX = (startCenter.x + snapCenter.x) / 2;
          const midY = (startCenter.y + snapCenter.y) / 2;
          ctx.setLineDash([]);
          ctx.fillStyle = 'rgba(10, 10, 15, 0.9)';
          ctx.strokeStyle = '#c9a227';
          ctx.lineWidth = 1.5 / this.scale;
          const pillText = `${meters}m (${squares}q)`;
          ctx.font = `bold ${Math.round(13 / this.scale)}px Oswald, sans-serif`;
          const textW = ctx.measureText(pillText).width;
          const pad = 6 / this.scale;
          const pillH = 20 / this.scale;

          ctx.fillRect(midX - textW / 2 - pad, midY - pillH / 2, textW + pad * 2, pillH);
          ctx.strokeRect(midX - textW / 2 - pad, midY - pillH / 2, textW + pad * 2, pillH);
          ctx.fillStyle = '#f1c40f';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(pillText, midX, midY);
        }
      }
      ctx.restore();
    }

    this.tokens.forEach(tok => {
      const isHidden = tok.layer === 'gm_hidden' || !tok.visible_to_players;
      if (!this.isGM && isHidden) return;

      const size = tok.size || this.gridSize;
      const radius = size / 2;
      const isSelected = (this.selectedToken === tok);
      const isHovered = (this.hoveredToken === tok);
      const shape = this.getTokenShape(tok);

      // Check death / dying / madness status
      const deathCount = (tok.deathMarks || []).filter(Boolean).length;
      const isDead = deathCount >= 3 || Boolean(tok.isDead);
      const isDying = isDead || Boolean(tok.deathMode) || deathCount > 0 || (tok.hp <= 0 && tok.max_hp > 0);
      const madCount = (tok.madnessMarks || []).filter(Boolean).length;
      const isInsane = madCount >= 3 || Boolean(tok.isInsane);
      const isCrazy = isInsane || Boolean(tok.madnessMode) || madCount > 0 || (tok.san !== undefined && tok.max_san > 0 && tok.san <= 0);

      // Resolve Stitch Tactical Ring Color
      let ringColor = '#ffb4ab';
      let ringWidth = 2.6;
      if (isDead) { ringColor = '#4b5563'; ringWidth = 3.5; }
      else if (isDying) { ringColor = '#ef4444'; ringWidth = 3.8; }
      else if (isInsane || isCrazy) { ringColor = '#ddb7ff'; ringWidth = 3.8; }
      else if (isSelected) { ringColor = '#ecc246'; ringWidth = 3.6; }
      else if (tok.type === 'player') { ringColor = '#00daf3'; ringWidth = 2.8; }
      else if (tok.type === 'boss') { ringColor = '#a855f7'; ringWidth = 3.2; }
      else if (tok.type === 'prop') { ringColor = '#ecc246'; ringWidth = 2.2; }
      else { ringColor = '#ef4444'; ringWidth = 2.8; }

      ctx.save();
      ctx.translate(tok.x, tok.y);

      if (isHidden) {
        ctx.globalAlpha = 0.55;
      }

      // Movement Range Highlight on Hover or Personal Vision Aura for Local Player's Token
      const isMyOwnToken = !this.isGM && this.localPlayerId && (tok.character_id === this.localPlayerId || tok.id === 'tok_' + this.localPlayerId);
      if (isHovered || isSelected || isMyOwnToken) {
        ctx.beginPath();
        ctx.arc(0, 0, radius * 3.5, 0, Math.PI * 2);
        ctx.fillStyle = isMyOwnToken ? 'rgba(0, 218, 243, 0.05)' : 'rgba(236, 194, 70, 0.07)';
        ctx.fill();
        ctx.strokeStyle = isMyOwnToken ? 'rgba(0, 218, 243, 0.35)' : 'rgba(236, 194, 70, 0.32)';
        ctx.lineWidth = isMyOwnToken ? 1.6 : 1.4;
        ctx.stroke();
      }

      const imgSrc = (shape === 'figure' && tok.figureImage) ? tok.figureImage : tok.image;
      const img = imgSrc ? this.imageCache.get(imgSrc) : null;
      if (imgSrc && !img) this.preloadImageUrl(imgSrc);

      if (shape === 'figure') {
        // ============================================================
        // MODO 2: FORMATO DO PERSONAGEM (STANDEE / SILHUETA SEM CORTE)
        // ============================================================
        const pedY = radius * 0.66;
        const pedRx = radius * 0.86;
        const pedRy = radius * 0.31;

        // 1. Sombra projetada da base
        ctx.beginPath();
        ctx.ellipse(2, pedY + 3, pedRx * 1.04, pedRy * 1.08, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
        ctx.fill();

        // 2. Pedestal / Anel Tático Elíptico sob os pés
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(0, pedY, pedRx, pedRy, 0, 0, Math.PI * 2);
        ctx.fillStyle = isSelected ? 'rgba(236, 194, 70, 0.22)' : 'rgba(10, 14, 20, 0.76)';
        ctx.fill();
        ctx.strokeStyle = ringColor;
        ctx.lineWidth = ringWidth;
        if (isHidden) ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.restore();

        // 3. Sprite / Figura do Personagem preservando proporção natural e transparência
        ctx.save();
        if (tok.rotation) {
          ctx.rotate((tok.rotation * Math.PI) / 180);
        }

        let drawW = size * 1.05;
        let drawH = size * 1.15;
        if (img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
          const iw = img.naturalWidth;
          const ih = img.naturalHeight;
          const aspect = iw / ih;
          if (ih >= iw) {
            // Vertical / Full-body standee
            drawH = Math.min(size * 1.52, Math.max(size * 1.08, size * (ih / iw) * 0.82));
            drawW = drawH * aspect;
            if (drawW > size * 1.24) {
              drawW = size * 1.24;
              drawH = drawW / aspect;
            }
          } else {
            // Criatura larga / horizontal
            drawW = size * 1.22;
            drawH = drawW / aspect;
            if (drawH < size * 0.8) {
              drawH = size * 0.8;
              drawW = drawH * aspect;
            }
          }

          ctx.shadowColor = isSelected ? 'rgba(236, 194, 70, 0.72)' : 'rgba(0, 0, 0, 0.85)';
          ctx.shadowBlur = isSelected ? 10 : 7;
          ctx.shadowOffsetX = 0;
          ctx.shadowOffsetY = 2;

          const bottomAnchorY = pedY + pedRy * 0.28;
          ctx.drawImage(img, -drawW / 2, bottomAnchorY - drawH, drawW, drawH);
        } else {
          // Fallback silhueta tática com iniciais
          const bottomAnchorY = pedY + pedRy * 0.2;
          ctx.fillStyle = '#181c22';
          ctx.strokeStyle = ringColor;
          ctx.lineWidth = 2;
          ctx.fillRect(-size * 0.38, bottomAnchorY - size * 0.95, size * 0.76, size * 0.95);
          ctx.strokeRect(-size * 0.38, bottomAnchorY - size * 0.95, size * 0.76, size * 0.95);
          ctx.fillStyle = '#dfe2eb';
          ctx.font = 'bold 13px Oswald, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText((tok.name || 'AG').slice(0, 2).toUpperCase(), 0, bottomAnchorY - size * 0.48);
        }

        if (isSelected || tok.rotation) {
          ctx.shadowBlur = 0;
          ctx.beginPath();
          ctx.moveTo(0, pedY + pedRy + 7);
          ctx.lineTo(-5, pedY + pedRy + 1);
          ctx.lineTo(5, pedY + pedRy + 1);
          ctx.closePath();
          ctx.fillStyle = '#ecc246';
          ctx.fill();
        }
        ctx.restore();

        // Status overlay badge for figure mode
        if (isDead || isDying || isInsane) {
          ctx.save();
          const badgeY = -drawH * 0.45;
          ctx.beginPath();
          ctx.arc(0, badgeY, radius * 0.42, 0, Math.PI * 2);
          ctx.fillStyle = isDead ? 'rgba(10,14,20,0.88)' : (isDying ? 'rgba(147,0,10,0.88)' : 'rgba(111,0,190,0.88)');
          ctx.fill();
          ctx.strokeStyle = ringColor;
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = `bold ${Math.round(14 / Math.max(0.5, this.scale))}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(isDead ? '✕' : (isDying ? '!' : '◈'), 0, badgeY);
          ctx.restore();
        }

        // Barra Vital Inferior Stitch (abaixo do pedestal)
        if (tok.max_hp > 0) {
          const barW = size * 0.78;
          const barH = 4.5;
          const barX = -barW / 2;
          const barY = pedY + pedRy + 4;
          const pct = Math.max(0, Math.min(1, tok.hp / tok.max_hp));

          ctx.fillStyle = 'rgba(10, 14, 20, 0.88)';
          ctx.fillRect(barX - 1, barY - 1, barW + 2, barH + 2);
          ctx.fillStyle = pct > 0.5 ? '#ffb4ab' : (pct > 0.25 ? '#ecc246' : '#ef4444');
          ctx.fillRect(barX, barY, barW * pct, barH);
        }
      } else {
        // ============================================================
        // MODO 1: CÍRCULO COM PFP (CROP PROPORCIONAL FOCADO NO ROSTO)
        // ============================================================
        // Sombra circular
        ctx.beginPath();
        ctx.arc(2, 3, radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
        ctx.fill();

        // Fundo escuro obsidiana dentro do círculo (para PNGs transparentes!)
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.fillStyle = '#131722';
        ctx.fill();

        ctx.save();
        if (tok.rotation) {
          ctx.rotate((tok.rotation * Math.PI) / 180);
        }

        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, radius - 1, 0, Math.PI * 2);
        ctx.clip();

        if (img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
          // Object-fit: cover focado no topo/rosto (nunca esmaga sprites verticais!)
          const iw = img.naturalWidth;
          const ih = img.naturalHeight;
          const cropSize = Math.min(iw, ih);
          const sx = (iw - cropSize) / 2;
          const sy = ih > iw * 1.2 ? Math.max(0, ih * 0.04) : (ih - cropSize) / 2;
          ctx.drawImage(img, sx, sy, cropSize, cropSize, -radius, -radius, size, size);
        } else {
          ctx.fillStyle = tok.type === 'player' ? '#182232' : '#2a1216';
          ctx.fillRect(-radius, -radius, size, size);
          ctx.fillStyle = '#dfe2eb';
          ctx.font = 'bold 13px Oswald, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText((tok.name || 'AG').slice(0, 2).toUpperCase(), 0, 0);
        }
        ctx.restore();

        if (isSelected || tok.rotation) {
          ctx.beginPath();
          ctx.moveTo(0, -radius - 5);
          ctx.lineTo(-5, -radius + 2);
          ctx.lineTo(5, -radius + 2);
          ctx.closePath();
          ctx.fillStyle = '#ecc246';
          ctx.fill();
        }
        ctx.restore();

        // Moldura Tática Stitch (duplo contorno sutil quando selecionado)
        if (isSelected) {
          ctx.beginPath();
          ctx.arc(0, 0, radius + 2.5, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(236, 194, 70, 0.35)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.strokeStyle = ringColor;
        ctx.lineWidth = ringWidth;
        if (isHidden) ctx.setLineDash([4, 4]);
        ctx.stroke();

        // Estado Crítico sobre o Círculo
        if (isDead || isDying || isInsane) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(0, 0, radius, 0, Math.PI * 2);
          ctx.fillStyle = isDead ? 'rgba(10, 14, 20, 0.76)' : (isDying ? 'rgba(147, 0, 10, 0.42)' : 'rgba(111, 0, 190, 0.42)');
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = `bold ${Math.round(17 / Math.max(0.5, this.scale))}px Oswald, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(isDead ? '✕' : (isDying ? '!' : '◈'), 0, 0);
          ctx.restore();
        }

        // Barra Vital na Base do Token (exatamente como no Stitch!)
        if (tok.max_hp > 0) {
          const barW = size * 0.78;
          const barH = 4.5;
          const barX = -barW / 2;
          const barY = radius + 4;
          const pct = Math.max(0, Math.min(1, tok.hp / tok.max_hp));

          ctx.fillStyle = 'rgba(10, 14, 20, 0.9)';
          ctx.fillRect(barX - 1, barY - 1, barW + 2, barH + 2);
          ctx.fillStyle = pct > 0.5 ? '#ffb4ab' : (pct > 0.25 ? '#ecc246' : '#ef4444');
          ctx.fillRect(barX, barY, barW * pct, barH);
        }
      }

      ctx.restore();
    });
  }
}

window.TabletopCanvas = TabletopCanvas;
