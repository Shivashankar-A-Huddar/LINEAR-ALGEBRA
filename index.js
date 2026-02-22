/* ============================================================
   index.js  —  Landing page interactivity
   ============================================================ */

// ── Background particle canvas ─────────────────────────────
const bgCanvas = document.getElementById('bg-canvas');
const bgCtx = bgCanvas.getContext('2d');
let W, H, particles = [];

function resizeBg() {
  W = bgCanvas.width = window.innerWidth;
  H = bgCanvas.height = window.innerHeight;
}

class Particle {
  constructor() { this.reset(); }
  reset() {
    this.x = Math.random() * W;
    this.y = Math.random() * H;
    this.size = Math.random() * 2 + 0.5;
    this.speedX = (Math.random() - 0.5) * 0.35;
    this.speedY = (Math.random() - 0.5) * 0.35;
    // KLE blue or gold tones, subtle on white background
    this.isBlue = Math.random() > 0.35;
    this.opacity = Math.random() * 0.18 + 0.06;
  }
  update() {
    this.x += this.speedX; this.y += this.speedY;
    if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
  }
  draw() {
    bgCtx.beginPath();
    bgCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    bgCtx.fillStyle = this.isBlue
      ? `rgba(0,87,168,${this.opacity})`
      : `rgba(245,163,0,${this.opacity})`;
    bgCtx.fill();
  }
}

function initParticles() {
  particles = Array.from({ length: 120 }, () => new Particle());
}

function drawConnections() {
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 100) {
        bgCtx.beginPath();
        bgCtx.moveTo(particles[i].x, particles[i].y);
        bgCtx.lineTo(particles[j].x, particles[j].y);
        bgCtx.strokeStyle = `rgba(0,87,168,${(1 - dist / 100) * 0.1})`;
        bgCtx.lineWidth = 0.5;
        bgCtx.stroke();
      }
    }
  }
}

function animateBg() {
  bgCtx.clearRect(0, 0, W, H);
  particles.forEach(p => { p.update(); p.draw(); });
  drawConnections();
  requestAnimationFrame(animateBg);
}

resizeBg();
initParticles();
animateBg();
window.addEventListener('resize', () => { resizeBg(); initParticles(); });

// ── Navbar scroll ──────────────────────────────────────────
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 30);
}, { passive: true });

// ── Hamburger menu ─────────────────────────────────────────
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobile-menu');
hamburger.addEventListener('click', () => {
  mobileMenu.classList.toggle('open');
});

// ── Animated matrix display ────────────────────────────────
const matrixGrid = document.getElementById('matrix-grid');
const colours = [
  '#0057A8', '#2563EB', '#1D4ED8', '#0284C7',
  '#F5A300', '#D97706', '#059669', '#7C3AED',
];
let cells = [];

function buildMatrix() {
  matrixGrid.innerHTML = '';
  cells = [];
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement('div');
    cell.className = 'matrix-cell';
    cell.textContent = (Math.floor(Math.random() * 19) - 9);
    cell.style.background = `${colours[i % colours.length]}18`;
    cell.style.color = colours[i % colours.length];
    cell.style.border = `1.5px solid ${colours[i % colours.length]}40`;
    cell.style.background = '#F0F4FF';
    matrixGrid.appendChild(cell);
    cells.push(cell);
  }
}

buildMatrix();

setInterval(() => {
  const idx = Math.floor(Math.random() * 9);
  const c = cells[idx];
  c.style.transform = 'scale(1.15)';
  c.style.background = `${colours[Math.floor(Math.random() * colours.length)]}30`;
  c.textContent = (Math.floor(Math.random() * 19) - 9);
  setTimeout(() => { c.style.transform = 'scale(1)'; }, 300);
}, 600);

// ── Scroll reveal ──────────────────────────────────────────
const reveals = document.querySelectorAll('.chapter-card, .feature-item, .stat, .formula-card');
reveals.forEach(el => el.classList.add('reveal'));

const observer = new IntersectionObserver(entries => {
  entries.forEach((e, i) => {
    if (e.isIntersecting) {
      setTimeout(() => e.target.classList.add('visible'), i * 70);
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.1 });
reveals.forEach(el => observer.observe(el));

// ── Chapter card colour glow on hover ─────────────────────
document.querySelectorAll('.chapter-card').forEach(card => {
  const accent = getComputedStyle(card).getPropertyValue('--accent').trim();
  card.addEventListener('mouseenter', () => {
    card.style.boxShadow = `0 20px 60px rgba(0,0,0,0.4), 0 0 40px ${accent}44`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.boxShadow = '';
  });
});
