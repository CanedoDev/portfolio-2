import {preenche} from './botoes.js';
import {desbloqueia,som} from './som.js?7';
let activeGate,resolveGate;

function targetPosition(dialog) {
  const target = document.querySelector('.hero .toque');
  const rect = target?.getBoundingClientRect();
  const x = rect && rect.width && rect.height ? rect.left + rect.width / 2 : window.innerWidth / 2;
  const y = rect && rect.width && rect.height ? rect.top + rect.height / 2 : window.innerHeight * 0.68;
  dialog.style.setProperty('--et-x', `${Math.round(x)}px`);
  dialog.style.setProperty('--et-y', `${Math.round(y)}px`);
}

export async function aguardarToque(cena) {
  if (activeGate) return activeGate;
  const dialog = document.createElement('dialog');
  dialog.className = 'entrada-toque';
  dialog.setAttribute('aria-label', 'Entrada interativa');
  dialog.innerHTML = `
    <div class="et-cena">
      ${cena.robo?'':'<img class="et-robo" src="img/robo-p.webp" alt="" draggable="false">'}
      <span class="et-alvo" aria-hidden="true"></span>
      <svg class="et-anel" viewBox="0 0 60 60" aria-hidden="true"><circle class="et-trilho" cx="30" cy="30" r="28"></circle><circle class="et-progresso" cx="30" cy="30" r="28"></circle></svg>
      <button class="et-hold" type="button">Segure para continuar</button>
      <button class="et-skip bt" type="button"><span>Entrar sem som</span></button>
    </div>`;
  document.body.append(dialog);
  targetPosition(dialog);
  preenche(dialog);
  dialog.showModal();
  dialog.animate([{opacity:0},{opacity:1}],{duration:650,easing:'ease-out'});
  document.documentElement.classList.add('em-toque');
  const hold = dialog.querySelector('.et-hold');
  const skip = dialog.querySelector('.et-skip');
  const progress = dialog.querySelector('.et-progresso');
  const circumference = 176;
  let startedAt = 0;
  let raf = 0,timer=0;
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
    settled = true;clearTimeout(timer);cancelAnimationFrame(raf);
    cena.fim=performance.now();
    if(withSound)cena.pressao=1;
    som(withSound);
    document.documentElement.classList.remove('em-toque');
    dialog.getAnimations().forEach(a=>a.cancel());
    dialog.style.pointerEvents='none';
    dialog.animate([{opacity:1},{opacity:0}],{duration:260,fill:'both'}).finished.then(cleanup,cleanup);
    resolveGate();
    resolveGate = null;
    activeGate = null;
  };
  const tick = now => {
    if (!startedAt || settled) return;
    const fraction = Math.max(0,Math.min(1, (now - startedAt) / 1000));
    cena.pressao=fraction;
    progress.style.strokeDashoffset = String(circumference * (1 - fraction));
    if (fraction >= 1) complete(true);
    else raf = requestAnimationFrame(tick);
  };
  const begin = () => {
    if (settled || startedAt) return;
    // Unlock the browser audio policy while keeping the master gain at zero.
    desbloqueia();
    startedAt = performance.now();
    timer=setTimeout(()=>{if(startedAt&&!settled)complete(true)},1000);
    raf = requestAnimationFrame(tick);
  };
  const end = () => {
    if (settled) return;
    cena.pressao=0;
    clearTimeout(timer);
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
  window.addEventListener('blur',end);
  activeGate.then(()=>window.removeEventListener('blur',end));
  hold.focus({ preventScroll: true });
  return activeGate;
}



