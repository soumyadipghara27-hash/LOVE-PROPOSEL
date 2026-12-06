const loveField = document.getElementById('loveField');
const meteorField = document.getElementById('meteorField');
const loveSong = document.getElementById('loveSong');
const musicButton = document.getElementById('musicButton');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function heartPoint(t, scale = 1) {
  const x = 16 * Math.pow(Math.sin(t), 3) * scale;
  const y = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * scale;
  return { x, y };
}

const heartPath = [];
let heartPathLength = 0;
let previousPoint;

for (let sampleIndex = 0; sampleIndex <= 1000; sampleIndex++) {
  const t = (sampleIndex / 1000) * Math.PI * 2;
  const point = heartPoint(t);

  if (previousPoint) {
    heartPathLength += Math.hypot(point.x - previousPoint.x, point.y - previousPoint.y);
  }

  heartPath.push({ t, distance: heartPathLength });
  previousPoint = point;
}

function heartAngleAtFraction(fraction) {
  const targetDistance = heartPathLength * fraction;
  const upperIndex = heartPath.findIndex(point => point.distance >= targetDistance);
  const upper = heartPath[upperIndex];
  const lower = heartPath[Math.max(0, upperIndex - 1)];
  const segmentLength = upper.distance - lower.distance;
  const segmentProgress = segmentLength ? (targetDistance - lower.distance) / segmentLength : 0;

  return lower.t + (upper.t - lower.t) * segmentProgress;
}

const particles = [];
const particleCount = Number.isFinite(loveSong.duration) && loveSong.duration > 0
  ? Math.ceil(loveSong.duration * 15)
  : 240;
const ringCount = 3;
const pointsPerRing = Math.ceil(particleCount / ringCount);
let settledCount = 0;

function randomFromEdge() {
  const side = Math.floor(Math.random() * 4);
  const margin = 140;

  if (side === 0) return { x: Math.random() * window.innerWidth, y: -margin };
  if (side === 1) return { x: window.innerWidth + margin, y: Math.random() * window.innerHeight };
  if (side === 2) return { x: Math.random() * window.innerWidth, y: window.innerHeight + margin };
  return { x: -margin, y: Math.random() * window.innerHeight };
}

function createMeteor() {
  if (!meteorField || prefersReducedMotion) return;

  const meteor = document.createElement('span');
  const isWord = Math.random() < 0.72;
  const duration = 2400 + Math.random() * 1000;
  const direction = Math.random() < 0.5 ? -1 : 1;

  meteor.className = `meteor ${isWord ? 'meteor-word' : 'meteor-heart'}`;
  meteor.textContent = isWord ? 'LOVE' : (Math.random() < 0.5 ? '♥' : '♡');
  meteor.style.fontSize = `${isWord ? 10 + Math.random() * 4 : 12 + Math.random() * 8}px`;
  meteor.style.setProperty('--meteor-x', `${Math.random() * window.innerWidth}px`);
  meteor.style.setProperty('--meteor-drift', `${direction * (90 + Math.random() * 190)}px`);
  meteor.style.setProperty('--meteor-duration', `${duration}ms`);
  meteor.style.setProperty('--meteor-opacity', `${0.3 + Math.random() * 0.28}`);
  meteor.style.setProperty('--meteor-blur', `${Math.random() * 0.7}px`);
  meteor.addEventListener('animationend', () => meteor.remove(), { once: true });
  meteorField.appendChild(meteor);
}

function settleParticle(particle) {
  if (particle.el.classList.contains('settled')) return;

  particle.el.style.opacity = '1';
  particle.el.style.filter = 'drop-shadow(0 0 1px rgba(255, 39, 79, 0.18))';
  particle.el.style.transform = `translate(${particle.tx}px, ${particle.ty}px) scale(1.05) rotate(${particle.rotation}deg)`;
  particle.el.classList.remove('gathering');
  particle.el.classList.add('settled');
  settledCount += 1;

  if (settledCount === particles.length) loveField.classList.add('complete');
}

function createLoveWord(index) {
  const word = document.createElement('span');
  word.className = 'love-word';
  word.textContent = 'LOVE YOU';

  const start = randomFromEdge();
  const centerX = window.innerWidth / 2;
  const centerY = window.innerHeight / 2;
  const ringIndex = Math.floor(index / pointsPerRing);
  const pointIndex = index - ringIndex * pointsPerRing;
  const ringPointCount = Math.min(pointsPerRing, particleCount - ringIndex * pointsPerRing);
  const arcFraction = pointIndex / ringPointCount;
  const t = heartAngleAtFraction(arcFraction);
  const targetCurve = heartPoint(t, 0.88 + ringIndex * 0.06);
  const spreadX = Math.min(window.innerWidth * 0.36, window.innerHeight * 0.42) / 16;
  const spreadY = Math.min(window.innerHeight * 0.34, window.innerWidth * 0.32) / 17;
  const particle = {
    el: word,
    index,
    arcFraction,
    tx: centerX + targetCurve.x * spreadX,
    ty: centerY - targetCurve.y * spreadY * 0.9,
    size: 9,
    rotation: 0,
    duration: 2500 + Math.random() * 700,
    delay: 0,
  };

  word.style.position = 'absolute';
  word.style.left = '0px';
  word.style.top = '0px';
  word.style.fontSize = `${particle.size}px`;
  word.style.opacity = '0';
  word.style.transform = `translate(${start.x}px, ${start.y}px) scale(0.72) rotate(${particle.rotation + 14}deg)`;
  word.style.filter = 'blur(3px)';

  loveField.appendChild(word);
  particle.tx -= word.offsetWidth / 2;
  particle.ty -= word.offsetHeight / 2;
  word.style.setProperty('--start-x', `${start.x}px`);
  word.style.setProperty('--start-y', `${start.y}px`);
  word.style.setProperty('--start-rotation', `${particle.rotation + 14}deg`);
  word.style.setProperty('--target-x', `${particle.tx}px`);
  word.style.setProperty('--target-y', `${particle.ty}px`);
  word.style.setProperty('--target-rotation', `${particle.rotation}deg`);
  word.style.setProperty('--pulse-delay', `${-index * 31}ms`);
  word.addEventListener('animationend', event => {
    if (event.animationName !== 'gather-word') return;
    settleParticle(particle);
  });
  particles.push(particle);
}

function syncAnimationTiming() {
  const trackDuration = Number.isFinite(loveSong.duration) ? loveSong.duration * 1000 : 15984;
  const formationEnd = Math.max(trackDuration - 450, trackDuration * 0.9);
  const latestStart = Math.max(0, formationEnd - 3200);

  particles.forEach((particle, index) => {
    particle.delay = Math.min(particle.arcFraction, 1 - particle.arcFraction) * 2 * latestStart;
    particle.duration = Math.min(particle.duration, formationEnd - particle.delay);
    particle.el.style.setProperty('--gather-delay', `${particle.delay}ms`);
    particle.el.style.setProperty('--gather-duration', `${particle.duration}ms`);
  });
}

function syncParticlesToAudio() {
  const audioTime = loveSong.currentTime * 1000;
  const gatheringWords = [];

  particles.forEach(particle => {
    const elapsed = audioTime - particle.delay;

    if (elapsed >= particle.duration) {
      settleParticle(particle);
      return;
    }

    particle.el.classList.remove('gathering');
    particle.el.style.setProperty('--gather-delay', `${particle.delay - audioTime}ms`);
    gatheringWords.push(particle.el);
  });

  if (gatheringWords.length) {
    void loveField.offsetWidth;
    gatheringWords.forEach(word => word.classList.add('gathering'));
  }
}

async function startSongAndAnimation() {
  try {
    await loveSong.play();
    syncAnimationTiming();
    musicButton.hidden = true;
    loveField.classList.add('forming');
    syncParticlesToAudio();
  } catch {
    musicButton.hidden = false;
  }
}

for (let index = 0; index < particleCount; index++) {
  createLoveWord(index);
}

musicButton.addEventListener('click', startSongAndAnimation);
document.addEventListener('visibilitychange', () => {
  if (!loveSong.paused || loveSong.ended) syncParticlesToAudio();
});

if (!prefersReducedMotion) {
  for (let index = 0; index < 10; index++) {
    window.setTimeout(createMeteor, index * 150);
  }
  window.setInterval(createMeteor, 210);
}

startSongAndAnimation();