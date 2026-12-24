'use strict';

// ========================
// أيقونات الفئات على اللوحة 🎄
// ========================
const CATEGORY_ICONS = {
  bible:    'assets/images/icons/tree.png',
  rituals:  'assets/images/icons/bell.png',
  doctrine: 'assets/images/icons/ball.png',
  hymns:    'assets/images/icons/snowman.png',
  general:  'assets/images/icons/giftbox.png'
};
const FALLBACK_ICONS = [
  'assets/images/icons/santa.png',
  'assets/images/icons/reindeer.png',
  'assets/images/icons/santa-icon.png'
];

// ========================
// موسيقى الخلفية 🎶
// تقف تلقائياً لما أي صوت تاني في اللعبة يشتغل (الترانيم / هو هو هو)
// وترجع تاني لما يقف
// ========================
const BgMusic = (() => {
  const STORAGE_KEY = 'xmas-music';
  const bgm = new Audio('assets/audio/christmas.mp3');
  bgm.loop = true;
  bgm.volume = 0.4;
  bgm.preload = 'auto';

  let enabled  = localStorage.getItem(STORAGE_KEY) !== 'off';
  let unlocked = false;            // المتصفح يمنع التشغيل قبل أول تفاعل
  const otherAudio = new Set();    // الأصوات التانية اللي شغالة دلوقتي
  const btn = document.getElementById('btn-music');

  function sync() {
    const shouldPlay = enabled && unlocked && otherAudio.size === 0;
    if (shouldPlay && bgm.paused) bgm.play().catch(() => {});
    else if (!shouldPlay && !bgm.paused) bgm.pause();

    btn.classList.toggle('muted', !enabled);
    btn.classList.toggle('playing', shouldPlay);
    btn.title = enabled ? 'إيقاف الموسيقى' : 'تشغيل الموسيقى';
  }

  function markPlaying(el) { otherAudio.add(el); sync(); }
  function markStopped(el) { if (otherAudio.delete(el)) sync(); }

  // أي صوت مش جوه الصفحة (new Audio) لازم يتسجل هنا
  function track(el) {
    el.addEventListener('playing', () => markPlaying(el));
    ['pause', 'ended', 'emptied', 'error'].forEach(ev =>
      el.addEventListener(ev, () => markStopped(el)));
  }

  // أي <audio> أو <video> جوه الصفحة (زي مشغل الترانيم) — بالـ capture
  document.addEventListener('playing', e => {
    if (e.target !== bgm && (e.target instanceof HTMLMediaElement)) markPlaying(e.target);
  }, true);
  ['pause', 'ended', 'emptied', 'error'].forEach(ev =>
    document.addEventListener(ev, e => {
      if (e.target instanceof HTMLMediaElement) markStopped(e.target);
    }, true));

  function unlock(e) {
    if (unlocked || (e && btn.contains(e.target))) return;
    unlocked = true;
    sync();
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev =>
    document.addEventListener(ev, unlock, { passive: true }));

  btn.addEventListener('click', () => {
    if (!unlocked) { unlocked = true; enabled = true; }   // أول ضغطة = تشغيل
    else enabled = !enabled;
    localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off');
    sync();
  });

  // محاولة تشغيل تلقائي (لو المتصفح سامح)
  if (enabled) {
    bgm.play().then(() => { unlocked = true; sync(); }).catch(() => {});
  }
  sync();

  return { track };
})();

// تشغيل صوت إضافي — الموسيقى تقف لحد ما يخلص
function playOtherAudio(el) {
  BgMusic.track(el);
  el.play().catch(() => {});
}

// إيقاف الترنيمة وتفريغ المشغل
function stopHymn() {
  const player = document.getElementById('mq-audio-player');
  if (!player) return;
  player.pause();
  player.removeAttribute('src');
  player.load();
}

// ========================
// ثلج متساقط ❄️
// ========================
(function startSnowfall() {
  const layer = document.getElementById('snowfall');
  if (!layer || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const flakes = ['❄', '❅', '❆', '•'];
  const count = window.innerWidth < 700 ? 25 : 45;
  for (let i = 0; i < count; i++) {
    const s = document.createElement('span');
    s.className = 'snowflake';
    s.textContent = flakes[i % flakes.length];
    const fall = 9 + Math.random() * 12;
    const sway = 2 + Math.random() * 3;
    s.style.left = Math.random() * 100 + 'vw';
    s.style.fontSize = (8 + Math.random() * 16) + 'px';
    s.style.opacity = (0.45 + Math.random() * 0.5).toFixed(2);
    s.style.animationDuration = `${fall}s, ${sway}s`;
    s.style.animationDelay = `${-Math.random() * fall}s, ${-Math.random() * sway}s`;
    layer.appendChild(s);
  }
})();
