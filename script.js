const overlay = document.getElementById('overlay');
const startBtn = document.getElementById('startBtn');
const audio = document.getElementById('btsAudio');
const blowHint = document.getElementById('blowHint');
const cardOverlay = document.getElementById('cardOverlay');
const envelopeWrapper = document.getElementById('envelopeWrapper');
const envelopeHint = document.getElementById('envelopeHint');
const reopenBtn = document.getElementById('reopenBtn');

// Páginas de las cartas
const page1 = document.getElementById('page1');
const page2 = document.getElementById('page2');
const nextLetterBtn = document.getElementById('nextLetterBtn');
const prevLetterBtn = document.getElementById('prevLetterBtn');
const closeCardBtns = document.querySelectorAll('.closeCardBtn');

let isStarted = false;
let candlesLit = true;
let isConfettiShooting = false;
let confettiEndTime = 0;

startBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  overlay.style.opacity = '0';
  setTimeout(() => {
    overlay.style.visibility = 'hidden';
  }, 600);

  audio.play().catch(err => {
    console.log("Error al reproducir audio:", err);
  });

  isStarted = true;
});

// Abrir el sobre al hacer clic en él
envelopeWrapper.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!envelopeWrapper.classList.contains('open')) {
    envelopeWrapper.classList.add('open');
    envelopeHint.style.opacity = '0';
  }
});

// Navegar entre la carta 1 y la carta 2
nextLetterBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  page1.style.display = 'none';
  page2.style.display = 'block';
});

prevLetterBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  page2.style.display = 'none';
  page1.style.display = 'block';
});

// Cerrar la carta, ocultar overlay y reiniciar a la carta 1
closeCardBtns.forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    cardOverlay.classList.remove('active');
    reopenBtn.style.display = 'block';

    setTimeout(() => {
      envelopeWrapper.classList.remove('open');
      envelopeHint.style.opacity = '1';
      page2.style.display = 'none';
      page1.style.display = 'block';
    }, 800);
  });
});

// Reabrir la carta desde el botón flotante
reopenBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  cardOverlay.classList.add('active');
});

// ================= ANIMACIÓN CANVAS =================
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');

let w = canvas.width = window.innerWidth;
let h = canvas.height = window.innerHeight;

window.addEventListener('resize', () => {
  w = canvas.width = window.innerWidth;
  h = canvas.height = window.innerHeight;
});

const particles = [];
const fireworks = [];
const confetti = [];
const smokeParticles = [];

const colors = ['#ff4d6d', '#ffb703', '#06d6a0', '#118ab2', '#7209b7', '#f72585', '#4cc9f0'];

let textAlpha = 0;

// Estado y animación de caída por piezas de la torta
let cakeTimer = 0;
const cakeParts = [
  { y: -600, targetY: 0, delay: 0 },   // Plato
  { y: -700, targetY: 0, delay: 22 },  // Piso inferior
  { y: -800, targetY: 0, delay: 44 },  // Piso superior
  { y: -900, targetY: 0, delay: 66 }   // Velas y llamas
];

class Firework {
  constructor() {
    this.x = Math.random() * w;
    this.y = h;
    this.targetY = Math.random() * (h * 0.35) + h * 0.05;
    this.speed = Math.random() * 3 + 5;
    this.color = colors[Math.floor(Math.random() * colors.length)];
  }

  update() {
    this.y -= this.speed;
    if (this.y <= this.targetY) {
      createExplosion(this.x, this.y, this.color);
      return false;
    }
    return true;
  }

  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
  }
}

class Particle {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    this.color = color;
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 6 + 1;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.alpha = 1;
    this.decay = Math.random() * 0.02 + 0.015;
    this.gravity = 0.08;
  }

  update() {
    this.vx *= 0.98;
    this.vy *= 0.98;
    this.vy += this.gravity;
    this.x += this.vx;
    this.y += this.vy;
    this.alpha -= this.decay;
    return this.alpha > 0;
  }

  draw() {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.beginPath();
    ctx.arc(this.x, this.y, Math.random() * 2 + 1.5, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.shadowBlur = 10;
    ctx.shadowColor = this.color;
    ctx.fill();
    ctx.restore();
  }
}

// Confeti impulsado desde los laterales (Izquierda y Derecha)
class SideConfettiPiece {
  constructor(side) {
    this.color = colors[Math.floor(Math.random() * colors.length)];
    this.size = Math.random() * 9 + 6;
    this.alpha = 1;
    this.gravity = 0.18;
    this.rotation = Math.random() * 360;
    this.rotationSpeed = (Math.random() - 0.5) * 12;

    if (side === 'left') {
      this.x = -10;
      this.y = h * (0.3 + Math.random() * 0.4);
      this.vx = Math.random() * 14 + 10;
      this.vy = -Math.random() * 12 - 6;
    } else {
      this.x = w + 10;
      this.y = h * (0.3 + Math.random() * 0.4);
      this.vx = -Math.random() * 14 - 10;
      this.vy = -Math.random() * 12 - 6;
    }
  }

  update() {
    this.vy += this.gravity;
    this.vx *= 0.98;
    this.x += this.vx;
    this.y += this.vy;
    this.rotation += this.rotationSpeed;
    if (this.y > h + 30) this.alpha = 0;
    return this.alpha > 0;
  }

  draw() {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.translate(this.x, this.y);
    ctx.rotate((this.rotation * Math.PI) / 180);
    ctx.fillStyle = this.color;
    ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size / 2);
    ctx.restore();
  }
}

// Humo al apagar las velas
class SmokeParticle {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = (Math.random() - 0.5) * 0.8;
    this.vy = -Math.random() * 1.5 - 0.5;
    this.alpha = 0.8;
    this.radius = Math.random() * 3 + 2;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.radius += 0.08;
    this.alpha -= 0.012;
    return this.alpha > 0;
  }

  draw() {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function createExplosion(x, y, color) {
  for (let i = 0; i < 50; i++) {
    particles.push(new Particle(x, y, color));
  }
}

// Dibuja la torta por piezas animadas en caída
function drawFallingCake(cx, cy, scale) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // 1. Plato
  ctx.save();
  ctx.translate(0, cakeParts[0].y);
  ctx.beginPath();
  ctx.ellipse(0, 90, 140, 20, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#e2e8f0';
  ctx.fill();
  ctx.restore();

  // 2. Piso inferior
  ctx.save();
  ctx.translate(0, cakeParts[1].y);
  ctx.fillStyle = '#f472b6';
  ctx.beginPath();
  ctx.roundRect(-100, 20, 200, 70, [10, 10, 0, 0]);
  ctx.fill();

  ctx.fillStyle = '#db2777';
  ctx.beginPath();
  ctx.roundRect(-105, 15, 210, 20, [10, 10, 10, 10]);
  ctx.fill();
  ctx.restore();

  // 3. Piso superior
  ctx.save();
  ctx.translate(0, cakeParts[2].y);
  ctx.fillStyle = '#c084fc';
  ctx.beginPath();
  ctx.roundRect(-70, -40, 140, 60, [10, 10, 0, 0]);
  ctx.fill();

  ctx.fillStyle = '#9333ea';
  ctx.beginPath();
  ctx.roundRect(-75, -45, 150, 18, [10, 10, 10, 10]);
  ctx.fill();
  ctx.restore();

  // 4. Velas y Llamas
  ctx.save();
  ctx.translate(0, cakeParts[3].y);
  const candlePositions = [-40, 0, 40];

  candlePositions.forEach((xPos, idx) => {
    // Vela
    ctx.fillStyle = (idx % 2 === 0) ? '#38bdf8' : '#facc15';
    ctx.fillRect(xPos - 5, -80, 10, 35);

    // Mecha
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(xPos, -80);
    ctx.lineTo(xPos, -86);
    ctx.stroke();

    if (candlesLit) {
      // Llama parpadeante
      const flameScale = 0.8 + Math.random() * 0.4;
      const flameY = -92 + (Math.random() * 2 - 1);

      ctx.save();
      ctx.shadowBlur = 18;
      ctx.shadowColor = '#fbbf24';
      
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.ellipse(xPos, flameY, 7 * flameScale, 13 * flameScale, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.ellipse(xPos, flameY + 2, 4 * flameScale, 7 * flameScale, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    } else {
      // Generar humo continuo suave de las mechas apagadas
      if (Math.random() < 0.2) {
        const absX = cx + xPos * scale;
        const absY = cy + (-86 + cakeParts[3].y) * scale;
        smokeParticles.push(new SmokeParticle(absX, absY));
      }
    }
  });
  ctx.restore();

  ctx.restore();
}

// Evento de clic para apagar velas
window.addEventListener('click', (e) => {
  if (!isStarted || !candlesLit || cakeTimer < 90) return;

  const cakeScale = Math.min(w / 600, h / 700, 1.1);
  const cakeX = w / 2;
  const cakeY = h * 0.62;

  const dist = Math.hypot(e.clientX - cakeX, e.clientY - (cakeY - 80 * cakeScale));

  if (dist < 220 * cakeScale) {
    candlesLit = false;
    blowHint.style.opacity = '0';

    // Disparar confeti por 500 ms
    isConfettiShooting = true;
    confettiEndTime = Date.now() + 500;

    // Desplegar el sobre emergente 1.2 segundos después
    setTimeout(() => {
      cardOverlay.classList.add('active');
    }, 1200);
  }
});

function loop() {
  ctx.fillStyle = 'rgba(5, 5, 5, 0.2)';
  ctx.fillRect(0, 0, w, h);

  if (isStarted) {
    // Actualizar física de caída de piezas
    cakeTimer++;
    cakeParts.forEach(part => {
      if (cakeTimer > part.delay) {
        part.y += (part.targetY - part.y) * 0.08;
      }
    });

    // Mostrar indicación para apagar
    if (cakeTimer > 90 && candlesLit) {
      blowHint.style.opacity = '1';
    }

    // Generar confeti continuo mientras dure la ráfaga
    if (isConfettiShooting) {
      if (Date.now() < confettiEndTime) {
        for (let i = 0; i < 5; i++) {
          confetti.push(new SideConfettiPiece('left'));
          confetti.push(new SideConfettiPiece('right'));
        }
      } else {
        isConfettiShooting = false;
      }
    }

    // Fuegos artificiales
    if (Math.random() < 0.07) {
      fireworks.push(new Firework());
    }

    for (let i = fireworks.length - 1; i >= 0; i--) {
      if (!fireworks[i].update()) {
        fireworks.splice(i, 1);
      } else {
        fireworks[i].draw();
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      if (!particles[i].update()) {
        particles.splice(i, 1);
      } else {
        particles[i].draw();
      }
    }

    // Renderizar Confeti
    for (let i = confetti.length - 1; i >= 0; i--) {
      if (!confetti[i].update()) {
        confetti.splice(i, 1);
      } else {
        confetti[i].draw();
      }
    }

    // Renderizar Humo
    for (let i = smokeParticles.length - 1; i >= 0; i--) {
      if (!smokeParticles[i].update()) {
        smokeParticles.splice(i, 1);
      } else {
        smokeParticles[i].draw();
      }
    }

    if (textAlpha < 1) textAlpha += 0.015;

    // Renderizar Texto del Título
    ctx.save();
    ctx.globalAlpha = textAlpha;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const fontSize = Math.min(w * 0.065, 50);
    ctx.font = `900 ${fontSize}px 'Segoe UI', sans-serif`;

    ctx.shadowBlur = 25;
    ctx.shadowColor = '#d8b4fe';
    ctx.fillStyle = '#ffffff';

    // Primera línea del título
    ctx.fillText('H A P P Y   B I R T H D A Y !', w / 2, h * 0.16);
    
    // Segunda línea para Liz
    const nameFontSize = Math.min(w * 0.08, 60);
    ctx.font = `900 ${nameFontSize}px 'Segoe UI', sans-serif`;
    ctx.fillText('L I Z', w / 2, h * 0.25);
    ctx.restore();

    // Renderizar Torta
    ctx.save();
    ctx.globalAlpha = textAlpha;
    const cakeScale = Math.min(w / 600, h / 700, 1.1);
    drawFallingCake(w / 2, h * 0.64, cakeScale);
    ctx.restore();
  }

  requestAnimationFrame(loop);
}

loop();