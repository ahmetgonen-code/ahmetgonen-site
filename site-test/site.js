(() => {
  'use strict';
  const html = document.documentElement;
  const $ = id => document.getElementById(id);
  const routes = {tr:'/',en:'/en/',zh:'/zh/'};
  const oldLang = new URLSearchParams(location.search).get('lang');
  if (Object.hasOwn(routes, oldLang) && oldLang !== html.lang) {
    location.replace(routes[oldLang] + location.hash.replace('#videos','#apps'));
    return;
  }
  if (location.hash === '#videos') location.replace('#apps');
  const theme = $('theme-toggle');
  function setTheme(value) {
    html.dataset.theme = value;
    $('theme-icon').textContent = value === 'dark' ? '☀' : '☾';
    theme.setAttribute('aria-pressed', String(value === 'light'));
    try {localStorage.setItem('site-theme', value);} catch (_) {}
  }
  let current = 'dark';
  try { if(localStorage.getItem('site-theme') === 'light') current='light'; } catch (_) {}
  setTheme(current);
  theme.addEventListener('click', () => setTheme(html.dataset.theme === 'dark' ? 'light' : 'dark'));
  const menu=$('menu-toggle'), mobile=$('mobile-nav');
  function setMenu(open) {
    mobile.classList.toggle('hidden',!open);
    menu.setAttribute('aria-expanded',String(open));
    menu.textContent=open?'✕':'☰';
  }
  menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
  mobile.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
  document.addEventListener('keydown',e=>{if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus();}});
  const search=$('article-search'),cat=$('article-category'),cards=[...$('articles-grid').children],empty=$('articles-empty');
  const normalize=s=>s.toLocaleLowerCase(html.lang).normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ı','i').trim();
  function filter(){
    const query=normalize(search.value);
    let count=0;
    for(const card of cards){
      const visible=(!cat.value || card.dataset.category===cat.value) && normalize(card.textContent).includes(query);
      card.hidden=!visible;
      if(visible)count++;
    }
    empty.hidden=count!==0;
  }
  search.addEventListener('input',filter);cat.addEventListener('change',filter);
})();
