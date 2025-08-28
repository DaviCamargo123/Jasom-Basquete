(function(){
  const root = document.documentElement;
  const btnMenu = document.getElementById('btn-menu');
  const menu = document.getElementById('primary-menu');
  const navLinks = document.querySelectorAll('[data-nav]');
  const toggleContrast = document.getElementById('toggle-contrast');
  const toggleTheme = document.getElementById('toggle-theme');
  const fontRange = document.getElementById('font-range');
  const nums = document.querySelectorAll('.num');
  const bars = document.querySelectorAll('.bar b');
  const galleryImgs = document.querySelectorAll('.gallery-item img');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.querySelector('.lightbox-close');
  const newsletter = document.querySelector('.newsletter');
  const feedback = document.getElementById('newsletter-feedback');

  // Menu toggle
  btnMenu?.addEventListener('click', ()=>{
    const open = btnMenu.getAttribute('aria-expanded') === 'true';
    btnMenu.setAttribute('aria-expanded', String(!open));
    if(menu.hasAttribute('hidden')) menu.removeAttribute('hidden');
    else menu.setAttribute('hidden','');
  });

  // Theme toggle (dark / light)
  const THEME_KEY = 'jt_theme';
  if(localStorage.getItem(THEME_KEY) === 'light') root.setAttribute('data-theme','light'), toggleTheme.setAttribute('aria-pressed','true');
  toggleTheme?.addEventListener('click', ()=>{
    const isLight = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', isLight);
    localStorage.setItem(THEME_KEY, isLight);
    toggleTheme.setAttribute('aria-pressed', String(isLight === 'light'));
  });

  // Contrast toggle
  const CONTRAST_KEY = 'jt_contrast';
  if(localStorage.getItem(CONTRAST_KEY) === 'on') root.setAttribute('data-contrast','on'), toggleContrast.setAttribute('aria-pressed','true');
  toggleContrast?.addEventListener('click', ()=>{
    const on = root.getAttribute('data-contrast') === 'on' ? 'off' : 'on';
    root.setAttribute('data-contrast', on);
    toggleContrast.setAttribute('aria-pressed', String(on === 'on'));
    localStorage.setItem(CONTRAST_KEY, on);
  });

  // Font range
  const FONT_KEY = 'jt_font';
  const savedFont = localStorage.getItem(FONT_KEY);
  if(savedFont) document.documentElement.style.fontSize = savedFont + '%', fontRange.value = savedFont;
  fontRange?.addEventListener('input', (e)=>{
    document.documentElement.style.fontSize = e.target.value + '%';
    localStorage.setItem(FONT_KEY, e.target.value);
  });

  // Animated numbers when in view
  function animateNums(){
    nums.forEach(el=>{
      if(el.dataset.animated) return;
      const rect = el.getBoundingClientRect();
      if(rect.top < window.innerHeight * 0.85){
        el.dataset.animated = 'true';
        const target = parseFloat(el.getAttribute('data-target')) || 0;
        const duration = 1200;
        const start = performance.now();
        function step(now){
          const progress = Math.min((now-start)/duration,1);
          const val = (target * progress).toFixed(1);
          el.textContent = parseFloat(val) % 1 === 0 ? parseInt(val) : val;
          if(progress < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      }
    });
  }
  window.addEventListener('scroll', animateNums);
  window.addEventListener('load', ()=>{ animateNums(); animateBars(); });

  // Bars animation
  function animateBars(){
    bars.forEach((b, i)=>{
      const h = b.parentElement.style.getPropertyValue('--val') || '10';
      b.style.height = '0%';
      setTimeout(()=> b.style.height = h + '%', 300 + i*150);
    });
  }

  // Lightbox handlers
  galleryImgs.forEach(img=>{
    img.addEventListener('click', ()=> openLightbox(img));
    img.addEventListener('keydown', (e)=>{ if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(img); } });
  });
  function openLightbox(img){
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt || '';
    lightbox.setAttribute('aria-hidden','false');
    lightbox.querySelector('.lightbox-close').focus();
  }
  lightboxClose?.addEventListener('click', ()=> lightbox.setAttribute('aria-hidden','true'));
  lightbox.addEventListener('click', (e)=> { if(e.target === lightbox) lightbox.setAttribute('aria-hidden','true'); });
  document.addEventListener('keydown', (e)=>{ if(e.key === 'Escape' && lightbox.getAttribute('aria-hidden') === 'false') lightbox.setAttribute('aria-hidden','true'); });

  // Newsletter simple validation
  newsletter?.addEventListener('submit', (e)=>{
    e.preventDefault();
    const email = newsletter.querySelector('input[type="email"]');
    if(!email.value || !email.validity.valid){
      feedback.textContent = 'Por favor, informe um e-mail válido.';
      email.focus();
    } else {
      feedback.textContent = 'Obrigado! Você está inscrito.';
      newsletter.reset();
    }
  });

  // Scrollspy: highlight active nav link
  const sections = document.querySelectorAll('main section[id]');
  function onScrollSpy(){
    let current = '';
    sections.forEach(s => {
      const rect = s.getBoundingClientRect();
      if(rect.top <= 120 && rect.bottom >= 120) current = s.id;
    });
    navLinks.forEach(a=> a.classList.toggle('active', a.getAttribute('href') === '#' + current));
  }
  window.addEventListener('scroll', onScrollSpy);
  window.addEventListener('load', onScrollSpy);

  // Smooth focus on skip link
  document.querySelector('.skip-link')?.addEventListener('click', ()=> document.getElementById('main').focus());
})();