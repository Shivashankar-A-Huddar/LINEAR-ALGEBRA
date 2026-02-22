/* ============================================================
   Chapter 2 — Matrices  |  script.js
   ============================================================ */
'use strict';

// ── Background Particles ──────────────────────────────
const bgCanvas = document.getElementById('bg-canvas');
const bgCtx = bgCanvas.getContext('2d');
let BW, BH, bParticles = [];
function resizeBg() { BW = bgCanvas.width = window.innerWidth; BH = bgCanvas.height = window.innerHeight; }
function randParticle() {
    return { x: Math.random() * BW, y: Math.random() * BH, vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3, r: Math.random() * 1.5 + 0.5, a: Math.random() * 0.12 + 0.04, isBlue: Math.random() > 0.4 };
}
resizeBg();
bParticles = Array.from({ length: 70 }, randParticle);
function animBg() {
    bgCtx.clearRect(0, 0, BW, BH);
    bParticles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > BW || p.y < 0 || p.y > BH) Object.assign(p, randParticle());
        bgCtx.beginPath(); bgCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        bgCtx.fillStyle = p.isBlue ? `rgba(0,87,168,${p.a})` : `rgba(220,38,38,${p.a})`;
        bgCtx.fill();
    });
    requestAnimationFrame(animBg);
}
animBg();
window.addEventListener('resize', resizeBg);

// ── Helpers ──────────────────────────────────────────
function drawGrid(ctx, W, H, scale, ox, oy, dim = true) {
    ctx.save();
    ctx.strokeStyle = dim ? 'rgba(0,0,0,0.05)' : 'rgba(0,0,0,0.07)';
    ctx.lineWidth = 1;
    for (let x = ox % scale; x < W; x += scale) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = oy % scale; y < H; y += scale) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.strokeStyle = dim ? 'rgba(0,0,0,0.12)' : 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(W, oy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ox, 0); ctx.lineTo(ox, H); ctx.stroke();
    ctx.restore();
}
function drawArrow(ctx, fx, fy, tx, ty, color, w = 2.5, head = 14) {
    const dx = tx - fx, dy = ty - fy, ang = Math.atan2(dy, dx);
    ctx.save();
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(tx - head * Math.cos(ang - Math.PI / 6), ty - head * Math.sin(ang - Math.PI / 6));
    ctx.lineTo(tx - head * Math.cos(ang + Math.PI / 6), ty - head * Math.sin(ang + Math.PI / 6));
    ctx.closePath(); ctx.fill();
    ctx.restore();
}
function lbl(ctx, text, x, y, color = '#1E3A5F', size = 13) {
    ctx.save(); ctx.fillStyle = color; ctx.font = `600 ${size}px Inter,sans-serif`;
    ctx.fillText(text, x, y); ctx.restore();
}

// ── Matrix Operations Calculator ─────────────────────
let matOp = 'add';
function getA() { return [[+a11.value, +a12.value], [+a21.value, +a22.value]]; }
function getB() { return [[+b11.value, +b12.value], [+b21.value, +b22.value]]; }
const [a11, a12, a21, a22] = ['a11', 'a12', 'a21', 'a22'].map(id => document.getElementById(id));
const [b11, b12, b21, b22] = ['b11', 'b12', 'b21', 'b22'].map(id => document.getElementById(id));

function calcOp() {
    const A = getA(), B = getB(), k = +(document.getElementById('scalar-mat-k')?.value || 2);
    let res;
    if (matOp === 'add') res = [[A[0][0] + B[0][0], A[0][1] + B[0][1]], [A[1][0] + B[1][0], A[1][1] + B[1][1]]];
    else if (matOp === 'sub') res = [[A[0][0] - B[0][0], A[0][1] - B[0][1]], [A[1][0] - B[1][0], A[1][1] - B[1][1]]];
    else res = [[k * A[0][0], k * A[0][1]], [k * A[1][0], k * A[1][1]]];
    ['r11', 'r12', 'r21', 'r22'].forEach((id, i) => {
        const v = res[Math.floor(i / 2)][i % 2];
        document.getElementById(id).textContent = Number.isFinite(v) ? v.toFixed(1) : '—';
    });
}
window.setMatOp = function (op) {
    matOp = op;
    ['add', 'sub', 'scalar'].forEach(o => document.getElementById('op-' + o).classList.toggle('active', o === op));
    document.getElementById('mat-B-group').style.display = op === 'scalar' ? 'none' : '';
    document.getElementById('mat-k-group').style.display = op === 'scalar' ? '' : 'none';
    document.getElementById('mat-op-sym').textContent = op === 'add' ? '+' : op === 'sub' ? '−' : '×';
    document.getElementById('result-label').textContent = op === 'add' ? 'A + B' : op === 'sub' ? 'A − B' : 'k·A';
    calcOp();
};
document.querySelectorAll('#a11,#a12,#a21,#a22,#b11,#b12,#b21,#b22').forEach(el => el.addEventListener('input', calcOp));
document.getElementById('scalar-mat-k')?.addEventListener('input', calcOp);
calcOp();

// ── Multiplication ────────────────────────────────────
function calMul() {
    const A = [[+document.getElementById('ma11').value, +document.getElementById('ma12').value],
    [+document.getElementById('ma21').value, +document.getElementById('ma22').value]];
    const B = [[+document.getElementById('mb11').value, +document.getElementById('mb12').value],
    [+document.getElementById('mb21').value, +document.getElementById('mb22').value]];
    const C = [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]],
    [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]];
    ['mr11', 'mr12', 'mr21', 'mr22'].forEach((id, i) => {
        document.getElementById(id).textContent = C[Math.floor(i / 2)][i % 2];
    });
    document.getElementById('mul-hint').textContent =
        `C₁₁ = A₁₁·B₁₁ + A₁₂·B₂₁ = ${A[0][0]}·${B[0][0]} + ${A[0][1]}·${B[1][0]} = ${C[0][0]}`;
}
document.querySelectorAll('#ma11,#ma12,#ma21,#ma22,#mb11,#mb12,#mb21,#mb22').forEach(el => el.addEventListener('input', calMul));
calMul();

// ── Transformation Canvas ─────────────────────────────
const trCanvas = document.getElementById('transform-canvas');
const trCtx = trCanvas.getContext('2d');
let trMat = [[1, 0], [0, 1]];
let trAngle = 0;

function resizeTr() { trCanvas.width = trCanvas.parentElement.clientWidth; drawTransform(); }
window.addEventListener('resize', resizeTr); resizeTr();

window.setTransform = function (type) {
    const a = Math.PI / 4;
    const presets = {
        identity: [[1, 0], [0, 1]],
        rotate: [[Math.cos(a), -Math.sin(a)], [Math.sin(a), Math.cos(a)]],
        shear: [[1, 0.8], [0, 1]],
        scale: [[1.8, 0], [0, 0.5]],
        reflect: [[-1, 0], [0, 1]],
        custom: null
    };
    document.querySelectorAll('[id^="tr-"]').forEach(el => el.classList.remove('active'));
    document.getElementById('tr-' + type)?.classList.add('active');
    const cc = document.getElementById('custom-controls');
    if (type === 'custom') {
        cc.style.display = '';
        onCustomChange();
    } else {
        cc.style.display = 'none';
        trMat = presets[type];
        drawTransform();
    }
};

function onCustomChange() {
    const tr_a = +document.getElementById('tr-a').value, tr_b = +document.getElementById('tr-b').value;
    const tr_c = +document.getElementById('tr-c').value, tr_d = +document.getElementById('tr-d').value;
    trMat = [[tr_a, tr_b], [tr_c, tr_d]];
    const det = tr_a * tr_d - tr_b * tr_c;
    document.getElementById('det-display').textContent = det.toFixed(2);
    drawTransform();
}
['tr-a', 'tr-b', 'tr-c', 'tr-d'].forEach(id => { document.getElementById(id)?.addEventListener('input', onCustomChange); });

function drawTransform() {
    const W = trCanvas.width, H = trCanvas.height;
    const scale = 55, ox = W / 2, oy = H / 2;
    trCtx.clearRect(0, 0, W, H);
    drawGrid(trCtx, W, H, scale, ox, oy, true);

    const [[a, b], [c, d]] = trMat;

    // Draw original grid lightly
    trCtx.save();
    trCtx.strokeStyle = 'rgba(0,0,0,0.08)';
    trCtx.lineWidth = 0.8;
    for (let i = -5; i <= 5; i++) {
        // Horizontal
        trCtx.beginPath(); trCtx.moveTo(ox + i * scale, 0); trCtx.lineTo(ox + i * scale, H); trCtx.stroke();
        // Vertical
        trCtx.beginPath(); trCtx.moveTo(0, oy + i * scale); trCtx.lineTo(W, oy + i * scale); trCtx.stroke();
    }
    trCtx.restore();

    // Draw transformed grid
    trCtx.save();
    trCtx.strokeStyle = 'rgba(0,87,168,0.18)';
    trCtx.lineWidth = 1;
    for (let i = -5; i <= 5; i++) {
        // Transformed vertical lines
        const p1x = ox + (a * i + b * (-5)) * scale, p1y = oy - (c * i + d * (-5)) * scale;
        const p2x = ox + (a * i + b * 5) * scale, p2y = oy - (c * i + d * 5) * scale;
        trCtx.beginPath(); trCtx.moveTo(p1x, p1y); trCtx.lineTo(p2x, p2y); trCtx.stroke();
        // Transformed horizontal lines
        const q1x = ox + (a * (-5) + b * i) * scale, q1y = oy - (c * (-5) + d * i) * scale;
        const q2x = ox + (a * 5 + b * i) * scale, q2y = oy - (c * 5 + d * i) * scale;
        trCtx.beginPath(); trCtx.moveTo(q1x, q1y); trCtx.lineTo(q2x, q2y); trCtx.stroke();
    }
    trCtx.restore();

    // Draw transformed unit square (filled)
    const corners = [[0, 0], [1, 0], [1, 1], [0, 1]];
    const tCorners = corners.map(([x, y]) => [ox + (a * x + b * y) * scale, oy - (c * x + d * y) * scale]);
    trCtx.beginPath();
    trCtx.moveTo(tCorners[0][0], tCorners[0][1]);
    tCorners.forEach(([tx, ty]) => trCtx.lineTo(tx, ty));
    trCtx.closePath();
    trCtx.fillStyle = 'rgba(0,87,168,0.12)';
    trCtx.fill();
    trCtx.strokeStyle = '#0057A8'; trCtx.lineWidth = 2; trCtx.stroke();

    // Transform basis vectors
    const iHatX = ox + a * scale, iHatY = oy - c * scale;
    const jHatX = ox + b * scale, jHatY = oy - d * scale;
    drawArrow(trCtx, ox, oy, iHatX, iHatY, '#E53E3E', 2.5, 14);
    drawArrow(trCtx, ox, oy, jHatX, jHatY, '#0284C7', 2.5, 14);
    lbl(trCtx, `î'=(${a.toFixed(1)},${c.toFixed(1)})`, iHatX + 8, iHatY - 8, '#C53030', 12);
    lbl(trCtx, `ĵ'=(${b.toFixed(1)},${d.toFixed(1)})`, jHatX + 8, jHatY - 8, '#0369A1', 12);

    const det = a * d - b * c;
    lbl(trCtx, `det = ${det.toFixed(2)}  |  Area scale = ${Math.abs(det).toFixed(2)}x`, 12, H - 14, '#64748B', 12);
}
document.getElementById('tr-identity')?.classList.add('active');
drawTransform();

// ── Determinant Canvas ────────────────────────────────
const detCanvas = document.getElementById('det-canvas');
const detCtx = detCanvas.getContext('2d');
function resizeDet() { detCanvas.width = detCanvas.parentElement.clientWidth; drawDet(); }
window.addEventListener('resize', resizeDet); resizeDet();

['det-a', 'det-b', 'det-c', 'det-d'].forEach(id => {
    document.getElementById(id).addEventListener('input', () => {
        ['a', 'b', 'c', 'd'].forEach(v => {
            document.getElementById(`det-${v}-val`).textContent = `${v}=${document.getElementById(`det-${v}`).value}`;
        });
        drawDet();
    });
});

function drawDet() {
    const W = detCanvas.width, H = detCanvas.height;
    const scale = 60, ox = W / 2, oy = H / 2;
    const da = +document.getElementById('det-a').value, db = +document.getElementById('det-b').value;
    const dc = +document.getElementById('det-c').value, dd = +document.getElementById('det-d').value;
    const det = da * dd - db * dc;
    detCtx.clearRect(0, 0, W, H);
    drawGrid(detCtx, W, H, scale, ox, oy, false);

    // Draw parallelogram
    const ax = ox + da * scale, ay = oy - dc * scale;
    const bx = ox + db * scale, by = oy - dd * scale;
    const rx = ax + db * scale, ry = ay - dd * scale;

    detCtx.beginPath();
    detCtx.moveTo(ox, oy); detCtx.lineTo(ax, ay);
    detCtx.lineTo(rx, ry); detCtx.lineTo(bx, by);
    detCtx.closePath();
    const isSingular = Math.abs(det) < 0.05;
    detCtx.fillStyle = isSingular ? 'rgba(220,38,38,0.12)' : `rgba(0,87,168,${Math.min(Math.abs(det) / 18, 0.18)})`;
    detCtx.fill();
    detCtx.strokeStyle = isSingular ? '#DC2626' : '#0057A8';
    detCtx.lineWidth = 2; detCtx.stroke();

    drawArrow(detCtx, ox, oy, ax, ay, '#E53E3E', 2.5, 14);
    drawArrow(detCtx, ox, oy, bx, by, '#0284C7', 2.5, 14);
    lbl(detCtx, `col₁ (${da},${dc})`, ax + 8, ay - 8, '#C53030', 12);
    lbl(detCtx, `col₂ (${db},${dd})`, bx + 8, by - 8, '#0369A1', 12);

    const detTxt = det.toFixed(2);
    lbl(detCtx, `det(A) = ${detTxt}${isSingular ? ' — SINGULAR!' : ''}`,
        12, H - 14, isSingular ? '#DC2626' : '#0057A8', 13);
    document.getElementById('det-result-val').textContent = detTxt;
    document.getElementById('det-result-val').style.color = isSingular ? '#DC2626' : '#0057A8';
}

// ── Inverse Calculator ────────────────────────────────
function calcInverse() {
    const ia = +document.getElementById('inv-a11').value, ib = +document.getElementById('inv-a12').value;
    const ic = +document.getElementById('inv-a21').value, id_ = +document.getElementById('inv-a22').value;
    const det = ia * id_ - ib * ic;
    document.getElementById('inv-det-label').textContent = `det = ${det.toFixed(3)}`;
    if (Math.abs(det) < 1e-10) {
        ['inv-r11', 'inv-r12', 'inv-r21', 'inv-r22'].forEach(id => document.getElementById(id).textContent = '∞');
    } else {
        document.getElementById('inv-r11').textContent = (id_ / det).toFixed(3);
        document.getElementById('inv-r12').textContent = (-ib / det).toFixed(3);
        document.getElementById('inv-r21').textContent = (-ic / det).toFixed(3);
        document.getElementById('inv-r22').textContent = (ia / det).toFixed(3);
    }
}
document.querySelectorAll('#inv-a11,#inv-a12,#inv-a21,#inv-a22').forEach(el => el.addEventListener('input', calcInverse));
calcInverse();

// ── Sidebar active tracking ───────────────────────────
const sections = document.querySelectorAll('.content-section');
const sidebarItems = document.querySelectorAll('.sidebar-item');
window.addEventListener('scroll', () => {
    let cur = '';
    sections.forEach(s => { if (window.scrollY >= s.offsetTop - 100) cur = s.id; });
    sidebarItems.forEach(item => {
        const href = (item.getAttribute('href') || '').replace('#', '');
        item.classList.toggle('active', href === cur);
    });
}, { passive: true });
