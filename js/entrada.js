let activeGate;
let resolveGate;
let audio = null;
let audioReady = Promise.resolve();
let audioStarted = false;
let audioPaused = (() => {
  try { return localStorage.getItem('entrada-audio-pausado') === 'true'; }
  catch { return false; }
})();
let visibilityBound = false;
const STYLE_ID = 'entrada-toque-style';
const AUDIO_ID = 'entrada-toque-audio';
const AUDIO_STORAGE_KEY = 'entrada-audio-pausado';

function makeAudio() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return null;
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);

  // Pad procedural original, em ciclos de quatro acordes com envelopes lentos.
  const chords = [
    [110, 164.81, 220],
    [98, 146.83, 196],
    [130.81, 196, 261.63],
    [87.31, 130.81, 174.61]
  ];
  const voices = [];
  chords.forEach((notes, chordIndex) => notes.forEach((frequency, noteIndex) => {
    const osc = ctx.createOscillator();
    const voice = ctx.createGain();
    osc.type = noteIndex === 0 ? 'sine' : 'triangle';
    osc.frequency.value = frequency;
    voice.gain.value = 0;
    osc.connect(voice).connect(master);
    osc.start();
    voices.push({ voice, chordIndex, level: noteIndex === 0 ? 0.13 : 0.045 });
  }));

  let chord = 0;
  let timer = 0;
  const playChord = () => {
    if (ctx.state !== 'running' || audioPaused || document.hidden) return;
    const now = ctx.currentTime;
    voices.forEach(item => {
      item.voice.gain.cancelScheduledValues(now);
      item.voice.gain.setTargetAtTime(item.chordIndex === chord ? item.level : 0, now, 0.7);
    });
    chord = (chord + 1) % chords.length;
  };
  const startLoop = () => {
    clearInterval(timer);
    if (ctx.state !== 'running' || audioPaused || document.hidden) return;
    playChord();
    timer = window.setInterval(playChord, 4200);
  };
  const stopLoop = () => {
    clearInterval(timer);
    const now = ctx.currentTime;
    voices.forEach(item => {
      item.voice.gain.cancelScheduledValues(now);
      item.voice.gain.setTargetAtTime(0, now, 0.3);
    });
  };
  const discard = () => {
    clearInterval(timer);
    voices.forEach(item => { try { item.voice.disconnect(); } catch {} });
    try { master.disconnect(); } catch {}
    return ctx.close().catch(() => {});
  };
  return { ctx, master, startLoop, stopLoop, discard };
}

function writePausePreference(value) {
  try { localStorage.setItem(AUDIO_STORAGE_KEY, String(value)); }
  catch { /* Áudio continua funcionando se o armazenamento estiver bloqueado. */ }
}

function updatePauseButton(unavailable = false) {
  const button = document.getElementById(AUDIO_ID);
  if (!button) return;
  button.textContent = unavailable ? 'Som indisponível' : audioPaused ? 'Som: pausado' : 'Som: ligado';
  button.setAttribute('aria-label', unavailable ? 'Trilha ambiente indisponível' : audioPaused ? 'Retomar trilha ambiente' : 'Pausar trilha ambiente');
  button.setAttribute('aria-pressed', String(unavailable || audioPaused));
}

function mountPauseButton() {
  if (document.getElementById(AUDIO_ID)) return;
  const button = document.createElement('button');
  button.id = AUDIO_ID;
  button.type = 'button';
  button.className = 'entrada-audio';
  button.addEventListener('click', async () => {
    audioPaused = !audioPaused;
    writePausePreference(audioPaused);
    updatePauseButton();
    if (!audio) return;
    if (audioPaused) {
      audio.stopLoop();
      audio.master.gain.setTargetAtTime(0, audio.ctx.currentTime, 0.25);
      return;
    }
    try {
      await audio.ctx.resume();
      if (!document.hidden && !audioPaused) {
        audio.master.gain.setTargetAtTime(0.19, audio.ctx.currentTime, 1.2);
        audio.startLoop();
      }
    } catch {
      audioPaused = true;
      writePausePreference(true);
      updatePauseButton();
    }
  });
  const slot = document.querySelector('.topo nav');
  if (slot) slot.append(button);
  else document.body.append(button);
  updatePauseButton();
}

function addStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    dialog.entrada-toque{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;color:#fff;background:#210719;overflow:hidden;isolation:isolate}
    dialog.entrada-toque::backdrop{background:#210719}
    .entrada-toque *{box-sizing:border-box}
    .entrada-toque .et-cena{position:absolute;inset:0;overflow:hidden;background:radial-gradient(ellipse at 50% 48%,#5b153a 0%,#351025 29%,#210719 70%)}
    .entrada-toque .et-robo{position:absolute;z-index:2;width:min(86vw,65svh,1000px);height:auto;left:var(--et-x);top:var(--et-y);margin:0;object-fit:contain;filter:drop-shadow(0 14px 30px #fc36ad44);transform-origin:0% 55.6%;transform:translateY(-55.6%) perspective(900px) rotateY(-20deg) rotateX(9deg);pointer-events:none}
    .entrada-toque .et-alvo{position:absolute;z-index:3;left:var(--et-x);top:var(--et-y);width:78px;height:78px;transform:translate(-50%,-50%);border:1px solid #ff73c9aa;border-radius:50%;box-shadow:0 0 18px #ff37ac99,inset 0 0 18px #ff37ac55;pointer-events:none}
    .entrada-toque .et-alvo:before,.entrada-toque .et-alvo:after{content:"";position:absolute;inset:-12px;border:1px solid #ff54bd66;border-radius:50%;animation:et-pulse 2s ease-out infinite}
    .entrada-toque .et-alvo:after{animation-delay:1s}
    .entrada-toque .et-anel{position:absolute;z-index:5;left:var(--et-x);top:var(--et-y);width:66px;height:66px;transform:translate(-50%,-50%) rotate(-90deg);overflow:visible;pointer-events:none}
    .entrada-toque .et-trilho,.entrada-toque .et-progresso{fill:none;stroke-width:3;stroke-linecap:round}
    .entrada-toque .et-trilho{stroke:#fff3}
    .entrada-toque .et-progresso{stroke:#ff66c4;stroke-dasharray:176;stroke-dashoffset:176;filter:drop-shadow(0 0 5px #ff48b8)}
    .entrada-toque .et-hold{outline:0;position:absolute;z-index:6;left:var(--et-x);top:calc(var(--et-y) - 38px);width:min(92vw,360px);height:144px;transform:translateX(-50%);padding:78px 14px 10px;border:0;border-radius:0;background:transparent;color:#fff;font:400 clamp(16px,4.7vw,20px)/1.2 Clash,system-ui,sans-serif;text-align:center;text-shadow:0 2px 18px #210719;cursor:pointer;touch-action:none}
    .entrada-toque.et-keyboard .et-hold:focus-visible,.entrada-toque.et-keyboard .et-skip:focus-visible{outline:2px solid #fff;outline-offset:2px}
    .entrada-toque .et-skip{position:absolute;z-index:7;right:max(18px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));padding:10px 14px;border:1px solid #ffffff55;border-radius:999px;background:#210719cc;color:#fff;font:500 .9rem/1.2 Clash,system-ui,sans-serif;cursor:pointer}
    .entrada-audio{padding:9px 12px;border:1px solid #ff9bd177;border-radius:999px;background:#210719e8;color:#fff;font:500 .78rem/1 Clash,system-ui,sans-serif;cursor:pointer}
    .topo nav .entrada-audio{position:static;z-index:auto;right:auto;bottom:auto;flex:none;box-shadow:none;margin-left:2px}
    .entrada-audio:focus-visible{outline:2px solid #fff;outline-offset:2px}
    @keyframes et-pulse{0%{transform:scale(.72);opacity:.8}100%{transform:scale(1.55);opacity:0}}
    @media(prefers-reduced-motion:reduce){.entrada-toque .et-alvo:before,.entrada-toque .et-alvo:after{animation:none}}
  `;
  document.head.append(style);
}

function targetPosition(dialog) {
  const target = document.querySelector('.hero .toque');
  const rect = target?.getBoundingClientRect();
  const x = rect && rect.width && rect.height ? rect.left + rect.width / 2 : window.innerWidth / 2;
  const y = rect && rect.width && rect.height ? rect.top + rect.height / 2 : window.innerHeight * 0.68;
  dialog.style.setProperty('--et-x', `${Math.round(x)}px`);
  dialog.style.setProperty('--et-y', `${Math.round(y)}px`);
}

function unlockAudioSilently() {
  if (audio) return;
  try {
    audio = makeAudio();
    if (audio) audioReady = audio.ctx.resume().catch(() => {});
  } catch { audio = null; }
}

function bindAudioVisibility() {
  if (visibilityBound) return;
  visibilityBound = true;
  document.addEventListener('visibilitychange', async () => {
    if (!audioStarted || !audio) return;
    if (document.hidden) {
      audio.stopLoop();
      audio.master.gain.setTargetAtTime(0, audio.ctx.currentTime, 0.25);
      try { await audio.ctx.suspend(); } catch {}
      return;
    }
    if (audioPaused) return;
    try {
      await audio.ctx.resume();
      if (audioStarted && !audioPaused && !document.hidden) {
        audio.master.gain.setTargetAtTime(0.19, audio.ctx.currentTime, 1.2);
        audio.startLoop();
      }
    } catch {}
  });
}

async function startAmbient() {
  if (!audio) unlockAudioSilently();
  if (!audio) return;
  mountPauseButton();
  audioStarted = true;
  bindAudioVisibility();
  if (audioPaused) return;
  try {
    await audioReady;
    if (audio.ctx.state !== 'running') {
      audioStarted = false;
      updatePauseButton(true);
      return;
    }
    if (audioStarted && !audioPaused && !document.hidden) {
      audio.master.gain.setTargetAtTime(0.19, audio.ctx.currentTime, 1.4);
      audio.startLoop();
    }
  } catch {
    audioStarted = false;
    updatePauseButton(true);
  }
}

function discardSilentAudio() {
  if (audioStarted || !audio) return;
  const oldAudio = audio;
  audio = null;
  audioReady = Promise.resolve();
  oldAudio.discard();
}

export async function aguardarToque() {
  if (activeGate) return activeGate;
  addStyles();
  const dialog = document.createElement('dialog');
  dialog.className = 'entrada-toque';
  dialog.setAttribute('aria-label', 'Entrada interativa');
  dialog.innerHTML = `
    <div class="et-cena">
      <img class="et-robo" src="img/robo.webp" alt="Robô em perspectiva apontando para o ponto de toque" draggable="false">
      <span class="et-alvo" aria-hidden="true"></span>
      <svg class="et-anel" viewBox="0 0 60 60" aria-hidden="true"><circle class="et-trilho" cx="30" cy="30" r="28"></circle><circle class="et-progresso" cx="30" cy="30" r="28"></circle></svg>
      <button class="et-hold" type="button">Segure para continuar</button>
      <button class="et-skip" type="button">Entrar sem som</button>
    </div>`;
  document.body.append(dialog);
  targetPosition(dialog);
  dialog.showModal();
  const hold = dialog.querySelector('.et-hold');
  const skip = dialog.querySelector('.et-skip');
  const progress = dialog.querySelector('.et-progresso');
  const circumference = 176;
  let startedAt = 0;
  let raf = 0;
  let pointerDown = false;
  let settled = false;
  let keyActive = false;

  activeGate = new Promise(resolve => { resolveGate = resolve; });
  const cleanup = () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', reposition);
    dialog.removeEventListener('cancel', onCancel);
    if (dialog.open) dialog.close();
    dialog.remove();
  };
  const complete = withSound => {
    if (settled) return;
    settled = true;
    cleanup();
    if (withSound) startAmbient();
    else discardSilentAudio();
    resolveGate();
    resolveGate = null;
    activeGate = null;
  };
  const tick = now => {
    if (!startedAt || settled) return;
    const fraction = Math.min(1, (now - startedAt) / 1000);
    progress.style.strokeDashoffset = String(circumference * (1 - fraction));
    if (fraction >= 1) complete(true);
    else raf = requestAnimationFrame(tick);
  };
  const begin = () => {
    if (settled || startedAt) return;
    // Unlock the browser audio policy while keeping the master gain at zero.
    unlockAudioSilently();
    startedAt = performance.now();
    raf = requestAnimationFrame(tick);
  };
  const end = () => {
    if (settled) return;
    startedAt = 0;
    cancelAnimationFrame(raf);
    progress.style.strokeDashoffset = String(circumference);
  };
  const reposition = () => targetPosition(dialog);
  const onCancel = event => { event.preventDefault(); complete(false); };
  const onPointerDown = event => {
    event.preventDefault();
    pointerDown = true;
    try { hold.setPointerCapture(event.pointerId); } catch {}
    begin();
  };
  const onPointerEnd = () => { if (pointerDown) { pointerDown = false; end(); } };
  const onKeyDown = event => {
    dialog.classList.add('et-keyboard');
    if (event.key === 'Escape') { event.preventDefault(); complete(false); return; }
    if ((event.code === 'Space' || event.key === 'Enter') && !event.repeat && (event.target === hold || event.target === dialog)) {
      event.preventDefault();
      keyActive = true;
      begin();
    }
  };
  const onKeyUp = event => {
    if ((event.code === 'Space' || event.key === 'Enter') && keyActive) {
      event.preventDefault();
      keyActive = false;
      end();
    }
  };
  hold.addEventListener('pointerdown', onPointerDown);
  hold.addEventListener('pointerup', onPointerEnd);
  hold.addEventListener('pointercancel', onPointerEnd);
  hold.addEventListener('lostpointercapture', onPointerEnd);
  hold.addEventListener('contextmenu', event => event.preventDefault());
  skip.addEventListener('click', () => complete(false));
  dialog.addEventListener('keydown', onKeyDown);
  dialog.addEventListener('keyup', onKeyUp);
  dialog.addEventListener('cancel', onCancel);
  window.addEventListener('resize', reposition, { passive: true });
  hold.focus({ preventScroll: true });
  return activeGate;
}



