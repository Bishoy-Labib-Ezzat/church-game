'use strict';

// ========================
// حالة اللعبة
// ========================
let G = {
  teams: [],
  questions: [],
  categories: [],
  turns: [],
  currentTurnIndex: 0,
  currentTurn: null,
  selectedQuestion: null,
  doubleUsed: false,
  totalQuestions: 0,
  modalOpen: false
};

// ========================
// تحميل الأسئلة
// ========================
function loadQuestions() {
  return GAME_DATA;
}

// ========================
// توليد الأدوار المتوازنة
// ========================
function generateTurns(teams) {
  const n = teams.length;
  const turnsPerTeam = 10;
  const allPairs = [];

  for (let asker = 0; asker < n; asker++) {
    const opponents = teams.filter((_, i) => i !== asker);
    const base = Math.floor(turnsPerTeam / opponents.length);
    const extra = turnsPerTeam % opponents.length;
    const pairsForAsker = [];
    opponents.forEach((opp, i) => {
      const count = base + (i < extra ? 1 : 0);
      for (let k = 0; k < count; k++)
        pairsForAsker.push({ asker, answerer: teams.indexOf(opp) });
    });
    shuffle(pairsForAsker);
    allPairs.push(...pairsForAsker);
  }

  const sorted = interleavePairs(allPairs, n);
  return sorted.map((pair, i) => ({
    turnNumber: i + 1,
    askingTeamIndex: pair.asker,
    answeringTeamIndex: pair.answerer,
    questionId: null,
    originalValue: 0,
    finalValue: 0,
    doublePointsUsed: false,
    result: 'pending'
  }));
}

function interleavePairs(pairs, n) {
  const byAsker = {};
  for (let i = 0; i < n; i++) byAsker[i] = pairs.filter(p => p.asker === i);
  const queues = Object.values(byAsker);
  const result = [];
  let qi = 0, safety = pairs.length * 3;

  while (result.length < pairs.length && safety-- > 0) {
    let placed = false;
    for (let attempt = 0; attempt < n; attempt++) {
      const idx = (qi + attempt) % n;
      if (!queues[idx].length) continue;
      const last = result[result.length - 1];
      if (last && last.asker === idx) continue;
      result.push(queues[idx].shift());
      qi = (idx + 1) % n;
      placed = true;
      break;
    }
    if (!placed)
      for (let i = 0; i < n; i++)
        if (queues[i].length) { result.push(queues[i].shift()); break; }
  }
  return result;
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ========================
// إعداد اللعبة
// ========================
function initSetup() {
  const countBtns = document.querySelectorAll('.count-btn');
  const teamNamesContainer = document.getElementById('team-names-container');
  const teamInputs = document.getElementById('team-inputs');
  const btnStart = document.getElementById('btn-start-game');
  let selectedCount = 0;

  countBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      countBtns.forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedCount = parseInt(btn.dataset.count);
      teamInputs.innerHTML = '';
      for (let i = 1; i <= selectedCount; i++) {
        const row = document.createElement('div');
        row.className = 'team-input-row';
        row.innerHTML = `
          <span class="team-input-label">الفريق ${i}</span>
          <input type="text" value="الفريق ${i}" data-team="${i}" maxlength="20" />
        `;
        teamInputs.appendChild(row);
      }
      teamNamesContainer.classList.remove('hidden');
      btnStart.classList.remove('hidden');
      updateTeamPreview();
    });
  });

  // تحديث المعاينة عند الكتابة (على المستوى الأعلى لتجنب التكرار)
  document.getElementById('team-inputs').addEventListener('input', () => updateTeamPreview());

  function updateTeamPreview() {
    const preview = document.getElementById('team-names-preview');
    const inputs = teamInputs.querySelectorAll('input');
    const teamColors = ['#d42426','#1e7b3c','#1a3fa8','#b35c00','#6a0dad'];
    preview.innerHTML = '';
    inputs.forEach((inp, i) => {
      const name = inp.value.trim() || `الفريق ${inp.dataset.team}`;
      const chip = document.createElement('div');
      chip.className = 'team-name-chip';
      chip.style.setProperty('--chip-color', teamColors[i % teamColors.length]);
      chip.textContent = name;
      preview.appendChild(chip);
    });
  }

  btnStart.addEventListener('click', () => {
    if (selectedCount < 2) return;
    const inputs = teamInputs.querySelectorAll('input');
    const teamNames = Array.from(inputs).map(inp => inp.value.trim() || `الفريق ${inp.dataset.team}`);

    G.teams = teamNames.map((name, i) => ({
      id: `team_${i}`, index: i, name,
      score: 0, askingTurns: 0, answeringTurns: 0,
      doublePointsAvailable: true
    }));

    const data = loadQuestions();
    G.categories = data.categories;
    G.questions = data.questions.map(q => ({ ...q, status: 'available' }));
    G.totalQuestions = G.questions.length;
    G.turns = generateTurns(G.teams);
    G.currentTurnIndex = 0;

    showScreen('screen-game');
    renderBoard();
    renderScoreboard();
    startTurn();
  });
}

// ========================
// دور جديد
// ========================
function startTurn() {
  if (G.currentTurnIndex >= G.totalQuestions) { showEndScreen(); return; }

  G.currentTurn = G.turns[G.currentTurnIndex];
  G.selectedQuestion = null;
  G.doubleUsed = false;
  G.modalOpen = false;

  const asking   = G.teams[G.currentTurn.askingTeamIndex];
  const answering = G.teams[G.currentTurn.answeringTeamIndex];

  document.getElementById('header-question-counter').textContent =
    `سؤال ${G.currentTurnIndex + 1} / ${G.totalQuestions}`;
  document.getElementById('header-matchup').textContent =
    `${asking.name} ← ${answering.name}`;

  document.getElementById('turn-asking').textContent   = asking.name;
  document.getElementById('turn-answering').textContent = answering.name;
  document.getElementById('turn-progress').innerHTML =
    `${asking.name}: دور السؤال ${asking.askingTurns + 1} / 10<br>` +
    `${answering.name}: دور الإجابة ${answering.answeringTurns + 1} / 10`;

  renderScoreboard();
  closeModal();

  // إعادة تفعيل أزرار اللوحة
  document.querySelectorAll('.question-btn:not([disabled])').forEach(b => b.classList.remove('locked'));
}

// ========================
// اختيار سؤال → يفتح الـ Modal
// ========================
function selectQuestion(questionId) {
  if (G.modalOpen) return;
  const q = G.questions.find(x => x.id === questionId);
  if (!q || q.status !== 'available') return;

  q.status = 'in_progress';
  G.selectedQuestion = q;
  G.currentTurn.questionId = questionId;
  G.currentTurn.originalValue = q.value;
  G.modalOpen = true;

  const answering = G.teams[G.currentTurn.answeringTeamIndex];
  const cat = G.categories.find(c => c.id === q.categoryId);

  if (answering.doublePointsAvailable) {
    openModalDouble(q, cat, answering);
  } else {
    openModalQuestion(q, cat, q.value);
  }
}

// ========================
// Modal — مرحلة Double
// ========================
function openModalDouble(q, cat, answering) {
  document.getElementById('md-category').textContent  = cat ? cat.name : '';
  document.getElementById('md-points').textContent    = q.value + ' نقطة';
  document.getElementById('md-team-name').textContent = answering.name + ' — هل تستخدم النقاط المضاعفة؟';
  document.getElementById('md-orig').textContent      = q.value + ' نقطة';
  document.getElementById('md-doubled').textContent   = (q.value * 2) + ' نقطة';

  showModalPhase('modal-double');
  document.getElementById('modal-overlay').classList.remove('hidden');
}

document.getElementById('md-btn-yes').addEventListener('click', () => {
  const answering = G.teams[G.currentTurn.answeringTeamIndex];
  answering.doublePointsAvailable = false;
  G.doubleUsed = true;
  G.currentTurn.doublePointsUsed = true;
  renderScoreboard();
  const q   = G.selectedQuestion;
  const cat = G.categories.find(c => c.id === q.categoryId);
  openModalQuestion(q, cat, q.value * 2);
});

document.getElementById('md-btn-no').addEventListener('click', () => {
  const q   = G.selectedQuestion;
  const cat = G.categories.find(c => c.id === q.categoryId);
  openModalQuestion(q, cat, q.value);
});

// ========================
// Modal — مرحلة السؤال
// ========================
function openModalQuestion(q, cat, finalValue) {
  G.currentTurn.finalValue = finalValue;

  document.getElementById('mq-category').textContent  = cat ? cat.name : '';
  document.getElementById('mq-points').textContent    = finalValue + ' نقطة';
  document.getElementById('mq-answering').textContent =
    'يجيب: ' + G.teams[G.currentTurn.answeringTeamIndex].name;
  document.getElementById('mq-text').textContent = q.question;

  // مشغل الصوت
  const audioWrap  = document.getElementById('mq-audio-wrap');
  const audioPlayer = document.getElementById('mq-audio-player');
  if (q.audio) {
    audioPlayer.src = q.audio;
    audioPlayer.load();
    audioWrap.classList.remove('hidden');
  } else {
    stopHymn();
    audioWrap.classList.add('hidden');
  }

  const badge = document.getElementById('mq-double-badge');
  G.doubleUsed ? badge.classList.remove('hidden') : badge.classList.add('hidden');

  // إخفاء الإجابة
  document.getElementById('mq-answer-wrap').classList.add('hidden');
  document.getElementById('mq-btn-show').classList.remove('hidden');

  showModalPhase('modal-question');
  document.getElementById('modal-overlay').classList.remove('hidden');
}

document.getElementById('mq-btn-show').addEventListener('click', () => {
  const q   = G.selectedQuestion;
  const val = G.currentTurn.finalValue;

  document.getElementById('mq-answer-text').textContent = q.answer;
  document.getElementById('mq-btn-correct').textContent = `✓ صحيح +${val}`;
  document.getElementById('mq-btn-wrong').textContent   = `✕ خطأ −${val}`;

  document.getElementById('mq-answer-wrap').classList.remove('hidden');
  document.getElementById('mq-btn-show').classList.add('hidden');
});

document.getElementById('mq-btn-correct').addEventListener('click', () => evaluateAnswer(true));
document.getElementById('mq-btn-wrong').addEventListener('click', ()   => evaluateAnswer(false));

// ========================
// أصوات اللعبة
// ========================
function playCorrectSound() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const notes = [523, 659, 784, 1047]; // C5 E5 G5 C6
  notes.forEach((freq, i) => {
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.value = freq;
    const t = ctx.currentTime + i * 0.12;
    gain.gain.setValueAtTime(0.35, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    osc.start(t);
    osc.stop(t + 0.3);
  });
}

function playWrongSound() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const notes = [330, 277, 233]; // E4 → C#4 → Bb3 هابطة
  notes.forEach((freq, i) => {
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sawtooth';
    osc.frequency.value = freq;
    const t = ctx.currentTime + i * 0.15;
    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    osc.start(t);
    osc.stop(t + 0.35);
  });
}

// ========================
// تقييم الإجابة
// ========================
function evaluateAnswer(correct) {
  correct ? playCorrectSound() : playWrongSound();
  const answering = G.teams[G.currentTurn.answeringTeamIndex];
  const asking    = G.teams[G.currentTurn.askingTeamIndex];
  const val       = G.currentTurn.finalValue;
  const delta     = correct ? val : -val;

  answering.score += delta;
  answering.answeringTurns++;
  asking.askingTurns++;

  G.currentTurn.result = correct ? 'correct' : 'wrong';
  G.selectedQuestion.status = 'used';
  refreshBoardBtn(G.selectedQuestion.id, 'used');

  document.getElementById('mr-icon').textContent   = correct ? '✅' : '❌';
  document.getElementById('mr-team').textContent   = answering.name;

  const pts = document.getElementById('mr-points');
  pts.textContent  = (correct ? '+' : '−') + val + ' نقطة';
  pts.className    = 'modal-result-points ' + (correct ? 'positive' : 'negative');

  document.getElementById('mr-score').textContent =
    `الرصيد الجديد: ${answering.score} نقطة`;

  renderScoreboard();
  showModalPhase('modal-result');
}

// ========================
// الدور التالي
// ========================
document.getElementById('mr-btn-next').addEventListener('click', () => {
  G.currentTurnIndex++;
  if (G.currentTurnIndex >= G.totalQuestions) showEndScreen();
  else startTurn();
});

// ========================
// مساعدات الـ Modal
// ========================
function showModalPhase(id) {
  ['modal-double', 'modal-question', 'modal-result'].forEach(pid => {
    document.getElementById(pid).classList.toggle('hidden', pid !== id);
  });
}

function closeModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
  // إيقاف الصوت عند إغلاق الـ Modal
  stopHymn();
  G.modalOpen = false;
}

// ========================
// لوحة الأسئلة
// ========================
function renderBoard() {
  const board = document.getElementById('question-board');
  board.innerHTML = '';
  const values = [20, 40, 60, 80, 100];

  G.categories.forEach((cat, i) => {
    const h = document.createElement('div');
    h.className = 'board-header';
    const icon = document.createElement('img');
    icon.src = CATEGORY_ICONS[cat.id] || FALLBACK_ICONS[i % FALLBACK_ICONS.length];
    icon.alt = '';
    const name = document.createElement('span');
    name.textContent = cat.name;
    h.append(icon, name);
    board.appendChild(h);
  });

  values.forEach(val => {
    G.categories.forEach(cat => {
      const q = G.questions.find(x => x.categoryId === cat.id && x.value === val);
      const btn = document.createElement('button');
      btn.className = 'question-btn';
      btn.textContent = val;
      if (q) {
        btn.dataset.qid = q.id;
        btn.addEventListener('click', () => selectQuestion(q.id));
      } else {
        btn.disabled = true;
      }
      board.appendChild(btn);
    });
  });
}

function refreshBoardBtn(questionId, status) {
  const btn = document.querySelector(`.question-btn[data-qid="${questionId}"]`);
  if (btn && status === 'used') {
    btn.disabled = true;
    btn.classList.add('used');
  }
}

// ========================
// لوحة النقاط
// ========================
function renderScoreboard() {
  const sb = document.getElementById('scoreboard');
  sb.innerHTML = '';

  G.teams.forEach(team => {
    const isAsking   = G.currentTurn && G.currentTurn.askingTeamIndex   === team.index;
    const isAnswering = G.currentTurn && G.currentTurn.answeringTeamIndex === team.index;

    const card = document.createElement('div');
    card.className = 'score-card' +
      (isAsking ? ' active-asking' : '') +
      (isAnswering ? ' active-answering' : '');

    const badge = isAsking
      ? '<span class="score-role-badge role-asking">يسأل</span>'
      : isAnswering
        ? '<span class="score-role-badge role-answering">يجيب</span>'
        : '';

    card.innerHTML = `
      <div class="score-name">${team.name} ${badge}</div>
      <div class="score-points">${team.score} نقطة</div>
      <div class="score-double ${team.doublePointsAvailable ? 'available' : 'used'}">
        💣 نقاط مضاعفة: ${team.doublePointsAvailable ? 'متاحة' : 'مُستخدمة'}
      </div>
    `;
    sb.appendChild(card);
  });
}

// ========================
// شاشة النهاية — حفلة 🎉
// ========================
function showEndScreen() {
  const sorted = [...G.teams].sort((a, b) => b.score - a.score);
  const medals = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];

  const ranking = document.getElementById('party-ranking');
  ranking.innerHTML = '';
  sorted.forEach((team, i) => {
    const item = document.createElement('div');
    item.className = 'party-rank-item';
    item.innerHTML = `
      <span class="party-medal">${medals[i] || (i + 1)}</span>
      <span class="party-rank-name">${team.name}</span>
      <span class="party-rank-score">${team.score} نقطة</span>
    `;
    ranking.appendChild(item);
  });

  closeModal();
  document.getElementById('party-overlay').classList.remove('hidden');
  startConfetti();
  playOtherAudio(new Audio('assets/audio/hohoho.mp3'));
}

document.getElementById('btn-party-again').addEventListener('click', () => location.reload());

// ========================
// إنهاء اللعبة مبكراً
// ========================
document.getElementById('btn-end-game').addEventListener('click', () => {
  document.getElementById('confirm-end-overlay').classList.remove('hidden');
});

document.getElementById('confirm-end-no').addEventListener('click', () => {
  document.getElementById('confirm-end-overlay').classList.add('hidden');
});

document.getElementById('confirm-end-yes').addEventListener('click', () => {
  document.getElementById('confirm-end-overlay').classList.add('hidden');
  showEndScreen();
});

// ========================
// كونفيتي 🎊
// ========================
function startConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas.getContext('2d');
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ['#f8c64a','#d42426','#1e7b3c','#ffffff','#ff6b6b','#2ecc71','#ffe08a','#b30000'];
  const pieces = Array.from({ length: 160 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height - canvas.height,
    w: 8 + Math.random() * 8,
    h: 4 + Math.random() * 6,
    color: colors[Math.floor(Math.random() * colors.length)],
    angle: Math.random() * Math.PI * 2,
    spin:  (Math.random() - 0.5) * 0.2,
    vx:   (Math.random() - 0.5) * 3,
    vy:    2 + Math.random() * 4
  }));

  let running = true;
  let frame;

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach(p => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
      p.x += p.vx;
      p.y += p.vy;
      p.angle += p.spin;
      if (p.y > canvas.height + 20) {
        p.y = -20;
        p.x = Math.random() * canvas.width;
      }
    });
    if (running) frame = requestAnimationFrame(draw);
  }

  draw();

  // إيقاف الكونفيتي بعد 8 ثواني تدريجياً
  setTimeout(() => {
    running = false;
    cancelAnimationFrame(frame);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, 8000);

  window.addEventListener('resize', () => {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  });
}

// ========================
// مساعدات الشاشات
// ========================
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

// ========================
// تشغيل
// ========================
initSetup();

// ========================
// التعليمات
// ========================
function openRules() {
  document.getElementById('rules-overlay').classList.remove('hidden');
}
function closeRules() {
  document.getElementById('rules-overlay').classList.add('hidden');
}

document.getElementById('btn-rules-setup').addEventListener('click', openRules);
document.getElementById('btn-rules-game').addEventListener('click',  openRules);
document.getElementById('btn-rules-close').addEventListener('click', closeRules);

// إغلاق بالضغط على الخلفية
document.getElementById('rules-overlay').addEventListener('click', function(e) {
  if (e.target === this) closeRules();
});
