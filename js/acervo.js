import './menu.js?8';
import './botoes.js';
import './suave.js?7';

const raiz = document.documentElement;
raiz.classList.add('pronto');

if (raiz.classList.contains('gl')) {
 const canvas = document.querySelector('#fundo');
 import('./fundo.js?7').then(({criaFundo}) => {
  const fundo = criaFundo(canvas);
  const tamanho = () => fundo.tamanho(innerWidth, innerHeight);
  let g = 0, quadro = 0;
  tamanho();
  addEventListener('resize', tamanho);
  function pintar(agora) {
   requestAnimationFrame(pintar);
   if (++quadro % 2 || document.hidden || raiz.classList.contains('menu-on')) return;
   const alvo = Math.min(1, scrollY / Math.max(1, document.body.scrollHeight - innerHeight));
   g += (alvo - g) * .07;
   fundo.quadro([.52,.42,-g*.27,agora*.001], [.5,.5,0]);
  }
  requestAnimationFrame(pintar);
 }).catch(() => raiz.classList.remove('gl'));
}

