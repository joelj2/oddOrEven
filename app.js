(() => {
  'use strict';

  // ---------- Sound Engine (Web Audio API) ----------
  const Sound = {
    ctx: null,
    enabled: true,

    ensureCtx() {
      if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => { });
      }
    },

    play(type) {
      if (!this.enabled) return;
      try {
        this.ensureCtx();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        const osc = (freq, dur, wave = 'sine', gainVal = 0.12, delay = 0) => {
          const o = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          o.type = wave;
          o.frequency.setValueAtTime(freq, now + delay);
          g.gain.setValueAtTime(gainVal, now + delay);
          g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
          o.connect(g);
          g.connect(this.ctx.destination);
          o.start(now + delay);
          o.stop(now + delay + dur);
        };

        if (type === 'click') {
          osc(520, 0.06, 'triangle', 0.08);
        } else if (type === 'run') {
          osc(440, 0.09, 'sine', 0.1, 0);
          osc(660, 0.12, 'sine', 0.1, 0.06);
        } else if (type === 'boundary') {
          osc(523.25, 0.1, 'triangle', 0.12, 0);
          osc(659.25, 0.1, 'triangle', 0.12, 0.07);
          osc(783.99, 0.18, 'triangle', 0.14, 0.14);
        } else if (type === 'out') {
          osc(240, 0.16, 'sawtooth', 0.11, 0);
          osc(150, 0.28, 'sawtooth', 0.11, 0.12);
        } else if (type === 'win') {
          [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
            osc(f, 0.22, 'triangle', 0.13, idx * 0.09);
          });
        } else if (type === 'toss') {
          osc(587.33, 0.08, 'sine', 0.1, 0);
          osc(880, 0.14, 'sine', 0.1, 0.08);
        }
      } catch {
        // Ignore audio errors on restricted environments
      }
    }
  };

  // ---------- Realistic Anatomical SVG Hands (Fist + 1 to 6) ----------
  let handSvgUid = 0;

  function renderHandSVG(num) {
    const uid = ++handSvgUid;
    const skinGrad = `skin-${uid}`;
    const shadowGrad = `shadow-${uid}`;
    const cuffGrad = `cuff-${uid}`;
    const stroke = '#9f5f3e';

    const up = {
      thumb: num === 5 || num === 6,
      index: num >= 1 && num <= 5,
      middle: num >= 2 && num <= 5,
      ring: num >= 3 && num <= 5,
      pinky: num >= 4 && num <= 6
    };

    // Extended tapered finger with fingernail & knuckle creases
    const extFinger = (x, topY, w, h, rot = 0) => {
      const cx = x + w / 2;
      const cy = topY + h;
      const nailW = Math.max(5.5, w - 5);
      const nailX = x + (w - nailW) / 2;
      return `
        <g transform="rotate(${rot} ${cx} ${cy})">
          <rect x="${x}" y="${topY}" width="${w}" height="${h}" rx="${w / 2}" fill="url(#${skinGrad})" stroke="${stroke}" stroke-width="1.6"/>
          <rect x="${nailX}" y="${topY + 2.2}" width="${nailW}" height="6.5" rx="3" fill="#ffe9da" opacity="0.88"/>
          <path d="M${x + 2.5} ${topY + h * 0.38} Q${cx} ${topY + h * 0.35} ${x + w - 2.5} ${topY + h * 0.38}" stroke="${stroke}" stroke-width="1.1" opacity="0.45" fill="none"/>
          <path d="M${x + 2.5} ${topY + h * 0.66} Q${cx} ${topY + h * 0.63} ${x + w - 2.5} ${topY + h * 0.66}" stroke="${stroke}" stroke-width="1.1" opacity="0.45" fill="none"/>
        </g>
      `;
    };

    // Curled finger pad resting on palm
    const curledFinger = (x, y, w, h = 19) => `
      <g>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" fill="url(#${shadowGrad})" stroke="${stroke}" stroke-width="1.6"/>
        <path d="M${x + 2.5} ${y + h * 0.52} Q${x + w / 2} ${y + h * 0.46} ${x + w - 2.5} ${y + h * 0.52}" stroke="${stroke}" stroke-width="1.1" opacity="0.45" fill="none"/>
      </g>
    `;

    const indexEl = up.index
      ? extFinger(35, 16, 12.5, 44, -4)
      : curledFinger(35, 46, 12.5, 20);

    const middleEl = up.middle
      ? extFinger(48.5, 10, 12.8, 50, -0.5)
      : curledFinger(48.5, 44, 12.8, 21);

    const ringEl = up.ring
      ? extFinger(62.5, 16, 12.2, 44, 3)
      : curledFinger(62.5, 46, 12.2, 20);

    const pinkyEl = up.pinky
      ? extFinger(75.5, 26, 11, 35, 7)
      : curledFinger(75.5, 49, 11, 18);

    const thumbEl = up.thumb
      ? `
        <g transform="rotate(-38 30 68)">
          <rect x="17" y="42" width="13.5" height="32" rx="6.75" fill="url(#${skinGrad})" stroke="${stroke}" stroke-width="1.6"/>
          <rect x="19.8" y="44.2" width="7.8" height="6.2" rx="3" fill="#ffe9da" opacity="0.88"/>
          <path d="M19.5 58 Q23.7 56.5 28 58" stroke="${stroke}" stroke-width="1.1" opacity="0.45" fill="none"/>
        </g>
      `
      : `
        <g transform="rotate(24 35 66)">
          <rect x="27" y="54" width="27" height="13.5" rx="6.75" fill="url(#${shadowGrad})" stroke="${stroke}" stroke-width="1.6"/>
          <path d="M38 56 Q37 60.5 38 65" stroke="${stroke}" stroke-width="1.1" opacity="0.4" fill="none"/>
        </g>
      `;

    return `
      <svg class="hand-svg" width="98" height="98" viewBox="0 0 116 116" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="${skinGrad}" x1="25" y1="12" x2="88" y2="98" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#ffe2ca"/>
            <stop offset="52%" stop-color="#f2b890"/>
            <stop offset="100%" stop-color="#d58b60"/>
          </linearGradient>
          <linearGradient id="${shadowGrad}" x1="30" y1="40" x2="85" y2="90" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#f4be97"/>
            <stop offset="100%" stop-color="#c97d54"/>
          </linearGradient>
          <linearGradient id="${cuffGrad}" x1="36" y1="92" x2="82" y2="110" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#3f3f46"/>
            <stop offset="100%" stop-color="#18181b"/>
          </linearGradient>
        </defs>

        <!-- Wrist & Sporty Cuff -->
        <path d="M40 88 L76 88 L74 102 L42 102 Z" fill="url(#${shadowGrad})" stroke="${stroke}" stroke-width="1.5"/>
        <rect x="38" y="96" width="40" height="13" rx="5" fill="url(#${cuffGrad})" stroke="#52525b" stroke-width="1.5"/>
        <line x1="44" y1="102.5" x2="72" y2="102.5" stroke="#d4d4d8" stroke-width="1.6" stroke-linecap="round" opacity="0.65"/>

        <!-- Extended fingers sit behind the palm -->
        ${up.index ? indexEl : ''}
        ${up.middle ? middleEl : ''}
        ${up.ring ? ringEl : ''}
        ${up.pinky ? pinkyEl : ''}

        <!-- Sculpted Palm -->
        <path d="M33 56 C33 49 41 46 58 46 C77 46 86 50 86 59 L84 78 C83 89 72 94 58 94 C42 94 32 87 31 74 Z"
              fill="url(#${skinGrad})" stroke="${stroke}" stroke-width="1.7"/>

        <!-- Palm & Thenar Creases -->
        <path d="M43 69 C48 75 56 79 67 78" stroke="${stroke}" stroke-width="1.3" stroke-linecap="round" opacity="0.38" fill="none"/>
        <path d="M51 60 C59 62 69 65 77 69" stroke="${stroke}" stroke-width="1.2" stroke-linecap="round" opacity="0.32" fill="none"/>

        <!-- Curled fingers sit in front of the palm -->
        ${!up.index ? indexEl : ''}
        ${!up.middle ? middleEl : ''}
        ${!up.ring ? ringEl : ''}
        ${!up.pinky ? pinkyEl : ''}

        <!-- Thumb -->
        ${thumbEl}
      </svg>
    `;
  }

  function animateHandReveal(el, num, extraClass = '') {
    el.classList.remove('hand-pop', 'hand-snap', 'hand-pump', 'hand-shake', 'wicket-hit', 'run-hit', 'six-hit');
    el.innerHTML = renderHandSVG(null);
    el.classList.add('hand-pump');
    setTimeout(() => {
      el.classList.remove('hand-pump');
      el.innerHTML = renderHandSVG(num);
      el.classList.add('hand-snap');
      if (extraClass) {
        extraClass.split(' ').filter(Boolean).forEach((c) => el.classList.add(c));
      }
      setTimeout(() => {
        el.classList.remove('hand-snap');
      }, 420);
    }, 210);
  }

  // ---------- Game State ----------
  const state = {
    mode: 'solo', // 'solo' | 'online' | 'group'
    difficulty: 'smart',
    teamSize: 3,
    groupOpponent: 'human', // 'human' | 'ai'
    sides: [
      { name: 'Player 1', isAI: false, players: [] },
      { name: 'Striker AI', isAI: true, players: [] }
    ],
    toss: {
      call: 'odd', // 'odd' | 'even' (Side 0's call)
      picks: [null, null],
      step: 0, // 0 = side 0 picking, 1 = side 1 picking
      winnerIdx: 0
    },
    inningsIndex: 0, // 0 = 1st innings, 1 = 2nd innings
    innings: [null, null],
    currentPicks: { bat: null, bowl: null },
    passStep: 'bat', // 'bat' | 'bowl' for local pass & play
    historyBatNums: [],
    historyBowlNums: [],
    isAnimating: false,
    online: {
      yourIndex: 0,
      roomCode: null,
      locked: false
    }
  };

  // ---------- DOM Helpers ----------
  const $ = (id) => document.getElementById(id);

  const screens = {
    home: $('screen-home'),
    online: $('screen-online'),
    toss: $('screen-toss'),
    arena: $('screen-arena'),
    result: $('screen-result')
  };

  function showScreen(name) {
    Object.values(screens).forEach((el) => el.classList.remove('active'));
    screens[name].classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ---------- Home / Lobby Setup ----------
  const modeCards = document.querySelectorAll('.mode-card');
  const inputP1 = $('input-p1-name');
  const inputP2 = $('input-p2-name');
  const labelP1 = $('label-p1-name');
  const labelP2 = $('label-p2-name');
  const groupDiff = $('group-difficulty');
  const groupTeamSize = $('group-team-size');
  const groupOppType = $('group-opponent-type');
  const selectDiff = $('select-difficulty');
  const selectTeamSize = $('select-team-size');
  const selectGroupOpp = $('select-group-opponent');

  const groupP2Name = $('group-p2-name');

  function syncLobbyUI() {
    modeCards.forEach((c) => c.classList.toggle('selected', c.dataset.mode === state.mode));

    if (state.mode === 'solo') {
      labelP1.textContent = 'Your Name';
      labelP2.textContent = 'AI Opponent';
      if (inputP1.value === 'Team Alpha') inputP1.value = 'Player 1';
      if (inputP2.value === 'Player 2' || inputP2.value === 'Team Beta') inputP2.value = 'Striker AI';
      groupP2Name.classList.remove('hidden');
      groupDiff.classList.remove('hidden');
      groupTeamSize.classList.add('hidden');
      groupOppType.classList.add('hidden');
      $('btn-start-match').innerHTML = 'Start Toss <span aria-hidden="true">→</span>';
    } else if (state.mode === 'online') {
      labelP1.textContent = 'Your Display Name';
      if (inputP1.value === 'Team Alpha') inputP1.value = 'Player 1';
      $('setup-options-grid').classList.add('hidden');
      groupP2Name.classList.add('hidden');
      groupDiff.classList.add('hidden');
      groupTeamSize.classList.add('hidden');
      groupOppType.classList.add('hidden');
      $('btn-start-match').innerHTML = 'Enter Online Lobby <span aria-hidden="true">→</span>';
    } else {
      $('setup-options-grid').classList.remove('hidden');
      labelP1.textContent = 'Team 1 Name';
      labelP2.textContent = 'Team 2 Name';
      if (inputP1.value === 'Player 1') inputP1.value = 'Team Alpha';
      if (inputP2.value === 'Striker AI' || inputP2.value === 'Player 2') inputP2.value = 'Team Beta';
      groupP2Name.classList.remove('hidden');
      groupTeamSize.classList.remove('hidden');
      groupOppType.classList.remove('hidden');
      groupDiff.classList.toggle('hidden', selectGroupOpp.value !== 'ai');
      $('btn-start-match').innerHTML = 'Start Toss <span aria-hidden="true">→</span>';
    }
  }

  // Also ensure Solo mode unhides setup-options-grid
  const origSyncLobby = syncLobbyUI;
  syncLobbyUI = function () {
    if (state.mode === 'solo') {
      $('setup-options-grid').classList.remove('hidden');
    }
    origSyncLobby();
  };

  // Profile Avatar & Name Persistence
  const avatarBtns = document.querySelectorAll('.avatar-btn');
  const avatarPreview = $('profile-avatar-preview');

  function setAvatar(emoji) {
    avatarPreview.textContent = emoji;
    avatarBtns.forEach((b) => b.classList.toggle('selected', b.dataset.avatar === emoji));
    try { localStorage.setItem('odd_even_avatar', emoji); } catch {}
  }

  avatarBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      Sound.play('click');
      setAvatar(btn.dataset.avatar);
    });
  });

  inputP1.addEventListener('input', () => {
    try { localStorage.setItem('odd_even_name', inputP1.value); } catch {}
  });

  try {
    const savedName = localStorage.getItem('odd_even_name');
    const savedAvatar = localStorage.getItem('odd_even_avatar');
    if (savedName) inputP1.value = savedName;
    if (savedAvatar) setAvatar(savedAvatar);
  } catch {}

  modeCards.forEach((card) => {
    card.addEventListener('click', () => {
      Sound.play('click');
      state.mode = card.dataset.mode;
      syncLobbyUI();
    });
  });

  selectGroupOpp.addEventListener('change', syncLobbyUI);

  // ---------- AI Logic ----------
  function pickAINumber(role) {
    // role: 'toss' | 'bowl' | 'bat'
    const diff = state.difficulty;
    if (role === 'toss' || diff === 'chill') {
      return Math.floor(Math.random() * 6) + 1;
    }

    if (role === 'bowl') {
      // AI is bowling: wants to MATCH human's batting number to get them OUT
      const recent = state.historyBatNums.slice(-6);
      if (recent.length >= 3 && Math.random() < (diff === 'pro' ? 0.62 : 0.38)) {
        // Pick from recent frequency
        return recent[Math.floor(Math.random() * recent.length)];
      }
      return Math.floor(Math.random() * 6) + 1;
    }

    // AI is batting: wants to AVOID human's bowling number and score high
    const recentBowl = state.historyBowlNums.slice(-5);
    const counts = [0, 0, 0, 0, 0, 0, 0];
    recentBowl.forEach((n) => counts[n]++);
    const candidates = [1, 2, 3, 4, 5, 6].sort((a, b) => counts[a] - counts[b]);
    if (recentBowl.length >= 2 && Math.random() < (diff === 'pro' ? 0.7 : 0.45)) {
      // Prefer less-bowled numbers, biased toward 4-6
      const safe = candidates.slice(0, 3);
      return safe[Math.floor(Math.random() * safe.length)];
    }
    return Math.floor(Math.random() * 6) + 1;
  }

  // ---------- Start Match -> Toss ----------
  function buildSidePlayers(teamName, count) {
    if (count === 1) {
      return [{ name: teamName, runs: 0, balls: 0, out: false }];
    }
    return Array.from({ length: count }, (_, i) => ({
      name: `${teamName} #${i + 1}`,
      runs: 0,
      balls: 0,
      out: false
    }));
  }

  function startMatchSetup() {
    Sound.play('click');
    if (state.mode === 'online') {
      openOnlineLobby();
      return;
    }

    const p1Name = inputP1.value.trim() || (state.mode === 'group' ? 'Team Alpha' : 'Player 1');
    const p2Name = inputP2.value.trim() || (state.mode === 'solo' ? 'Striker AI' : 'Team Beta');

    state.difficulty = selectDiff.value;
    state.teamSize = state.mode === 'group' ? parseInt(selectTeamSize.value, 10) : 1;
    state.groupOpponent = state.mode === 'group' ? selectGroupOpp.value : 'ai';

    const p2IsAI = state.mode === 'solo' || (state.mode === 'group' && state.groupOpponent === 'ai');

    state.sides = [
      { name: p1Name, isAI: false, players: buildSidePlayers(p1Name, state.teamSize) },
      { name: p2Name, isAI: p2IsAI, players: buildSidePlayers(p2Name, state.teamSize) }
    ];

    state.historyBatNums = [];
    state.historyBowlNums = [];
    initToss();
  }

  $('btn-start-match').addEventListener('click', startMatchSetup);

  // ---------- Toss Flow ----------
  const tossCallBtns = document.querySelectorAll('.call-btn');
  const tossNumBtns = document.querySelectorAll('#toss-number-pad .num-btn');

  function initToss() {
    state.toss = { call: 'odd', picks: [null, null], step: 0, winnerIdx: 0 };
    tossCallBtns.forEach((b) => b.classList.toggle('selected', b.dataset.call === 'odd'));

    $('toss-title').textContent = `${state.sides[0].name}: Call Odd or Even`;
    $('toss-subtitle').textContent = 'Pick your call and show a number (1–6) with your hand.';
    $('toss-p1-label').textContent = state.sides[0].name;
    $('toss-p2-label').textContent = state.sides[1].name;

    $('toss-hand-1').innerHTML = renderHandSVG(null);
    $('toss-hand-2').innerHTML = renderHandSVG(null);
    $('toss-num-1').textContent = '?';
    $('toss-num-2').textContent = '?';
    $('toss-sum-badge').textContent = '+';
    $('toss-sum-text').textContent = 'Pick a number';

    $('toss-call-row').classList.remove('hidden');
    $('toss-pad-wrap').classList.remove('hidden');
    $('toss-curtain').classList.add('hidden');
    $('toss-decision').classList.add('hidden');
    $('toss-pad-prompt').textContent = `${state.sides[0].name}, select your toss number (1–6):`;
    tossNumBtns.forEach((b) => (b.disabled = false));

    showScreen('toss');
  }

  tossCallBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.mode === 'online' && state.online.yourIndex !== 0) return;
      Sound.play('click');
      state.toss.call = btn.dataset.call;
      tossCallBtns.forEach((b) => b.classList.toggle('selected', b === btn));
      if (state.mode === 'online') {
        Net.send({ type: 'toss_call', call: state.toss.call });
      }
    });
  });

  function handleTossPick(num) {
    if (state.isAnimating) return;
    if (state.mode === 'online') {
      if (state.online.locked) return;
      Sound.play('click');
      state.online.locked = true;
      tossNumBtns.forEach((b) => (b.disabled = true));
      $('toss-online-status').textContent = `You picked ${num}. Waiting for opponent...`;
      $('toss-online-status').classList.add('locked');
      Net.send({ type: 'toss_pick', num });
      return;
    }

    Sound.play('click');

    if (state.toss.step === 0) {
      state.toss.picks[0] = num;
      if (state.sides[1].isAI) {
        state.toss.picks[1] = pickAINumber('toss');
        resolveToss();
      } else {
        // Group pass & play
        state.toss.step = 1;
        $('toss-call-row').classList.add('hidden');
        $('toss-pad-wrap').classList.add('hidden');
        $('toss-curtain-title').textContent = `Pass to ${state.sides[1].name}`;
        $('toss-curtain-desc').textContent = `${state.sides[0].name} called ${state.toss.call.toUpperCase()} and locked in their number.`;
        $('toss-curtain').classList.remove('hidden');
      }
    } else {
      state.toss.picks[1] = num;
      resolveToss();
    }
  }

  $('btn-toss-ready').addEventListener('click', () => {
    Sound.play('click');
    $('toss-curtain').classList.add('hidden');
    $('toss-pad-wrap').classList.remove('hidden');
    $('toss-pad-prompt').textContent = `${state.sides[1].name}, select your toss number (1–6):`;
  });

  function resolveToss() {
    const [n1, n2] = state.toss.picks;
    const sum = n1 + n2;
    const isEven = sum % 2 === 0;
    const outcome = isEven ? 'even' : 'odd';
    const winnerIdx = outcome === state.toss.call ? 0 : 1;
    state.toss.winnerIdx = winnerIdx;

    animateHandReveal($('toss-hand-1'), n1, 'run-hit');
    animateHandReveal($('toss-hand-2'), n2, 'run-hit');

    $('toss-num-1').textContent = n1;
    $('toss-num-2').textContent = n2;
    $('toss-sum-badge').textContent = sum;
    $('toss-sum-text').textContent = `${sum} is ${outcome.toUpperCase()}`;

    $('toss-call-row').classList.add('hidden');
    $('toss-pad-wrap').classList.add('hidden');
    $('toss-decision').classList.remove('hidden');
    Sound.play('toss');

    const winner = state.sides[winnerIdx];
    $('toss-winner-banner').textContent = `${winner.name} won the toss!`;

    if (winner.isAI) {
      $('toss-decision-prompt').textContent = `${winner.name} is deciding...`;
      $('btn-choose-bat').disabled = true;
      $('btn-choose-bowl').disabled = true;
      setTimeout(() => {
        $('btn-choose-bat').disabled = false;
        $('btn-choose-bowl').disabled = false;
        const aiBatsFirst = Math.random() < 0.55;
        beginMatch(aiBatsFirst ? winnerIdx : 1 - winnerIdx);
      }, 950);
    } else {
      $('toss-decision-prompt').textContent = `${winner.name}, choose whether to Bat first or Bowl first:`;
    }
  }

  tossNumBtns.forEach((btn) => {
    btn.addEventListener('click', () => handleTossPick(parseInt(btn.dataset.num, 10)));
  });

  $('btn-choose-bat').addEventListener('click', () => {
    Sound.play('click');
    if (state.mode === 'online') {
      Net.send({ type: 'toss_decision', choice: 'bat' });
      return;
    }
    beginMatch(state.toss.winnerIdx);
  });

  $('btn-choose-bowl').addEventListener('click', () => {
    Sound.play('click');
    if (state.mode === 'online') {
      Net.send({ type: 'toss_decision', choice: 'bowl' });
      return;
    }
    beginMatch(1 - state.toss.winnerIdx);
  });

  // ---------- Match / Innings Logic ----------
  function createInningsState(batIdx, bowlIdx, target = null) {
    // Reset player stats for fresh innings
    state.sides[batIdx].players.forEach((p) => {
      p.runs = 0;
      p.balls = 0;
      p.out = false;
    });
    return {
      batIdx,
      bowlIdx,
      runs: 0,
      wickets: 0,
      balls: 0,
      maxWickets: state.teamSize,
      batterIdx: 0,
      bowlerIdx: 0,
      target,
      recentBalls: []
    };
  }

  function beginMatch(firstBatIdx) {
    state.inningsIndex = 0;
    state.innings = [
      createInningsState(firstBatIdx, 1 - firstBatIdx, null),
      null
    ];
    setupInningsUI();
    showScreen('arena');
  }

  function currentInn() {
    return state.innings[state.inningsIndex];
  }

  function setupInningsUI() {
    const inn = currentInn();
    const batSide = state.sides[inn.batIdx];
    const bowlSide = state.sides[inn.bowlIdx];

    state.currentPicks = { bat: null, bowl: null };
    state.passStep = 'bat';
    state.isAnimating = false;

    $('arena-hand-1').innerHTML = renderHandSVG(null);
    $('arena-hand-2').innerHTML = renderHandSVG(null);
    $('arena-hand-1').classList.remove('wicket-hit', 'run-hit');
    $('arena-hand-2').classList.remove('wicket-hit', 'run-hit');
    $('arena-num-1').textContent = '—';
    $('arena-num-2').textContent = '—';
    $('arena-outcome').textContent = 'PICK YOUR NUMBER';
    $('arena-outcome').className = 'outcome-pill';
    $('arena-outcome-sub').textContent = 'Different = Runs • Equal = OUT!';

    $('innings-break').classList.add('hidden');
    $('arena-curtain').classList.add('hidden');
    $('arena-pad-wrap').classList.remove('hidden');

    updateScoreboardUI();
    updateArenaTurnPrompt();
  }

  function updateScoreboardUI() {
    const inn = currentInn();
    const batSide = state.sides[inn.batIdx];
    const bowlSide = state.sides[inn.bowlIdx];

    $('sb-bat-team').textContent = batSide.name;
    $('sb-runs').textContent = inn.runs;
    $('sb-wickets').textContent = inn.wickets;
    $('sb-innings-badge').textContent = state.inningsIndex === 0 ? '1st Innings' : '2nd Innings';
    $('sb-balls').textContent = `${inn.balls} ${inn.balls === 1 ? 'ball' : 'balls'}`;

    if (inn.target !== null) {
      const needed = Math.max(0, inn.target - inn.runs);
      const wktsLeft = inn.maxWickets - inn.wickets;
      $('sb-target-label').textContent = `TARGET: ${inn.target}`;
      $('sb-target-value').textContent = needed === 0
        ? 'Target Achieved!'
        : `Need ${needed} ${needed === 1 ? 'run' : 'runs'} (${wktsLeft} wkt${wktsLeft === 1 ? '' : 's'} left)`;
    } else {
      $('sb-target-label').textContent = 'SET THE TARGET';
      $('sb-target-value').textContent = `${batSide.name} batting first`;
    }

    // Recent balls
    const recentEl = $('sb-recent-balls');
    if (inn.recentBalls.length === 0) {
      recentEl.innerHTML = '<span class="ball-empty">Ready to bowl</span>';
    } else {
      recentEl.innerHTML = inn.recentBalls
        .slice(-8)
        .map((b) => {
          const cls = b === 'W' ? 'out' : b === 6 ? 'six' : b === 4 ? 'boundary' : '';
          return `<span class="ball-chip ${cls}">${b}</span>`;
        })
        .join('');
    }

    // Left pane is always Side 0, Right pane is always Side 1
    const s0Batting = inn.batIdx === 0;
    const activeBatPlayer = batSide.players[Math.min(inn.batterIdx, batSide.players.length - 1)];
    const activeBowlPlayer = bowlSide.players[inn.bowlerIdx % bowlSide.players.length];

    $('arena-p1-name').textContent = state.mode === 'group'
      ? (s0Batting ? activeBatPlayer.name : activeBowlPlayer.name)
      : state.sides[0].name;
    $('arena-p1-role').textContent = s0Batting ? 'BATTER' : 'BOWLER';
    $('arena-p1-role').className = `pane-role ${s0Batting ? 'bat' : 'bowl'}`;

    $('arena-p2-name').textContent = state.mode === 'group'
      ? (!s0Batting ? activeBatPlayer.name : activeBowlPlayer.name)
      : state.sides[1].name;
    $('arena-p2-role').textContent = !s0Batting ? 'BATTER' : 'BOWLER';
    $('arena-p2-role').className = `pane-role ${!s0Batting ? 'bat' : 'bowl'}`;

    // Group lineup bar
    if (state.mode === 'group') {
      $('group-lineup-bar').classList.remove('hidden');
      $('lineup-bat-pills').innerHTML = batSide.players
        .map((p, idx) => {
          const cls = p.out ? 'out' : idx === inn.batterIdx ? 'active' : '';
          return `<span class="player-pill ${cls}">${p.name} (${p.runs})</span>`;
        })
        .join('');
      $('lineup-bowler-name').textContent = activeBowlPlayer.name;
    } else {
      $('group-lineup-bar').classList.add('hidden');
    }
  }

  function updateArenaTurnPrompt() {
    const inn = currentInn();
    const batSide = state.sides[inn.batIdx];
    const bowlSide = state.sides[inn.bowlIdx];

    if (state.mode === 'online') {
      const yourRole = inn.batIdx === state.online.yourIndex ? 'BATTER' : 'BOWLER';
      $('arena-pad-prompt').textContent = `You are ${yourRole} — Pick 1 to 6 (or press keys 1–6):`;
      return;
    }

    const bothHuman = !batSide.isAI && !bowlSide.isAI;

    if (!bothHuman) {
      const humanSide = batSide.isAI ? bowlSide : batSide;
      const roleWord = batSide.isAI ? 'Bowl' : 'Bat';
      $('arena-pad-prompt').textContent = `${humanSide.name} (${roleWord}) — Choose 1 to 6 (or press keys 1–6):`;
    } else {
      const actor = state.passStep === 'bat' ? batSide.players[inn.batterIdx].name : bowlSide.players[inn.bowlerIdx % bowlSide.players.length].name;
      const roleWord = state.passStep === 'bat' ? 'BAT' : 'BOWL';
      $('arena-pad-prompt').textContent = `${actor} (${roleWord}) — Pick secretly (1–6):`;
    }
  }

  const arenaNumBtns = document.querySelectorAll('#arena-number-pad .num-btn');

  function handleArenaPick(num) {
    if (state.isAnimating) return;
    if (!$('innings-break').classList.contains('hidden')) return;
    if (!$('arena-curtain').classList.contains('hidden')) return;

    if (state.mode === 'online') {
      if (state.online.locked) return;
      Sound.play('click');
      state.online.locked = true;
      arenaNumBtns.forEach((b) => (b.disabled = true));
      $('arena-online-status').textContent = `Locked in ${num} • Waiting for opponent...`;
      $('arena-online-status').classList.add('locked');
      Net.send({ type: 'play_pick', num });
      return;
    }

    const inn = currentInn();
    const batSide = state.sides[inn.batIdx];
    const bowlSide = state.sides[inn.bowlIdx];
    const bothHuman = !batSide.isAI && !bowlSide.isAI;

    Sound.play('click');

    if (!bothHuman) {
      // 1 human side vs AI
      if (batSide.isAI) {
        state.currentPicks.bowl = num;
        state.currentPicks.bat = pickAINumber('bat');
      } else {
        state.currentPicks.bat = num;
        state.currentPicks.bowl = pickAINumber('bowl');
      }
      resolveBall();
    } else {
      // Pass & Play (Group mode)
      if (state.passStep === 'bat') {
        state.currentPicks.bat = num;
        state.passStep = 'bowl';
        $('arena-pad-wrap').classList.add('hidden');
        const bowlerName = bowlSide.players[inn.bowlerIdx % bowlSide.players.length].name;
        const batterName = batSide.players[inn.batterIdx].name;
        $('arena-curtain-title').textContent = `Pass to ${bowlerName} (Bowler)`;
        $('arena-curtain-desc').textContent = `${batterName} has locked in their shot. Don't peek!`;
        $('arena-curtain').classList.remove('hidden');
      } else {
        state.currentPicks.bowl = num;
        resolveBall();
      }
    }
  }

  $('btn-arena-ready').addEventListener('click', () => {
    Sound.play('click');
    $('arena-curtain').classList.add('hidden');
    $('arena-pad-wrap').classList.remove('hidden');
    updateArenaTurnPrompt();
  });

  arenaNumBtns.forEach((btn) => {
    btn.addEventListener('click', () => handleArenaPick(parseInt(btn.dataset.num, 10)));
  });

  function resolveBall() {
    state.isAnimating = true;
    const inn = currentInn();
    const batNum = state.currentPicks.bat;
    const bowlNum = state.currentPicks.bowl;

    state.historyBatNums.push(batNum);
    state.historyBowlNums.push(bowlNum);

    const side0Num = inn.batIdx === 0 ? batNum : bowlNum;
    const side1Num = inn.batIdx === 1 ? batNum : bowlNum;

    const hand1 = $('arena-hand-1');
    const hand2 = $('arena-hand-2');

    $('arena-num-1').textContent = side0Num;
    $('arena-num-2').textContent = side1Num;

    const batSide = state.sides[inn.batIdx];
    const batter = batSide.players[inn.batterIdx];
    inn.balls += 1;
    batter.balls += 1;

    const isOut = batNum === bowlNum;

    if (isOut) {
      inn.wickets += 1;
      batter.out = true;
      inn.recentBalls.push('W');

      animateHandReveal(hand1, side0Num, 'hand-shake wicket-hit');
      animateHandReveal(hand2, side1Num, 'hand-shake wicket-hit');
      $('arena-outcome').textContent = 'OUT!';
      $('arena-outcome').className = 'outcome-pill out';
      $('arena-outcome-sub').textContent = `Both showed ${batNum}! ${batter.name} departs (${batter.runs} off ${batter.balls})`;
      Sound.play('out');

      if (inn.wickets < inn.maxWickets) {
        inn.batterIdx += 1;
      }
    } else {
      inn.runs += batNum;
      batter.runs += batNum;
      inn.recentBalls.push(batNum);

      const hitCls = batNum === 6 ? 'six-hit' : 'run-hit';
      animateHandReveal(hand1, side0Num, hitCls);
      animateHandReveal(hand2, side1Num, hitCls);
      $('arena-outcome').textContent = batNum === 6 ? 'SIX! +6 RUNS' : batNum === 4 ? 'FOUR! +4 RUNS' : `+${batNum} ${batNum === 1 ? 'RUN' : 'RUNS'}`;
      $('arena-outcome').className = `outcome-pill ${batNum === 6 ? 'six' : 'runs'}`;
      $('arena-outcome-sub').textContent = `${batter.name} (${batNum}) vs Bowler (${bowlNum})`;
      Sound.play(batNum >= 4 ? 'boundary' : 'run');
    }

    // Rotate bowler every 6 balls in group mode
    if (state.mode === 'group' && inn.balls % 6 === 0) {
      inn.bowlerIdx += 1;
    }

    updateScoreboardUI();

    setTimeout(() => {
      hand1.classList.remove('hand-pop', 'hand-shake');
      hand2.classList.remove('hand-pop', 'hand-shake');
      state.isAnimating = false;

      // Check innings/match end conditions
      const allOut = inn.wickets >= inn.maxWickets;
      const chased = inn.target !== null && inn.runs >= inn.target;

      if (chased || (state.inningsIndex === 1 && allOut)) {
        finishMatch();
      } else if (state.inningsIndex === 0 && allOut) {
        showInningsBreak();
      } else {
        // Continue current innings
        state.passStep = 'bat';
        state.currentPicks = { bat: null, bowl: null };
        updateArenaTurnPrompt();
      }
    }, 620);
  }

  function showInningsBreak() {
    const inn1 = state.innings[0];
    const target = inn1.runs + 1;
    const chaser = state.sides[inn1.bowlIdx];

    $('arena-pad-wrap').classList.add('hidden');
    $('arena-curtain').classList.add('hidden');
    $('break-title').textContent = `Target Set: ${target} Runs`;
    $('break-desc').textContent = `${state.sides[inn1.batIdx].name} scored ${inn1.runs}/${inn1.wickets}. ${chaser.name} needs ${target} to win!`;
    $('innings-break').classList.remove('hidden');
  }

  $('btn-start-second-innings').addEventListener('click', () => {
    Sound.play('click');
    if (state.mode === 'online') {
      Net.send({ type: 'start_second_innings' });
      return;
    }
    const inn1 = state.innings[0];
    state.inningsIndex = 1;
    state.innings[1] = createInningsState(inn1.bowlIdx, inn1.batIdx, inn1.runs + 1);
    setupInningsUI();
  });

  // ---------- Match Result ----------
  function finishMatch() {
    const inn1 = state.innings[0];
    const inn2 = state.innings[1];
    const team1 = state.sides[inn1.batIdx];
    const team2 = state.sides[inn2.batIdx];

    let title = '';
    let subtitle = '';
    let trophy = '🏆';

    if (inn2.runs >= inn1.runs + 1) {
      const wktsLeft = inn2.maxWickets - inn2.wickets;
      title = `${team2.name} Wins!`;
      subtitle = `Chased ${inn1.runs + 1} with ${wktsLeft} ${wktsLeft === 1 ? 'wicket' : 'wickets'} in hand`;
    } else if (inn1.runs > inn2.runs) {
      const margin = inn1.runs - inn2.runs;
      title = `${team1.name} Wins!`;
      subtitle = `Won by ${margin} ${margin === 1 ? 'run' : 'runs'}`;
    } else {
      trophy = '🤝';
      title = 'Match Tied!';
      subtitle = `Both sides finished level on ${inn1.runs} runs`;
    }

    $('result-trophy').textContent = trophy;
    $('result-title').textContent = title;
    $('result-subtitle').textContent = subtitle;
    $('btn-play-again').textContent = 'Rematch';
    $('btn-play-again').disabled = false;

    const renderSummary = (idx, inn, side) => {
      $(`sum-${idx}-team`).textContent = side.name;
      $(`sum-${idx}-score`).textContent = `${inn.runs} / ${inn.wickets}`;
      const sr = inn.balls > 0 ? ((inn.runs / inn.balls) * 100).toFixed(1) : '0.0';
      $(`sum-${idx}-meta`).textContent = `${inn.balls} balls • SR ${sr}`;
      if (state.mode === 'online') {
        $(`sum-${idx}-players`).innerHTML = `<div class="inn-player-row"><span>${side.name}</span><strong>${inn.runs} (${inn.balls})</strong></div>`;
      } else {
        $(`sum-${idx}-players`).innerHTML = side.players
          .map((p) => `<div class="inn-player-row"><span>${p.name}${p.out ? '' : '*'}</span><strong>${p.runs} (${p.balls})</strong></div>`)
          .join('');
      }
    };

    renderSummary(1, inn1, team1);
    renderSummary(2, inn2, team2);

    Sound.play('win');
    showScreen('result');
  }

  $('btn-play-again').addEventListener('click', () => {
    Sound.play('click');
    if (state.mode === 'online') {
      $('btn-play-again').disabled = true;
      $('btn-play-again').textContent = 'Waiting for Opponent...';
      Net.send({ type: 'rematch' });
      return;
    }
    startMatchSetup();
  });

  $('btn-change-mode').addEventListener('click', () => {
    Sound.play('click');
    if (state.mode === 'online') Net.send({ type: 'leave_room' });
    showScreen('home');
  });

  // ---------- Global Controls (Home, Sound, Rules, Keyboard) ----------
  $('btn-home').addEventListener('click', () => {
    Sound.play('click');
    if (state.mode === 'online') Net.send({ type: 'leave_room' });
    showScreen('home');
  });

  // ---------- Online PeerJS Client (P2P WebRTC) ----------
  const PEER_PREFIX = 'odd-even-duel-';
  const PEER_OPTIONS = {
    host: '0.peerjs.com',
    port: 443,
    secure: true,
    debug: 1,
    config: {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
        { urls: 'stun:stun2.l.google.com:19302' }
      ]
    }
  };

  function genRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 4; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    return code;
  }

  function setLobbyBusy(busy) {
    $('btn-create-room').disabled = busy;
    $('btn-join-code').disabled = busy;
  }

  const Net = {
    peer: null,
    conn: null,
    isHost: false,
    room: null,
    connectTimer: null,

    clearConnectTimer() {
      if (this.connectTimer) {
        clearTimeout(this.connectTimer);
        this.connectTimer = null;
      }
    },

    ensurePeerLib() {
      if (typeof window.Peer !== 'function') {
        this.setConnState('offline', 'PeerJS failed to load');
        showOnlineError('Could not load PeerJS library. Check your internet connection and reload.');
        return false;
      }
      return true;
    },

    destroy() {
      this.clearConnectTimer();
      setLobbyBusy(false);
      if (this.conn) {
        try { this.conn.close(); } catch { }
        this.conn = null;
      }
      if (this.peer) {
        try { this.peer.destroy(); } catch { }
        this.peer = null;
      }
      this.isHost = false;
      this.room = null;
    },

    createRoom(myName) {
      if (!this.ensurePeerLib()) return;
      this.destroy();
      this.isHost = true;
      setLobbyBusy(true);

      const code = genRoomCode();
      state.online.roomCode = code;
      this.setConnState('connecting', 'Creating room...');

      this.connectTimer = setTimeout(() => {
        if (this.peer && !this.peer.open) {
          this.destroy();
          this.setConnState('offline', 'Signaling Timeout');
          showOnlineError('Could not reach PeerJS server (0.peerjs.com). Check your internet/firewall and try again.');
        }
      }, 10000);

      const peer = new window.Peer(PEER_PREFIX + code, PEER_OPTIONS);
      this.peer = peer;

      peer.on('open', () => {
        this.clearConnectTimer();
        setLobbyBusy(false);
        this.setConnState('connected', 'Ready • Waiting');
        clearOnlineError();
        $('online-controls').classList.add('hidden');
        $('online-waiting-box').classList.remove('hidden');
        $('waiting-room-code').textContent = code;
        $('waiting-room-status').textContent = 'Waiting for another player to join...';
      });

      peer.on('connection', (conn) => {
        if (this.conn) {
          conn.close();
          return;
        }
        this.conn = conn;
        this.bindConnEvents(conn, myName);
      });

      peer.on('disconnected', () => {
        if (this.peer && !this.peer.destroyed) {
          try { this.peer.reconnect(); } catch { }
        }
      });

      peer.on('error', (err) => {
        this.clearConnectTimer();
        setLobbyBusy(false);
        if (err && err.type === 'unavailable-id') {
          this.createRoom(myName);
          return;
        }
        this.setConnState('offline', 'Connection Error');
        showOnlineError(`PeerJS error: ${err?.message || err?.type || 'Unable to create room'}`);
      });
    },

    joinRoom(code, myName) {
      if (!this.ensurePeerLib()) return;
      const cleanCode = String(code || '').trim().toUpperCase();
      if (!cleanCode) {
        showOnlineError('Please enter a 4-character Room Code.');
        return;
      }

      this.destroy();
      this.isHost = false;
      setLobbyBusy(true);
      state.online.roomCode = cleanCode;
      this.setConnState('connecting', `Joining ${cleanCode}...`);

      this.connectTimer = setTimeout(() => {
        if (!this.conn || !this.conn.open) {
          this.destroy();
          this.setConnState('offline', 'Connection Timeout');
          showOnlineError(`Timed out joining room "${cleanCode}". Make sure the host is online and the code is correct.`);
        }
      }, 10000);

      const peer = new window.Peer(PEER_OPTIONS);
      this.peer = peer;

      peer.on('open', () => {
        const conn = peer.connect(PEER_PREFIX + cleanCode, { reliable: true });
        this.conn = conn;
        this.bindConnEvents(conn, myName);
      });

      peer.on('disconnected', () => {
        if (this.peer && !this.peer.destroyed) {
          try { this.peer.reconnect(); } catch { }
        }
      });

      peer.on('error', (err) => {
        this.clearConnectTimer();
        setLobbyBusy(false);
        this.setConnState('offline', 'Connection Error');
        if (err && err.type === 'peer-unavailable') {
          showOnlineError(`Room "${cleanCode}" not found or host is offline.`);
        } else {
          showOnlineError(`PeerJS error: ${err?.message || err?.type || 'Unable to join room'}`);
        }
      });
    },

    bindConnEvents(conn, myName) {
      conn.on('open', () => {
        this.clearConnectTimer();
        setLobbyBusy(false);
        this.setConnState('connected', `Connected • Room ${state.online.roomCode}`);
        clearOnlineError();
        if (!this.isHost) {
          conn.send({ type: 'hello', name: myName });
        }
      });

      conn.on('data', (msg) => {
        if (!msg || typeof msg.type !== 'string') return;
        if (this.isHost) {
          this.handleHostIncoming(msg, myName);
        } else {
          handleServerMessage(msg);
        }
      });

      conn.on('close', () => {
        this.clearConnectTimer();
        setLobbyBusy(false);
        this.conn = null;
        if (state.mode === 'online' && state.online.roomCode) {
          handleServerMessage({ type: 'opponent_left', message: 'Opponent disconnected from the match.' });
        }
      });

      conn.on('error', () => {
        this.clearConnectTimer();
        setLobbyBusy(false);
        showOnlineError('Peer-to-peer connection lost.');
      });
    },

    emitBoth(builder) {
      const m0 = typeof builder === 'function' ? builder(0) : builder;
      const m1 = typeof builder === 'function' ? builder(1) : builder;
      handleServerMessage(m0);
      if (this.conn && this.conn.open) {
        this.conn.send(m1);
      }
    },

    emitPlayer(idx, msg) {
      if (idx === 0) {
        handleServerMessage(msg);
      } else if (this.conn && this.conn.open) {
        this.conn.send(msg);
      }
    },

    startHostToss() {
      const r = this.room;
      r.phase = 'toss';
      r.toss = { call: 'odd', picks: [null, null], winnerIdx: null };
      r.inningsIndex = 0;
      r.innings = [null, null];
      r.picks = [null, null];
      r.rematchVotes = new Set();

      this.emitBoth((idx) => ({
        type: 'toss_start',
        roomCode: r.code,
        yourIndex: idx,
        players: r.players,
        call: r.toss.call
      }));
    },

    handleHostIncoming(msg, hostName) {
      if (msg.type === 'hello') {
        const guestName = String(msg.name || 'Player 2').trim().slice(0, 18) || 'Player 2';
        this.room = {
          code: state.online.roomCode,
          players: [hostName, guestName],
          phase: 'toss',
          toss: null,
          inningsIndex: 0,
          innings: [null, null],
          picks: [null, null],
          rematchVotes: new Set()
        };
        this.startHostToss();
        return;
      }
      this.processRoomAction(1, msg);
    },

    send(obj) {
      if (!obj || typeof obj.type !== 'string') return;
      if (obj.type === 'leave_room') {
        this.destroy();
        state.online.roomCode = null;
        return;
      }
      if (this.isHost) {
        this.processRoomAction(0, obj);
      } else if (this.conn && this.conn.open) {
        this.conn.send(obj);
      }
    },

    processRoomAction(playerIdx, msg) {
      const r = this.room;
      if (!r) return;

      if (msg.type === 'toss_call' && r.phase === 'toss' && playerIdx === 0) {
        if (msg.call === 'odd' || msg.call === 'even') {
          r.toss.call = msg.call;
          this.emitBoth({ type: 'toss_call_update', call: r.toss.call });
        }
        return;
      }

      if (msg.type === 'toss_pick' && r.phase === 'toss') {
        const num = Number(msg.num);
        if (!Number.isInteger(num) || num < 1 || num > 6) return;
        if (r.toss.picks[playerIdx] !== null) return;

        r.toss.picks[playerIdx] = num;

        if (r.toss.picks[0] !== null && r.toss.picks[1] !== null) {
          const [n1, n2] = r.toss.picks;
          const sum = n1 + n2;
          const outcome = sum % 2 === 0 ? 'even' : 'odd';
          const winnerIdx = outcome === r.toss.call ? 0 : 1;
          r.toss.winnerIdx = winnerIdx;
          r.phase = 'toss_decision';

          this.emitBoth({
            type: 'toss_result',
            picks: [n1, n2],
            sum,
            outcome,
            winnerIdx
          });
        } else {
          this.emitPlayer(1 - playerIdx, { type: 'opponent_locked', phase: 'toss' });
        }
        return;
      }

      if (msg.type === 'toss_decision' && r.phase === 'toss_decision' && playerIdx === r.toss.winnerIdx) {
        const choice = msg.choice === 'bowl' ? 'bowl' : 'bat';
        const firstBatIdx = choice === 'bat' ? playerIdx : 1 - playerIdx;

        r.phase = 'playing';
        r.inningsIndex = 0;
        r.innings = [
          { batIdx: firstBatIdx, bowlIdx: 1 - firstBatIdx, runs: 0, wickets: 0, balls: 0, target: null, recentBalls: [] },
          null
        ];
        r.picks = [null, null];

        this.emitBoth({
          type: 'match_start',
          inningsIndex: 0,
          innings: r.innings[0]
        });
        return;
      }

      if (msg.type === 'play_pick' && r.phase === 'playing') {
        const num = Number(msg.num);
        if (!Number.isInteger(num) || num < 1 || num > 6) return;
        if (r.picks[playerIdx] !== null) return;

        r.picks[playerIdx] = num;

        if (r.picks[0] !== null && r.picks[1] !== null) {
          const inn = r.innings[r.inningsIndex];
          const batNum = r.picks[inn.batIdx];
          const bowlNum = r.picks[inn.bowlIdx];
          const isOut = batNum === bowlNum;

          inn.balls += 1;
          if (isOut) {
            inn.wickets += 1;
            inn.recentBalls.push('W');
          } else {
            inn.runs += batNum;
            inn.recentBalls.push(batNum);
          }

          const picksSnapshot = [...r.picks];
          r.picks = [null, null];

          const chased = inn.target !== null && inn.runs >= inn.target;
          const allOut = inn.wickets >= 1;

          let nextState = 'continue';
          if (chased || (r.inningsIndex === 1 && allOut)) {
            nextState = 'match_end';
            r.phase = 'ended';
          } else if (r.inningsIndex === 0 && allOut) {
            nextState = 'innings_break';
            r.phase = 'innings_break';
          }

          this.emitBoth({
            type: 'ball_result',
            picks: picksSnapshot,
            batNum,
            bowlNum,
            isOut,
            inningsIndex: r.inningsIndex,
            innings: inn,
            allInnings: r.innings,
            nextState
          });
        } else {
          this.emitPlayer(1 - playerIdx, { type: 'opponent_locked', phase: 'playing' });
        }
        return;
      }

      if (msg.type === 'start_second_innings' && r.phase === 'innings_break') {
        const inn1 = r.innings[0];
        r.inningsIndex = 1;
        r.innings[1] = {
          batIdx: inn1.bowlIdx,
          bowlIdx: inn1.batIdx,
          runs: 0,
          wickets: 0,
          balls: 0,
          target: inn1.runs + 1,
          recentBalls: []
        };
        r.picks = [null, null];
        r.phase = 'playing';

        this.emitBoth({
          type: 'second_innings_start',
          inningsIndex: 1,
          innings: r.innings[1]
        });
        return;
      }

      if (msg.type === 'rematch' && r.phase === 'ended') {
        r.rematchVotes.add(playerIdx);
        if (r.rematchVotes.size === 2) {
          this.startHostToss();
        } else {
          this.emitPlayer(1 - playerIdx, { type: 'rematch_requested', by: r.players[playerIdx] });
          this.emitPlayer(playerIdx, { type: 'rematch_waiting' });
        }
      }
    },

    setConnState(status, text) {
      const badge = $('online-conn-badge');
      badge.className = `conn-badge ${status}`;
      $('online-conn-text').textContent = text;
    }
  };

  function showOnlineError(msg) {
    const el = $('online-error');
    el.textContent = msg;
    el.classList.remove('hidden');
  }

  function clearOnlineError() {
    $('online-error').classList.add('hidden');
  }

  function openOnlineLobby() {
    clearOnlineError();
    $('online-waiting-box').classList.add('hidden');
    $('online-controls').classList.remove('hidden');
    $('toss-online-status').classList.add('hidden');
    $('arena-online-status').classList.add('hidden');
    Net.setConnState(
      typeof window.Peer === 'function' ? 'connected' : 'offline',
      typeof window.Peer === 'function' ? 'Ready' : 'Unavailable'
    );
    showScreen('online');
  }

  function handleServerMessage(msg) {
    if (msg.type === 'connected') {
      Net.setConnState('connected', 'Connected');
      return;
    }

    if (msg.type === 'lobby_update') {
      Net.setConnState('connected', `Connected • ${msg.onlineCount} Online`);
      const list = $('open-rooms-list');
      $('open-rooms-count').textContent = `${msg.openRooms.length} available`;
      if (msg.openRooms.length === 0) {
        list.innerHTML = '<div class="empty-rooms">No open rooms yet — create one or click Quick Match!</div>';
      } else {
        list.innerHTML = msg.openRooms
          .map(
            (r) => `
            <div class="room-row">
              <div class="room-row-info">
                <span class="room-code-pill">${r.code}</span>
                <strong>${r.hostName}</strong>
              </div>
              <button class="btn-primary join-open-btn" data-code="${r.code}" type="button">Join</button>
            </div>`
          )
          .join('');
        list.querySelectorAll('.join-open-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            Sound.play('click');
            clearOnlineError();
            Net.send({ type: 'join_room', roomCode: btn.dataset.code, name: inputP1.value.trim() || 'Player' });
          });
        });
      }
      return;
    }

    if (msg.type === 'room_created') {
      clearOnlineError();
      state.online.roomCode = msg.roomCode;
      $('online-controls').classList.add('hidden');
      $('online-waiting-box').classList.remove('hidden');
      $('waiting-room-code').textContent = msg.roomCode;
      return;
    }

    if (msg.type === 'error_msg') {
      showOnlineError(msg.message);
      return;
    }

    if (msg.type === 'opponent_left') {
      state.online.roomCode = null;
      $('toss-online-status').classList.add('hidden');
      $('arena-online-status').classList.add('hidden');
      openOnlineLobby();
      showOnlineError(msg.message || 'Opponent disconnected.');
      return;
    }

    if (msg.type === 'toss_start') {
      state.online.roomCode = msg.roomCode;
      state.online.yourIndex = msg.yourIndex;
      state.online.locked = false;
      state.teamSize = 1;
      state.sides = [
        { name: msg.players[0], isAI: false, players: buildSidePlayers(msg.players[0], 1) },
        { name: msg.players[1], isAI: false, players: buildSidePlayers(msg.players[1], 1) }
      ];

      state.toss = { call: msg.call || 'odd', picks: [null, null], step: 0, winnerIdx: 0 };
      tossCallBtns.forEach((b) => {
        b.classList.toggle('selected', b.dataset.call === state.toss.call);
        b.disabled = state.online.yourIndex !== 0;
      });

      $('toss-title').textContent = state.online.yourIndex === 0
        ? `${state.sides[0].name}: Call Odd or Even`
        : `${state.sides[0].name} is calling Odd or Even`;
      $('toss-subtitle').textContent = `Room ${msg.roomCode} • Both players pick a number (1–6) simultaneously.`;
      $('toss-p1-label').textContent = state.sides[0].name + (state.online.yourIndex === 0 ? ' (You)' : '');
      $('toss-p2-label').textContent = state.sides[1].name + (state.online.yourIndex === 1 ? ' (You)' : '');

      $('toss-hand-1').innerHTML = renderHandSVG(null);
      $('toss-hand-2').innerHTML = renderHandSVG(null);
      $('toss-num-1').textContent = '?';
      $('toss-num-2').textContent = '?';
      $('toss-sum-badge').textContent = '+';
      $('toss-sum-text').textContent = 'Live Toss';

      $('toss-call-row').classList.remove('hidden');
      $('toss-pad-wrap').classList.remove('hidden');
      $('toss-curtain').classList.add('hidden');
      $('toss-decision').classList.add('hidden');
      $('toss-pad-prompt').textContent = 'Pick your toss number (1–6):';
      tossNumBtns.forEach((b) => (b.disabled = false));

      $('toss-online-status').textContent = `Room ${msg.roomCode} • Waiting for both picks`;
      $('toss-online-status').className = 'live-status-pill';
      $('toss-online-status').classList.remove('hidden');

      showScreen('toss');
      return;
    }

    if (msg.type === 'toss_call_update') {
      state.toss.call = msg.call;
      tossCallBtns.forEach((b) => b.classList.toggle('selected', b.dataset.call === msg.call));
      return;
    }

    if (msg.type === 'opponent_locked') {
      if (msg.phase === 'toss') {
        $('toss-online-status').textContent = 'Opponent locked in! Pick your number.';
        $('toss-online-status').classList.add('locked');
      } else {
        $('arena-online-status').textContent = 'Opponent locked in! Pick your number.';
        $('arena-online-status').classList.add('locked');
      }
      return;
    }

    if (msg.type === 'toss_result') {
      state.online.locked = false;
      tossCallBtns.forEach((b) => (b.disabled = false));
      const [n1, n2] = msg.picks;
      state.toss.winnerIdx = msg.winnerIdx;

      animateHandReveal($('toss-hand-1'), n1, 'run-hit');
      animateHandReveal($('toss-hand-2'), n2, 'run-hit');

      $('toss-num-1').textContent = n1;
      $('toss-num-2').textContent = n2;
      $('toss-sum-badge').textContent = msg.sum;
      $('toss-sum-text').textContent = `${msg.sum} is ${msg.outcome.toUpperCase()}`;

      $('toss-call-row').classList.add('hidden');
      $('toss-pad-wrap').classList.add('hidden');
      $('toss-online-status').classList.add('hidden');
      $('toss-decision').classList.remove('hidden');
      Sound.play('toss');

      const winner = state.sides[msg.winnerIdx];
      const isMe = msg.winnerIdx === state.online.yourIndex;
      $('toss-winner-banner').textContent = isMe ? 'You won the toss!' : `${winner.name} won the toss!`;
      $('toss-decision-prompt').textContent = isMe
        ? 'Choose whether to Bat first or Bowl first:'
        : `Waiting for ${winner.name} to choose Bat or Bowl...`;
      $('btn-choose-bat').disabled = !isMe;
      $('btn-choose-bowl').disabled = !isMe;
      return;
    }

    if (msg.type === 'match_start' || msg.type === 'second_innings_start') {
      $('btn-choose-bat').disabled = false;
      $('btn-choose-bowl').disabled = false;
      state.inningsIndex = msg.inningsIndex;
      state.innings[msg.inningsIndex] = { ...msg.innings, maxWickets: 1, batterIdx: 0, bowlerIdx: 0 };
      state.online.locked = false;
      arenaNumBtns.forEach((b) => (b.disabled = false));
      $('arena-online-status').textContent = `Room ${state.online.roomCode} • Both players picking`;
      $('arena-online-status').className = 'live-status-pill';
      $('arena-online-status').classList.remove('hidden');
      setupInningsUI();
      showScreen('arena');
      return;
    }

    if (msg.type === 'ball_result') {
      state.online.locked = false;
      const inn = { ...msg.innings, maxWickets: 1, batterIdx: 0, bowlerIdx: 0 };
      state.innings[msg.inningsIndex] = inn;
      if (msg.allInnings) {
        msg.allInnings.forEach((item, i) => {
          if (item) state.innings[i] = { ...item, maxWickets: 1, batterIdx: 0, bowlerIdx: 0 };
        });
      }

      const [side0Num, side1Num] = msg.picks;
      const hand1 = $('arena-hand-1');
      const hand2 = $('arena-hand-2');

      $('arena-num-1').textContent = side0Num;
      $('arena-num-2').textContent = side1Num;

      if (msg.isOut) {
        animateHandReveal(hand1, side0Num, 'hand-shake wicket-hit');
        animateHandReveal(hand2, side1Num, 'hand-shake wicket-hit');
        $('arena-outcome').textContent = 'OUT!';
        $('arena-outcome').className = 'outcome-pill out';
        $('arena-outcome-sub').textContent = `Both showed ${msg.batNum}!`;
        Sound.play('out');
      } else {
        const r = msg.batNum;
        const hitCls = r === 6 ? 'six-hit' : 'run-hit';
        animateHandReveal(hand1, side0Num, hitCls);
        animateHandReveal(hand2, side1Num, hitCls);
        $('arena-outcome').textContent = r === 6 ? 'SIX! +6 RUNS' : r === 4 ? 'FOUR! +4 RUNS' : `+${r} ${r === 1 ? 'RUN' : 'RUNS'}`;
        $('arena-outcome').className = `outcome-pill ${r === 6 ? 'six' : 'runs'}`;
        $('arena-outcome-sub').textContent = `Batter (${msg.batNum}) vs Bowler (${msg.bowlNum})`;
        Sound.play(r >= 4 ? 'boundary' : 'run');
      }

      updateScoreboardUI();

      setTimeout(() => {
        hand1.classList.remove('hand-pop', 'hand-shake');
        hand2.classList.remove('hand-pop', 'hand-shake');
        arenaNumBtns.forEach((b) => (b.disabled = false));
        $('arena-online-status').textContent = `Room ${state.online.roomCode} • Both players picking`;
        $('arena-online-status').className = 'live-status-pill';

        if (msg.nextState === 'match_end') {
          finishMatch();
        } else if (msg.nextState === 'innings_break') {
          showInningsBreak();
        } else {
          updateArenaTurnPrompt();
        }
      }, 620);
      return;
    }

    if (msg.type === 'rematch_requested') {
      $('btn-play-again').textContent = `Accept Rematch (${msg.by})`;
      return;
    }

    if (msg.type === 'rematch_waiting') {
      $('btn-play-again').disabled = true;
      $('btn-play-again').textContent = 'Waiting for Opponent...';
    }
  }

  // Online Lobby Button Listeners
  $('btn-create-room').addEventListener('click', () => {
    Sound.play('click');
    clearOnlineError();
    Net.createRoom(inputP1.value.trim() || 'Player 1');
  });

  $('btn-join-code').addEventListener('click', () => {
    Sound.play('click');
    clearOnlineError();
    const code = $('input-room-code').value.trim().toUpperCase();
    Net.joinRoom(code, inputP1.value.trim() || 'Player 2');
  });

  $('input-room-code').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      $('btn-join-code').click();
    }
  });

  $('btn-copy-code').addEventListener('click', () => {
    const code = $('waiting-room-code').textContent;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => { });
    }
    $('btn-copy-code').textContent = 'Copied!';
    setTimeout(() => ($('btn-copy-code').textContent = 'Copy Code'), 1500);
  });

  $('btn-copy-link').addEventListener('click', () => {
    const code = $('waiting-room-code').textContent;
    const url = new URL(window.location.href);
    url.searchParams.set('join', code);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url.toString()).catch(() => { });
    }
    $('btn-copy-link').textContent = 'Link Copied!';
    setTimeout(() => ($('btn-copy-link').textContent = 'Copy Invite Link'), 1500);
  });

  $('btn-cancel-room').addEventListener('click', () => {
    Sound.play('click');
    Net.send({ type: 'leave_room' });
    openOnlineLobby();
  });

  $('btn-online-back').addEventListener('click', () => {
    Sound.play('click');
    Net.send({ type: 'leave_room' });
    showScreen('home');
  });

  $('btn-sound').addEventListener('click', () => {
    Sound.enabled = !Sound.enabled;
    $('sound-icon').textContent = Sound.enabled ? '🔊' : '🔇';
    $('btn-sound').setAttribute('aria-pressed', String(Sound.enabled));
    if (Sound.enabled) Sound.play('click');
  });

  const rulesModal = $('rules-modal');
  $('btn-rules').addEventListener('click', () => {
    Sound.play('click');
    rulesModal.classList.remove('hidden');
  });
  $('btn-close-rules').addEventListener('click', () => rulesModal.classList.add('hidden'));
  $('rules-backdrop').addEventListener('click', () => rulesModal.classList.add('hidden'));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !rulesModal.classList.contains('hidden')) {
      rulesModal.classList.add('hidden');
      return;
    }

    if (e.key >= '1' && e.key <= '6') {
      const num = parseInt(e.key, 10);
      if (screens.toss.classList.contains('active') && !$('toss-pad-wrap').classList.contains('hidden')) {
        handleTossPick(num);
      } else if (screens.arena.classList.contains('active') && !$('arena-pad-wrap').classList.contains('hidden')) {
        handleArenaPick(num);
      }
    }
  });

  // Initial sync & ?join=CODE invite link handling
  syncLobbyUI();
  const joinParam = new URLSearchParams(window.location.search).get('join');
  if (joinParam) {
    state.mode = 'online';
    syncLobbyUI();
    $('input-room-code').value = joinParam.trim().toUpperCase();
    openOnlineLobby();
  }
})();
