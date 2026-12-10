const groups = [
  ["Gambe e glutei", [
    [["Squat alla sedia", "Squat poco profondi", "Sollevamenti sui polpacci", "Mini squat con tenuta", "Passo indietro alternato"], ["Squat controllati", "Affondi indietro", "Squat con pausa", "Affondo statico", "Squat e salita sulle punte"], ["Squat con doppio impulso", "Affondi indietro con pausa", "Affondo con doppio impulso", "Squat e affondo indietro", "Affondo e ginocchio alto"]],
    [["Glute bridge", "Good morning", "Ponte basso", "Tenuta del ponte basso", "Inclinazione breve del busto"], ["Ponte glutei con pausa", "Glute bridge alternato", "Ponte con impulsi", "Ponte in tenuta", "Inclinazione con pausa"], ["Glute bridge a una gamba", "Ponte a una gamba con pausa", "Ponte monopodalico in tenuta", "Ponte monopodalico con impulsi", "Marcia in ponte con tenuta"]]
  ]],
  ["Petto, spalle e tricipiti", [
    [["Wall push-up", "Wall push-up con piedi più lontani", "Spinta isometrica al muro", "Piegamento breve al muro", "Tenuta al muro a gomiti piegati"], ["Push-up inclinati su piano stabile", "Push-up sulle ginocchia", "Piegamento inclinato con pausa", "Piegamento lento sulle ginocchia", "Tenuta inclinata a gomiti piegati"], ["Piegamenti a terra", "Piegamenti a terra con pausa", "Piegamento con impulso", "Piegamento e tocco spalla", "Tenuta bassa in piegamento"]],
    [["Shoulder tap al muro", "Tocchi al muro con pausa", "Cerchi piccoli con le braccia", "Aperture delle braccia", "Braccia a croce in tenuta"], ["Shoulder tap su piano stabile", "Tocchi inclinati con pausa", "Plank inclinato", "Plank sulle ginocchia a braccia tese", "Tocchi spalla sulle ginocchia"], ["Plank shoulder taps", "Plank shoulder taps lenti", "Plank alto con braccio avanti", "Plank alto su tre appoggi", "Plank alto con doppio tocco"]]
  ]],
  ["Schiena e addominali", [
    [["Retrazioni scapolari in piedi", "Retrazioni scapolari con pausa", "Aperture a doppia vu in piedi", "Tenuta scapolare in piedi", "Richiamo dei gomiti"], ["Reverse snow angel", "Prone W raise", "Sollevamenti a croce da prono", "Aperture prone dai fianchi", "Sollevamenti a ipsilon"], ["Superman alternato", "Superman alternato con pausa", "Nuotatore a terra", "Trazione prona da ipsilon a doppia vu", "Arco prono con tenuta a croce"]],
    [["Dead bug semplificato", "Estensioni delle braccia da supino", "Quadrupedia con braccio avanti", "Tenuta supina a gambe piegate", "Scivolamento alternato del tallone"], ["Dead bug", "Bird dog", "Quadrupedia con gamba distesa", "Estensioni alternate delle gambe da supino", "Bird dog con pausa"], ["Plank sugli avambracci", "Plank con sollevamento del piede", "Plank con braccio avanti", "Dead bug a leva lunga con tenuta", "Tenuta incrociata in plank"]]
  ]],
  ["Cardio e resistenza", [
    [["Shadow boxing lento", "Shadow boxing", "Diretto singolo in guardia", "Doppio diretto controllato", "Passi laterali in guardia"], ["Shadow boxing con passi laterali", "Shadow boxing veloce", "Doppio jab e diretto", "Diretti con ginocchio alto", "Boxe con passo indietro"], ["Shadow boxing intenso", "Boxe rapida con passi laterali", "Boxe con squat", "Boxe con affondo indietro", "Raffica di quattro diretti"]],
    [["Marcia sul posto", "Step jack senza salto", "Passi laterali alternati", "Marcia con braccia aperte", "Talloni avanti alternati"], ["Mountain climber al muro", "Marcia rapida a ginocchia alte", "Passo laterale con richiamo del ginocchio", "Marcia e doppia apertura", "Scalatore inclinato"], ["Mountain climber lento a terra", "Scalatore a terra a ritmo sostenuto", "Scalatore con tenuta", "Squat e ginocchia alternate", "Passo indietro in plank"]]
  ]]
];
const warm = ['Marcia sul posto','Circonduzioni delle braccia','Mobilità delle anche','Good morning','Squat poco profondi','Shadow boxing'];
const cool = ['Stretching gambe','Stretching glutei','Stretching schiena','Stretching braccia e spalle'];

const get = id => document.getElementById(id);
const level = get('level');
const generateButton = get('generate');
const startButton = get('start');
const skipButton = get('skip');
const skipWarmupButton = get('skip-warmup');
const resetButton = get('reset');
const soundOption = get('sound');
const voiceOption = get('voice');
const testAudioButton = get('test-audio');
const audioStatus = get('audio-status');
const timerAudio = createTimerAudio(get('timer-signal'), soundOption, voiceOption, audioStatus);
const plan = get('plan');
const movementDialog = get('movement-dialog');
const timerFigure = createMovementFigure(get('timer-movement'), get('timer-cue'));
const previewFigure = createMovementFigure(get('preview-movement'), get('preview-cue'));

let chosen = [];
let phases = [];
let index = 0;
let remaining = 0;
let state = 'ready';
let deadline = 0;
let interval;
let lastAnnouncement;

// Each block alternates exercises from two different categories.
const circuit = groups.map((group, block) => [group, groups[(block + 2) % groups.length]]);

function exerciseOptions(block, slot) {
  return circuit[block][slot][1][slot][Number(level.value)];
}

function pick(block, slot, previous) {
  const options = exerciseOptions(block, slot)
    .filter(exercise => exercise !== previous);
  return options[Math.floor(Math.random() * options.length)];
}

function generate(announce = true) {
  const previous = chosen;
  chosen = circuit.map((pair, block) => pair.map(
    (_, slot) => pick(block, slot)
  ));
  if (chosen.every((pair, block) => pair.every((name, slot) => name === previous[block]?.[slot]))) {
    chosen[0][0] = pick(0, 0, chosen[0][0]);
  }
  renderPlan(announce ? previous : null);
  buildTimer();
  if (announce) {
    const changed = plan.querySelectorAll('.exercise.changed').length;
    const total = plan.querySelectorAll('.exercise').length;
    const message = changed === 1 ? '1 esercizio cambiato' : `${changed} esercizi cambiati`;
    const confirmation = document.createElement('span');
    confirmation.textContent = `✓ Allenamento aggiornato · ${message} su ${total}`;
    get('plan-status').replaceChildren(confirmation);
  }
}

function sequence(title, exercises) {
  return `<section class="panel sequence-panel"><h3>${title}</h3>
    <p class="sequence">${exercises.join(' · ')}</p></section>`;
}

function renderPlan(previous = null) {
  const blocks = circuit.map((pair, block) => `<section class="panel">
    <h3>Blocco ${block + 1}</h3>
    <p class="block-meta">4 minuti · 20 s lavoro / 10 s recupero</p>
    ${chosen[block].map((exercise, slot) => `
      <article class="exercise${previous && previous[block]?.[slot] !== exercise ? ' changed' : ''}">
        <div>
        <label for="exercise-${block}-${slot}"><strong>${slot === 0 ? 'A' : 'B'} · ${pair[slot][0]}</strong></label>
        <select id="exercise-${block}-${slot}" class="exercise-select" data-block="${block}" data-slot="${slot}">
          ${exerciseOptions(block, slot).map(option =>
            `<option${option === exercise ? ' selected' : ''}>${option}</option>`
          ).join('')}
        </select>
        <div class="exercise-links"><button type="button" class="show-movement" data-exercise="${exercise}"
          aria-label="Mostra movimento: ${exercise}">Mostra movimento</button>
        <a target="_blank" rel="noopener" aria-label="Cerca un video per ${exercise}"
          href="https://www.youtube.com/results?search_query=${encodeURIComponent(exercise + ' esercizio tutorial')}">Cerca video</a></div></div>
      </article>`).join('')}
  </section>`);
  plan.innerHTML = sequence('Riscaldamento · 6 min', warm) + blocks.join('') +
    sequence('Defaticamento · 4 min', cool);
}

const intervalsPerBlock = 8;
const workSeconds = 20;
const restSeconds = 10;
const blockSeconds = intervalsPerBlock * (workSeconds + restSeconds);

function buildTimer() {
  phases = [];
  let elapsed = 0;
  function add(kind, label, exercise, seconds) {
    phases.push({ kind, label, exercise, seconds, elapsed });
    elapsed += seconds;
  }
  warm.forEach(exercise => add('warm', 'Riscaldamento', exercise, 60));
  chosen.forEach((pair, block) => {
    for (let step = 0; step < intervalsPerBlock; step++) {
      const round = Math.floor(step / 2) + 1;
      const label = `Blocco ${block + 1} · Giro ${round}/4`;
      add('work', label, pair[step % 2], workSeconds);
      add('rest', label, 'Riposo', restSeconds);
    }
  });
  cool.forEach(exercise => add('cool', 'Defaticamento', exercise, 60));
  index = 0;
  remaining = phases[0].seconds * 1000;
  get('progress').max = elapsed;
  renderTimer();
}

function formatTime(seconds) {
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

function adjacentExercise(direction) {
  let target = index + direction;
  while (phases[target]?.kind === 'rest') target += direction;
  return phases[target] ? target : null;
}

function renderTimer() {
  const phase = phases[index];
  const seconds = Math.ceil(remaining / 1000);
  const phaseText = { ready: 'Pronto', paused: 'In pausa', done: 'Completato' }[state];
  const status = [phaseText, phase?.label, phase?.exercise].filter(Boolean).join(' · ');
  get('clock').textContent = formatTime(seconds);
  if (lastAnnouncement !== status) {
    get('phase').textContent = [phaseText, phase?.label].filter(Boolean).join(' · ');
    get('phase').setAttribute('aria-label', status);
    const nextPhase = phases[index + 1];
    const recovering = phase?.kind === 'rest';
    const title = get('music-title');
    title.hidden = !musicEnabled.checked || !['work', 'rest'].includes(phase?.kind);
    if (!title.hidden) {
      const elapsed = phase.elapsed - phases.find(item => item.kind === 'work').elapsed;
      title.textContent = '♫ ' + music.titleAt(elapsed);
    }
    get('current').textContent = phase?.exercise ?? 'Allenamento terminato!';
    if (!get('session').hidden) {
      const shown = recovering ? nextPhase : phase;
      timerFigure.show(shown?.exercise ?? 'Allenamento terminato', shown?.kind ?? 'done');
    }
    get('next').textContent = phases[index + 1] ? `Prossimo · ${phases[index + 1].exercise}` : '';
    document.querySelector('.timer').dataset.phase = phase?.kind ?? 'done';
    const focused = document.activeElement;
    skipButton.hidden = nextPhase?.kind !== 'rest';
    if (!skipButton.hidden) {
      skipButton.textContent = `Vai al recupero · ${nextPhase.seconds} s`;
    }
    skipWarmupButton.hidden = phase?.kind !== 'warm' || nextPhase?.kind === 'work';
    get('finish').hidden = !phase || Boolean(nextPhase);
    for (const [direction, button] of exerciseNavigation) {
      const target = adjacentExercise(direction);
      button.disabled = target === null || state === 'done';
      button.firstElementChild.textContent = direction > 0 ? 'Successivo' : phase?.kind === 'rest' ? 'Ripeti' : 'Precedente';
      button.lastElementChild.textContent = button.disabled ? '' : phases[target].exercise;
    }
    if (focused?.matches('.phase-actions button, .transport button') && (focused.hidden || focused.disabled)) {
      (state === 'done' ? resetButton : startButton).focus({ preventScroll: true });
    }
    lastAnnouncement = status;
  }
  const progress = get('progress');
  const completed = phase ? phase.elapsed + phase.seconds - seconds : progress.max;
  progress.value = completed;
  get('circuit-time').textContent = formatTime(progress.max - completed);
}

const tvVideo = get('tv-activity');
const tvStatus = get('tv-status');
const isTVBrowser = /Smart[ -]?TV|HbbTV|Web0S|NetCast|Tizen.*\bTV\b|Google[ -]?TV|Android TV|BRAVIA|CrKey|\bAFT[A-Z0-9]+\b|Roku|Viera|InettvBrowser/i.test(navigator.userAgent);
tvVideo.muted = true;

function shouldPlayTVVideo() {
  return isTVBrowser && state === 'running' && !document.hidden;
}

function stopTVVideo() {
  tvVideo.pause();
  tvVideo.hidden = true;
  tvStatus.textContent = '';
}

function reportTVPlaybackError() {
  if (shouldPlayTVVideo()) {
    tvVideo.hidden = true;
    tvStatus.textContent = 'Riproduzione video non disponibile in questo browser.';
  }
}

function syncTVVideo() {
  if (!shouldPlayTVVideo()) {
    stopTVVideo();
    return;
  }
  tvVideo.hidden = false;
  tvStatus.textContent = '';
  if (!tvVideo.hasAttribute('src')) tvVideo.src = 'video/tv-activity.mp4?v=2';
  const playing = tvVideo.play();
  if (playing) playing.catch(error => {
    if (error.name !== 'AbortError') reportTVPlaybackError();
  });
}

tvVideo.addEventListener('error', reportTVPlaybackError, true);

let screenLock;
let screenLockPending = false;

function shouldKeepScreenOn() {
  return (state === 'running' || state === 'paused') && document.visibilityState === 'visible';
}

async function syncScreenLock() {
  if (!shouldKeepScreenOn()) {
    const lock = screenLock;
    screenLock = undefined;
    if (lock && !lock.released) await lock.release().catch(() => {});
    return;
  }
  if (!navigator.wakeLock || (screenLock && !screenLock.released) || screenLockPending) return;

  screenLockPending = true;
  try {
    const lock = await navigator.wakeLock.request('screen');
    if (shouldKeepScreenOn()) screenLock = lock;
    else await lock.release();
  } catch {
    // The timer remains usable if the device declines the request.
  } finally {
    screenLockPending = false;
  }
}

function updateControls() {
  syncTVVideo();
  syncScreenLock();
  const locked = state !== 'ready';
  [generateButton, level, ...plan.querySelectorAll('.exercise-select')].forEach(button => {
    button.disabled = locked;
  });
  skipButton.disabled = state === 'done';
  startButton.disabled = state === 'done';
  startButton.textContent = { ready: 'Avvia', running: 'Pausa', paused: 'Riprendi', done: 'Terminato' }[state];
}

const musicEnabled = get('music-enabled');
const music = createWorkoutMusic(musicEnabled, blockSeconds, () => {
  const phase = phases[index];
  if (state !== 'running' || !['work', 'rest'].includes(phase?.kind)) return null;
  const firstWork = phases.find(item => item.kind === 'work');
  return Math.max(0, phase.elapsed - firstWork.elapsed + phase.seconds - (deadline - performance.now()) / 1000);
}, () => { get('music-error').textContent = 'Musica non disponibile su questo dispositivo.'; });

musicEnabled.addEventListener('change', music.sync);
const signalPlayer = get('timer-signal');
signalPlayer.addEventListener('playing', () => music.duck(voiceOption.checked));
for (const event of ['pause', 'ended', 'error']) signalPlayer.addEventListener(event, () => music.duck(false));
// Some TV browsers interrupt the video while a cue is playing.
for (const event of ['ended', 'error']) signalPlayer.addEventListener(event, () => {
  if (shouldPlayTVVideo() && tvVideo.paused) syncTVVideo();
});

function cuePhase() {
  const phase = phases[index];
  const kind = !phase ? 'done' : phase.kind === 'rest' ? 'rest' : 'work';
  const exercise = state === 'running' ? phase.exercise : undefined;
  timerAudio.play(kind, exercise);
}

function advance(nextIndex = index + 1) {
  index = nextIndex;
  const phase = phases[index];
  remaining = phase ? phase.seconds * 1000 : 0;
  if (!phase) {
    clearInterval(interval);
    state = 'done';
    updateControls();
  }
}

function tick() {
  if (state !== 'running') return;
  const now = performance.now();
  const previous = index;
  while (state === 'running' && now >= deadline) {
    advance();
    deadline += remaining;
  }
  if (state === 'running') remaining = deadline - now;
  if (previous !== index) {
    if (phases[previous]?.kind === 'warm' || !['work', 'rest'].includes(phases[index]?.kind)) music.sync();
    cuePhase();
  }
  renderTimer();
}

function showSession(active) {
  get('preparation').hidden = active;
  get('session').hidden = !active;
  document.body.classList.toggle('training', active);
  lastAnnouncement = undefined;
  if (!active) timerFigure.show('', 'idle');
  window.scrollTo(0, 0);
}

get('launch').addEventListener('click', () => {
  music.shuffle(chosen.length);
  showSession(true);
  startButton.click();
  startButton.focus({ preventScroll: true });
});

startButton.addEventListener('click', () => {
  if (state === 'running') {
    tick();
    if (state === 'done') return;
    clearInterval(interval);
    state = 'paused';
    music.stop();
    timerAudio.stop();
  } else {
    audioStatus.textContent = '';
    state = 'running';
    deadline = performance.now() + remaining;
    interval = setInterval(tick, 100);
    music.sync();
    cuePhase();
  }
  updateControls();
  renderTimer();
});

function skipTo(nextIndex) {
  if (state === 'ready') state = 'paused';
  advance(nextIndex);
  if (state === 'running') deadline = performance.now() + remaining;
  updateControls();
  renderTimer();
  music.sync();
  cuePhase();
}

const exerciseNavigation = [[-1, get('previous-exercise')], [1, get('next-exercise')]];
for (const [direction, button] of exerciseNavigation) {
  button.addEventListener('click', () => {
    const target = adjacentExercise(direction);
    if (target === null || state === 'done') return;
    skipTo(target);
    if (button.disabled) startButton.focus({ preventScroll: true });
  });
}

skipButton.addEventListener('click', () => {
  if (phases[index + 1]?.kind === 'rest') skipTo(index + 1);
});
get('finish').addEventListener('click', () => {
  if (index === phases.length - 1) skipTo(phases.length);
});
skipWarmupButton.addEventListener('click', () => {
  if (phases[index]?.kind === 'warm') skipTo(warm.length);
});

resetButton.addEventListener('click', () => {
  clearInterval(interval);
  state = 'ready';
  music.stop();
  get('music-error').textContent = '';
  showSession(false);
  get('launch').focus({ preventScroll: true });
  timerAudio.stop();
  buildTimer();
  updateControls();
});

function updateAudioOptions() {
  testAudioButton.disabled = !soundOption.checked && !voiceOption.checked;
  audioStatus.textContent = '';
}

soundOption.addEventListener('change', () => {
  updateAudioOptions();
  if (!soundOption.checked) timerAudio.stopSignal();
  else if (!voiceOption.checked) timerAudio.play();
});

voiceOption.addEventListener('change', () => {
  updateAudioOptions();
  if (!voiceOption.checked) timerAudio.stopVoice();
  else if (state === 'running') cuePhase();
  else timerAudio.play('work', 'prova');
});

testAudioButton.addEventListener('click', () => {
  audioStatus.textContent = '';
  timerAudio.play('work', 'prova');
});
document.addEventListener('visibilitychange', () => {
  tick();
  syncTVVideo();
  syncScreenLock();
  if (!document.hidden && state === 'running') music.sync();
});
window.addEventListener('pagehide', stopTVVideo);
window.addEventListener('pageshow', () => {
  syncTVVideo();
  syncScreenLock();
});
generateButton.addEventListener('click', () => generate());
level.addEventListener('change', () => generate());
movementDialog.addEventListener('close', () => previewFigure.show('', 'idle'));
plan.addEventListener('click', event => {
  const previewButton = event.target.closest('.show-movement');
  if (previewButton) {
    const { exercise } = previewButton.dataset;
    get('movement-title').textContent = exercise;
    previewFigure.show(exercise, 'work');
    movementDialog.showModal();
    return;
  }
});

plan.addEventListener('change', event => {
  const select = event.target.closest('.exercise-select');
  if (!select || state !== 'ready') return;
  const { block, slot } = select.dataset;
  if (!exerciseOptions(block, slot).includes(select.value)) return;
  const previous = chosen.map(pair => [...pair]);
  chosen[block][slot] = select.value;
  renderPlan(previous);
  buildTimer();
  get(select.id).focus({ preventScroll: true });
  get('plan-status').textContent = `Esercizio selezionato · ${select.value}`;
});

generate(false);

// Televisori e tastiere direzionali: sposta il focus verso il comando più vicino.
document.addEventListener('keydown', event => {
  const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const direction = directions[event.key];
  if (!direction || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
  const active = document.activeElement;
  if (active.matches('select') && direction[1]) return; // Il selettore usa su e giù per cambiare livello.
  const scope = movementDialog.open ? movementDialog : document.querySelector('main');
  const controls = [...scope.querySelectorAll('button:enabled, select:enabled, input:enabled, a[href], summary')]
    .filter(control => control.getClientRects().length);
  let next = controls[0];
  if (controls.includes(active)) {
    const origin = active.getBoundingClientRect();
    const [dx, dy] = direction;
    let best = Infinity;
    let bestAligned = false;
    next = null;
    for (const control of controls) {
      const rect = control.getBoundingClientRect();
      const x = rect.left + rect.width / 2 - origin.left - origin.width / 2;
      const y = rect.top + rect.height / 2 - origin.top - origin.height / 2;
      const distance = x * dx + y * dy;
      if (distance <= 1) continue;
      const sideways = dx ? Math.max(0, rect.top - origin.bottom, origin.top - rect.bottom)
        : Math.max(0, rect.left - origin.right, origin.left - rect.right);
      const score = distance + 4 * sideways + .15 * Math.abs(dx ? y : x);
      const aligned = sideways === 0;
      if ((aligned && !bestAligned) || (aligned === bestAligned && score < best)) {
        bestAligned = aligned;
        best = score;
        next = control;
      }
    }
    // In una colonna, destra e sinistra permettono anche di uscire dal selettore.
    if (!next && active.matches('select') && dx) next = controls[controls.indexOf(active) + dx];
  }
  if (next) { event.preventDefault(); next.focus(); }
});

const installApp = get('install-app');
let installOffer;
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installOffer = event;
  installApp.hidden = false;
});
installApp.addEventListener('click', () => {
  const offer = installOffer;
  installOffer = undefined;
  installApp.hidden = true;
  if (offer) offer.prompt().catch(() => {});
});
window.addEventListener('appinstalled', () => {
  installOffer = undefined;
  installApp.hidden = true;
});
