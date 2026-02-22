/* ============================================================
   Chapter 1 — Vectors  |  script.js
   All canvas visualizations for vector operations
   ============================================================ */
'use strict';

// ── Background Particle Canvas ─────────────────────────────
const bgCanvas = document.getElementById('bg-canvas');
const bgCtx = bgCanvas.getContext('2d');
let BW, BH, bParticles = [];
function resizeBg() { BW = bgCanvas.width = window.innerWidth; BH = bgCanvas.height = window.innerHeight; }
function randParticle() {
    return { x: Math.random() * BW, y: Math.random() * BH, vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3, r: Math.random() * 1.5 + 0.5, a: Math.random() * 0.12 + 0.04, isBlue: Math.random() > 0.4 };
}
resizeBg();
bParticles = Array.from({ length: 80 }, randParticle);
function animBg() {
    bgCtx.clearRect(0, 0, BW, BH);
    bParticles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > BW || p.y < 0 || p.y > BH) { Object.assign(p, randParticle()); }
        bgCtx.beginPath(); bgCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        bgCtx.fillStyle = p.isBlue ? `rgba(0,87,168,${p.a})` : `rgba(245,163,0,${p.a})`; bgCtx.fill();
    });
    requestAnimationFrame(animBg);
}
animBg();
window.addEventListener('resize', () => { resizeBg(); });

// ── RGB Color Mixer ─────────────────────────────────────────
(function () {
    const rS = document.getElementById('rgb-r');
    const gS = document.getElementById('rgb-g');
    const bS = document.getElementById('rgb-b');
    if (!rS || !gS || !bS) return;
    const rV = document.getElementById('rgb-r-val');
    const gV = document.getElementById('rgb-g-val');
    const bV = document.getElementById('rgb-b-val');
    const preview = document.getElementById('rgb-preview');
    const vecLabel = document.getElementById('rgb-vector');
    const hexLabel = document.getElementById('rgb-hex');

    function toHex(n) { return n.toString(16).padStart(2, '0').toUpperCase(); }
    function update() {
        const r = +rS.value, g = +gS.value, b = +bS.value;
        rV.textContent = r; gV.textContent = g; bV.textContent = b;
        preview.style.background = `rgb(${r},${g},${b})`;
        vecLabel.innerHTML = `c = [${r}, ${g}, ${b}]<sup>T</sup>`;
        hexLabel.textContent = `#${toHex(r)}${toHex(g)}${toHex(b)}`;
    }
    rS.addEventListener('input', update);
    gS.addEventListener('input', update);
    bS.addEventListener('input', update);
    update();
})();

// ── Helper: draw grid ──────────────────────────────────────
function drawGrid(ctx, W, H, scale, originX, originY) {
    ctx.save();
    ctx.strokeStyle = 'rgba(0,0,0,0.07)';
    ctx.lineWidth = 1;
    for (let x = originX % scale; x < W; x += scale) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = originY % scale; y < H; y += scale) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    // Axes
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, originY); ctx.lineTo(W, originY); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(originX, 0); ctx.lineTo(originX, H); ctx.stroke();
    // Axis labels
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.font = '11px JetBrains Mono, monospace';
    ctx.fillText('x', W - 15, originY - 8);
    ctx.fillText('y', originX + 8, 14);
    ctx.restore();
}

// ── Helper: draw arrow ─────────────────────────────────────
function drawArrow(ctx, fromX, fromY, toX, toY, color, width = 2.5, headLen = 14) {
    const dx = toX - fromX, dy = toY - fromY;
    const angle = Math.atan2(dy, dx);
    ctx.save();
    ctx.strokeStyle = color; ctx.fillStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath(); ctx.moveTo(fromX, fromY); ctx.lineTo(toX, toY); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(toX, toY);
    ctx.lineTo(toX - headLen * Math.cos(angle - Math.PI / 6), toY - headLen * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(toX - headLen * Math.cos(angle + Math.PI / 6), toY - headLen * Math.sin(angle + Math.PI / 6));
    ctx.closePath(); ctx.fill();
    ctx.restore();
}

// ── Helper: label ──────────────────────────────────────────
function drawLabel(ctx, text, x, y, color = 'rgba(15,23,42,0.8)', size = 14) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.font = `600 ${size}px Inter, sans-serif`;
    ctx.fillText(text, x, y);
    ctx.restore();
}

// ═══════════════════════════════════════════════════════════
// CANVAS 1 — Vector Representation
// ═══════════════════════════════════════════════════════════
const vecCanvas = document.getElementById('vec-canvas');
const vecCtx = vecCanvas.getContext('2d');
let showComponents = true, showAngle = true;
let vecX = 3, vecY = 2;

function resizeVecCanvas() {
    vecCanvas.width = vecCanvas.parentElement.clientWidth;
    // Use available viewport height minus header/controls (~250px overhead)
    var desiredH = Math.max(400, Math.min(650, window.innerHeight - 250));
    vecCanvas.height = desiredH;
}
resizeVecCanvas();
window.addEventListener('resize', resizeVecCanvas);

const vecXSlider = document.getElementById('vec-x');
const vecYSlider = document.getElementById('vec-y');
vecXSlider.addEventListener('input', () => {
    vecX = parseFloat(vecXSlider.value);
    document.getElementById('vec-x-val').textContent = vecX.toFixed(1);
    drawVecCanvas();
});
vecYSlider.addEventListener('input', () => {
    vecY = parseFloat(vecYSlider.value);
    document.getElementById('vec-y-val').textContent = vecY.toFixed(1);
    drawVecCanvas();
});

// Drag on canvas
let isDragging = false;
vecCanvas.addEventListener('mousedown', e => { isDragging = true; handleVecDrag(e); });
vecCanvas.addEventListener('mousemove', e => { if (isDragging) handleVecDrag(e); });
vecCanvas.addEventListener('mouseup', () => { isDragging = false; });
vecCanvas.addEventListener('touchstart', e => { isDragging = true; handleVecDragTouch(e); }, { passive: true });
vecCanvas.addEventListener('touchmove', e => { if (isDragging) handleVecDragTouch(e); }, { passive: true });
vecCanvas.addEventListener('touchend', () => { isDragging = false; });

function handleVecDrag(e) {
    const rect = vecCanvas.getBoundingClientRect();
    const scaleX = vecCanvas.width / rect.width;
    const scaleY = vecCanvas.height / rect.height;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;
    const W = vecCanvas.width, H = vecCanvas.height;
    const scale = Math.min(W, H) / 8, ox = W / 2, oy = H / 2;
    vecX = +((mx - ox) / scale).toFixed(1);
    vecY = -(+((my - oy) / scale).toFixed(1));
    vecX = Math.max(-5, Math.min(5, vecX));
    vecY = Math.max(-5, Math.min(5, vecY));
    vecXSlider.value = vecX; vecYSlider.value = vecY;
    document.getElementById('vec-x-val').textContent = vecX.toFixed(1);
    document.getElementById('vec-y-val').textContent = vecY.toFixed(1);
    drawVecCanvas();
}
function handleVecDragTouch(e) {
    handleVecDrag(e.touches[0]);
}

window.toggleComponents = function () {
    showComponents = !showComponents;
    document.getElementById('btn-show-components').classList.toggle('active', showComponents);
    drawVecCanvas();
};
window.toggleAngle = function () {
    showAngle = !showAngle;
    document.getElementById('btn-show-angle').classList.toggle('active', showAngle);
    drawVecCanvas();
};
window.resetVec = function () {
    vecX = 3; vecY = 2;
    vecXSlider.value = 3; vecYSlider.value = 2;
    document.getElementById('vec-x-val').textContent = '3.0';
    document.getElementById('vec-y-val').textContent = '2.0';
    drawVecCanvas();
};

// Calculations panel
let showCalc = false;
window.toggleCalc = function () {
    showCalc = !showCalc;
    document.getElementById('btn-show-calc').classList.toggle('active', showCalc);
    var panel = document.getElementById('calc-panel');
    var row = document.getElementById('calc-canvas-row');
    panel.style.display = showCalc ? '' : 'none';
    row.classList.toggle('side-by-side', showCalc);
    // Resize canvas to fit new available width
    setTimeout(function () { resizeVecCanvas(); drawVecCanvas(); }, 50);
    if (showCalc) updateCalcPanel();
};

function updateCalcPanel() {
    if (!showCalc) return;
    var x = vecX, y = vecY;
    var x2 = (x * x), y2 = (y * y);
    var sum = x2 + y2;
    var mag = Math.sqrt(sum);
    var rawAngle = Math.atan2(y, x);
    var deg = rawAngle * 180 / Math.PI;

    // Quadrant
    var quadrant, qClass;
    if (x > 0 && y > 0) { quadrant = 'I'; qClass = 'q1'; }
    else if (x < 0 && y > 0) { quadrant = 'II'; qClass = 'q2'; }
    else if (x < 0 && y < 0) { quadrant = 'III'; qClass = 'q3'; }
    else if (x > 0 && y < 0) { quadrant = 'IV'; qClass = 'q4'; }
    else if (x === 0 && y === 0) { quadrant = 'Origin'; qClass = 'q0'; }
    else if (x === 0) { quadrant = y > 0 ? '+Y Axis' : '-Y Axis'; qClass = 'qa'; }
    else { quadrant = x > 0 ? '+X Axis' : '-X Axis'; qClass = 'qa'; }

    // Unit vector
    var ux = mag > 0.01 ? (x / mag) : 0;
    var uy = mag > 0.01 ? (y / mag) : 0;

    var el = document.getElementById('calc-steps');

    // Build DOM once, then just update values
    if (!el.dataset.built) {
        el.dataset.built = '1';
        el.innerHTML =
            '<div class="calc-cards">' +

            // Card 1: Magnitude
            '<div class="calc-card calc-card-mag">' +
            '  <div class="calc-card-label">Magnitude |v|</div>' +
            '  <div class="calc-card-formula">&radic;(x&sup2; + y&sup2;)</div>' +
            '  <div class="calc-card-work">' +
            '    <div class="calc-line">= &radic;(<span id="cv-x" class="cv-highlight cv-x"></span>&sup2; + <span id="cv-y" class="cv-highlight cv-y"></span>&sup2;)</div>' +
            '    <div class="calc-line">= &radic;(<span id="cv-x2" class="cv-val"></span> + <span id="cv-y2" class="cv-val"></span>)</div>' +
            '    <div class="calc-line">= &radic;(<span id="cv-sum" class="cv-val"></span>)</div>' +
            '  </div>' +
            '  <div class="calc-card-result"><span id="cv-mag"></span></div>' +
            '</div>' +

            // Card 2: Angle
            '<div class="calc-card calc-card-angle">' +
            '  <div class="calc-card-label">Angle &theta;</div>' +
            '  <div class="calc-card-formula">tan\u207b\u00b9(y / x)</div>' +
            '  <div class="calc-card-work">' +
            '    <div class="calc-line">= tan\u207b\u00b9(<span id="cv-ratio-y" class="cv-highlight cv-y"></span> / <span id="cv-ratio-x" class="cv-highlight cv-x"></span>)</div>' +
            '    <div class="calc-line">= tan\u207b\u00b9(<span id="cv-ratio" class="cv-val"></span>)</div>' +
            '  </div>' +
            '  <div class="calc-card-result"><span id="cv-deg"></span>&deg;</div>' +
            '</div>' +

            // Card 3: Direction
            '<div class="calc-card calc-card-dir">' +
            '  <div class="calc-card-label">Direction</div>' +
            '  <div class="calc-card-formula">Unit vector v&#x302;</div>' +
            '  <div class="calc-card-work">' +
            '    <div class="calc-line">v&#x302; = v / |v|</div>' +
            '    <div class="calc-line">= (<span id="cv-ux" class="cv-val"></span>, <span id="cv-uy" class="cv-val"></span>)</div>' +
            '  </div>' +
            '  <div class="calc-card-result"><span id="cv-quad" class="calc-quad-badge"></span></div>' +
            '</div>' +

            '</div>'; // end calc-cards
    }

    // Update all values (no layout rebuild)
    function setVal(id, txt) {
        var s = document.getElementById(id);
        if (!s) return;
        if (s.textContent !== txt) {
            s.textContent = txt;
            s.classList.remove('cv-flash');
            void s.offsetWidth; // reflow trigger
            s.classList.add('cv-flash');
        }
    }
    setVal('cv-x', x.toFixed(1));
    setVal('cv-y', y.toFixed(1));
    setVal('cv-x2', x2.toFixed(2));
    setVal('cv-y2', y2.toFixed(2));
    setVal('cv-sum', sum.toFixed(2));
    setVal('cv-mag', mag.toFixed(4));
    setVal('cv-ratio-y', y.toFixed(1));
    setVal('cv-ratio-x', x.toFixed(1));
    setVal('cv-ratio', x !== 0 ? (y / x).toFixed(4) : (y >= 0 ? '+\u221e' : '-\u221e'));
    setVal('cv-deg', deg.toFixed(2));
    setVal('cv-ux', ux.toFixed(4));
    setVal('cv-uy', uy.toFixed(4));

    var qEl = document.getElementById('cv-quad');
    if (qEl) {
        qEl.textContent = 'Quadrant ' + quadrant;
        qEl.className = 'calc-quad-badge ' + qClass;
    }
}

function drawVecCanvas() {
    const W = vecCanvas.width, H = vecCanvas.height;
    const scale = Math.min(W, H) / 8, ox = W / 2, oy = H / 2;
    vecCtx.clearRect(0, 0, W, H);
    drawGrid(vecCtx, W, H, scale, ox, oy);

    const tx = ox + vecX * scale, ty = oy - vecY * scale;
    const mag = Math.sqrt(vecX ** 2 + vecY ** 2);
    const angle = Math.atan2(vecY, vecX) * 180 / Math.PI;

    // Component lines
    if (showComponents) {
        vecCtx.setLineDash([6, 4]);
        vecCtx.strokeStyle = 'rgba(78,205,196,0.7)';
        vecCtx.lineWidth = 1.5;
        vecCtx.beginPath(); vecCtx.moveTo(ox, oy); vecCtx.lineTo(tx, oy); vecCtx.stroke(); // x
        vecCtx.strokeStyle = 'rgba(255,107,107,0.7)';
        vecCtx.beginPath(); vecCtx.moveTo(tx, oy); vecCtx.lineTo(tx, ty); vecCtx.stroke(); // y
        vecCtx.setLineDash([]);
        drawLabel(vecCtx, `x=${vecX.toFixed(1)}`, ox + (tx - ox) / 2 - 20, oy + 20, '#0284C7', 12);
        drawLabel(vecCtx, `y=${vecY.toFixed(1)}`, tx + 6, oy + (ty - oy) / 2, '#DC2626', 12);
    }

    // Angle arc
    if (showAngle && mag > 0.3) {
        vecCtx.beginPath();
        vecCtx.arc(ox, oy, 35, -Math.atan2(vecY, vecX), 0, vecY <= 0 && vecX >= 0 ? false : (vecX < 0 ? true : false));
        vecCtx.strokeStyle = 'rgba(255,211,61,0.6)';
        vecCtx.lineWidth = 1.5;
        vecCtx.stroke();
        const midAngle = Math.atan2(vecY, vecX) / 2;
        drawLabel(vecCtx, `${Math.abs(angle).toFixed(0)}°`, ox + 42 * Math.cos(-midAngle / 2), oy - 42 * Math.sin(-midAngle / 2), '#D97706', 11);
    }

    // Main vector
    if (mag > 0.05) {
        drawArrow(vecCtx, ox, oy, tx, ty, '#0057A8', 3, 16);
        // Shadow
        vecCtx.shadowColor = '#0057A8';
        vecCtx.shadowBlur = 14;
        drawArrow(vecCtx, ox, oy, tx, ty, 'rgba(0,87,168,0.2)', 7, 0);
        vecCtx.shadowBlur = 0;
    }

    // Origin dot
    vecCtx.beginPath();
    vecCtx.arc(ox, oy, 5, 0, Math.PI * 2);
    vecCtx.fillStyle = 'rgba(0,87,168,0.8)';
    vecCtx.fill();

    // Label
    if (mag > 0.1) {
        drawLabel(vecCtx, `v = (${vecX.toFixed(1)}, ${vecY.toFixed(1)})`, tx + 12, ty - 8, '#1E3A5F', 13);
    }

    // Update displays
    document.getElementById('vec-mag').textContent = mag.toFixed(2);
    document.getElementById('vec-angle').textContent = `${angle.toFixed(1)}°`;
    updateCalcPanel();
}
drawVecCanvas();

// ═══════════════════════════════════════════════════════════
// CANVAS 2 — Vector Addition
// ═══════════════════════════════════════════════════════════
const addCanvas = document.getElementById('add-canvas');
const addCtx = addCanvas.getContext('2d');
let addMode = 'parallelogram';
let aAx = 3, aAy = 1, aBx = 1, aBy = 3;

function resizeAddCanvas() { addCanvas.width = addCanvas.parentElement.clientWidth; }
resizeAddCanvas(); window.addEventListener('resize', resizeAddCanvas);

['add-ax', 'add-ay', 'add-bx', 'add-by'].forEach(id => {
    document.getElementById(id).addEventListener('input', () => {
        aAx = parseFloat(document.getElementById('add-ax').value);
        aAy = parseFloat(document.getElementById('add-ay').value);
        aBx = parseFloat(document.getElementById('add-bx').value);
        aBy = parseFloat(document.getElementById('add-by').value);
        document.getElementById('add-ax-val').textContent = `Ax=${aAx}`;
        document.getElementById('add-ay-val').textContent = `Ay=${aAy}`;
        document.getElementById('add-bx-val').textContent = `Bx=${aBx}`;
        document.getElementById('add-by-val').textContent = `By=${aBy}`;
        drawAddCanvas();
    });
});

window.setAddMode = function (m) {
    addMode = m;
    document.getElementById('btn-parallelogram').classList.toggle('active', m === 'parallelogram');
    document.getElementById('btn-triangle').classList.toggle('active', m === 'triangle');
    drawAddCanvas();
};

function drawAddCanvas() {
    const W = addCanvas.width, H = addCanvas.height;
    const scale = 55, ox = W / 2, oy = H / 2;
    addCtx.clearRect(0, 0, W, H);
    drawGrid(addCtx, W, H, scale, ox, oy);

    const tax = ox + aAx * scale, tay = oy - aAy * scale;
    const tbx = ox + aBx * scale, tby = oy - aBy * scale;
    const rx = aAx + aBx, ry = aAy + aBy;
    const trx = ox + rx * scale, tr_y = oy - ry * scale;

    if (addMode === 'parallelogram') {
        // Draw parallelogram fill
        addCtx.beginPath();
        addCtx.moveTo(ox, oy); addCtx.lineTo(tax, tay);
        addCtx.lineTo(trx, tr_y); addCtx.lineTo(tbx, tby);
        addCtx.closePath();
        addCtx.fillStyle = 'rgba(0,87,168,0.06)';
        addCtx.fill();
        addCtx.strokeStyle = 'rgba(0,87,168,0.18)';
        addCtx.lineWidth = 1; addCtx.stroke();

        // Ghost copies
        addCtx.setLineDash([5, 4]);
        addCtx.strokeStyle = 'rgba(255,107,107,0.3)';
        addCtx.lineWidth = 1.5;
        addCtx.beginPath(); addCtx.moveTo(tbx, tby); addCtx.lineTo(trx, tr_y); addCtx.stroke();
        addCtx.strokeStyle = 'rgba(78,205,196,0.3)';
        addCtx.beginPath(); addCtx.moveTo(tax, tay); addCtx.lineTo(trx, tr_y); addCtx.stroke();
        addCtx.setLineDash([]);

        drawArrow(addCtx, ox, oy, tax, tay, '#E53E3E', 2.5, 14);
        drawArrow(addCtx, ox, oy, tbx, tby, '#0284C7', 2.5, 14);
        drawArrow(addCtx, ox, oy, trx, tr_y, '#7C3AED', 3.5, 18);
        drawLabel(addCtx, 'A', tax + 8, tay - 8, '#C53030', 13);
        drawLabel(addCtx, 'B', tbx + 8, tby - 8, '#0369A1', 13);
        drawLabel(addCtx, 'R=A+B', trx + 10, tr_y - 10, '#6D28D9', 13);
    } else {
        // Triangle rule: B starts at tip of A
        drawArrow(addCtx, ox, oy, tax, tay, '#E53E3E', 2.5, 14);
        drawArrow(addCtx, tax, tay, trx, tr_y, '#0284C7', 2.5, 14);
        drawArrow(addCtx, ox, oy, trx, tr_y, '#7C3AED', 3.5, 18);
        drawLabel(addCtx, 'A', ox + (tax - ox) / 2 + 5, oy + (tay - oy) / 2 - 10, '#C53030', 13);
        drawLabel(addCtx, 'B', tax + (trx - tax) / 2 + 5, tay + (tr_y - tay) / 2 - 10, '#0369A1', 13);
        drawLabel(addCtx, 'R', trx + 10, tr_y - 10, '#6D28D9', 13);
    }

    document.getElementById('add-result').textContent = `R = (${rx.toFixed(1)}, ${ry.toFixed(1)})`;
}
drawAddCanvas();

// ═══════════════════════════════════════════════════════════
// CANVAS 3 — Scalar Multiplication
// ═══════════════════════════════════════════════════════════
const scalarCanvas = document.getElementById('scalar-canvas');
const scalarCtx = scalarCanvas.getContext('2d');
let scalarK = 1.5;
const kSlider = document.getElementById('scalar-k');
function resizeScalarCanvas() { scalarCanvas.width = scalarCanvas.parentElement.clientWidth; }
resizeScalarCanvas(); window.addEventListener('resize', resizeScalarCanvas);
kSlider.addEventListener('input', () => {
    scalarK = parseFloat(kSlider.value);
    document.getElementById('scalar-k-val').textContent = `k = ${scalarK.toFixed(2)}`;
    drawScalarCanvas();
});

function drawScalarCanvas() {
    const W = scalarCanvas.width, H = scalarCanvas.height;
    const scale = 50, ox = W / 2, oy = H / 2;
    scalarCtx.clearRect(0, 0, W, H);
    drawGrid(scalarCtx, W, H, scale, ox, oy);

    const bvx = 2, bvy = 1; // base vector
    const sx = bvx * scalarK, sy = bvy * scalarK;

    // Base vector (grey)
    drawArrow(scalarCtx, ox, oy, ox + bvx * scale, oy - bvy * scale, 'rgba(0,0,0,0.15)', 2, 12);
    drawLabel(scalarCtx, 'v=(2,1)', ox + bvx * scale + 8, oy - bvy * scale - 5, 'rgba(0,0,0,0.35)', 12);

    // Scaled vector
    const color = scalarK >= 0 ? '#0057A8' : '#DC2626';
    if (Math.abs(sx) > 0.05 || Math.abs(sy) > 0.05) {
        drawArrow(scalarCtx, ox, oy, ox + sx * scale, oy - sy * scale, color, 3, 16);
        scalarCtx.shadowColor = color; scalarCtx.shadowBlur = 20;
        drawArrow(scalarCtx, ox, oy, ox + sx * scale, oy - sy * scale, color + '55', 8, 0);
        scalarCtx.shadowBlur = 0;
        drawLabel(scalarCtx, `k·v=(${sx.toFixed(1)},${sy.toFixed(1)})`, ox + sx * scale + 10, oy - sy * scale - 8, color, 13);
    }

    const kMag = Math.abs(scalarK).toFixed(2);
    drawLabel(scalarCtx, `|k|=${kMag}  k=(${scalarK >= 0 ? '+' : ''}` + scalarK.toFixed(2) + `)`, ox - 120, oy + H / 2 - 16, 'rgba(0,0,0,0.35)', 11);
}
drawScalarCanvas();

// ═══════════════════════════════════════════════════════════
// CANVAS 4 — Dot Product
// ═══════════════════════════════════════════════════════════
const dotCanvas = document.getElementById('dot-canvas');
const dotCtx = dotCanvas.getContext('2d');
let dotAngA = 30, dotAngB = 75;
const dotLen = 3.5;
function resizeDotCanvas() { dotCanvas.width = dotCanvas.parentElement.clientWidth; }
resizeDotCanvas(); window.addEventListener('resize', resizeDotCanvas);

document.getElementById('dot-a-angle').addEventListener('input', function () {
    dotAngA = parseFloat(this.value);
    document.getElementById('dot-a-angle-val').textContent = `${dotAngA}°`;
    drawDotCanvas();
});
document.getElementById('dot-b-angle').addEventListener('input', function () {
    dotAngB = parseFloat(this.value);
    document.getElementById('dot-b-angle-val').textContent = `${dotAngB}°`;
    drawDotCanvas();
});

function drawDotCanvas() {
    const W = dotCanvas.width, H = dotCanvas.height;
    const scale = 55, ox = W / 2, oy = H / 2;
    dotCtx.clearRect(0, 0, W, H);
    drawGrid(dotCtx, W, H, scale, ox, oy);

    const aRad = dotAngA * Math.PI / 180;
    const bRad = dotAngB * Math.PI / 180;
    const ax = dotLen * Math.cos(aRad), ay = dotLen * Math.sin(aRad);
    const bx = dotLen * Math.cos(bRad), by = dotLen * Math.sin(bRad);
    const dotP = ax * bx + ay * by;
    const dAngle = Math.abs(dotAngA - dotAngB);
    const actualAngle = dAngle > 180 ? 360 - dAngle : dAngle;

    // Projection of A onto B
    const bMag = Math.sqrt(bx * bx + by * by);
    const projScalar = dotP / (bMag * bMag);
    const projX = projScalar * bx, projY = projScalar * by;
    const ptx = ox + projX * scale, pty = oy - projY * scale;

    // Draw projection line (dashed)
    const atx = ox + ax * scale, aty = oy - ay * scale;
    dotCtx.setLineDash([5, 4]);
    dotCtx.strokeStyle = 'rgba(245,163,0,0.6)'; dotCtx.lineWidth = 1.5;
    dotCtx.beginPath(); dotCtx.moveTo(atx, aty); dotCtx.lineTo(ptx, pty); dotCtx.stroke();
    dotCtx.setLineDash([]);

    // Projection foot marker
    dotCtx.beginPath(); dotCtx.arc(ptx, pty, 4, 0, Math.PI * 2);
    dotCtx.fillStyle = '#F5A300'; dotCtx.fill();
    drawLabel(dotCtx, 'proj_B A', ptx + 8, pty - 8, '#D97706', 11);

    // Angle arc
    const aSmall = Math.min(aRad, bRad), aLarge = Math.max(aRad, bRad);
    dotCtx.beginPath(); dotCtx.arc(ox, oy, 40, -aLarge, -aSmall);
    dotCtx.strokeStyle = 'rgba(0,0,0,0.15)'; dotCtx.lineWidth = 1.5; dotCtx.stroke();

    drawArrow(dotCtx, ox, oy, ox + ax * scale, oy - ay * scale, '#FF6B6B', 3, 16);
    drawArrow(dotCtx, ox, oy, ox + bx * scale, oy - by * scale, '#4ECDC4', 3, 16);
    drawLabel(dotCtx, 'A', ox + ax * scale + 8, oy - ay * scale - 6, '#FF6B6B', 14);
    drawLabel(dotCtx, 'B', ox + bx * scale + 8, oy - by * scale - 6, '#4ECDC4', 14);
    drawLabel(dotCtx, `A·B = ${dotP.toFixed(2)}`, 20, H - 50, dotP > 0 ? '#0057A8' : '#DC2626', 14);
    drawLabel(dotCtx, `θ = ${actualAngle.toFixed(1)}°`, 20, H - 30, 'rgba(0,0,0,0.4)', 13);
    if (Math.abs(actualAngle - 90) < 2) {
        drawLabel(dotCtx, 'Orthogonal! A⊥B', ox - 60, oy - 120, '#16A34A', 14);
    }

    document.getElementById('dot-result').textContent = dotP.toFixed(2);
    document.getElementById('dot-angle-between').textContent = `${actualAngle.toFixed(1)}°`;
}
drawDotCanvas();

// ═══════════════════════════════════════════════════════════
// CANVAS 5 — Cross Product
// ═══════════════════════════════════════════════════════════
const crossCanvas = document.getElementById('cross-canvas');
const crossCtx = crossCanvas.getContext('2d');
let crAx = 3, crAy = 0, crBx = 1, crBy = 2;
function resizeCrossCanvas() { crossCanvas.width = crossCanvas.parentElement.clientWidth; }
resizeCrossCanvas(); window.addEventListener('resize', resizeCrossCanvas);

['cross-ax', 'cross-ay', 'cross-bx', 'cross-by'].forEach(id => {
    document.getElementById(id).addEventListener('input', () => {
        crAx = parseFloat(document.getElementById('cross-ax').value);
        crAy = parseFloat(document.getElementById('cross-ay').value);
        crBx = parseFloat(document.getElementById('cross-bx').value);
        crBy = parseFloat(document.getElementById('cross-by').value);
        document.getElementById('cross-ax-val').textContent = `Ax=${crAx}`;
        document.getElementById('cross-ay-val').textContent = `Ay=${crAy}`;
        document.getElementById('cross-bx-val').textContent = `Bx=${crBx}`;
        document.getElementById('cross-by-val').textContent = `By=${crBy}`;
        drawCrossCanvas();
    });
});

function drawCrossCanvas() {
    const W = crossCanvas.width, H = crossCanvas.height;
    const scale = 55, ox = W / 2, oy = H / 2;
    crossCtx.clearRect(0, 0, W, H);
    drawGrid(crossCtx, W, H, scale, ox, oy);

    const crossMag = Math.abs(crAx * crBy - crAy * crBx);
    const tax = ox + crAx * scale, tay = oy - crAy * scale;
    const tbx = ox + crBx * scale, tby = oy - crBy * scale;
    const trx = ox + (crAx + crBx) * scale, try_ = oy - (crAy + crBy) * scale;

    // Parallelogram fill
    crossCtx.beginPath();
    crossCtx.moveTo(ox, oy); crossCtx.lineTo(tax, tay);
    crossCtx.lineTo(trx, try_); crossCtx.lineTo(tbx, tby);
    crossCtx.closePath();
    crossCtx.fillStyle = `rgba(0,87,168,${Math.min(crossMag / 20, 0.18)})`;
    crossCtx.fill();
    crossCtx.strokeStyle = 'rgba(0,87,168,0.3)';
    crossCtx.lineWidth = 1; crossCtx.stroke();

    // Ghost sides
    crossCtx.setLineDash([5, 4]);
    crossCtx.strokeStyle = 'rgba(255,107,107,0.3)'; crossCtx.lineWidth = 1.2;
    crossCtx.beginPath(); crossCtx.moveTo(tbx, tby); crossCtx.lineTo(trx, try_); crossCtx.stroke();
    crossCtx.strokeStyle = 'rgba(78,205,196,0.3)';
    crossCtx.beginPath(); crossCtx.moveTo(tax, tay); crossCtx.lineTo(trx, try_); crossCtx.stroke();
    crossCtx.setLineDash([]);

    drawArrow(crossCtx, ox, oy, tax, tay, '#FF6B6B', 2.5, 14);
    drawArrow(crossCtx, ox, oy, tbx, tby, '#4ECDC4', 2.5, 14);
    drawLabel(crossCtx, 'A', tax + 8, tay - 8, '#FF6B6B', 13);
    drawLabel(crossCtx, 'B', tbx + 8, tby - 8, '#4ECDC4', 13);

    // Area label in center of parallelogram
    const cx = (ox + tax + tbx + trx) / 4, cy = (oy + tay + tby + try_) / 4;
    drawLabel(crossCtx, `Area=${crossMag.toFixed(2)}`, cx - 30, cy, '#1D4ED8', 14);

    document.getElementById('cross-result').textContent = crossMag.toFixed(2);
}
drawCrossCanvas();

// ── Sidebar active tracking (IntersectionObserver) ─────────
(function () {
    const sidebarItems = document.querySelectorAll('.sidebar-item[href^="#"]');
    const sectionMap = {};
    sidebarItems.forEach(item => {
        const id = item.getAttribute('href').replace('#', '');
        if (id) sectionMap[id] = item;
    });

    let currentId = '';
    function activate(id) {
        if (id === currentId) return;
        currentId = id;
        sidebarItems.forEach(item => item.classList.remove('active'));
        if (sectionMap[id]) {
            sectionMap[id].classList.add('active');
            // Scroll sidebar to keep active item visible
            sectionMap[id].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
    }

    const visibleSections = new Set();
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) visibleSections.add(entry.target.id);
            else visibleSections.delete(entry.target.id);
        });
        // Pick the topmost visible section (earliest in DOM order)
        const allSections = document.querySelectorAll('.content-section');
        for (const s of allSections) {
            if (visibleSections.has(s.id)) { activate(s.id); break; }
        }
    }, { rootMargin: '-80px 0px -40% 0px', threshold: 0.05 });

    document.querySelectorAll('.content-section').forEach(s => observer.observe(s));
})();
