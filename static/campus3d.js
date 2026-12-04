/**
 * StudySpot AGÜ — Zero-Dependency HTML5 Canvas 3D Perspective Renderer
 *
 * Exposes `window.StudySpot3D` with:
 *   init(canvas, { onSelectItem, onSceneChange })
 *   setData({ desks, facilities })
 *   setScene('library' | 'campus')
 *   focusItem(id)
 *   setHighContrast(bool)
 *   resetView()
 *   zoom(delta)
 *   zoomAt(delta, canvasX, canvasY)  // keeps the point under the cursor fixed
 *   pan(rightSteps, forwardSteps)
 *   rotate(dYaw, dPitch)
 */
(function (global) {
  'use strict';

  var SCENE_DEFAULTS = {
    library: {
      yaw: 0.44,
      pitch: 0.72,
      zoom: 1.0,
      baseDist: 34,
      targetX: -2.5,
      targetY: 0.3,
      targetZ: 7.5
    },
    campus: {
      yaw: 0.56,
      pitch: 0.62,
      zoom: 1.0,
      baseDist: 23.5,
      targetX: 0,
      targetY: 0.6,
      targetZ: -0.4
    }
  };

  var CAMPUS_BUILDINGS = [
    {
      id: 'rectorate-library',
      itemType: 'campus_building',
      name: 'Rectorate Library',
      role: 'Selected Pilot Area',
      status: 'pilot_active',
      isPilot: true,
      description: 'Active 4-seat StudySpot pilot zone on Table M-03 East Side (RL-21 to RL-24; RL-24 designated accessible area) with tabletop power strips P-05 and P-06.',
      pos_3d: { x: 5.0, z: -2.4 },
      footprint: { w: 4.6, d: 3.4, h: 2.3 },
      entrance: { x: 3.4, z: -0.7 }
    },
    {
      id: 'buyuk-ambar',
      itemType: 'campus_building',
      name: 'Büyük Ambar',
      role: 'Candidate Expansion Building',
      status: 'candidate',
      isPilot: false,
      description: 'Historic warehouse study/event hall on Sümer Campus. Candidate for Phase 2 expansion after pilot evaluation.',
      pos_3d: { x: -0.6, z: 2.1 },
      footprint: { w: 5.2, d: 2.7, h: 1.9 },
      entrance: { x: -0.6, z: 0.75 }
    },
    {
      id: 'factory-building',
      itemType: 'campus_building',
      name: 'Factory Building',
      role: 'Candidate Expansion Building',
      status: 'candidate',
      isPilot: false,
      description: 'Restored Sümer Textile Factory academic complex. Candidate for Phase 2 expansion after pilot evaluation.',
      pos_3d: { x: -5.2, z: -2.6 },
      footprint: { w: 5.4, d: 3.5, h: 2.1 },
      entrance: { x: -3.2, z: -0.85 }
    }
  ];

  var PALETTES = {
    standard: {
      bgTop: '#eaf1f8',
      bgBottom: '#d6e3f0',
      floorBase: '#f8fafc',
      floorSide: '#cbd5e1',
      floorGrid: 'rgba(100, 116, 139, 0.16)',
      zonePad: '#e0f2fe',
      zonePadBorder: 'rgba(14, 165, 233, 0.35)',
      wallFill: '#e2e8f0',
      wallSide: '#cbd5e1',
      wallStroke: '#94a3b8',
      windowGlass: 'rgba(125, 211, 252, 0.48)',
      windowFrame: '#64748b',
      shelfWood: '#b48a60',
      shelfStroke: '#7c5a38',
      deskLeg: '#475569',
      deskFreeTop: '#10b981',
      deskFreeSide: '#059669',
      deskBusyTop: '#ef4444',
      deskBusySide: '#dc2626',
      deskStroke: '#1e293b',
      chairFill: '#334155',
      outletAccent: '#f59e0b',
      wheelchairAccent: '#0284c7',
      pendingStroke: '#d97706',
      pendingBg: '#fef3c7',
      pendingText: '#92400e',
      verifiedBg: '#dcfce7',
      verifiedText: '#166534',
      pathwayCore: '#0ea5e9',
      pathwayGlow: 'rgba(14, 165, 233, 0.24)',
      pathwayArrow: '#ffffff',
      facilityFill: '#0ea5e9',
      facilitySide: '#0369a1',
      campusGround: '#dce7d8',
      campusGroundSide: '#b8c9b2',
      campusPlaza: '#e7e5e4',
      campusWalkway: '#0284c7',
      campusWalkwayBorder: '#bae6fd',
      pilotFill: '#10b981',
      pilotRoof: '#34d399',
      pilotGlow: 'rgba(16, 185, 129, 0.28)',
      candidateFill: '#cbd5e1',
      candidateRoof: '#94a3b8',
      brickAccent: '#b45309',
      treeFoliage: '#4d7c5b',
      treeTrunk: '#78553a',
      labelBg: 'rgba(255, 255, 255, 0.94)',
      labelBorder: '#94a3b8',
      labelText: '#0f172a',
      selectedRing: '#2563eb',
      hoverRing: '#0ea5e9',
      tooltipBg: 'rgba(15, 23, 42, 0.95)',
      tooltipText: '#f8fafc',
      tooltipMuted: '#cbd5e1',
      tooltipBorder: '#38bdf8',
      hudBg: 'rgba(255, 255, 255, 0.9)',
      hudText: '#0f172a',
      hudBorder: 'rgba(148, 163, 184, 0.55)'
    },
    highContrast: {
      bgTop: '#000000',
      bgBottom: '#050505',
      floorBase: '#111111',
      floorSide: '#333333',
      floorGrid: 'rgba(255, 255, 255, 0.25)',
      zonePad: '#0a1f2e',
      zonePadBorder: '#00e5ff',
      wallFill: '#1f1f1f',
      wallSide: '#2e2e2e',
      wallStroke: '#ffffff',
      windowGlass: 'rgba(0, 229, 255, 0.28)',
      windowFrame: '#ffffff',
      shelfWood: '#3a2e18',
      shelfStroke: '#ffff00',
      deskLeg: '#ffffff',
      deskFreeTop: '#00e676',
      deskFreeSide: '#00a152',
      deskBusyTop: '#ff3d3d',
      deskBusySide: '#b71c1c',
      deskStroke: '#ffffff',
      chairFill: '#222222',
      outletAccent: '#ffff00',
      wheelchairAccent: '#00e5ff',
      pendingStroke: '#ffff00',
      pendingBg: '#000000',
      pendingText: '#ffff00',
      verifiedBg: '#000000',
      verifiedText: '#00ff88',
      pathwayCore: '#00e5ff',
      pathwayGlow: 'rgba(0, 229, 255, 0.35)',
      pathwayArrow: '#000000',
      facilityFill: '#00e5ff',
      facilitySide: '#008ba3',
      campusGround: '#0d0d0d',
      campusGroundSide: '#333333',
      campusPlaza: '#1c1c1c',
      campusWalkway: '#00e5ff',
      campusWalkwayBorder: '#ffffff',
      pilotFill: '#00e676',
      pilotRoof: '#69f0ae',
      pilotGlow: 'rgba(0, 230, 118, 0.42)',
      candidateFill: '#2b2b2b',
      candidateRoof: '#525252',
      brickAccent: '#ffab00',
      treeFoliage: '#00b248',
      treeTrunk: '#ffd54f',
      labelBg: '#000000',
      labelBorder: '#ffffff',
      labelText: '#ffffff',
      selectedRing: '#ffff00',
      hoverRing: '#00e5ff',
      tooltipBg: '#000000',
      tooltipText: '#ffffff',
      tooltipMuted: '#ffff00',
      tooltipBorder: '#ffff00',
      hudBg: '#000000',
      hudText: '#ffffff',
      hudBorder: '#ffffff'
    }
  };

  // Three long study tables in the Rectorate Library (clickable in the library scene)
  var LIBRARY_TABLES = [
    { id: 'M-01', x: -4.0, isPilotTable: false, strips: ['P-02', 'P-01'], seats: '1–8', name: 'Table M-01' },
    { id: 'M-02', x: -0.4, isPilotTable: false, strips: ['P-04', 'P-03'], seats: '9–16', name: 'Table M-02' },
    { id: 'M-03', x: 3.2, isPilotTable: true, strips: ['P-06', 'P-05'], seats: '17–24', name: 'Table M-03 (Pilot)' }
  ];

  // Depth (world units) of the outdoor layout frame South of the slab edge (sets the road's far side)
  var ENTRANCE_CORRIDOR_LEN = 7.0;
  // Information / reception desk (Danışma) on the outdoor road: layout-frame offsets from the door axis / slab edge
  var RECEPTION_OFFSET_X = 2.1;
  var RECEPTION_OFFSET_Z = 4.4;
  // Outdoor road in its layout frame (z offsets from the slab's South edge), set down by placeOutdoor(),
  // with a second (outdoor) elevator at its far end
  var EAST_ROAD_Z0 = 3.2;
  var EAST_ROAD_Z1 = ENTRANCE_CORRIDOR_LEN;
  var EAST_ROAD_END_X = 11.0;
  var OUTDOOR_ELEVATOR_X = 10.1;

  // The outdoor road (with Danışma, the outdoor elevator and WC-1) is laid out in the constants
  // above as an East-West road (x along the road, z across it). placeOutdoor() then sets it down
  // running North-South just outside the building's West wall, facing the entrance door: the road
  // starts ROAD_START_NORTH_OF_DOOR North of the door and runs South, its East edge on the slab edge.
  var ROAD_START_NORTH_OF_DOOR = 1.5;
  function isOutdoorRawPosition(p) {
    return p.x > 6.8 || p.x < -6.8 || p.z > 4.9 || p.z < -4.7;
  }

  function getEntrancePivot() {
    var ent = findFacilityByTypeOrId('entrance', 'FAC-ENT');
    return ent ? { x: ent.pos.x, z: ent.pos.z } : { x: -6.6, z: 4.1 };
  }

  function getRoadFrame(bounds) {
    var b = bounds || computeLibraryBounds();
    var ent = getEntrancePivot();
    return {
      eastX: b.minX,
      startZ: ent.z - ROAD_START_NORTH_OF_DOOR,
      x0: ent.x + 0.475,
      z1: b.maxZ + EAST_ROAD_Z1
    };
  }

  // Layout frame -> world: along the road (layout +x) becomes South (+z); across the road, the
  // layout's South edge (z1, where the route runs) lies against the building and the rest runs West
  function placeOutdoor(x, z, frame) {
    var f = frame || getRoadFrame();
    return { x: f.eastX - (f.z1 - z), z: f.startZ + (x - f.x0) };
  }

  // Footprint (w along x, d along z) of a box laid out in the road's layout frame
  function roadDims(w, d) {
    return { w: d, d: w };
  }

  function isRampFacility(f) {
    if (!f) return false;
    var type = String(f.type || '').toLowerCase();
    var id = String(f.id || '').toUpperCase();
    return type === 'ramp' || id.indexOf('FAC-RMP') === 0;
  }

  var state = {
    canvas: null,
    ctx: null,
    onSelectItem: null,
    onSceneChange: null,
    scene: 'library',
    highContrast: false,
    desks: [],
    facilities: [],
    selectedId: null,
    hoveredId: null,
    pointerX: 0,
    pointerY: 0,
    pointerInside: false,
    width: 800,
    height: 480,
    dpr: 1,
    camera: {
      yaw: SCENE_DEFAULTS.library.yaw,
      pitch: SCENE_DEFAULTS.library.pitch,
      zoom: SCENE_DEFAULTS.library.zoom,
      baseDist: SCENE_DEFAULTS.library.baseDist,
      targetX: SCENE_DEFAULTS.library.targetX,
      targetY: SCENE_DEFAULTS.library.targetY,
      targetZ: SCENE_DEFAULTS.library.targetZ
    },
    tween: null,
    pulseUntil: 0,
    rafId: null,
    drag: {
      active: false,
      startX: 0,
      startY: 0,
      lastX: 0,
      lastY: 0,
      dist: 0,
      pinchDist: 0,
      pan: false,
      midX: 0,
      midY: 0
    },
    hitRegions: [],
    resizeObserver: null,
    cleanupFns: []
  };

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function getPalette() {
    return state.highContrast ? PALETTES.highContrast : PALETTES.standard;
  }

  function vecSub(a, b) {
    return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
  }

  function vecDot(a, b) {
    return a.x * b.x + a.y * b.y + a.z * b.z;
  }

  function vecCross(a, b) {
    return {
      x: a.y * b.z - a.z * b.y,
      y: a.z * b.x - a.x * b.z,
      z: a.x * b.y - a.y * b.x
    };
  }

  function vecNorm(v) {
    var len = Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z) || 1;
    return { x: v.x / len, y: v.y / len, z: v.z / len };
  }

  function hexToRgb(hex) {
    if (!hex || hex.charAt(0) !== '#') return null;
    var h = hex.slice(1);
    if (h.length === 3) {
      h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    }
    var n = parseInt(h, 16);
    if (isNaN(n)) return null;
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function shadeColor(hex, factor) {
    var rgb = hexToRgb(hex);
    if (!rgb) return hex;
    var r = clamp(Math.round(rgb.r * factor), 0, 255);
    var g = clamp(Math.round(rgb.g * factor), 0, 255);
    var b = clamp(Math.round(rgb.b * factor), 0, 255);
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  function buildCameraBasis() {
    var cam = state.camera;
    var dist = cam.baseDist / cam.zoom;
    var cosP = Math.cos(cam.pitch);
    var sinP = Math.sin(cam.pitch);
    var sinY = Math.sin(cam.yaw);
    var cosY = Math.cos(cam.yaw);

    var pos = {
      x: cam.targetX + dist * cosP * sinY,
      y: cam.targetY + dist * sinP,
      z: cam.targetZ + dist * cosP * cosY
    };
    var target = { x: cam.targetX, y: cam.targetY, z: cam.targetZ };
    var forward = vecNorm(vecSub(target, pos));
    var worldUp = { x: 0, y: 1, z: 0 };
    var right = vecNorm(vecCross(forward, worldUp));
    var up = vecCross(right, forward);
    var focal = Math.min(state.width, state.height) * 1.18;

    return { pos: pos, forward: forward, right: right, up: up, focal: focal };
  }

  function projectPoint(p, basis) {
    var rel = vecSub(p, basis.pos);
    var cx = vecDot(rel, basis.right);
    var cy = vecDot(rel, basis.up);
    var cz = vecDot(rel, basis.forward);
    if (cz <= 0.2) return null;
    var scale = basis.focal / cz;
    return {
      x: state.width * 0.5 + cx * scale,
      y: state.height * 0.5 - cy * scale,
      depth: cz,
      scale: scale
    };
  }

  var ZOOM_MIN = 0.45;
  var ZOOM_MAX = 7.0;
  var PAN_LIMIT = 70;

  // Where a screen pixel hits the horizontal plane y = planeY (null if it misses).
  function screenToGround(sx, sy, planeY) {
    var b = buildCameraBasis();
    var a = (sx - state.width * 0.5) / b.focal;
    var c = (state.height * 0.5 - sy) / b.focal;
    var dir = {
      x: b.forward.x + b.right.x * a + b.up.x * c,
      y: b.forward.y + b.right.y * a + b.up.y * c,
      z: b.forward.z + b.right.z * a + b.up.z * c
    };
    if (dir.y > -1e-4) return null;
    var t = (planeY - b.pos.y) / dir.y;
    if (!(t > 0) || t > 2000) return null;
    return { x: b.pos.x + dir.x * t, z: b.pos.z + dir.z * t };
  }

  function clampTarget() {
    var def = SCENE_DEFAULTS[state.scene] || SCENE_DEFAULTS.library;
    state.camera.targetX = clamp(state.camera.targetX, def.targetX - PAN_LIMIT, def.targetX + PAN_LIMIT);
    state.camera.targetZ = clamp(state.camera.targetZ, def.targetZ - PAN_LIMIT, def.targetZ + PAN_LIMIT);
  }

  // Zoom by `delta` steps keeping the ground point under (sx, sy) fixed on screen.
  function zoomAt(delta, sx, sy) {
    var d = Number(delta);
    if (!isFinite(d) || d === 0) return;
    state.tween = null;
    var planeY = state.camera.targetY;
    var before = (typeof sx === 'number') ? screenToGround(sx, sy, planeY) : null;
    state.camera.zoom = clamp(state.camera.zoom * Math.pow(1.18, d), ZOOM_MIN, ZOOM_MAX);
    if (before) {
      var after = screenToGround(sx, sy, planeY);
      if (after) {
        state.camera.targetX += before.x - after.x;
        state.camera.targetZ += before.z - after.z;
        clampTarget();
      }
    }
    scheduleRender();
  }

  // Drag the ground so the point under (x0, y0) follows the pointer to (x1, y1).
  function panBetween(x0, y0, x1, y1) {
    state.tween = null;
    var planeY = state.camera.targetY;
    var a = screenToGround(x0, y0, planeY);
    var b = screenToGround(x1, y1, planeY);
    if (!a || !b) return;
    state.camera.targetX += a.x - b.x;
    state.camera.targetZ += a.z - b.z;
    clampTarget();
    scheduleRender();
  }

  function panByKeys(rightSteps, forwardSteps) {
    var b = buildCameraBasis();
    var step = (state.camera.baseDist / state.camera.zoom) * 0.08;
    var fx = b.forward.x, fz = b.forward.z;
    var fl = Math.sqrt(fx * fx + fz * fz) || 1;
    state.tween = null;
    state.camera.targetX += (b.right.x * rightSteps + (fx / fl) * forwardSteps) * step;
    state.camera.targetZ += (b.right.z * rightSteps + (fz / fl) * forwardSteps) * step;
    clampTarget();
    scheduleRender();
  }

  function polygonArea2D(pts) {
    var area = 0;
    for (var i = 0; i < pts.length; i++) {
      var a = pts[i];
      var b = pts[(i + 1) % pts.length];
      area += a.x * b.y - b.x * a.y;
    }
    return area * 0.5;
  }

  function getBoxVertices(cx, cy, cz, w, h, d) {
    var hw = w * 0.5;
    var hh = h * 0.5;
    var hd = d * 0.5;
    return [
      { x: cx - hw, y: cy - hh, z: cz - hd }, // 0: L B Back
      { x: cx + hw, y: cy - hh, z: cz - hd }, // 1: R B Back
      { x: cx + hw, y: cy + hh, z: cz - hd }, // 2: R T Back
      { x: cx - hw, y: cy + hh, z: cz - hd }, // 3: L T Back
      { x: cx - hw, y: cy - hh, z: cz + hd }, // 4: L B Front
      { x: cx + hw, y: cy - hh, z: cz + hd }, // 5: R B Front
      { x: cx + hw, y: cy + hh, z: cz + hd }, // 6: R T Front
      { x: cx - hw, y: cy + hh, z: cz + hd }  // 7: L T Front
    ];
  }

  var BOX_FACES = [
    { idx: [3, 2, 6, 7], n: { x: 0, y: 1, z: 0 }, shade: 1.04 },  // top
    { idx: [4, 5, 1, 0], n: { x: 0, y: -1, z: 0 }, shade: 0.65 }, // bottom
    { idx: [4, 5, 6, 7], n: { x: 0, y: 0, z: 1 }, shade: 0.92 },  // front
    { idx: [1, 0, 3, 2], n: { x: 0, y: 0, z: -1 }, shade: 0.78 }, // back
    { idx: [5, 1, 2, 6], n: { x: 1, y: 0, z: 0 }, shade: 0.86 },  // right
    { idx: [0, 4, 7, 3], n: { x: -1, y: 0, z: 0 }, shade: 0.74 }  // left
  ];

  var SUN_DIR = vecNorm({ x: 0.45, y: 0.8, z: 0.35 });

  function pushBox(queue, opts) {
    var basis = opts.basis;
    var verts = getBoxVertices(opts.x, opts.y, opts.z, opts.w, opts.h, opts.d);
    var proj = [];
    for (var i = 0; i < verts.length; i++) {
      var pt = projectPoint(verts[i], basis);
      if (!pt) return null;
      proj.push(pt);
    }

    var centerDepth = 0;
    for (var j = 0; j < proj.length; j++) centerDepth += proj[j].depth;
    centerDepth /= proj.length;

    var faces = [];
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (var p = 0; p < proj.length; p++) {
      if (proj[p].x < minX) minX = proj[p].x;
      if (proj[p].y < minY) minY = proj[p].y;
      if (proj[p].x > maxX) maxX = proj[p].x;
      if (proj[p].y > maxY) maxY = proj[p].y;
    }

    for (var f = 0; f < BOX_FACES.length; f++) {
      var face = BOX_FACES[f];
      if (opts.skipBottom && f === 1) continue;
      // Backface cull in world space against view ray
      var faceCenter = {
        x: (verts[face.idx[0]].x + verts[face.idx[2]].x) * 0.5,
        y: (verts[face.idx[0]].y + verts[face.idx[2]].y) * 0.5,
        z: (verts[face.idx[0]].z + verts[face.idx[2]].z) * 0.5
      };
      var toCam = vecSub(basis.pos, faceCenter);
      if (vecDot(face.n, toCam) <= 0) continue;

      var fPts = [proj[face.idx[0]], proj[face.idx[1]], proj[face.idx[2]], proj[face.idx[3]]];
      var fDepth = (fPts[0].depth + fPts[1].depth + fPts[2].depth + fPts[3].depth) * 0.25;
      var baseHex = (f === 0 && opts.topColor) ? opts.topColor : opts.color;
      var light = state.highContrast
        ? (f === 0 ? 1.0 : 0.88)
        : clamp(0.68 + 0.36 * Math.max(0, vecDot(face.n, SUN_DIR)), 0.65, 1.08) * face.shade;

      faces.push({
        pts: fPts,
        depth: fDepth,
        fill: shadeColor(baseHex, light),
        stroke: opts.stroke,
        lineWidth: opts.lineWidth || 1,
        alpha: opts.alpha != null ? opts.alpha : 1
      });
    }

    faces.sort(function (a, b) { return b.depth - a.depth; });

    queue.push({
      type: 'faces',
      depth: centerDepth + (opts.depthBias || 0),
      faces: faces,
      hitInfo: opts.hitInfo || null,
      bounds: { x: minX, y: minY, w: maxX - minX, h: maxY - minY, depth: centerDepth }
    });

    return {
      proj: proj,
      depth: centerDepth,
      bounds: { x: minX, y: minY, w: maxX - minX, h: maxY - minY }
    };
  }

  function pushPrism(queue, opts) {
    // 6-vertex triangular gable prism along X or Z axis (for pitched / sawtooth roofs)
    var basis = opts.basis;
    var hw = opts.w * 0.5;
    var hd = opts.d * 0.5;
    var y0 = opts.y;
    var y1 = opts.y + opts.h;
    var ridgeShift = opts.ridgeShift || 0; // asymmetry for sawtooth roof
    var v;
    if (opts.axis === 'z') {
      v = [
        { x: opts.x - hw, y: y0, z: opts.z - hd },
        { x: opts.x + hw, y: y0, z: opts.z - hd },
        { x: opts.x + ridgeShift, y: y1, z: opts.z - hd },
        { x: opts.x - hw, y: y0, z: opts.z + hd },
        { x: opts.x + hw, y: y0, z: opts.z + hd },
        { x: opts.x + ridgeShift, y: y1, z: opts.z + hd }
      ];
    } else {
      v = [
        { x: opts.x - hw, y: y0, z: opts.z - hd },
        { x: opts.x - hw, y: y0, z: opts.z + hd },
        { x: opts.x - hw, y: y1, z: opts.z + ridgeShift },
        { x: opts.x + hw, y: y0, z: opts.z - hd },
        { x: opts.x + hw, y: y0, z: opts.z + hd },
        { x: opts.x + hw, y: y1, z: opts.z + ridgeShift }
      ];
    }

    var proj = [];
    for (var i = 0; i < v.length; i++) {
      var pt = projectPoint(v[i], basis);
      if (!pt) return;
      proj.push(pt);
    }

    var quads = [
      { idx: [0, 1, 2], shade: 0.8 },
      { idx: [3, 5, 4], shade: 0.9 },
      { idx: [0, 2, 5, 3], shade: 0.98 },
      { idx: [1, 4, 5, 2], shade: 0.85 }
    ];

    var faces = [];
    var avgD = 0;
    for (var k = 0; k < proj.length; k++) avgD += proj[k].depth;
    avgD /= proj.length;

    for (var q = 0; q < quads.length; q++) {
      var idxs = quads[q].idx;
      var pts = [];
      var dSum = 0;
      for (var m = 0; m < idxs.length; m++) {
        pts.push(proj[idxs[m]]);
        dSum += proj[idxs[m]].depth;
      }
      if (polygonArea2D(pts) > 0) continue; // screen-space backface check (CW in screen Y-down)
      faces.push({
        pts: pts,
        depth: dSum / idxs.length,
        fill: shadeColor(opts.color, state.highContrast ? 0.95 : quads[q].shade),
        stroke: opts.stroke,
        lineWidth: opts.lineWidth || 1,
        alpha: 1
      });
    }

    faces.sort(function (a, b) { return b.depth - a.depth; });
    queue.push({
      type: 'faces',
      depth: avgD - 0.05,
      faces: faces
    });
  }

  function drawWorldPolygon(ctx, pts3d, basis, fill, stroke, lineWidth, dashed) {
    var pts = [];
    for (var i = 0; i < pts3d.length; i++) {
      var p = projectPoint(pts3d[i], basis);
      if (!p) return;
      pts.push(p);
    }
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (var j = 1; j < pts.length; j++) ctx.lineTo(pts[j].x, pts[j].y);
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      if (dashed) ctx.setLineDash(dashed);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth || 1;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawWorldPolyline(ctx, pts3d, basis, stroke, widthPx, dashed, cap) {
    var pts = [];
    for (var i = 0; i < pts3d.length; i++) {
      var p = projectPoint(pts3d[i], basis);
      if (!p) return;
      pts.push(p);
    }
    if (pts.length < 2) return;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (var j = 1; j < pts.length; j++) ctx.lineTo(pts[j].x, pts[j].y);
    if (dashed) ctx.setLineDash(dashed);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = widthPx;
    ctx.lineCap = cap || 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  }

  function drawWorldRing(ctx, cx, y, cz, radius, basis, stroke, lineWidth, dashed, fill) {
    var segs = 28;
    var pts = [];
    for (var i = 0; i < segs; i++) {
      var a = (i / segs) * Math.PI * 2;
      var p = projectPoint({ x: cx + Math.cos(a) * radius, y: y, z: cz + Math.sin(a) * radius }, basis);
      if (!p) return;
      pts.push(p);
    }
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (var j = 1; j < pts.length; j++) ctx.lineTo(pts[j].x, pts[j].y);
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      if (dashed) ctx.setLineDash(dashed);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth || 2;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    var rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function getDeskPosition(desk, idx) {
    if (desk && desk.pos_3d && typeof desk.pos_3d.x === 'number' && typeof desk.pos_3d.z === 'number') {
      return { x: desk.pos_3d.x, z: desk.pos_3d.z };
    }
    var fallbacks = [
      { x: 4.65, z: -2.4 },
      { x: 4.65, z: -1.05 },
      { x: 4.65, z: 0.3 },
      { x: 4.65, z: 1.65 }
    ];
    return fallbacks[idx % fallbacks.length];
  }

  function getFacilityPosition(fac, idx, raw) {
    if (fac && fac.pos_3d && typeof fac.pos_3d.x === 'number' && typeof fac.pos_3d.z === 'number') {
      if (!raw && isOutdoorRawPosition(fac.pos_3d)) {
        return placeOutdoor(fac.pos_3d.x, fac.pos_3d.z);
      }
      return { x: fac.pos_3d.x, z: fac.pos_3d.z };
    }
    var fallbacks = [
      { x: -0.4, z: 4.2 },
      { x: -3.8, z: 4.1 },
      { x: -5.6, z: 3.4 },
      { x: 5.6, z: 4.1 },
      { x: 2.6, z: 3.2 }
    ];
    return fallbacks[idx % fallbacks.length];
  }

  function computeLibraryBounds() {
    var minX = -6.8, maxX = 6.8, minZ = -4.7, maxZ = 4.9;
    var i, p;
    for (i = 0; i < state.desks.length; i++) {
      p = getDeskPosition(state.desks[i], i);
      if (p.x - 1.4 < minX) minX = p.x - 1.4;
      if (p.x + 1.4 > maxX) maxX = p.x + 1.4;
      if (p.z - 1.2 < minZ) minZ = p.z - 1.2;
      if (p.z + 1.2 > maxZ) maxZ = p.z + 1.2;
    }
    for (i = 0; i < state.facilities.length; i++) {
      p = getFacilityPosition(state.facilities[i], i, true);
      // Outdoor facilities (e.g. WC-1 beside the outdoor elevator) must not stretch the building slab
      if (isOutdoorRawPosition(p)) continue;
      if (p.x - 1.0 < minX) minX = p.x - 1.0;
      if (p.x + 1.0 > maxX) maxX = p.x + 1.0;
      if (p.z - 1.0 < minZ) minZ = p.z - 1.0;
      if (p.z + 1.0 > maxZ) maxZ = p.z + 1.0;
    }
    return { minX: minX, maxX: maxX, minZ: minZ, maxZ: maxZ };
  }

  function tableItem(tbl) {
    return {
      itemType: 'table',
      id: tbl.id,
      name: tbl.name,
      isPilotTable: tbl.isPilotTable,
      seats: tbl.seats,
      strips: tbl.strips.slice(),
      pos_3d: { x: tbl.x, z: -0.35 }
    };
  }

  function findFacilityByTypeOrId(typeKey, idPrefix) {
    for (var i = 0; i < state.facilities.length; i++) {
      var f = state.facilities[i];
      if (!f) continue;
      if (f.type === typeKey) return { fac: f, pos: getFacilityPosition(f, i) };
      if (f.id && idPrefix && f.id.indexOf(idPrefix) === 0) return { fac: f, pos: getFacilityPosition(f, i) };
    }
    return null;
  }

  function drawPathwayArrow(ctx, pFrom, pTo, basis, pal) {
    var mid = {
      x: (pFrom.x + pTo.x) * 0.5,
      y: 0.035,
      z: (pFrom.z + pTo.z) * 0.5
    };
    var dx = pTo.x - pFrom.x;
    var dz = pTo.z - pFrom.z;
    var len = Math.sqrt(dx * dx + dz * dz);
    if (len < 0.6) return;
    var ux = dx / len;
    var uz = dz / len;
    var px = -uz;
    var pz = ux;

    var tip = { x: mid.x + ux * 0.24, y: 0.035, z: mid.z + uz * 0.24 };
    var left = { x: mid.x - ux * 0.14 + px * 0.15, y: 0.035, z: mid.z - uz * 0.14 + pz * 0.15 };
    var right = { x: mid.x - ux * 0.14 - px * 0.15, y: 0.035, z: mid.z - uz * 0.14 - pz * 0.15 };

    var pTip = projectPoint(tip, basis);
    var pLeft = projectPoint(left, basis);
    var pRight = projectPoint(right, basis);
    if (!pTip || !pLeft || !pRight) return;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pLeft.x, pLeft.y);
    ctx.lineTo(pTip.x, pTip.y);
    ctx.lineTo(pRight.x, pRight.y);
    ctx.strokeStyle = pal.pathwayArrow;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  }

  function drawWorldBadge(ctx, worldPos, text, basis, opts) {
    var pt = projectPoint(worldPos, basis);
    if (!pt) return;
    var o = opts || {};
    ctx.save();
    ctx.font = o.font || '700 10px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    var tw = ctx.measureText(text).width;
    var padX = o.padX != null ? o.padX : 6;
    var boxW = tw + padX * 2;
    var boxH = o.height || 18;
    var x = pt.x - boxW * 0.5;
    var y = pt.y - boxH * 0.5;
    if (o.bg) {
      drawRoundedRect(ctx, x, y, boxW, boxH, 5);
      ctx.fillStyle = o.bg;
      ctx.fill();
    }
    if (o.border) {
      drawRoundedRect(ctx, x, y, boxW, boxH, 5);
      ctx.strokeStyle = o.border;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.fillStyle = o.color || '#334155';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, pt.x, pt.y + 0.5);
    ctx.restore();
  }

  function renderLibraryScene(ctx, basis, pal, nowMs) {
    var bounds = computeLibraryBounds();
    var w = bounds.maxX - bounds.minX;
    var d = bounds.maxZ - bounds.minZ;
    var cx = (bounds.minX + bounds.maxX) * 0.5;
    var cz = (bounds.minZ + bounds.maxZ) * 0.5;

    // 1. Base architectural floor slab
    var slabQueue = [];
    pushBox(slabQueue, {
      basis: basis,
      x: cx,
      y: -0.14,
      z: cz,
      w: w,
      h: 0.28,
      d: d,
      color: pal.floorSide,
      topColor: pal.floorBase,
      stroke: pal.wallStroke,
      lineWidth: state.highContrast ? 2 : 1
    });
    // 1b. Outdoor road along the West wall, in front of the entrance door (reception sits on it),
    // leading to the outdoor elevator
    var corridorEnt = findFacilityByTypeOrId('entrance', 'FAC-ENT');
    var corridorX = corridorEnt ? corridorEnt.pos.x : -6.6;
    var outdoorPivot = getRoadFrame(bounds);
    var roadX0 = corridorX + 0.475;
    var roadCenter = placeOutdoor(
      (roadX0 + EAST_ROAD_END_X) * 0.5,
      bounds.maxZ + (EAST_ROAD_Z0 + EAST_ROAD_Z1) * 0.5,
      outdoorPivot
    );
    var roadSize = roadDims(EAST_ROAD_END_X - roadX0, EAST_ROAD_Z1 - EAST_ROAD_Z0);
    pushBox(slabQueue, {
      basis: basis,
      x: roadCenter.x,
      y: -0.14,
      z: roadCenter.z,
      w: roadSize.w,
      h: 0.28,
      d: roadSize.d,
      color: pal.floorSide,
      topColor: pal.floorBase,
      stroke: pal.wallStroke,
      lineWidth: state.highContrast ? 2 : 1
    });
    renderQueue(ctx, slabQueue);

    // 2. Floor grid lines
    var gx, gz;
    for (gx = Math.ceil(bounds.minX); gx <= Math.floor(bounds.maxX); gx += 1) {
      drawWorldPolyline(
        ctx,
        [{ x: gx, y: 0.006, z: bounds.minZ }, { x: gx, y: 0.006, z: bounds.maxZ }],
        basis,
        pal.floorGrid,
        1
      );
    }
    for (gz = Math.ceil(bounds.minZ); gz <= Math.floor(bounds.maxZ); gz += 1) {
      drawWorldPolyline(
        ctx,
        [{ x: bounds.minX, y: 0.006, z: gz }, { x: bounds.maxX, y: 0.006, z: gz }],
        basis,
        pal.floorGrid,
        1
      );
    }

    // 3. Assigned Pilot Zone floor pad (Table M-03 East Side: Seats 21-24)
    drawWorldPolygon(
      ctx,
      [
        { x: 3.2, y: 0.011, z: -3.15 },
        { x: 5.75, y: 0.011, z: -3.15 },
        { x: 5.75, y: 0.011, z: 2.35 },
        { x: 3.2, y: 0.011, z: 2.35 }
      ],
      basis,
      pal.zonePad,
      pal.zonePadBorder,
      state.highContrast ? 2.2 : 1.6,
      [6, 4]
    );

    // 4. Clean Step-Free Pathway Route in South Circulation Area -> East Aisle -> Seat 24 (RL-24)
    var ent = findFacilityByTypeOrId('entrance', 'FAC-ENT');
    var elv = findFacilityByTypeOrId('elevator', 'FAC-ELV');
    var pth = findFacilityByTypeOrId('pathway', 'FAC-PTH');
    var wc = findFacilityByTypeOrId('restroom', 'FAC-WC');

    var entPos = ent ? ent.pos : { x: -6.6, z: 4.1 };
    var pthPos = pth ? pth.pos : { x: 2.6, z: 3.2 };
    var accessibleSeat = null;
    for (var ad = 0; ad < state.desks.length; ad++) {
      if (state.desks[ad] && state.desks[ad].wheelchair_accessible) {
        accessibleSeat = getDeskPosition(state.desks[ad], ad);
        break;
      }
    }
    var target24 = accessibleSeat || { x: 4.65, z: 1.65 };

    var spineSegments = [];
    // From the outdoor road straight East through the entrance door, and along the road
    // past the reception desk to the outdoor elevator
    var roadPathZ = bounds.maxZ + EAST_ROAD_Z1 - 0.8;
    var roadPathX = placeOutdoor(roadX0, roadPathZ, outdoorPivot).x;
    var doorJunction = { x: roadPathX, z: entPos.z };
    spineSegments.push([doorJunction, entPos]);
    spineSegments.push([doorJunction, placeOutdoor(OUTDOOR_ELEVATOR_X - 0.6, roadPathZ, outdoorPivot)]);
    // West-side Study Area Entrance: lead East along the South Circulation Area, then up to the pathway beacon
    var entTurn = { x: pthPos.x, z: entPos.z };
    spineSegments.push([entPos, entTurn]);
    if (Math.abs(entTurn.z - pthPos.z) > 0.15) {
      spineSegments.push([entTurn, pthPos]);
    }

    // Continue along South Circulation Area to unobstructed East Aisle and North to Seat 24
    var eastAisleCorner = { x: 5.55, z: pthPos.z };
    spineSegments.push([pthPos, eastAisleCorner]);
    spineSegments.push([eastAisleCorner, { x: 5.55, z: target24.z }]);
    spineSegments.push([{ x: 5.55, z: target24.z }, { x: target24.x + 0.3, z: target24.z }]);

    if (elv) {
      // Short spur from the entrance corridor to the elevator
      var elvBase = { x: elv.pos.x, z: entPos.z };
      if (Math.abs(elvBase.z - elv.pos.z) > 0.15) {
        spineSegments.push([elvBase, elv.pos]);
      }
    }
    if (wc) {
      // WC-1 sits outdoors beside (North of) the outdoor elevator: spur off the road in front of the elevator door
      var wcRaw = getFacilityPosition(wc.fac, state.facilities.indexOf(wc.fac), true);
      var wcBendX = OUTDOOR_ELEVATOR_X - 0.9;
      spineSegments.push([
        placeOutdoor(wcBendX, roadPathZ, outdoorPivot),
        placeOutdoor(wcBendX, wcRaw.z, outdoorPivot)
      ]);
      spineSegments.push([placeOutdoor(wcBendX, wcRaw.z, outdoorPivot), wc.pos]);
    }

    // Draw pathway glow + crisp dashed core + directional chevrons
    for (var s = 0; s < spineSegments.length; s++) {
      var seg = spineSegments[s];
      var p0 = { x: seg[0].x, y: 0.022, z: seg[0].z };
      var p1 = { x: seg[1].x, y: 0.022, z: seg[1].z };
      var proj0 = projectPoint(p0, basis);
      var proj1 = projectPoint(p1, basis);
      var scaleRef = proj0 && proj1 ? (proj0.scale + proj1.scale) * 0.5 : 30;
      var glowW = clamp(scaleRef * 0.28, 7, 18);
      var coreW = clamp(scaleRef * 0.11, 3, 7);

      drawWorldPolyline(ctx, [p0, p1], basis, pal.pathwayGlow, glowW, null, 'round');
      drawWorldPolyline(ctx, [p0, p1], basis, pal.pathwayCore, coreW, [8, 6], 'round');
      drawPathwayArrow(ctx, seg[0], seg[1], basis, pal);
    }

    // 5. Floor decals for assigned pilot desks (RL-21..RL-24) and facilities
    for (var fd = 0; fd < state.desks.length; fd++) {
      var desk = state.desks[fd];
      var dPos = getDeskPosition(desk, fd);
      var isSel = state.selectedId === desk.id;
      var isHov = state.hoveredId === desk.id;

      if (desk.wheelchair_accessible) {
        // Designated accessible bay (Seat 24) with wider turning clearance
        drawWorldPolygon(
          ctx,
          [
            { x: dPos.x - 0.52, y: 0.018, z: dPos.z - 0.62 },
            { x: dPos.x + 0.92, y: 0.018, z: dPos.z - 0.62 },
            { x: dPos.x + 0.92, y: 0.018, z: dPos.z + 0.68 },
            { x: dPos.x - 0.52, y: 0.018, z: dPos.z + 0.68 }
          ],
          basis,
          state.highContrast ? 'rgba(0, 229, 255, 0.22)' : 'rgba(2, 132, 199, 0.16)',
          pal.wheelchairAccent,
          2.0,
          [5, 3]
        );
      }

      if (desk.verification_status === 'pending_audit') {
        drawWorldRing(ctx, dPos.x, 0.025, dPos.z, 0.58, basis, pal.pendingStroke, 1.8, [4, 3]);
      }

      if (isSel || isHov) {
        var pulse = isSel && nowMs < state.pulseUntil
          ? 0.08 * Math.sin(nowMs * 0.012)
          : 0;
        drawWorldRing(
          ctx,
          dPos.x,
          0.03,
          dPos.z,
          0.72 + pulse,
          basis,
          isSel ? pal.selectedRing : pal.hoverRing,
          isSel ? 3 : 2.2,
          null,
          state.highContrast ? 'rgba(255, 255, 0, 0.16)' : 'rgba(37, 99, 235, 0.12)'
        );
      }
    }

    for (var ff = 0; ff < state.facilities.length; ff++) {
      var fac = state.facilities[ff];
      var fPos = getFacilityPosition(fac, ff);
      var fSel = state.selectedId === fac.id;
      var fHov = state.hoveredId === fac.id;
      if (fac.verification_status === 'pending_audit') {
        drawWorldRing(ctx, fPos.x, 0.025, fPos.z, 0.68, basis, pal.pendingStroke, 1.8, [4, 4]);
      }
      if (fSel || fHov) {
        drawWorldRing(
          ctx,
          fPos.x,
          0.03,
          fPos.z,
          0.82,
          basis,
          fSel ? pal.selectedRing : pal.hoverRing,
          fSel ? 2.8 : 2.0
        );
      }
    }

    // 6. Volumetric 3D Queue: L-Shaped Glazed Facade, Tables M-01/M-02/M-03, Power Strips, Context Seats, Pilot Seats, Facilities
    var queue = [];

    // Reception / information desk (Danışma) on the outdoor road in front of the entrance
    var recEnt = findFacilityByTypeOrId('entrance', 'FAC-ENT');
    var recX = (recEnt ? recEnt.pos.x : -6.6) + RECEPTION_OFFSET_X;
    var recZ = bounds.maxZ + RECEPTION_OFFSET_Z;
    // Long counter (turned with the road) runs along it, facing the corridor
    var recCounter = placeOutdoor(recX - 0.6, recZ, outdoorPivot);
    var recCounterSize = roadDims(0.55, 1.7);
    pushBox(queue, {
      basis: basis, x: recCounter.x, y: 0.5, z: recCounter.z, w: recCounterSize.w, h: 1.0, d: recCounterSize.d,
      color: pal.facilitySide, topColor: pal.facilityFill, stroke: pal.deskStroke, lineWidth: 1.1
    });
    // Outdoor elevator at the far end of the road, door facing back up the road
    var oElvZ = bounds.maxZ + (EAST_ROAD_Z0 + EAST_ROAD_Z1) * 0.5;
    var oElv = placeOutdoor(OUTDOOR_ELEVATOR_X, oElvZ, outdoorPivot);
    var oElvDoor = placeOutdoor(OUTDOOR_ELEVATOR_X - 0.47, oElvZ, outdoorPivot);
    pushBox(queue, {
      basis: basis, x: oElv.x, y: 0.74, z: oElv.z, w: 0.9, h: 1.48, d: 0.9,
      color: pal.facilitySide, topColor: pal.facilityFill, stroke: pal.deskStroke, lineWidth: 1.1
    });
    pushBox(queue, {
      basis: basis, x: oElvDoor.x, y: 0.68, z: oElvDoor.z, w: roadDims(0.04, 0.54).w, h: 1.12, d: roadDims(0.04, 0.54).d,
      color: pal.windowGlass, stroke: pal.deskStroke, lineWidth: 1
    });
    // Monitor on the counter, screen facing the corridor bend
    var recMonitor = placeOutdoor(recX - 0.5, recZ, outdoorPivot);
    pushBox(queue, {
      basis: basis, x: recMonitor.x, y: 1.2, z: recMonitor.z, w: roadDims(0.05, 0.42).w, h: 0.3, d: roadDims(0.05, 0.42).d,
      color: pal.windowGlass, stroke: pal.deskStroke, lineWidth: 0.9
    });
    var wallH = 1.9;
    var wallT = 0.16;
    var northLen = 5.8 - bounds.minX;
    var northCenterX = (bounds.minX + 5.8) * 0.5;
    var westLen = 2.6 - bounds.minZ;
    var westCenterZ = (bounds.minZ + 2.6) * 0.5;

    // L-shaped Glazed Facade: North wall (back) + West wall (left)
    pushBox(queue, {
      basis: basis,
      x: northCenterX,
      y: wallH * 0.5,
      z: bounds.minZ + wallT * 0.5,
      w: northLen,
      h: wallH,
      d: wallT,
      color: pal.wallFill,
      topColor: pal.wallSide,
      stroke: pal.wallStroke,
      lineWidth: 1.1
    });
    for (var nw = 0; nw < 4; nw++) {
      var paneW = (northLen - 1.2) / 4;
      pushBox(queue, {
        basis: basis,
        x: bounds.minX + 0.6 + paneW * (nw + 0.5),
        y: 1.05,
        z: bounds.minZ + wallT + 0.02,
        w: paneW * 0.86,
        h: 1.15,
        d: 0.05,
        color: pal.windowGlass,
        topColor: pal.windowGlass,
        stroke: pal.windowFrame,
        lineWidth: 1.1
      });
    }

    pushBox(queue, {
      basis: basis,
      x: bounds.minX + wallT * 0.5,
      y: wallH * 0.5,
      z: westCenterZ,
      w: wallT,
      h: wallH,
      d: westLen,
      color: pal.wallFill,
      topColor: pal.wallSide,
      stroke: pal.wallStroke,
      lineWidth: 1.1
    });
    for (var ww = 0; ww < 2; ww++) {
      var wPaneD = (westLen - 0.9) / 2;
      pushBox(queue, {
        basis: basis,
        x: bounds.minX + wallT + 0.02,
        y: 1.05,
        z: bounds.minZ + 0.45 + wPaneD * (ww + 0.5),
        w: 0.05,
        h: 1.15,
        d: wPaneD * 0.86,
        color: pal.windowGlass,
        topColor: pal.windowGlass,
        stroke: pal.windowFrame,
        lineWidth: 1.1
      });
    }

    // Three Long Study Tables (M-01, M-02, M-03) split into 4 N-S row segments so painter's sort is exact
    var rowZs = [-2.4, -1.05, 0.3, 1.65];
    var tablesSpec = LIBRARY_TABLES;

    var contextSeatColor = state.highContrast ? '#333333' : '#94a3b8';
    var contextBackColor = state.highContrast ? '#404040' : '#64748b';
    var contextTableTop = state.highContrast ? '#262626' : '#e2e8f0';
    var contextTableSide = state.highContrast ? '#171717' : '#cbd5e1';
    var pilotTableTop = state.highContrast ? '#1e293b' : '#f1f5f9';
    var pilotTableSide = state.highContrast ? '#0f172a' : '#cbd5e1';
    var lightSpineColor = state.highContrast ? '#38bdf8' : '#cbd5e1';
    var stripColor = state.highContrast ? '#ffff00' : '#dc2626';

    for (var ti = 0; ti < tablesSpec.length; ti++) {
      var tbl = tablesSpec[ti];
      var tTop = tbl.isPilotTable ? pilotTableTop : contextTableTop;
      var tSide = tbl.isPilotTable ? pilotTableSide : contextTableSide;
      var tSelected = state.selectedId === tbl.id;
      var tHovered = state.hoveredId === tbl.id;
      var tStroke = tSelected ? pal.selectedRing : (tHovered ? pal.hoverRing : (tbl.isPilotTable ? pal.deskStroke : pal.wallStroke));
      var tWidthBoost = (tSelected || tHovered) ? 1.0 : 0;
      // Only the pilot table (M-03) is clickable; context tables M-01/M-02 stay decorative
      var tPayload = tbl.isPilotTable
        ? { id: tbl.id, itemType: 'table', item: tableItem(tbl) }
        : null;

      // 4 corner legs of each long table
      var tLegs = [
        [-0.86, -2.92],
        [0.86, -2.92],
        [-0.86, 2.17],
        [0.86, 2.17]
      ];
      for (var tl = 0; tl < tLegs.length; tl++) {
        pushBox(queue, {
          basis: basis,
          x: tbl.x + tLegs[tl][0],
          y: 0.34,
          z: tLegs[tl][1],
          w: 0.08,
          h: 0.68,
          d: 0.08,
          color: pal.deskLeg,
          stroke: tStroke,
          lineWidth: 0.8 + tWidthBoost,
          hitInfo: tPayload
        });
      }

      // 4 N-S tabletop segments + center overhead light spine segments
      for (var ri = 0; ri < rowZs.length; ri++) {
        var rz = rowZs[ri];
        pushBox(queue, {
          basis: basis,
          x: tbl.x,
          y: 0.72,
          z: rz,
          w: 2.0,
          h: 0.1,
          d: 1.35,
          color: tSide,
          topColor: tTop,
          stroke: tStroke,
          lineWidth: (tbl.isPilotTable ? 1.2 : 0.9) + tWidthBoost,
          hitInfo: tPayload
        });

        // Overhead / central spine channel
        pushBox(queue, {
          basis: basis,
          x: tbl.x,
          y: 0.785,
          z: rz,
          w: 0.32,
          h: 0.03,
          d: 1.28,
          color: lightSpineColor,
          topColor: state.highContrast ? '#0ea5e9' : '#f8fafc',
          stroke: pal.wallStroke,
          lineWidth: 0.7,
          depthBias: -0.04
        });

        // Context (non-pilot) seats: all 8 around M-01 & M-02, and West 4 (17-20) on M-03
        var sideOffsets = tbl.isPilotTable ? [-1.45] : [-1.45, 1.45];
        for (var si = 0; si < sideOffsets.length; si++) {
          var sx = tbl.x + sideOffsets[si];
          var backDir = sideOffsets[si] < 0 ? -0.18 : 0.18;
          pushBox(queue, {
            basis: basis,
            x: sx,
            y: 0.23,
            z: rz,
            w: 0.36,
            h: 0.44,
            d: 0.38,
            color: contextSeatColor,
            stroke: pal.wallStroke,
            lineWidth: 0.8
          });
          pushBox(queue, {
            basis: basis,
            x: sx + backDir,
            y: 0.54,
            z: rz,
            w: 0.07,
            h: 0.38,
            d: 0.38,
            color: contextBackColor,
            stroke: pal.wallStroke,
            lineWidth: 0.8
          });
        }
      }

      // Two 5-socket tabletop power strips per table (North: P-02/P-04/P-06, South: P-01/P-03/P-05)
      var stripZs = [-1.72, 0.98];
      for (var psi = 0; psi < stripZs.length; psi++) {
        pushBox(queue, {
          basis: basis,
          x: tbl.x,
          y: 0.825,
          z: stripZs[psi],
          w: 0.18,
          h: 0.05,
          d: 0.88,
          color: stripColor,
          topColor: tbl.isPilotTable ? pal.outletAccent : stripColor,
          stroke: pal.deskStroke,
          lineWidth: tbl.isPilotTable ? 1.1 : 0.8,
          depthBias: -0.18
        });
      }
    }

    // 7. Render the 4 Interactive Assigned Pilot Seats (RL-21..RL-24) on Table M-03 East Side
    var labelsQueue = [];
    for (var i = 0; i < state.desks.length; i++) {
      var item = state.desks[i];
      var pos = getDeskPosition(item, i);
      var isAvailable = item.status === 'available';
      var topCol = isAvailable ? pal.deskFreeTop : pal.deskBusyTop;
      var sideCol = isAvailable ? pal.deskFreeSide : pal.deskBusySide;
      var selected = state.selectedId === item.id;
      var hovered = state.hoveredId === item.id;
      var hitPayload = {
        id: item.id,
        itemType: 'desk',
        item: Object.assign({ itemType: 'desk' }, item)
      };

      // Status-colored study bay mat on the East half of Table M-03
      var bayX = pos.x - 0.98;
      var deskBox = pushBox(queue, {
        basis: basis,
        x: bayX,
        y: 0.80,
        z: pos.z,
        w: 0.84,
        h: 0.05,
        d: 1.04,
        color: sideCol,
        topColor: topCol,
        stroke: selected ? pal.selectedRing : (hovered ? pal.hoverRing : pal.deskStroke),
        lineWidth: selected || hovered ? 2.2 : 1.2,
        depthBias: -0.22,
        hitInfo: hitPayload
      });

      // Outlet connection indicator near center spine
      if (item.has_outlet) {
        pushBox(queue, {
          basis: basis,
          x: bayX - 0.25,
          y: 0.845,
          z: pos.z,
          w: 0.14,
          h: 0.06,
          d: 0.14,
          color: pal.outletAccent,
          topColor: pal.outletAccent,
          stroke: pal.deskStroke,
          lineWidth: 0.9,
          depthBias: -0.26,
          hitInfo: hitPayload
        });
      }

      // Study notebook / laptop prop on the bay mat
      pushBox(queue, {
        basis: basis,
        x: bayX + 0.08,
        y: 0.845,
        z: pos.z - 0.12,
        w: 0.28,
        h: 0.04,
        d: 0.34,
        color: '#f8fafc',
        stroke: pal.deskStroke,
        lineWidth: 0.8,
        depthBias: -0.26,
        hitInfo: hitPayload
      });

      if (item.wheelchair_accessible) {
        // Designated Accessible Area (Seat 24 / RL-24): open knee-clearance floor pad & side markers (no blocking chair)
        pushBox(queue, {
          basis: basis,
          x: pos.x + 0.05,
          y: 0.045,
          z: pos.z,
          w: 0.86,
          h: 0.05,
          d: 0.96,
          color: pal.wheelchairAccent,
          topColor: pal.facilityFill,
          stroke: selected ? pal.selectedRing : pal.deskStroke,
          lineWidth: selected || hovered ? 2.2 : 1.2,
          hitInfo: hitPayload
        });
        pushBox(queue, {
          basis: basis,
          x: pos.x + 0.44,
          y: 0.26,
          z: pos.z - 0.38,
          w: 0.08,
          h: 0.44,
          d: 0.08,
          color: pal.wheelchairAccent,
          stroke: pal.deskStroke,
          lineWidth: 0.9,
          hitInfo: hitPayload
        });
        pushBox(queue, {
          basis: basis,
          x: pos.x + 0.44,
          y: 0.26,
          z: pos.z + 0.38,
          w: 0.08,
          h: 0.44,
          d: 0.08,
          color: pal.wheelchairAccent,
          stroke: pal.deskStroke,
          lineWidth: 0.9,
          hitInfo: hitPayload
        });
      } else {
        // Standard seat chair facing West toward Table M-03
        pushBox(queue, {
          basis: basis,
          x: pos.x,
          y: 0.24,
          z: pos.z,
          w: 0.38,
          h: 0.46,
          d: 0.42,
          color: pal.chairFill,
          stroke: selected ? pal.selectedRing : pal.deskStroke,
          lineWidth: selected || hovered ? 2.0 : 1.0,
          hitInfo: hitPayload
        });
        pushBox(queue, {
          basis: basis,
          x: pos.x + 0.20,
          y: 0.56,
          z: pos.z,
          w: 0.07,
          h: 0.42,
          d: 0.42,
          color: pal.chairFill,
          stroke: selected ? pal.selectedRing : pal.deskStroke,
          lineWidth: selected || hovered ? 2.0 : 1.0,
          hitInfo: hitPayload
        });
      }

      var labelAnchor = projectPoint({ x: pos.x + 0.05, y: 1.22, z: pos.z }, basis);
      if (labelAnchor) {
        labelsQueue.push({
          kind: 'desk',
          item: item,
          anchor: labelAnchor,
          depth: deskBox ? deskBox.depth : labelAnchor.depth,
          selected: selected,
          hovered: hovered,
          hitInfo: hitPayload
        });
      }
    }

    // 8. Render 5 Accessibility Facilities
    for (var fi = 0; fi < state.facilities.length; fi++) {
      var facItem = state.facilities[fi];
      var fPos3 = getFacilityPosition(facItem, fi);
      var fSelected = state.selectedId === facItem.id;
      var fHovered = state.hoveredId === facItem.id;
      var fPayload = {
        id: facItem.id,
        itemType: 'facility',
        item: Object.assign({ itemType: 'facility' }, facItem)
      };

      var facDepthRef = buildFacilityGeometry(queue, basis, facItem, fPos3, pal, fSelected, fHovered, fPayload);
      var fAnchor = projectPoint({ x: fPos3.x, y: 1.48, z: fPos3.z }, basis);
      if (fAnchor) {
        labelsQueue.push({
          kind: 'facility',
          item: facItem,
          anchor: fAnchor,
          depth: facDepthRef || fAnchor.depth,
          selected: fSelected,
          hovered: fHovered,
          hitInfo: fPayload
        });
      }
    }

    renderQueue(ctx, queue);

    // 8b. Architectural schematic annotations (Tables M-01..M-03, Power Strips P-06/P-05, Glazed Facade, Circulation Area)
    var mutedLabelBg = state.highContrast ? 'rgba(0, 0, 0, 0.85)' : 'rgba(255, 255, 255, 0.85)';
    var mutedLabelCol = state.highContrast ? '#ffffff' : '#334155';
    drawWorldBadge(ctx, { x: -4.0, y: 0.05, z: 2.65 }, 'M-01', basis, {
      bg: mutedLabelBg, border: pal.wallStroke, color: mutedLabelCol
    });
    drawWorldBadge(ctx, { x: -0.4, y: 0.05, z: 2.65 }, 'M-02', basis, {
      bg: mutedLabelBg, border: pal.wallStroke, color: mutedLabelCol
    });
    drawWorldBadge(ctx, { x: 3.2, y: 0.05, z: 2.65 }, 'M-03 (Pilot)', basis, {
      bg: state.highContrast ? '#003319' : '#dcfce7',
      border: pal.pilotFill,
      color: state.highContrast ? '#00ff88' : '#166534'
    });
    drawWorldBadge(ctx, { x: 3.2, y: 0.96, z: -1.72 }, '⚡ P-06', basis, {
      bg: state.highContrast ? '#000000' : '#fef3c7',
      border: pal.outletAccent,
      color: state.highContrast ? '#ffff00' : '#92400e',
      font: '700 9.5px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      height: 16
    });
    drawWorldBadge(ctx, { x: 3.2, y: 0.96, z: 0.98 }, '⚡ P-05', basis, {
      bg: state.highContrast ? '#000000' : '#fef3c7',
      border: pal.outletAccent,
      color: state.highContrast ? '#ffff00' : '#92400e',
      font: '700 9.5px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      height: 16
    });
    drawWorldBadge(ctx, { x: -4.4, y: 2.05, z: bounds.minZ + 0.15 }, 'GLAZED FACADE', basis, {
      bg: mutedLabelBg, border: pal.windowFrame, color: mutedLabelCol,
      font: '600 9.5px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      height: 16
    });
    var recBadgeEnt = findFacilityByTypeOrId('entrance', 'FAC-ENT');
    var recBadge = placeOutdoor(
      (recBadgeEnt ? recBadgeEnt.pos.x : -6.6) + RECEPTION_OFFSET_X - 0.6,
      bounds.maxZ + RECEPTION_OFFSET_Z
    );
    var elvBadge = placeOutdoor(OUTDOOR_ELEVATOR_X, bounds.maxZ + (EAST_ROAD_Z0 + EAST_ROAD_Z1) * 0.5);
    drawWorldBadge(ctx, {
      x: recBadge.x,
      y: 1.75,
      z: recBadge.z
    }, 'ℹ DANIŞMA / INFO', basis, {
      bg: pal.facilityFill, border: pal.deskStroke, color: '#ffffff',
      font: '700 10.5px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      height: 18
    });
    drawWorldBadge(ctx, {
      x: elvBadge.x,
      y: 1.85,
      z: elvBadge.z
    }, '🛗 ASANSÖR / ELEVATOR', basis, {
      bg: pal.facilityFill, border: pal.deskStroke, color: '#ffffff',
      font: '700 10.5px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      height: 18
    });
    drawWorldBadge(ctx, { x: -1.6, y: 0.06, z: 4.45 }, 'CIRCULATION AREA', basis, {
      bg: mutedLabelBg, border: pal.wallStroke, color: mutedLabelCol,
      font: '600 9.5px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      height: 16
    });

    // 9. Draw screen-space labels & badges sorted back-to-front (selected/hovered always last)
    labelsQueue.sort(function (a, b) {
      if (a.selected !== b.selected) return a.selected ? 1 : -1;
      if (a.hovered !== b.hovered) return a.hovered ? 1 : -1;
      return b.depth - a.depth;
    });

    for (var li = 0; li < labelsQueue.length; li++) {
      var lbl = labelsQueue[li];
      if (lbl.kind === 'desk') {
        drawDeskLabel(ctx, lbl, pal);
      } else {
        drawFacilityLabel(ctx, lbl, pal);
      }
    }
  }

  function buildFacilityGeometry(queue, basis, fac, pos, pal, selected, hovered, hitPayload) {
    var fType = (fac.type || '').toLowerCase();
    var idUpper = (fac.id || '').toUpperCase();
    if (!fType) {
      if (idUpper.indexOf('ENT') !== -1) fType = 'entrance';
      else if (idUpper.indexOf('RMP') !== -1) fType = 'ramp';
      else if (idUpper.indexOf('ELV') !== -1) fType = 'elevator';
      else if (idUpper.indexOf('WC') !== -1) fType = 'restroom';
      else fType = 'pathway';
    }

    var stroke = selected ? pal.selectedRing : (hovered ? pal.hoverRing : pal.deskStroke);
    var lw = (selected || hovered) ? 2.2 : 1.1;
    var boxRes = null;

    if (fType === 'entrance') {
      // Twin portal pillars + overhead lintel; the portal spans North-South so the opening faces
      // West, onto the outdoor road
      var ox = 0;
      var oz = 0.36;
      var pw = 0.18;
      var pd = 0.14;
      pushBox(queue, {
        basis: basis, x: pos.x - ox, y: 0.65, z: pos.z - oz, w: pw, h: 1.3, d: pd,
        color: pal.facilitySide, topColor: pal.facilityFill, stroke: stroke, lineWidth: lw, hitInfo: hitPayload
      });
      pushBox(queue, {
        basis: basis, x: pos.x + ox, y: 0.65, z: pos.z + oz, w: pw, h: 1.3, d: pd,
        color: pal.facilitySide, topColor: pal.facilityFill, stroke: stroke, lineWidth: lw, hitInfo: hitPayload
      });
      boxRes = pushBox(queue, {
        basis: basis, x: pos.x, y: 1.32, z: pos.z,
        w: 0.22, h: 0.16, d: 0.92,
        color: pal.facilityFill, topColor: pal.facilityFill, stroke: stroke, lineWidth: lw, hitInfo: hitPayload
      });
    } else if (fType === 'ramp') {
      // Stepped ramp slope + handrail posts
      pushBox(queue, {
        basis: basis, x: pos.x - 0.25, y: 0.08, z: pos.z, w: 0.45, h: 0.16, d: 0.62,
        color: pal.facilityFill, topColor: pal.facilityFill, stroke: stroke, lineWidth: lw, hitInfo: hitPayload
      });
      boxRes = pushBox(queue, {
        basis: basis, x: pos.x + 0.2, y: 0.16, z: pos.z, w: 0.45, h: 0.32, d: 0.62,
        color: pal.facilitySide, topColor: pal.facilityFill, stroke: stroke, lineWidth: lw, hitInfo: hitPayload
      });
      pushBox(queue, {
        basis: basis, x: pos.x, y: 0.56, z: pos.z - 0.28, w: 0.84, h: 0.06, d: 0.06,
        color: pal.outletAccent, stroke: stroke, lineWidth: 0.9, hitInfo: hitPayload
      });
    } else if (fType === 'elevator') {
      // Elevator shaft cab
      boxRes = pushBox(queue, {
        basis: basis, x: pos.x, y: 0.74, z: pos.z, w: 0.78, h: 1.48, d: 0.78,
        color: pal.facilitySide, topColor: pal.facilityFill, stroke: stroke, lineWidth: lw, hitInfo: hitPayload
      });
      pushBox(queue, {
        basis: basis, x: pos.x, y: 0.68, z: pos.z + 0.4, w: 0.48, h: 1.12, d: 0.04,
        color: pal.windowGlass, stroke: stroke, lineWidth: 1, hitInfo: hitPayload
      });
    } else if (fType === 'restroom') {
      // Accessible restroom booth + top beacon
      boxRes = pushBox(queue, {
        basis: basis, x: pos.x, y: 0.64, z: pos.z, w: 0.86, h: 1.28, d: 0.82,
        color: pal.wheelchairAccent, topColor: pal.facilityFill, stroke: stroke, lineWidth: lw, hitInfo: hitPayload
      });
      pushBox(queue, {
        basis: basis, x: pos.x, y: 1.36, z: pos.z, w: 0.32, h: 0.18, d: 0.32,
        color: '#ffffff', stroke: stroke, lineWidth: 1, hitInfo: hitPayload
      });
    } else {
      // Pathway beacon pylon
      pushBox(queue, {
        basis: basis, x: pos.x, y: 0.06, z: pos.z, w: 0.64, h: 0.12, d: 0.64,
        color: pal.facilitySide, topColor: pal.pathwayCore, stroke: stroke, lineWidth: lw, hitInfo: hitPayload
      });
      boxRes = pushBox(queue, {
        basis: basis, x: pos.x, y: 0.56, z: pos.z, w: 0.22, h: 0.9, d: 0.22,
        color: pal.pathwayCore, topColor: pal.facilityFill, stroke: stroke, lineWidth: lw, hitInfo: hitPayload
      });
    }

    return boxRes ? boxRes.depth : null;
  }

  function renderCampusScene(ctx, basis, pal, nowMs) {
    // 1. Campus ground slab
    var groundQueue = [];
    pushBox(groundQueue, {
      basis: basis,
      x: 0,
      y: -0.22,
      z: -0.4,
      w: 20.5,
      h: 0.44,
      d: 15.0,
      color: pal.campusGroundSide,
      topColor: pal.campusGround,
      stroke: pal.wallStroke,
      lineWidth: state.highContrast ? 2 : 1
    });
    renderQueue(ctx, groundQueue);

    // 2. Central Sümer Plaza
    drawWorldPolygon(
      ctx,
      [
        { x: -3.2, y: 0.015, z: -1.4 },
        { x: 3.2, y: 0.015, z: -1.4 },
        { x: 3.2, y: 0.015, z: 1.6 },
        { x: -3.2, y: 0.015, z: 1.6 }
      ],
      basis,
      pal.campusPlaza,
      pal.wallStroke,
      1.2
    );

    // 3. Step-Free Campus Walkways connecting the 3 buildings
    var lib = CAMPUS_BUILDINGS[0];
    var ambar = CAMPUS_BUILDINGS[1];
    var factory = CAMPUS_BUILDINGS[2];
    var plazaHub = { x: 0, z: -0.2 };

    var campusPaths = [
      [plazaHub, { x: 1.8, z: -0.6 }, lib.entrance],
      [ambar.entrance, plazaHub],
      [plazaHub, { x: -1.8, z: -0.6 }, factory.entrance]
    ];

    for (var cp = 0; cp < campusPaths.length; cp++) {
      var pts = campusPaths[cp].map(function (pt) {
        return { x: pt.x, y: 0.025, z: pt.z };
      });
      drawWorldPolyline(ctx, pts, basis, pal.campusWalkwayBorder, 14, null, 'round');
      drawWorldPolyline(ctx, pts, basis, pal.campusWalkway, 6, [9, 6], 'round');
      if (pts.length >= 2) {
        drawPathwayArrow(ctx, pts[0], pts[pts.length - 1], basis, pal);
      }
    }

    // 4. Highlight ring under Rectorate Library (Selected Pilot Area)
    var pulse = 0.14 * Math.sin(nowMs * 0.004);
    drawWorldPolygon(
      ctx,
      [
        { x: lib.pos_3d.x - 2.9 - pulse, y: 0.03, z: lib.pos_3d.z - 2.2 - pulse },
        { x: lib.pos_3d.x + 2.9 + pulse, y: 0.03, z: lib.pos_3d.z - 2.2 - pulse },
        { x: lib.pos_3d.x + 2.9 + pulse, y: 0.03, z: lib.pos_3d.z + 2.2 + pulse },
        { x: lib.pos_3d.x - 2.9 - pulse, y: 0.03, z: lib.pos_3d.z + 2.2 + pulse }
      ],
      basis,
      pal.pilotGlow,
      pal.pilotFill,
      2.6
    );

    // 5. Buildings + Stylized Sümer Campus Trees
    var queue = [];
    var labels = [];

    // Stylized trees
    var treeCoords = [
      { x: -8.2, z: 3.4 }, { x: -7.4, z: 4.8 },
      { x: 7.4, z: 2.8 }, { x: 8.3, z: 1.1 },
      { x: 0.2, z: -5.4 }, { x: -1.6, z: -5.2 },
      { x: 4.5, z: 4.4 }
    ];
    for (var ti = 0; ti < treeCoords.length; ti++) {
      var tc = treeCoords[ti];
      pushBox(queue, {
        basis: basis, x: tc.x, y: 0.35, z: tc.z, w: 0.18, h: 0.7, d: 0.18,
        color: pal.treeTrunk, stroke: pal.deskStroke, lineWidth: 0.8
      });
      pushBox(queue, {
        basis: basis, x: tc.x, y: 1.05, z: tc.z, w: 0.72, h: 0.85, d: 0.72,
        color: pal.treeFoliage, topColor: pal.treeFoliage, stroke: pal.deskStroke, lineWidth: 0.9
      });
    }

    for (var bi = 0; bi < CAMPUS_BUILDINGS.length; bi++) {
      var b = CAMPUS_BUILDINGS[bi];
      var bSel = state.selectedId === b.id;
      var bHov = state.hoveredId === b.id;
      var bStroke = b.isPilot
        ? (bHov ? pal.selectedRing : pal.pilotRoof)
        : (bSel ? pal.selectedRing : (bHov ? pal.hoverRing : pal.deskStroke));
      var bLw = (b.isPilot || bSel || bHov) ? 2.4 : 1.2;
      var bPayload = { id: b.id, itemType: 'campus_building', item: b };
      var fp = b.footprint;

      var bodyColor = b.isPilot ? pal.pilotFill : pal.candidateFill;
      var roofColor = b.isPilot ? pal.pilotRoof : pal.candidateRoof;

      var mainBox = pushBox(queue, {
        basis: basis,
        x: b.pos_3d.x,
        y: fp.h * 0.5,
        z: b.pos_3d.z,
        w: fp.w,
        h: fp.h,
        d: fp.d,
        color: bodyColor,
        topColor: roofColor,
        stroke: bStroke,
        lineWidth: bLw,
        hitInfo: bPayload
      });

      if (b.id === 'rectorate-library') {
        // Glass clerestory lantern on library roof + entrance awning
        pushBox(queue, {
          basis: basis,
          x: b.pos_3d.x,
          y: fp.h + 0.35,
          z: b.pos_3d.z,
          w: fp.w * 0.58,
          h: 0.7,
          d: fp.d * 0.52,
          color: pal.windowGlass,
          topColor: pal.pilotRoof,
          stroke: bStroke,
          lineWidth: 1.4,
          hitInfo: bPayload
        });
        pushBox(queue, {
          basis: basis,
          x: b.entrance.x,
          y: 0.78,
          // Awning sits on whichever face holds the entrance
          z: b.entrance.z + (b.entrance.z > b.pos_3d.z ? 0.16 : -0.16),
          w: 1.5,
          h: 0.14,
          d: 0.36,
          color: pal.pilotRoof,
          stroke: bStroke,
          lineWidth: 1.2,
          hitInfo: bPayload
        });
      } else if (b.id === 'buyuk-ambar') {
        // Pitched historic warehouse gable roof
        pushPrism(queue, {
          basis: basis,
          x: b.pos_3d.x,
          y: fp.h,
          z: b.pos_3d.z,
          w: fp.w,
          h: 0.85,
          d: fp.d,
          axis: 'x',
          color: pal.brickAccent,
          stroke: bStroke,
          lineWidth: 1.2
        });
      } else if (b.id === 'factory-building') {
        // Iconic Sümer Factory sawtooth roof bays + brick chimney stack
        var bayW = fp.w / 3;
        for (var bay = -1; bay <= 1; bay++) {
          pushPrism(queue, {
            basis: basis,
            x: b.pos_3d.x + bay * bayW,
            y: fp.h,
            z: b.pos_3d.z,
            w: bayW,
            h: 0.75,
            d: fp.d,
            axis: 'z',
            ridgeShift: bayW * 0.25,
            color: pal.candidateRoof,
            stroke: bStroke,
            lineWidth: 1.1
          });
        }
        // Heritage chimney
        pushBox(queue, {
          basis: basis,
          x: b.pos_3d.x - fp.w * 0.42,
          y: 2.3,
          z: b.pos_3d.z - fp.d * 0.36,
          w: 0.48,
          h: 4.6,
          d: 0.48,
          color: pal.brickAccent,
          topColor: pal.brickAccent,
          stroke: bStroke,
          lineWidth: 1.2,
          hitInfo: bPayload
        });
      }

      var anchor = projectPoint({ x: b.pos_3d.x, y: fp.h + 1.35, z: b.pos_3d.z }, basis);
      if (anchor) {
        labels.push({
          building: b,
          anchor: anchor,
          depth: mainBox ? mainBox.depth : anchor.depth,
          selected: bSel,
          hovered: bHov,
          hitInfo: bPayload
        });
      }
    }

    renderQueue(ctx, queue);

    labels.sort(function (a, b) {
      if (a.building.isPilot !== b.building.isPilot) return a.building.isPilot ? 1 : -1;
      return b.depth - a.depth;
    });

    for (var li = 0; li < labels.length; li++) {
      drawCampusLabel(ctx, labels[li], pal);
    }
  }

  function renderQueue(ctx, queue) {
    queue.sort(function (a, b) { return b.depth - a.depth; });
    for (var i = 0; i < queue.length; i++) {
      var obj = queue[i];
      if (obj.hitInfo && obj.bounds) {
        state.hitRegions.push({
          id: obj.hitInfo.id,
          itemType: obj.hitInfo.itemType,
          item: obj.hitInfo.item,
          depth: obj.bounds.depth,
          rect: obj.bounds
        });
      }
      if (obj.type === 'faces') {
        for (var f = 0; f < obj.faces.length; f++) {
          var face = obj.faces[f];
          ctx.save();
          if (face.alpha < 1) ctx.globalAlpha = face.alpha;
          ctx.beginPath();
          ctx.moveTo(face.pts[0].x, face.pts[0].y);
          for (var p = 1; p < face.pts.length; p++) {
            ctx.lineTo(face.pts[p].x, face.pts[p].y);
          }
          ctx.closePath();
          ctx.fillStyle = face.fill;
          ctx.fill();
          if (face.stroke) {
            ctx.strokeStyle = face.stroke;
            ctx.lineWidth = face.lineWidth;
            ctx.lineJoin = 'round';
            ctx.stroke();
          }
          ctx.restore();
        }
      }
    }
  }

  function drawDeskLabel(ctx, lbl, pal) {
    var d = lbl.item;
    var isAvailable = d.status === 'available';
    var isPending = d.verification_status === 'pending_audit';
    var statusText = isAvailable ? '✓ Free' : d.report_pending ? '⚠ Reported' : '● Busy';
    if (!isAvailable && d.remaining_seconds > 0) {
      statusText += ' · ' + Math.ceil(d.remaining_seconds / 60) + 'm';
    }

    var badgeStr = '';
    if (d.has_outlet) badgeStr += ' ⚡';
    if (d.wheelchair_accessible) badgeStr += ' ♿';
    if (isPending) badgeStr += ' ⏳';

    var line1 = (d.id || 'Desk') + badgeStr;
    var line2 = statusText + (isPending ? ' · Audit' : '');

    ctx.save();
    ctx.font = '700 11.5px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    var w1 = ctx.measureText(line1).width;
    ctx.font = '600 10.5px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    var w2 = ctx.measureText(line2).width;

    var boxW = Math.max(w1, w2) + 18;
    var boxH = 36;
    var x = clamp(lbl.anchor.x - boxW * 0.5, 8, state.width - boxW - 8);
    var y = clamp(lbl.anchor.y - boxH, 8, state.height - boxH - 8);

    // Connector stem
    ctx.beginPath();
    ctx.moveTo(lbl.anchor.x, lbl.anchor.y + 10);
    ctx.lineTo(x + boxW * 0.5, y + boxH);
    ctx.strokeStyle = lbl.selected ? pal.selectedRing : pal.labelBorder;
    ctx.lineWidth = 1.3;
    ctx.stroke();

    drawRoundedRect(ctx, x, y, boxW, boxH, 7);
    ctx.fillStyle = pal.labelBg;
    ctx.fill();
    ctx.lineWidth = lbl.selected ? 2.4 : (lbl.hovered ? 2 : (isPending ? 1.8 : 1.2));
    ctx.strokeStyle = lbl.selected
      ? pal.selectedRing
      : (lbl.hovered ? pal.hoverRing : (isPending ? pal.pendingStroke : pal.labelBorder));
    if (isPending && !lbl.selected && !lbl.hovered) {
      ctx.setLineDash([4, 2]);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Status accent bar on left edge
    drawRoundedRect(ctx, x + 2, y + 3, 4, boxH - 6, 2);
    ctx.fillStyle = isAvailable ? pal.deskFreeTop : pal.deskBusyTop;
    ctx.fill();

    // Text
    ctx.textBaseline = 'top';
    ctx.font = '700 11.5px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillStyle = pal.labelText;
    ctx.fillText(line1, x + 10, y + 5);

    ctx.font = '600 10.5px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillStyle = isAvailable
      ? (state.highContrast ? '#00ff88' : '#047857')
      : (state.highContrast ? '#ff6666' : '#b91c1c');
    ctx.fillText(line2, x + 10, y + 20);
    ctx.restore();

    state.hitRegions.push({
      id: lbl.hitInfo.id,
      itemType: lbl.hitInfo.itemType,
      item: lbl.hitInfo.item,
      depth: lbl.depth - 0.5,
      rect: { x: x, y: y, w: boxW, h: boxH }
    });
  }

  function drawFacilityLabel(ctx, lbl, pal) {
    var f = lbl.item;
    var fType = (f.type || '').toLowerCase();
    var icon = '♿';
    if (fType === 'entrance') icon = '🚪';
    else if (fType === 'ramp') icon = '📐';
    else if (fType === 'elevator') icon = '🛗';
    else if (fType === 'restroom') icon = '♿';
    else if (fType === 'pathway') icon = '➜';

    var shortId = (f.id || 'FAC').replace('FAC-', '');
    // WC-1 and PTH-1 are directions-only (no field audit), so they never show the pending-audit hourglass
    var isPending = f.verification_status === 'pending_audit' && fType !== 'restroom' && fType !== 'pathway';
    var text = icon + ' ' + shortId + (isPending ? ' ⏳' : '');

    ctx.save();
    ctx.font = '700 10.5px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    var tw = ctx.measureText(text).width;
    var boxW = tw + 14;
    var boxH = 22;
    var x = clamp(lbl.anchor.x - boxW * 0.5, 8, state.width - boxW - 8);
    var y = clamp(lbl.anchor.y - boxH, 8, state.height - boxH - 8);

    drawRoundedRect(ctx, x, y, boxW, boxH, 11);
    ctx.fillStyle = state.highContrast ? '#000000' : '#0369a1';
    ctx.fill();
    ctx.lineWidth = lbl.selected ? 2.4 : (lbl.hovered ? 2 : 1.4);
    ctx.strokeStyle = lbl.selected
      ? pal.selectedRing
      : (lbl.hovered ? pal.hoverRing : (isPending ? pal.pendingStroke : '#bae6fd'));
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + 7, y + boxH * 0.5 + 0.5);
    ctx.restore();

    state.hitRegions.push({
      id: lbl.hitInfo.id,
      itemType: lbl.hitInfo.itemType,
      item: lbl.hitInfo.item,
      depth: lbl.depth - 0.5,
      rect: { x: x, y: y, w: boxW, h: boxH }
    });
  }

  function drawCampusLabel(ctx, lbl, pal) {
    var b = lbl.building;
    var title = b.isPilot ? ('★ ' + b.name) : b.name;
    var sub = b.isPilot ? 'Selected Pilot Area · Click to Open' : b.role;

    ctx.save();
    ctx.font = '700 12px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    var w1 = ctx.measureText(title).width;
    ctx.font = '600 10.5px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    var w2 = ctx.measureText(sub).width;
    var boxW = Math.max(w1, w2) + 20;
    var boxH = 38;
    var x = clamp(lbl.anchor.x - boxW * 0.5, 10, state.width - boxW - 10);
    var y = clamp(lbl.anchor.y - boxH, 10, state.height - boxH - 10);

    ctx.beginPath();
    ctx.moveTo(lbl.anchor.x, lbl.anchor.y + 12);
    ctx.lineTo(x + boxW * 0.5, y + boxH);
    ctx.strokeStyle = b.isPilot ? pal.pilotFill : pal.labelBorder;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    drawRoundedRect(ctx, x, y, boxW, boxH, 8);
    ctx.fillStyle = b.isPilot
      ? (state.highContrast ? '#003319' : '#065f46')
      : pal.labelBg;
    ctx.fill();
    ctx.lineWidth = (lbl.selected || lbl.hovered || b.isPilot) ? 2.2 : 1.3;
    ctx.strokeStyle = lbl.selected
      ? pal.selectedRing
      : (lbl.hovered ? pal.hoverRing : (b.isPilot ? pal.pilotRoof : pal.labelBorder));
    ctx.stroke();

    ctx.textBaseline = 'top';
    ctx.font = '700 12px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillStyle = b.isPilot ? '#ffffff' : pal.labelText;
    ctx.fillText(title, x + 10, y + 6);

    ctx.font = '600 10.5px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillStyle = b.isPilot
      ? (state.highContrast ? '#00ff88' : '#a7f3d0')
      : (state.highContrast ? '#ffff00' : '#475569');
    ctx.fillText(sub, x + 10, y + 22);
    ctx.restore();

    state.hitRegions.push({
      id: lbl.hitInfo.id,
      itemType: lbl.hitInfo.itemType,
      item: lbl.hitInfo.item,
      depth: lbl.depth - 0.6,
      rect: { x: x, y: y, w: boxW, h: boxH }
    });
  }

  function drawHudOverlay(ctx, pal) {
    var w = state.width;
    var h = state.height;

    // Top-left Scene Badge
    ctx.save();
    var sceneTitle = state.scene === 'library'
      ? 'Rectorate Library · Table M-03 East (Seats 21–24 · #24 ♿)'
      : 'AGÜ Sümer Campus · Pilot & Expansion Overview';
    ctx.font = '700 12px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    var tw = ctx.measureText(sceneTitle).width;
    var pillW = Math.min(tw + 22, w - 20);
    drawRoundedRect(ctx, 10, 10, pillW, 26, 13);
    ctx.fillStyle = pal.hudBg;
    ctx.fill();
    ctx.strokeStyle = pal.hudBorder;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = pal.hudText;
    ctx.textBaseline = 'middle';
    ctx.fillText(sceneTitle, 21, 23, pillW - 20);

    // Bottom-left compact Legend (hide detailed items on very small screens)
    if (w >= 420) {
      var legendText = state.scene === 'library'
        ? '✓ Free  ● Busy  ⚡ Outlet  ♿ Step-Free  ⏳ Pending Audit  |  Drag: Orbit · Right-drag: Pan · Scroll: Zoom to cursor'
        : '★ Pilot (Click to Enter)  ■ Candidate  ━━ Step-Free Walkway  |  Drag: Orbit · Right-drag: Pan · Scroll: Zoom · 0: Reset';
      ctx.font = '600 10.5px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      var lw = Math.min(ctx.measureText(legendText).width + 20, w - 20);
      drawRoundedRect(ctx, 10, h - 32, lw, 22, 6);
      ctx.fillStyle = pal.hudBg;
      ctx.fill();
      ctx.strokeStyle = pal.hudBorder;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = pal.hudText;
      ctx.fillText(legendText, 20, h - 21, lw - 18);
    }
    ctx.restore();
  }

  function drawTooltip(ctx, pal) {
    if (!state.hoveredId || !state.pointerInside || state.drag.active) return;
    var found = findItemById(state.hoveredId);
    if (!found) return;

    var lines = [];
    if (found.itemType === 'desk') {
      var d = found.item;
      var avail = d.status === 'available';
      lines.push({ text: (d.id || 'Desk') + (d.label ? ' · ' + d.label : ''), bold: true });
      var st = avail ? '✓ Available (Reported)' : '● Occupied';
      if (!avail && d.remaining_seconds > 0) {
        st += ' (' + Math.ceil(d.remaining_seconds / 60) + 'm left)';
      }
      lines.push({ text: st });
      lines.push({
        text: '⚡ Outlet: ' + (d.has_outlet ? (d.outlet_reachability || 'Yes') : 'No') +
              '  |  ♿ Access: ' + (d.wheelchair_accessible ? 'Yes' : 'No')
      });
      lines.push({
        text: d.verification_status === 'verified'
          ? '✓ Verified On-Site'
          : '⏳ Pending On-Site Audit',
        accent: d.verification_status !== 'verified'
      });
    } else if (found.itemType === 'facility') {
      var f = found.item;
      lines.push({ text: f.id + ' · ' + (f.name || 'Accessibility Feature'), bold: true });
      lines.push({ text: '♿ Step-Free Feature: ' + (f.accessible !== false ? 'Accessible' : 'Limited') });
      var tipType = (f.type || '').toLowerCase();
      if (tipType === 'restroom' || tipType === 'pathway') {
        lines.push({ text: 'Click for directions' });
      } else {
        lines.push({
          text: f.verification_status === 'verified'
            ? '✓ Verified On-Site'
            : '⏳ Pending On-Site Audit',
          accent: f.verification_status !== 'verified'
        });
      }
    } else if (found.itemType === 'table') {
      var tb = found.item;
      lines.push({ text: tb.name, bold: true });
      lines.push({ text: 'Seats ' + tb.seats + '  |  ⚡ Power strips: ' + tb.strips.join(', ') });
      lines.push({ text: tb.isPilotTable ? 'StudySpot pilot table (RL-21–RL-24)' : 'Context table (not in pilot)', accent: !tb.isPilotTable });
    } else if (found.itemType === 'campus_building') {
      var b = found.item;
      lines.push({ text: b.name + ' (' + b.role + ')', bold: true });
      lines.push({ text: b.isPilot ? 'Click to open Rectorate Library 3D Pilot' : 'Click to inspect candidate building', accent: b.isPilot });
    }

    if (!lines.length) return;

    ctx.save();
    var maxW = 0;
    for (var i = 0; i < lines.length; i++) {
      ctx.font = (lines[i].bold ? '700 12px ' : '500 11px ') + '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      var w = ctx.measureText(lines[i].text).width;
      if (w > maxW) maxW = w;
    }

    var boxW = Math.min(maxW + 22, state.width - 16);
    var boxH = lines.length * 17 + 14;
    var tx = state.pointerX + 14;
    var ty = state.pointerY + 14;
    if (tx + boxW > state.width - 8) tx = state.pointerX - boxW - 12;
    if (ty + boxH > state.height - 8) ty = state.pointerY - boxH - 12;
    tx = clamp(tx, 8, state.width - boxW - 8);
    ty = clamp(ty, 8, state.height - boxH - 8);

    drawRoundedRect(ctx, tx, ty, boxW, boxH, 8);
    ctx.fillStyle = pal.tooltipBg;
    ctx.fill();
    ctx.strokeStyle = pal.tooltipBorder;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.textBaseline = 'top';
    for (var j = 0; j < lines.length; j++) {
      ctx.font = (lines[j].bold ? '700 12px ' : '500 11px ') + '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.fillStyle = lines[j].accent ? pal.tooltipMuted : pal.tooltipText;
      ctx.fillText(lines[j].text, tx + 11, ty + 8 + j * 17, boxW - 22);
    }
    ctx.restore();
  }

  function findItemById(id) {
    if (!id) return null;
    var i;
    for (i = 0; i < state.desks.length; i++) {
      if (state.desks[i] && state.desks[i].id === id) {
        return { itemType: 'desk', item: state.desks[i], index: i };
      }
    }
    for (i = 0; i < state.facilities.length; i++) {
      if (state.facilities[i] && state.facilities[i].id === id) {
        return { itemType: 'facility', item: state.facilities[i], index: i };
      }
    }
    for (i = 0; i < LIBRARY_TABLES.length; i++) {
      if (LIBRARY_TABLES[i].isPilotTable && LIBRARY_TABLES[i].id === id) {
        return { itemType: 'table', item: tableItem(LIBRARY_TABLES[i]), index: i };
      }
    }
    for (i = 0; i < CAMPUS_BUILDINGS.length; i++) {
      if (CAMPUS_BUILDINGS[i].id === id) {
        return { itemType: 'campus_building', item: CAMPUS_BUILDINGS[i], index: i };
      }
    }
    return null;
  }

  function hitTest(x, y) {
    // Check smallest depth (front-most) first
    var sorted = state.hitRegions.slice().sort(function (a, b) {
      return a.depth - b.depth;
    });
    for (var i = 0; i < sorted.length; i++) {
      var r = sorted[i].rect;
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        return sorted[i];
      }
    }
    return null;
  }

  function syncCanvasSize() {
    if (!state.canvas) return false;
    var rect = state.canvas.getBoundingClientRect();
    var cssW = Math.round(rect.width || state.canvas.clientWidth || state.canvas.width || 0);
    var cssH = Math.round(rect.height || state.canvas.clientHeight || state.canvas.height || 0);
    if (cssW <= 0 || cssH <= 0) return false;

    var dpr = clamp(global.devicePixelRatio || 1, 1, 3);
    var targetW = Math.round(cssW * dpr);
    var targetH = Math.round(cssH * dpr);

    if (state.canvas.width !== targetW || state.canvas.height !== targetH || state.dpr !== dpr) {
      state.canvas.width = targetW;
      state.canvas.height = targetH;
    }
    state.width = cssW;
    state.height = cssH;
    state.dpr = dpr;
    return true;
  }

  function renderFrame(nowMs) {
    if (!state.canvas || !state.ctx) return;
    if (!syncCanvasSize()) return;

    var ctx = state.ctx;
    var pal = getPalette();

    ctx.save();
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);

    // Background gradient
    var grad = ctx.createLinearGradient(0, 0, 0, state.height);
    grad.addColorStop(0, pal.bgTop);
    grad.addColorStop(1, pal.bgBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, state.width, state.height);

    state.hitRegions = [];
    var basis = buildCameraBasis();

    if (state.scene === 'campus') {
      renderCampusScene(ctx, basis, pal, nowMs);
    } else {
      renderLibraryScene(ctx, basis, pal, nowMs);
    }

    drawHudOverlay(ctx, pal);
    drawTooltip(ctx, pal);
    ctx.restore();
  }

  function stepAnimation(nowMs) {
    state.rafId = null;
    var needsMore = false;

    if (state.tween) {
      var tw = state.tween;
      var t = clamp((nowMs - tw.startTime) / tw.duration, 0, 1);
      var k = easeOutCubic(t);
      state.camera.yaw = lerp(tw.from.yaw, tw.to.yaw, k);
      state.camera.pitch = lerp(tw.from.pitch, tw.to.pitch, k);
      state.camera.zoom = lerp(tw.from.zoom, tw.to.zoom, k);
      state.camera.baseDist = lerp(tw.from.baseDist, tw.to.baseDist, k);
      state.camera.targetX = lerp(tw.from.targetX, tw.to.targetX, k);
      state.camera.targetY = lerp(tw.from.targetY, tw.to.targetY, k);
      state.camera.targetZ = lerp(tw.from.targetZ, tw.to.targetZ, k);

      if (t >= 1) {
        state.tween = null;
      } else {
        needsMore = true;
      }
    }

    if (nowMs < state.pulseUntil || state.scene === 'campus') {
      needsMore = state.scene === 'campus' ? (nowMs < state.pulseUntil) : true;
    }

    renderFrame(nowMs);

    if (needsMore) {
      scheduleRender();
    }
  }

  function scheduleRender() {
    if (!state.canvas) return;
    if (state.rafId !== null) return;
    var raf = global.requestAnimationFrame || function (cb) { return setTimeout(function () { cb(Date.now()); }, 16); };
    state.rafId = raf(stepAnimation);
  }

  function startCameraTween(toCam, durationMs) {
    var now = (global.performance && global.performance.now) ? global.performance.now() : Date.now();
    state.tween = {
      startTime: now,
      duration: durationMs || 380,
      from: {
        yaw: state.camera.yaw,
        pitch: state.camera.pitch,
        zoom: state.camera.zoom,
        baseDist: state.camera.baseDist,
        targetX: state.camera.targetX,
        targetY: state.camera.targetY,
        targetZ: state.camera.targetZ
      },
      to: toCam
    };
    scheduleRender();
  }

  function getCanvasCoords(clientX, clientY) {
    var rect = state.canvas.getBoundingClientRect();
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  }

  function handleActivateHit(hit) {
    if (!hit) return;
    if (state.scene === 'campus' && hit.id === 'rectorate-library') {
      StudySpot3D.setScene('library');
      if (typeof state.onSceneChange === 'function') {
        state.onSceneChange('library');
      }
      return;
    }
    state.selectedId = hit.id;
    state.pulseUntil = ((global.performance && global.performance.now) ? global.performance.now() : Date.now()) + 1600;
    scheduleRender();
    if (typeof state.onSelectItem === 'function') {
      state.onSelectItem(hit.item);
    }
  }

  function attachEvents(canvas) {
    if (canvas.getAttribute('tabindex') === null) {
      canvas.setAttribute('tabindex', '0');
    }
    canvas.style.touchAction = 'none';
    canvas.style.cursor = 'grab';

    function onMouseDown(e) {
      if (e.button !== 0 && e.button !== 1 && e.button !== 2) return;
      if (e.button === 1) e.preventDefault();
      var pt = getCanvasCoords(e.clientX, e.clientY);
      state.tween = null;
      state.drag.pan = e.button !== 0 || e.shiftKey;
      state.drag.active = true;
      state.drag.startX = pt.x;
      state.drag.startY = pt.y;
      state.drag.lastX = pt.x;
      state.drag.lastY = pt.y;
      state.drag.dist = 0;
      canvas.style.cursor = 'grabbing';
    }

    function onMouseMove(e) {
      var pt = getCanvasCoords(e.clientX, e.clientY);
      state.pointerX = pt.x;
      state.pointerY = pt.y;
      state.pointerInside = true;

      if (state.drag.active) {
        var dx = pt.x - state.drag.lastX;
        var dy = pt.y - state.drag.lastY;
        state.drag.lastX = pt.x;
        state.drag.lastY = pt.y;
        state.drag.dist += Math.abs(dx) + Math.abs(dy);
        if (state.drag.pan) {
          panBetween(pt.x - dx, pt.y - dy, pt.x, pt.y);
        } else {
          StudySpot3D.rotate(-dx * 0.0085, dy * 0.0075);
        }
        return;
      }

      var hit = hitTest(pt.x, pt.y);
      var newHover = hit ? hit.id : null;
      canvas.style.cursor = hit ? 'pointer' : 'grab';
      if (newHover !== state.hoveredId) {
        state.hoveredId = newHover;
      }
      scheduleRender();
    }

    function onMouseUp(e) {
      if (!state.drag.active) return;
      var pt = getCanvasCoords(e.clientX, e.clientY);
      var moved = state.drag.dist;
      var wasPan = state.drag.pan;
      state.drag.active = false;
      state.drag.pan = false;
      var hit = hitTest(pt.x, pt.y);
      canvas.style.cursor = hit ? 'pointer' : 'grab';
      if (moved < 7 && hit && !wasPan) {
        handleActivateHit(hit);
      } else {
        scheduleRender();
      }
    }

    function onMouseLeave() {
      state.pointerInside = false;
      state.hoveredId = null;
      if (!state.drag.active) {
        canvas.style.cursor = 'grab';
      }
      scheduleRender();
    }

    function onWheel(e) {
      e.preventDefault();
      var pt = getCanvasCoords(e.clientX, e.clientY);
      var unit = e.deltaMode === 1 ? 16 : (e.deltaMode === 2 ? 400 : 1);
      var step = clamp(-e.deltaY * unit * 0.004, -0.7, 0.7);
      zoomAt(step, pt.x, pt.y);
    }

    function onTouchStart(e) {
      if (e.touches.length === 1) {
        var pt = getCanvasCoords(e.touches[0].clientX, e.touches[0].clientY);
        state.tween = null;
        state.drag.active = true;
        state.drag.startX = pt.x;
        state.drag.startY = pt.y;
        state.drag.lastX = pt.x;
        state.drag.lastY = pt.y;
        state.drag.dist = 0;
        state.drag.pinchDist = 0;
      } else if (e.touches.length === 2) {
        e.preventDefault();
        var dx = e.touches[0].clientX - e.touches[1].clientX;
        var dy = e.touches[0].clientY - e.touches[1].clientY;
        state.drag.pinchDist = Math.sqrt(dx * dx + dy * dy);
        var mid = getCanvasCoords(
          (e.touches[0].clientX + e.touches[1].clientX) / 2,
          (e.touches[0].clientY + e.touches[1].clientY) / 2
        );
        state.drag.midX = mid.x;
        state.drag.midY = mid.y;
        state.drag.dist += 20; // a two-finger gesture is never a tap
      }
    }

    function onTouchMove(e) {
      if (e.touches.length === 1 && state.drag.active) {
        e.preventDefault();
        var pt = getCanvasCoords(e.touches[0].clientX, e.touches[0].clientY);
        var dx = pt.x - state.drag.lastX;
        var dy = pt.y - state.drag.lastY;
        state.drag.lastX = pt.x;
        state.drag.lastY = pt.y;
        state.drag.dist += Math.abs(dx) + Math.abs(dy);
        StudySpot3D.rotate(-dx * 0.009, dy * 0.008);
      } else if (e.touches.length === 2) {
        e.preventDefault();
        var pdx = e.touches[0].clientX - e.touches[1].clientX;
        var pdy = e.touches[0].clientY - e.touches[1].clientY;
        var dist = Math.sqrt(pdx * pdx + pdy * pdy);
        var mid = getCanvasCoords(
          (e.touches[0].clientX + e.touches[1].clientX) / 2,
          (e.touches[0].clientY + e.touches[1].clientY) / 2
        );
        if (state.drag.pinchDist > 0) {
          panBetween(state.drag.midX, state.drag.midY, mid.x, mid.y);
          var ratio = dist / state.drag.pinchDist;
          if (ratio > 0) zoomAt(Math.log(ratio) / Math.log(1.18), mid.x, mid.y);
        }
        state.drag.pinchDist = dist;
        state.drag.midX = mid.x;
        state.drag.midY = mid.y;
      }
    }

    function onTouchEnd(e) {
      if (e.touches.length === 1) {
        var rest = getCanvasCoords(e.touches[0].clientX, e.touches[0].clientY);
        state.drag.lastX = rest.x;
        state.drag.lastY = rest.y;
        state.drag.pinchDist = 0;
        return;
      }
      if (e.touches.length === 0 && state.drag.active) {
        var moved = state.drag.dist;
        var tapX = state.drag.lastX;
        var tapY = state.drag.lastY;
        state.drag.active = false;
        state.drag.pinchDist = 0;
        if (moved < 9) {
          var hit = hitTest(tapX, tapY);
          if (hit) handleActivateHit(hit);
        }
      }
    }

    function onKeyDown(e) {
      if (e.shiftKey && e.key.indexOf('Arrow') === 0) {
        e.preventDefault();
        if (e.key === 'ArrowLeft') panByKeys(-1, 0);
        else if (e.key === 'ArrowRight') panByKeys(1, 0);
        else if (e.key === 'ArrowUp') panByKeys(0, 1);
        else if (e.key === 'ArrowDown') panByKeys(0, -1);
        return;
      }
      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          StudySpot3D.rotate(-0.14, 0);
          break;
        case 'ArrowRight':
          e.preventDefault();
          StudySpot3D.rotate(0.14, 0);
          break;
        case 'ArrowUp':
          e.preventDefault();
          StudySpot3D.rotate(0, 0.1);
          break;
        case 'ArrowDown':
          e.preventDefault();
          StudySpot3D.rotate(0, -0.1);
          break;
        case '+':
        case '=':
          e.preventDefault();
          StudySpot3D.zoom(1);
          break;
        case '-':
        case '_':
          e.preventDefault();
          StudySpot3D.zoom(-1);
          break;
        case '0':
          e.preventDefault();
          StudySpot3D.resetView();
          break;
        default:
          break;
      }
    }

    function onContextMenu(e) { e.preventDefault(); }
    canvas.addEventListener('contextmenu', onContextMenu);
    canvas.addEventListener('mousedown', onMouseDown);
    global.addEventListener('mousemove', onMouseMove);
    global.addEventListener('mouseup', onMouseUp);
    canvas.addEventListener('mouseleave', onMouseLeave);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('touchstart', onTouchStart, { passive: false });
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    canvas.addEventListener('touchend', onTouchEnd);
    canvas.addEventListener('keydown', onKeyDown);

    state.cleanupFns.push(function () {
      canvas.removeEventListener('contextmenu', onContextMenu);
      canvas.removeEventListener('mousedown', onMouseDown);
      global.removeEventListener('mousemove', onMouseMove);
      global.removeEventListener('mouseup', onMouseUp);
      canvas.removeEventListener('mouseleave', onMouseLeave);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('touchend', onTouchEnd);
      canvas.removeEventListener('keydown', onKeyDown);
    });

    if (typeof global.ResizeObserver === 'function') {
      state.resizeObserver = new global.ResizeObserver(function () {
        scheduleRender();
      });
      state.resizeObserver.observe(canvas);
    } else {
      var onWinResize = function () { scheduleRender(); };
      global.addEventListener('resize', onWinResize);
      state.cleanupFns.push(function () {
        global.removeEventListener('resize', onWinResize);
      });
    }
  }

  function cleanup() {
    if (state.rafId !== null && global.cancelAnimationFrame) {
      global.cancelAnimationFrame(state.rafId);
      state.rafId = null;
    }
    if (state.resizeObserver) {
      state.resizeObserver.disconnect();
      state.resizeObserver = null;
    }
    for (var i = 0; i < state.cleanupFns.length; i++) {
      state.cleanupFns[i]();
    }
    state.cleanupFns = [];
  }

  var StudySpot3D = {
    init: function (canvas, options) {
      cleanup();
      var opts = options || {};
      state.canvas = canvas || null;
      state.ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
      state.onSelectItem = typeof opts.onSelectItem === 'function' ? opts.onSelectItem : null;
      state.onSceneChange = typeof opts.onSceneChange === 'function' ? opts.onSceneChange : null;

      if (state.canvas && state.ctx) {
        attachEvents(state.canvas);
        scheduleRender();
      }
    },

    setData: function (data) {
      var payload = data || {};
      state.desks = Array.isArray(payload.desks) ? payload.desks.slice() : [];
      state.facilities = Array.isArray(payload.facilities)
        ? payload.facilities.filter(function (f) { return !isRampFacility(f); })
        : [];
      scheduleRender();
    },

    setScene: function (sceneName) {
      var next = sceneName === 'campus' ? 'campus' : 'library';
      var changed = state.scene !== next;
      state.scene = next;
      state.hoveredId = null;
      if (changed) {
        state.selectedId = null;
      }
      var def = SCENE_DEFAULTS[next];
      startCameraTween({
        yaw: def.yaw,
        pitch: def.pitch,
        zoom: def.zoom,
        baseDist: def.baseDist,
        targetX: def.targetX,
        targetY: def.targetY,
        targetZ: def.targetZ
      }, 420);
    },

    focusItem: function (id) {
      if (!id) return;
      var found = findItemById(id);
      if (!found) {
        state.selectedId = id;
        scheduleRender();
        return;
      }

      var targetScene = found.itemType === 'campus_building' ? 'campus' : 'library';
      if (state.scene !== targetScene) {
        state.scene = targetScene;
        if (typeof state.onSceneChange === 'function') {
          state.onSceneChange(targetScene);
        }
      }

      var pos = found.itemType === 'desk'
        ? getDeskPosition(found.item, found.index)
        : (found.itemType === 'facility'
          ? getFacilityPosition(found.item, found.index)
          : found.item.pos_3d);

      state.selectedId = id;
      state.pulseUntil = ((global.performance && global.performance.now) ? global.performance.now() : Date.now()) + 1800;

      var def = SCENE_DEFAULTS[targetScene];
      startCameraTween({
        yaw: state.camera.yaw,
        pitch: clamp(state.camera.pitch, 0.42, 1.05),
        zoom: clamp(Math.max(state.camera.zoom, 1.28), ZOOM_MIN, ZOOM_MAX),
        baseDist: def.baseDist,
        targetX: pos.x,
        targetY: targetScene === 'campus' ? 0.8 : 0.45,
        targetZ: pos.z
      }, 420);
    },

    setHighContrast: function (bool) {
      state.highContrast = Boolean(bool);
      scheduleRender();
    },

    resetView: function () {
      var def = SCENE_DEFAULTS[state.scene] || SCENE_DEFAULTS.library;
      startCameraTween({
        yaw: def.yaw,
        pitch: def.pitch,
        zoom: def.zoom,
        baseDist: def.baseDist,
        targetX: def.targetX,
        targetY: def.targetY,
        targetZ: def.targetZ
      }, 360);
    },

    zoom: function (delta) {
      var d = Number(delta);
      if (!isFinite(d) || d === 0) return;
      state.tween = null;
      var factor = Math.pow(1.18, d);
      state.camera.zoom = clamp(state.camera.zoom * factor, ZOOM_MIN, ZOOM_MAX);
      scheduleRender();
    },

    zoomAt: function (delta, x, y) {
      zoomAt(delta, x, y);
    },

    pan: function (rightSteps, forwardSteps) {
      panByKeys(Number(rightSteps) || 0, Number(forwardSteps) || 0);
    },

    rotate: function (dYaw, dPitch) {
      var dy = Number(dYaw) || 0;
      var dp = Number(dPitch) || 0;
      state.tween = null;
      state.camera.yaw += dy;
      state.camera.pitch = clamp(state.camera.pitch + dp, 0.22, 1.42);
      scheduleRender();
    }
  };

  global.StudySpot3D = StudySpot3D;
})(typeof window !== 'undefined' ? window : globalThis);
