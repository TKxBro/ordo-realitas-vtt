/**
 * Ordem Paranormal - Canvas Rendering Engine
 * High-performance 2D Canvas corkboard renderer with viewport culling, LOD, 
 * catenary Bézier strings, draggable polaroid nodes, and 60 FPS animation loop.
 */

class InvestigationCanvas {
  constructor(canvasElement) {
    this.canvas = canvasElement;
    this.ctx = canvasElement.getContext('2d', { alpha: true });
    
    // Graph Data
    this.nodes = [];
    this.links = [];
    this.nodesById = new Map();
    
    // Viewport & Camera
    this.panX = window.innerWidth / 2;
    this.panY = window.innerHeight / 2;
    this.scale = 0.65;
    this.minScale = 0.08;
    this.maxScale = 3.2;
    
    // Camera animation
    this.animatingCamera = false;
    this.targetCamera = null;
    
    // Interaction State
    this.isPanning = false;
    this.isDraggingNode = false;
    this.draggedNode = null;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.lastMouseX = 0;
    this.lastMouseY = 0;
    this.hoveredNode = null;
    this.hoveredLink = null;
    this.selectedNode = null;
    
    // Filter State
    this.activeFilter = {
      search: '',
      season: 'ALL',
      status: 'ALL',
      category: 'ALL',
      linkType: null
    };

    // Color definitions
    this.colors = {
      conflito: '#ff334b',
      teoria: '#ffb703',
      alianca: '#00b4d8',
      paranormal: '#b5179e',
      ponta_solta: '#fb8500',
      defaultString: '#e5e5ea',
      pinColors: ['#d90429', '#ffb703', '#00b4d8', '#2a9d8f', '#e63946']
    };

    // Bézier Semi-Bake Cache for high-performance mobile & desktop rendering
    this.isCordsBakeValid = false;
    this.bakedFilterHash = null;
    this.bakedShadowPath = new Path2D();
    this.bakedPathsByColor = new Map();
    this.bakedCordsGeometry = [];

    // Performance telemetry
    this.fps = 60;
    this.frameCount = 0;
    this.lastFpsUpdate = performance.now();
    this.visibleNodesCount = 0;
    this.visibleLinksCount = 0;

    // Image Cache
    this.imageCache = new Map();

    // Procedural Cork Texture Pattern
    this.corkPattern = null;
    this.initCorkPattern();

    // Event callbacks
    this.onNodeSelected = null;
    this.onNodeHovered = null;
    this.onBackgroundClicked = null;
    this.onTelemetryUpdate = null;

    // Setup Canvas Sizing & Listeners
    this.resize();
    this.setupEventListeners();
    
    // Start Render Loop
    this.lastFrameTime = performance.now();
    this.render = this.render.bind(this);
    requestAnimationFrame(this.render);
  }

  /* -------------------------------------------------------------
     Procedural Cork Texture (Applied once to CSS background)
  ------------------------------------------------------------- */
  initCorkPattern() {
    const size = 384;
    const offscreen = document.createElement('canvas');
    offscreen.width = size;
    offscreen.height = size;
    const octx = offscreen.getContext('2d');

    // Rich warm golden-brown natural cork base
    octx.fillStyle = '#8a5933';
    octx.fillRect(0, 0, size, size);

    // Organic grain & color variation
    const imgData = octx.getImageData(0, 0, size, size);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const noise = (Math.random() - 0.5) * 46;
      data[i]     = Math.min(255, Math.max(0, data[i] + noise));
      data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + noise * 0.82));
      data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + noise * 0.6));
    }
    octx.putImageData(imgData, 0, 0);

    // Natural cork granules, pits and flecks
    for (let i = 0; i < 750; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const radius = Math.random() * 3.4 + 0.8;
      const shade = Math.random();
      if (shade > 0.55) {
        octx.fillStyle = 'rgba(52, 28, 14, 0.6)'; // dark porous pit
      } else if (shade > 0.25) {
        octx.fillStyle = 'rgba(78, 44, 22, 0.42)'; // medium bark granule
      } else {
        octx.fillStyle = 'rgba(225, 180, 125, 0.38)'; // light wood fleck
      }
      octx.beginPath();
      octx.arc(x, y, radius, 0, Math.PI * 2);
      octx.fill();
    }

    // Set once as hardware-accelerated CSS background on container
    try {
      const corkDataUrl = offscreen.toDataURL('image/jpeg', 0.88);
      const container = document.getElementById('corkboard-container');
      if (container) {
        container.style.backgroundColor = '#6d4323';
        container.style.backgroundImage = `
          radial-gradient(circle at 48% 42%, rgba(255, 235, 190, 0.14) 0%, rgba(25, 14, 8, 0.38) 70%, rgba(10, 5, 2, 0.72) 100%),
          url("${corkDataUrl}")
        `;
        container.style.backgroundRepeat = 'no-repeat, repeat';
        container.style.backgroundSize = '100% 100%, 384px 384px';
      }
    } catch (e) {
      console.warn('Could not set cork background:', e);
    }
  }

  resize() {
    // Clamp DPR to 1.25 max for silky smooth 60 FPS on high-DPI / 4K displays
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    this.canvas.width = Math.round(window.innerWidth * dpr);
    this.canvas.height = Math.round(window.innerHeight * dpr);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = dpr;
  }

  setData(data) {
    this.nodes = (data.nodes || []).map((node, index) => {
      // Dimensions of a polaroid
      const width = 160;
      const height = 210;
      
      // Clean, straight alignment for crisp readability
      const tilt = node.tilt !== undefined ? node.tilt : 0;
      const pinColor = this.colors.pinColors[index % this.colors.pinColors.length];

      const badgeText = (node.status || 'CANÔNICO').toUpperCase();
      let badgeBg = '#00b4d8';
      if (node.status === 'Teoria') badgeBg = '#d97706';
      else if (node.status === 'Ponta Solta') badgeBg = '#ea580c';
      else if (node.status === 'Extra-Sessão') badgeBg = '#7c3aed';

      return {
        ...node,
        width,
        height,
        tilt,
        pinColor,
        x: (typeof node.x === 'number') ? node.x : ((Math.random() - 0.5) * 1200),
        y: (typeof node.y === 'number') ? node.y : ((Math.random() - 0.5) * 800),
        vx: 0,
        vy: 0,
        opacity: 1,
        pinOffset: 12,
        _truncatedLabel: this.truncateText(node.label, 16),
        _truncatedSub: `[${node.season || node.category || 'ORDEM'}]`,
        _symbol: this.getNodeSymbol(node),
        _badgeText: badgeText,
        _badgeBg: badgeBg
      };
    });

    this.nodesById.clear();
    this.nodes.forEach(n => this.nodesById.set(n.id, n));

    const colorMap = {
      'amarelo': '#ECC94B',
      'laranja': '#ED8936',
      'vermelho': '#E53E3E',
      'roxo': '#805AD5',
      'azul': '#3182CE',
      'verde': '#38A169',
      'teoria': '#ECC94B',
      'ponta_solta': '#ED8936',
      'conflito': '#E53E3E',
      'alianca': '#3182CE',
      'paranormal': '#805AD5'
    };

    // Etapa 7: Deduplicação em runtime de arestas redundantes (mesmo par não-direcionado + mesma relação)
    const rawLinks = (data.links || data.edges || []).filter(link => {
      return link && link.source && link.target && link.source !== link.target
        && this.nodesById.has(link.source) && this.nodesById.has(link.target);
    });
    const dedupLinksMap = new Map();
    for (const link of rawLinks) {
      const rel = String(link.relation || link.type || link.relacao || '').trim().toLowerCase();
      const key = `${[link.source, link.target].sort().join('<->')}|${rel}`;
      if (!dedupLinksMap.has(key)) {
        dedupLinksMap.set(key, { ...link });
      } else {
        const existing = dedupLinksMap.get(key);
        const dA = String(existing.descricao || existing.description || '').trim();
        const dB = String(link.descricao || link.description || '').trim();
        if (dB && dB !== dA && !dA.includes(dB)) {
          existing.descricao = dA ? `${dA} / ${dB}` : dB;
        }
      }
    }

    this.links = Array.from(dedupLinksMap.values()).map(link => {
      let cordColor = link.categoria_cor || link.cor;
      if (cordColor && colorMap[cordColor]) {
        cordColor = colorMap[cordColor];
      } else if (link.type && colorMap[link.type]) {
        cordColor = colorMap[link.type];
      } else {
        const t = (link.relation || link.type || link.relacao || '').toLowerCase();
        if (t.includes('inimigo') || t.includes('odio') || t.includes('massacrou') || t.includes('algoz') || t.includes('oponente') || t.includes('vitima') || t.includes('sacrificio')) {
          cordColor = '#E53E3E';
        } else if (t.includes('aliado') || t.includes('membro') || t.includes('amigo') || t.includes('familiar') || t.includes('agente') || t.includes('fundador')) {
          cordColor = '#3182CE';
        } else if (t.includes('portador') || t.includes('manifestacao') || t.includes('ocultista') || t.includes('reliquia') || t.includes('fonte') || t.includes('coracao')) {
          cordColor = '#805AD5';
        } else if (t.includes('teoria') || t.includes('suspeita')) {
          cordColor = '#ECC94B';
        } else if (t.includes('ponta') || t.includes('enigma') || t.includes('aberto')) {
          cordColor = '#ED8936';
        } else if (t.includes('local') || t.includes('residencia') || t.includes('sede') || t.includes('dimensao')) {
          cordColor = '#38A169';
        } else {
          cordColor = '#E2E8F0';
        }
      }
      return {
        ...link,
        _resolvedColor: cordColor,
        _category: this.getLinkCategory(link)
      };
    });

    // Invalidate pre-baked Bézier paths for new dataset
    this.invalidateCordsBake();

    // Preload node photos
    this.preloadImages();
  }

  preloadImages() {
    this.nodes.forEach(node => {
      if (node.image && !this.imageCache.has(node.image)) {
        const tryLoad = (srcPath, fallbackPath) => {
          const img = new Image();
          img.src = srcPath;
          img.onload = () => {
            this.imageCache.set(node.image, img);
          };
          img.onerror = () => {
            if (fallbackPath) {
              tryLoad(fallbackPath, null);
            } else {
              this.imageCache.set(node.image, null);
            }
          };
        };

        const initial = node.image;
        let alt = null;
        if (initial.startsWith('/assets/')) {
          alt = initial.slice(1);
        } else if (initial.startsWith('assets/')) {
          alt = '/' + initial;
        }
        tryLoad(initial, alt);
      }
    });
  }

  /* -------------------------------------------------------------
     Coordinate Transforms & Math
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

  getViewportBounds() {
    const pad = 150; // padding to include pins & text
    const p1 = this.screenToWorld(-pad, -pad);
    const p2 = this.screenToWorld(this.width + pad, this.height + pad);
    return {
      minX: Math.min(p1.x, p2.x),
      minY: Math.min(p1.y, p2.y),
      maxX: Math.max(p1.x, p2.x),
      maxY: Math.max(p1.y, p2.y)
    };
  }

  /* -------------------------------------------------------------
     Input Event Listeners
  ------------------------------------------------------------- */
  setupEventListeners() {
    window.addEventListener('resize', () => {
      this.resize();
    });

    // Mouse Down
    this.canvas.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return; // Left mouse only
      const rect = this.canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      this.lastMouseX = mx;
      this.lastMouseY = my;
      this.mouseDownX = mx;
      this.mouseDownY = my;
      this.hasDragged = false;

      const worldPos = this.screenToWorld(mx, my);
      const clickedNode = this.hitTestNode(worldPos.x, worldPos.y);

      if (clickedNode) {
        this.isDraggingNode = true;
        this.draggedNode = clickedNode;
        this.dragStartX = worldPos.x - clickedNode.x;
        this.dragStartY = worldPos.y - clickedNode.y;
        this.canvas.classList.add('grabbing');
      } else {
        this.isPanning = true;
        this.canvas.classList.add('grabbing');
      }
    });

    // Mouse Move
    window.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const dx = mx - this.lastMouseX;
      const dy = my - this.lastMouseY;

      if (Math.hypot(mx - (this.mouseDownX || mx), my - (this.mouseDownY || my)) > 4) {
        this.hasDragged = true;
      }

      if (this.isPanning) {
        this.panX += dx;
        this.panY += dy;
      } else if (this.isDraggingNode && this.draggedNode) {
        const worldPos = this.screenToWorld(mx, my);
        this.draggedNode.x = worldPos.x - this.dragStartX;
        this.draggedNode.y = worldPos.y - this.dragStartY;
        this.invalidateCordsBake();
      } else {
        // Hover detection
        const worldPos = this.screenToWorld(mx, my);
        const hovered = this.hitTestNode(worldPos.x, worldPos.y);
        
        if (hovered !== this.hoveredNode) {
          this.hoveredNode = hovered;
          if (hovered) {
            this.canvas.classList.add('node-hover');
            if (this.onNodeHovered) this.onNodeHovered(hovered, e.clientX, e.clientY);
          } else {
            this.canvas.classList.remove('node-hover');
            if (this.onNodeHovered) this.onNodeHovered(null);
          }
        }
      }

      this.lastMouseX = mx;
      this.lastMouseY = my;
    });

    // Mouse Up
    window.addEventListener('mouseup', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const worldPos = this.screenToWorld(mx, my);
      const wasDraggingNode = this.isDraggingNode;
      const movedNode = this.draggedNode;
      const hasActuallyMoved = this.hasDragged;

      if (this.isDraggingNode) {
        this.isDraggingNode = false;
        this.draggedNode = null;
        this.canvas.classList.remove('grabbing');
        this.invalidateCordsBake();
        if (hasActuallyMoved && movedNode && this.onNodeMoved) {
          this.onNodeMoved(movedNode);
        }
      }

      if (this.isPanning) {
        this.isPanning = false;
        this.canvas.classList.remove('grabbing');
      }

      // If it was a clean click without dragging, handle selection
      if (!hasActuallyMoved) {
        const clickedNode = this.hitTestNode(worldPos.x, worldPos.y);
        if (clickedNode) {
          this.selectNode(clickedNode);
        } else {
          if (this.onBackgroundClicked) this.onBackgroundClicked();
        }
      }
    });

    // Wheel Zoom (Centering on Cursor)
    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const rect = this.canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const worldPos = this.screenToWorld(mouseX, mouseY);
      const zoomFactor = e.deltaY < 0 ? 1.12 : 0.89;
      const newScale = Math.min(this.maxScale, Math.max(this.minScale, this.scale * zoomFactor));

      if (newScale !== this.scale) {
        this.scale = newScale;
        this.panX = mouseX - worldPos.x * this.scale;
        this.panY = mouseY - worldPos.y * this.scale;
      }
    }, { passive: false });

    // Touch Support for Trackpad / Mobile Pinch
    let lastTouchDist = 0;
    this.canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        const touch = e.touches[0];
        this.lastMouseX = touch.clientX;
        this.lastMouseY = touch.clientY;
        const worldPos = this.screenToWorld(touch.clientX, touch.clientY);
        const node = this.hitTestNode(worldPos.x, worldPos.y);
        if (node) {
          this.isDraggingNode = true;
          this.draggedNode = node;
          this.dragStartX = worldPos.x - node.x;
          this.dragStartY = worldPos.y - node.y;
        } else {
          this.isPanning = true;
        }
      } else if (e.touches.length === 2) {
        this.isPanning = false;
        this.isDraggingNode = false;
        lastTouchDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      }
    });

    this.canvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      if (e.touches.length === 1) {
        const touch = e.touches[0];
        const dx = touch.clientX - this.lastMouseX;
        const dy = touch.clientY - this.lastMouseY;
        if (this.isPanning) {
          this.panX += dx;
          this.panY += dy;
        } else if (this.isDraggingNode && this.draggedNode) {
          const worldPos = this.screenToWorld(touch.clientX, touch.clientY);
          this.draggedNode.x = worldPos.x - this.dragStartX;
          this.draggedNode.y = worldPos.y - this.dragStartY;
        this.invalidateCordsBake();
        }
        this.lastMouseX = touch.clientX;
        this.lastMouseY = touch.clientY;
      } else if (e.touches.length === 2) {
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
        const worldPos = this.screenToWorld(midX, midY);
        const factor = dist / (lastTouchDist || dist);
        lastTouchDist = dist;
        this.scale = Math.min(this.maxScale, Math.max(this.minScale, this.scale * factor));
        this.panX = midX - worldPos.x * this.scale;
        this.panY = midY - worldPos.y * this.scale;
      }
    }, { passive: false });

    this.canvas.addEventListener('touchend', () => {
      this.isPanning = false;
      this.isDraggingNode = false;
      this.draggedNode = null;
    });
  }

  /* -------------------------------------------------------------
     Bézier Cords Semi-Bake & Precomputation Engine (Mobile & High Perf)
  ------------------------------------------------------------- */
  invalidateCordsBake() {
    this.isCordsBakeValid = false;
    this.bakedFilterHash = null;
  }

  bakeCordsIfDirty() {
    const f = this.activeFilter;
    const currentHash = `${f.search}|${f.season}|${f.status}|${f.category}|${f.linkType}|${this.links.length}`;

    if (this.isCordsBakeValid && this.bakedFilterHash === currentHash) {
      return;
    }

    this.bakedShadowPath = new Path2D();
    this.bakedPathsByColor = new Map();
    this.bakedCordsGeometry = [];

    // Precompute all active/visible cords geometry and build Path2D in single pass
    for (let i = 0; i < this.links.length; i++) {
      const link = this.links[i];
      const src = this.nodesById.get(link.source);
      const tgt = this.nodesById.get(link.target);
      if (!src || !tgt) continue;

      if (!this.isNodeFiltered(src) || !this.isNodeFiltered(tgt)) continue;
      if (this.activeFilter.linkType && link._category !== this.activeFilter.linkType) continue;

      const p1 = this.getNodePinPos(src);
      const p2 = this.getNodePinPos(tgt);
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const sag = Math.min(100, dist * 0.14) * (link.sagMultiplier || 1.0);
      const cx = (p1.x + p2.x) / 2;
      const cy = (p1.y + p2.y) / 2 + sag;
      const color = link._resolvedColor || '#E2E8F0';

      const cordGeom = {
        link,
        sourceId: link.source,
        targetId: link.target,
        p1, p2, cx, cy,
        color
      };
      this.bakedCordsGeometry.push(cordGeom);

      // Add to pre-baked shadow path
      this.bakedShadowPath.moveTo(p1.x + 2, p1.y + 4);
      this.bakedShadowPath.quadraticCurveTo(cx + 2, cy + 5, p2.x + 2, p2.y + 4);

      // Add to pre-baked color path
      let colorPath = this.bakedPathsByColor.get(color);
      if (!colorPath) {
        colorPath = new Path2D();
        this.bakedPathsByColor.set(color, colorPath);
      }
      colorPath.moveTo(p1.x, p1.y);
      colorPath.quadraticCurveTo(cx, cy, p2.x, p2.y);
    }

    this.isCordsBakeValid = true;
    this.bakedFilterHash = currentHash;
  }

  /* -------------------------------------------------------------
     Hit Testing
  ------------------------------------------------------------- */
  hitTestNode(wx, wy) {
    // Check nodes in reverse order (topmost rendered node first)
    for (let i = this.nodes.length - 1; i >= 0; i--) {
      const node = this.nodes[i];
      if (!this.isNodeFiltered(node)) continue;

      // Transform point into node's rotated coordinate space
      const cos = Math.cos(-node.tilt);
      const sin = Math.sin(-node.tilt);
      const dx = wx - node.x;
      const dy = wy - node.y;
      const localX = dx * cos - dy * sin;
      const localY = dx * sin + dy * cos;

      const halfW = node.width / 2;
      const halfH = node.height / 2;

      if (localX >= -halfW && localX <= halfW && localY >= -halfH && localY <= halfH) {
        return node;
      }
    }
    return null;
  }

  isNodeFiltered(node) {
    const f = this.activeFilter;
    if (f.season !== 'ALL') {
      const nodeSeasons = node.temporadas || (node.season ? [node.season] : []);
      if (!nodeSeasons.includes(f.season) && node.season !== f.season) return false;
    }
    if (f.status !== 'ALL') {
      const s = node.status || (node.status_canonico === 'canonico_sessao' ? 'Canônico' : (node.status_canonico === 'teoria' ? 'Teoria' : 'Ponta Solta'));
      if (s !== f.status) return false;
    }
    if (f.category !== 'ALL') {
      const cat = node.category || (node.tipo ? node.tipo.charAt(0).toUpperCase() + node.tipo.slice(1) : 'Outros');
      if (cat !== f.category && (node.tipo || '').toLowerCase() !== f.category.toLowerCase()) return false;
    }
    if (f.search && f.search.trim().length > 0) {
      const q = f.search.toLowerCase().trim();
      const matchLabel = (node.label || node.titulo || '').toLowerCase().includes(q);
      const matchSummary = (node.summary || node.resumo || '').toLowerCase().includes(q);
      const matchAliases = (node.aliases || []).some(a => a.toLowerCase().includes(q));
      if (!matchLabel && !matchSummary && !matchAliases) return false;
    }
    return true;
  }

  selectNode(node) {
    this.selectedNode = node;
    if (this.onNodeSelected) {
      this.onNodeSelected(node);
    }
  }

  /* -------------------------------------------------------------
     Camera Smooth Lerping
  ------------------------------------------------------------- */
  focusNode(node, targetZoom = 1.1, immediate = false) {
    const targetPanX = this.width / 2 - node.x * targetZoom;
    const targetPanY = this.height / 2 - node.y * targetZoom;
    if (immediate) {
      this.panX = targetPanX;
      this.panY = targetPanY;
      this.scale = targetZoom;
      this.animatingCamera = false;
      this.targetCamera = null;
      return;
    }
    this.targetCamera = {
      panX: targetPanX,
      panY: targetPanY,
      scale: targetZoom
    };
    this.animatingCamera = true;
  }

  resetView(immediate = false) {
    if (this.nodes.length === 0) {
      this.panX = this.width / 2;
      this.panY = this.height / 2;
      this.scale = 0.85;
      return;
    }

    // Compute bounding box of all filtered nodes
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    let count = 0;
    this.nodes.forEach(n => {
      if (this.isNodeFiltered(n)) {
        minX = Math.min(minX, n.x);
        maxX = Math.max(maxX, n.x);
        minY = Math.min(minY, n.y);
        maxY = Math.max(maxY, n.y);
        count++;
      }
    });

    if (count === 0) {
      minX = -400; maxX = 400; minY = -300; maxY = 300;
    }

    const bboxW = (maxX - minX) + 360;
    const bboxH = (maxY - minY) + 360;
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;

    const scaleX = (this.width - 160) / bboxW;
    const scaleY = (this.height - 160) / bboxH;
    const targetScale = Math.min(0.9, Math.max(0.18, Math.min(scaleX, scaleY)));

    const targetPanX = this.width / 2 - centerX * targetScale;
    const targetPanY = this.height / 2 - centerY * targetScale;

    if (immediate) {
      this.panX = targetPanX;
      this.panY = targetPanY;
      this.scale = targetScale;
      this.animatingCamera = false;
      this.targetCamera = null;
      return;
    }

    this.targetCamera = {
      panX: targetPanX,
      panY: targetPanY,
      scale: targetScale
    };
    this.animatingCamera = true;
  }

  updateCameraAnimation() {
    if (!this.animatingCamera || !this.targetCamera) return;

    const ease = 0.14;
    this.panX += (this.targetCamera.panX - this.panX) * ease;
    this.panY += (this.targetCamera.panY - this.panY) * ease;
    this.scale += (this.targetCamera.scale - this.scale) * ease;

    const dist = Math.hypot(this.targetCamera.panX - this.panX, this.targetCamera.panY - this.panY);
    const scaleDist = Math.abs(this.targetCamera.scale - this.scale);

    if (dist < 1 && scaleDist < 0.005) {
      this.panX = this.targetCamera.panX;
      this.panY = this.targetCamera.panY;
      this.scale = this.targetCamera.scale;
      this.animatingCamera = false;
      this.targetCamera = null;
    }
  }

  /* -------------------------------------------------------------
     Render Loop (60 FPS with Viewport Frustum Culling & LOD)
  ------------------------------------------------------------- */
  render(now) {
    // FPS counter calculation
    this.frameCount++;
    if (now - this.lastFpsUpdate >= 500) {
      this.fps = Math.round((this.frameCount * 1000) / (now - this.lastFpsUpdate));
      this.frameCount = 0;
      this.lastFpsUpdate = now;
      if (this.onTelemetryUpdate) {
        this.onTelemetryUpdate({
          fps: this.fps,
          nodes: this.visibleNodesCount,
          links: this.visibleLinksCount
        });
      }
    }

    this.updateCameraAnimation();

    const ctx = this.ctx;
    const dpr = this.dpr;

    // Reset transform & clear screen (Corkboard background is GPU-rendered by CSS for max FPS)
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // 2. Set camera viewport transform
    ctx.setTransform(
      this.scale * dpr, 0,
      0, this.scale * dpr,
      this.panX * dpr, this.panY * dpr
    );

    // Compute visible bounds for viewport frustum culling
    const bounds = this.getViewportBounds();
    const activeNode = this.hoveredNode || this.selectedNode;

    // Active link category filter set (Bottom legend filter)
    let activeCategoryNodeIds = null;
    if (this.activeFilter.linkType) {
      activeCategoryNodeIds = new Set();
      this.links.forEach(l => {
        if (this.getLinkCategory(l) === this.activeFilter.linkType) {
          activeCategoryNodeIds.add(l.source);
          activeCategoryNodeIds.add(l.target);
        }
      });
    }

    // Get set of neighbor IDs for focus dimming
    const neighborIds = new Set();
    const connectedLinkSet = new Set();
    if (activeNode) {
      neighborIds.add(activeNode.id);
      this.links.forEach(l => {
        if (l.source === activeNode.id) {
          neighborIds.add(l.target);
          connectedLinkSet.add(l);
        } else if (l.target === activeNode.id) {
          neighborIds.add(l.source);
          connectedLinkSet.add(l);
        }
      });
    }

    // 3. Render Strings (Semi-Baked Bézier Curves - 60 FPS on Mobile & Low-Power)
    this.bakeCordsIfDirty();
    this.visibleLinksCount = this.bakedCordsGeometry ? this.bakedCordsGeometry.length : 0;

    const cordAlpha = activeNode ? 0.08 : 0.85;
    ctx.save();
    ctx.globalAlpha = cordAlpha;

    // Draw semi-baked drop shadows in a single GPU call
    if (this.scale > 0.45 && this.bakedShadowPath) {
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.lineWidth = 2.0;
      ctx.stroke(this.bakedShadowPath);
    }

    // Draw semi-baked colored cords in a single GPU call per color (zero Math.sqrt, zero allocations!)
    if (this.bakedPathsByColor) {
      for (const [color, path2d] of this.bakedPathsByColor) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.0;
        ctx.stroke(path2d);
      }
    }
    ctx.restore();

    // Render highlighted cords with energy pulse on top for active/hovered node
    if (activeNode && this.bakedCordsGeometry) {
      for (let i = 0; i < this.bakedCordsGeometry.length; i++) {
        const c = this.bakedCordsGeometry[i];
        if (c.sourceId === activeNode.id || c.targetId === activeNode.id) {
          this.drawCatenaryCord(ctx, null, null, c.link, 1.0, true, now, c.p1, c.p2, c.cx, c.cy);
        }
      }
    }

    // 4. Render Polaroids (with LOD based on camera scale)
    this.visibleNodesCount = 0;
    const currentLod = this.scale < 0.15 ? 0 : (this.scale < 0.5 ? 1 : 2);

    this.nodes.forEach(node => {
      if (!this.isNodeFiltered(node)) return;

      // Viewport culling test
      const halfW = node.width / 2 + 30;
      const halfH = node.height / 2 + 30;
      if (node.x + halfW < bounds.minX || node.x - halfW > bounds.maxX ||
          node.y + halfH < bounds.minY || node.y - halfH > bounds.maxY) {
        return;
      }

      this.visibleNodesCount++;

      // Focus Dimming
      let nodeAlpha = 1.0;
      if (activeCategoryNodeIds) {
        nodeAlpha = activeCategoryNodeIds.has(node.id) ? 1.0 : 0.15;
      } else if (activeNode) {
        nodeAlpha = neighborIds.has(node.id) ? 1.0 : 0.18;
      }
      const isHovered = (this.hoveredNode === node);
      const isSelected = (this.selectedNode === node);

      this.drawPolaroidNode(ctx, node, currentLod, nodeAlpha, isHovered, isSelected);
    });

    // Request next frame
    requestAnimationFrame(this.render);
  }

  /* -------------------------------------------------------------
     Link Category Classifier for Bottom Legend Filters
  ------------------------------------------------------------- */
  getLinkCategory(link) {
    if (link.categoria_corda) return link.categoria_corda;
    if (link.cord_category) return link.cord_category;
    if (link.type === 'teoria') return 'teoria';
    if (link.type === 'ponta_solta') return 'ponta_solta';

    const t = (link.relation || link.type || link.relacao || '').toLowerCase();
    const c = (link.categoria_cor || '').toLowerCase();

    if (c === '#e53e3e' || c === '#9b2c2c' || t.includes('inimigo') || t.includes('odio') || t.includes('massacrou') || t.includes('algoz') || t.includes('oponente') || t.includes('vitima') || t.includes('sacrificio') || t.includes('conflito')) {
      return 'conflito';
    }
    if (c === '#805ad5' || t.includes('portador') || t.includes('manifestacao') || t.includes('ocultista') || t.includes('reliquia') || t.includes('fonte') || t.includes('coracao') || t.includes('dimensao') || t.includes('assombrou')) {
      return 'paranormal';
    }
    return 'alianca';
  }

  /* -------------------------------------------------------------
     Catenary Bézier Cord Drawing with Physics Sag & Shadows
  ------------------------------------------------------------- */
  drawCatenaryCord(ctx, src, tgt, link, alpha, isHighlight, now, inP1, inP2, inCx, inCy) {
    const p1 = inP1 || this.getNodePinPos(src);
    const p2 = inP2 || this.getNodePinPos(tgt);
    const cx = inCx !== undefined ? inCx : (p1.x + p2.x) / 2;
    const cy = inCy !== undefined ? inCy : (p1.y + p2.y) / 2 + 30;

    const cordColor = link._resolvedColor || '#E2E8F0';

    ctx.save();
    ctx.globalAlpha = alpha;

    // A. Cord Drop Shadow
    if (isHighlight || this.scale > 0.45) {
      ctx.beginPath();
      ctx.moveTo(p1.x + 2, p1.y + 4);
      ctx.quadraticCurveTo(cx + 2, cy + 5, p2.x + 2, p2.y + 4);
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.lineWidth = isHighlight ? 4 : 2;
      ctx.stroke();
    }

    // B. Main Colored Cord
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.quadraticCurveTo(cx, cy, p2.x, p2.y);
    ctx.strokeStyle = cordColor;
    ctx.lineWidth = isHighlight ? 3.5 : 2.0;
    ctx.lineCap = 'round';

    if (isHighlight) {
      ctx.shadowColor = cordColor;
      ctx.shadowBlur = 8;
    }
    ctx.stroke();

    // C. Energy Pulse Animation on Active/Selected Links
    if (isHighlight) {
      const pulsePhase = (now * 0.003) % 1;
      const t = pulsePhase;
      const pulseX = (1 - t) * (1 - t) * p1.x + 2 * (1 - t) * t * cx + t * t * p2.x;
      const pulseY = (1 - t) * (1 - t) * p1.y + 2 * (1 - t) * t * cy + t * t * p2.y;

      ctx.beginPath();
      ctx.arc(pulseX, pulseY, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 6;
      ctx.fill();
    }

    ctx.restore();
  }

  getNodePinPos(node) {
    const localPinX = 0;
    const localPinY = -node.height / 2 + node.pinOffset;
    const cos = Math.cos(node.tilt);
    const sin = Math.sin(node.tilt);
    return {
      x: node.x + (localPinX * cos - localPinY * sin),
      y: node.y + (localPinX * sin + localPinY * cos)
    };
  }

  /* -------------------------------------------------------------
     Polaroid Node Drawing (High Performance 60 FPS Engine)
  ------------------------------------------------------------- */
  getNodeSymbol(node) {
    const text = ((node.category || '') + ' ' + (node.id || '') + ' ' + (node.label || '')).toLowerCase();
    if (text.includes('sangue')) return '🩸';
    if (text.includes('morte')) return '⏳';
    if (text.includes('conhecimento') || text.includes('magistrad')) return '👁️';
    if (text.includes('energia') || text.includes('anfitriao')) return '⚡';
    if (text.includes('medo')) return '🕳️';
    if (text.includes('teoria')) return '💡';
    if (text.includes('ponta_solta') || text.includes('enigma')) return '🔍';
    if (text.includes('local') || text.includes('mansao') || text.includes('orfanato') || text.includes('santo berço')) return '📍';
    if (text.includes('documento') || text.includes('diario')) return '📜';
    if (text.includes('criatura')) return '👹';
    return '📁';
  }

  drawPolaroidNode(ctx, node, lod, alpha, isHovered, isSelected) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(node.x, node.y);
    ctx.rotate(node.tilt);

    const w = node.width;
    const h = node.height;
    const halfW = w / 2;
    const halfH = h / 2;

    // A. Tactical Card Drop Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(-halfW + 4, -halfH + 6, w, h);

    // B. Obsidian Classified Evidence Card Body (Stitch)
    ctx.fillStyle = '#181c22';
    ctx.fillRect(-halfW, -halfH, w, h);

    // Card edge outline
    if (isSelected || isHovered) {
      ctx.strokeStyle = isSelected ? '#ecc246' : '#00daf3';
      ctx.lineWidth = isSelected ? 3.0 : 2.0;
    } else {
      ctx.strokeStyle = '#31353c';
      ctx.lineWidth = 1.2;
    }
    ctx.strokeRect(-halfW, -halfH, w, h);

    // C. Inner Photo Rectangle (Exact Polaroid Cutout)
    const photoPad = 10;
    const photoW = w - photoPad * 2; // 140
    const photoH = 135;
    const photoX = -halfW + photoPad;
    const photoY = -halfH + photoPad + 10;

    // Dark photographic paper cutout
    ctx.fillStyle = '#141419';
    ctx.fillRect(photoX, photoY, photoW, photoH);

    // Photo Image (Zero-clip hardware source-crop)
    const img = this.imageCache.get(node.image);
    if (img && img.complete && img.naturalWidth > 0) {
      const imgW = img.naturalWidth;
      const imgH = img.naturalHeight;
      const imgAspect = imgW / imgH;
      const boxAspect = photoW / photoH;
      let sx, sy, sw, sh;

      if (imgAspect > boxAspect) {
        // Landscape image: keep full height, center horizontally
        sh = imgH;
        sw = imgH * boxAspect;
        sx = (imgW - sw) / 2;
        sy = 0;
      } else {
        // Portrait image (Character): keep full width, anchor to top (face/head always in frame!)
        sw = imgW;
        sh = imgW / boxAspect;
        sx = 0;
        sy = 0;
      }

      ctx.drawImage(img, sx, sy, sw, sh, photoX, photoY, photoW, photoH);
    } else {
      // Atmospheric mystery backdrop with occult symbol
      ctx.fillStyle = '#1c1b24';
      ctx.fillRect(photoX, photoY, photoW, photoH);

      ctx.strokeStyle = '#2d2b38';
      ctx.lineWidth = 1;
      ctx.strokeRect(photoX + 2, photoY + 2, photoW - 4, photoH - 4);

      const sym = this.getNodeSymbol(node);
      ctx.font = '32px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sym, photoX + photoW / 2, photoY + photoH / 2 - 8);

      ctx.fillStyle = '#8e8a9f';
      ctx.font = 'bold 9px Oswald, sans-serif';
      ctx.fillText((node.category || 'REGISTRO').toUpperCase(), photoX + photoW / 2, photoY + photoH / 2 + 24);
    }

    // Photo inner border
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.lineWidth = 1;
    ctx.strokeRect(photoX, photoY, photoW, photoH);

    // D. Category / Status Badge Stamp on top-left of photo
    const badgeText = node._badgeText || 'CANÔNICO';
    const badgeBg = node._badgeBg || '#00b4d8';

    ctx.fillStyle = badgeBg;
    ctx.fillRect(photoX + 4, photoY + 4, 64, 15);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 8px Oswald, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, photoX + 36, photoY + 12);

    // E. Classified Oswald + Courier Prime Title on Bottom Margin (Stitch)
    const textY = photoY + photoH + 19;
    ctx.fillStyle = isSelected ? '#ecc246' : '#dfe2eb';
    ctx.font = 'bold 12px "Oswald", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(node._truncatedLabel || node.label || '').toUpperCase(), 0, textY);

    // Subtitle (Season or Category)
    if (lod >= 1) {
      ctx.fillStyle = '#d1c5af';
      ctx.font = '9.5px "Courier Prime", monospace';
      ctx.fillText(node._truncatedSub || '[ORDO REALITAS]', 0, textY + 14);
    }

    // F. Lightweight 3D Pushpin with cord knot fastener
    const pinX = 0;
    const pinY = -halfH + node.pinOffset;
    
    // Fastener Knot (shows cords firmly attached to the pin head)
    ctx.strokeStyle = 'rgba(25, 20, 15, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(pinX, pinY, 7.5, 0, Math.PI * 2);
    ctx.stroke();

    // Pin Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.arc(pinX + 2, pinY + 3, 6, 0, Math.PI * 2);
    ctx.fill();

    // Pin Body
    ctx.fillStyle = node.pinColor || '#d90429';
    ctx.beginPath();
    ctx.arc(pinX, pinY, 6, 0, Math.PI * 2);
    ctx.fill();

    // Pin Specular Glint
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.arc(pinX - 2, pinY - 2, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  truncateText(str, maxLen) {
    if (!str) return '';
    return str.length > maxLen ? str.slice(0, maxLen - 1) + '…' : str;
  }
}

window.InvestigationCanvas = InvestigationCanvas;
