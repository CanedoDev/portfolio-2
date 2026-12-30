// Rolagem suave por inércia (wheel/trackpad), sem bibliotecas. Respeita prefers-reduced-motion.
const raiz = document.documentElement;
if (raiz.classList.contains('vivo')) {
 let atual = scrollY, alvo = atual, ultimoY = atual, ativo = false, ant = 0;
 const maxY = () => Math.max(0, raiz.scrollHeight - innerHeight);
 const vai = y => {
  if (!ativo) { atual = scrollY; ultimoY = atual; }
  alvo = Math.max(0, Math.min(maxY(), y));
  if (!ativo) { ativo = true; ant = performance.now(); requestAnimationFrame(passo); }
 };
 function passo(now) {
  if (!ativo) return;
  if (Math.abs(scrollY - ultimoY) > 2 || raiz.classList.contains('menu-on')) { ativo = false; return; }
  const dt = Math.min(.05, (now - ant) / 1000); ant = now;
  atual += (alvo - atual) * (1 - Math.exp(-dt * 9.5));
  if (Math.abs(alvo - atual) < .35) { atual = alvo; scrollTo(0, atual); ultimoY = scrollY; ativo = false; return; }
  scrollTo(0, atual); ultimoY = scrollY;
  requestAnimationFrame(passo);
 }
 addEventListener('wheel', e => {
  if (raiz.classList.contains('em-toque') || e.ctrlKey || e.defaultPrevented || raiz.classList.contains('menu-on')) return;
  const dy = e.deltaMode === 1 ? e.deltaY * 36 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
  if (!dy) return;
  e.preventDefault();
  if (!ativo || Math.abs(scrollY - ultimoY) > 2) { atual = scrollY; alvo = scrollY; ultimoY = scrollY; }
  vai(alvo + dy);
 }, { passive: false });
 addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || a.closest('#menu,.topo') || a.target || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  const x = a.hash.length > 1 && document.querySelector(a.hash);
  if (!x) return;
  e.preventDefault();
  vai(x.getBoundingClientRect().top + scrollY);
  history.replaceState(null, '', a.hash);
 });
}
