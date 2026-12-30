// Os 13 projetos, na ordem do acervo. Imagem, forma do cristal e inclinação ficam presas ao projeto:
// assim a home, "Mais projetos" e a página do case mostram o mesmo cristal na mesma posição.
// uv: [largura, altura, x, y] do trecho da imagem que aparece no miolo do cristal.
const cheia=[1.12,1.12,-.06,-.06];
export const OBRAS={
 'la-bella':{img:'t-bella',uv:[1.16,1.16,-.165,-.06],forma:0,rz:-3},
 'kaze-no-tare':{img:'t-kaze',uv:[1,1,-.075,.01],forma:1,rz:-.6},
 mclog:{img:'t-mclog',uv:[1,1,0,0],forma:0,rz:4.2},
 'matheus-garcia':{img:'o-matheus-garcia',uv:[1.2,1.2,-.1,-.04],forma:2,rz:1.8},
 clarify:{img:'o-clarify',uv:[1.36,1.46,-.18,-.34],forma:1,rz:5},
 'erp-canedo':{img:'o-erp-canedo',uv:cheia,forma:2,rz:-2.4},
 ecommerce:{img:'o-ecommerce',uv:cheia,forma:0,rz:2.2},
 grelha:{img:'o-grelha',uv:[1.0,1.134,0,-.06],forma:1,rz:-2.8},
 foodops:{img:'o-foodops',uv:cheia,forma:2,rz:3.4},
 prime:{img:'o-prime',uv:[1.14,1.14,-.08,-.06],forma:0,rz:-1.2},
 hidromel:{img:'o-hidromel',uv:[1.0,1.143,0,-.07],forma:1,rz:3.8},
 engelux:{img:'o-engelux',uv:[1.0,1.19,0,-.09],forma:2,rz:-3.2},
 tempus:{img:'o-tempus',uv:[1.1,1.1,-.07,-.05],forma:0,rz:1.4}};
// posição de repouso: graus em x e y; o giro em z é o "rz" de cada projeto
export const REPOUSO=[3,-5.9];
// centro da silhueta de cada forma, para o cristal parar no meio da tela
export const CENTRO=[[0,.045],[.23,-.17],[.215,.125]];
// moldura das imagens img/cr-*.webp, em unidades do cristal
export const MOLDURA=[8,5.3];
export const slug=href=>new URL(href,location.href).pathname.split('/').pop().replace('.html','');
