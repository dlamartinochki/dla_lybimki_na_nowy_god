'use strict';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Титульная страница: бумага раскрывается постепенно, затем появляется текст.
const welcomeScreen = document.getElementById('welcome-screen');
const scrollScene = document.getElementById('scroll-scene');
const scrollPaper = document.getElementById('scroll-paper');
const openScrollButton = document.getElementById('open-scroll');
const enterSiteButton = document.getElementById('enter-site');

if (welcomeScreen && scrollScene && scrollPaper && openScrollButton && enterSiteButton) {
  openScrollButton.addEventListener('click', () => {
    if (scrollScene.classList.contains('is-opening')) return;

    scrollScene.classList.add('is-opening');
    scrollPaper.setAttribute('aria-hidden', 'false');
    openScrollButton.disabled = true;
    openScrollButton.textContent = 'Письмо раскрывается…';

    window.setTimeout(() => {
      openScrollButton.hidden = true;
      enterSiteButton.hidden = false;
      enterSiteButton.focus({ preventScroll: true });
    }, reduceMotion ? 30 : 2250);
  });

  const stormOverlay = document.getElementById('storm-overlay');
  const stormParticles = document.getElementById('storm-particles');

  function createBlizzard() {
    if (!stormParticles || reduceMotion) return;

    const smallScreen = window.matchMedia('(max-width: 600px)').matches;
    const snowCount = smallScreen ? 90 : 170;
    const heartCount = smallScreen ? 9 : 16;
    const snowGlyphs = ['❄', '❅', '✧', '·'];

    // Планы метели: дальний мелкий и медленный, ближний крупный, мягкий и быстрый.
    const stormPlanes = {
      far: { snow: [2, 4], heart: [8, 5], wind: [38, 24], time: [2.3, .8], opacity: [.35, .3] },
      mid: { snow: [6, 8], heart: [15, 9], wind: [62, 30], time: [1.8, .7], opacity: [.6, .35] },
      near: { snow: [20, 34], heart: [38, 24], wind: [105, 45], time: [1.35, .5], opacity: [.35, .3] }
    };
    const planeOrder = ['far', 'mid', 'far', 'mid', 'far', 'near', 'far', 'mid'];
    const pick = ([min, spread]) => min + Math.random() * spread;

    function addStormParticle(kind, index) {
      const particle = document.createElement('span');
      const isHeart = kind === 'heart';
      const planeName = planeOrder[index % planeOrder.length];
      const plane = stormPlanes[planeName];
      particle.className = `storm-particle ${isHeart ? 'storm-heart' : 'storm-snow'} storm-${planeName}`;
      particle.setAttribute('aria-hidden', 'true');
      particle.textContent = isHeart ? (index % 3 === 0 ? '♡' : '♥') : snowGlyphs[index % snowGlyphs.length];

      const duration = pick(plane.time);
      const windX = pick(plane.wind);
      const windY = 6 + Math.random() * 20;
      particle.style.left = `${Math.random() * 100}%`;
      particle.style.top = `${Math.random() * 100}%`;
      particle.style.setProperty('--storm-size', `${pick(isHeart ? plane.heart : plane.snow)}px`);
      particle.style.setProperty('--storm-opacity', `${pick(plane.opacity)}`);
      particle.style.setProperty('--storm-x', `${windX}vw`);
      particle.style.setProperty('--storm-y', `${windY}vh`);
      particle.style.setProperty('--storm-mid-x', `${windX * 0.12}vw`);
      particle.style.setProperty('--storm-mid-y', `${windY * 0.3}vh`);
      particle.style.setProperty('--storm-late-x', `${windX * 0.6}vw`);
      particle.style.setProperty('--storm-late-y', `${windY * 0.5}vh`);
      particle.style.setProperty('--storm-spin', `${isHeart ? -50 + Math.random() * 100 : 0}deg`);
      particle.style.setProperty('--storm-duration', `${duration}s`);
      particle.style.setProperty('--storm-delay', `${Math.random() * 0.9}s`);
      stormParticles.appendChild(particle);
    }

    for (let i = 0; i < snowCount; i += 1) addStormParticle('snow', i);
    for (let i = 0; i < heartCount; i += 1) addStormParticle('heart', i);
  }

  enterSiteButton.addEventListener('click', () => {
    if (enterSiteButton.disabled) return;
    enterSiteButton.disabled = true;
    enterSiteButton.textContent = 'Открываю для тебя…';

    if (stormOverlay) {
      stormOverlay.setAttribute('aria-hidden', 'false');
      createBlizzard();
      stormOverlay.classList.add('is-active');
    }

    // Сначала налетает снег, затем титульная страница растворяется за метелью.
    window.setTimeout(() => {
      welcomeScreen.classList.add('leaving');
    }, reduceMotion ? 0 : 520);

    // Основная страница появляется под метелью, будто её открывает ветер.
    window.setTimeout(() => {
      welcomeScreen.hidden = true;
      document.body.classList.remove('site-locked');
      document.body.classList.add('site-open');
      document.querySelectorAll('[inert]').forEach((element) => element.removeAttribute('inert'));
      document.getElementById('home')?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    }, reduceMotion ? 30 : 1450);

    if (stormOverlay && !reduceMotion) {
      window.setTimeout(() => stormOverlay.classList.add('settling'), 2050);
      window.setTimeout(() => {
        stormOverlay.classList.remove('is-active', 'settling');
        stormOverlay.setAttribute('aria-hidden', 'true');
        stormParticles?.replaceChildren();
      }, 3350);
    } else if (stormOverlay) {
      stormOverlay.classList.remove('is-active', 'settling');
      stormOverlay.setAttribute('aria-hidden', 'true');
    }
  });
}

// Переключение стихотворений с лёгким появлением новой страницы.
const tabs = Array.from(document.querySelectorAll('.poem-tab'));
const poems = Array.from(document.querySelectorAll('.poem-content'));

function showPoem(tab) {
  const targetId = tab.dataset.tab;

  tabs.forEach((item) => {
    const selected = item === tab;
    item.classList.toggle('active', selected);
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
  });

  poems.forEach((poem) => {
    const selected = poem.id === targetId;
    poem.hidden = !selected;
    poem.classList.toggle('active', selected);
  });
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => showPoem(tab));
  tab.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    const nextTab = tabs[(index + direction + tabs.length) % tabs.length];
    showPoem(nextTab);
    nextTab.focus();
  });
});

// Редкие снежинки и маленькие контурные сердечки — отдельно на титульном экране и основном сайте.
if (!reduceMotion) {
  const isSmallScreen = window.matchMedia('(max-width: 600px)').matches;
  const snowCount = isSmallScreen ? 13 : 20;
  const heartCount = isSmallScreen ? 3 : 5;
  const snowGlyphs = ['❄', '❅', '·'];
  const particleLayers = [
    document.getElementById('snowfall'),
    document.getElementById('welcome-particles')
  ].filter(Boolean);

  function addParticle(layer, kind, index) {
    const particle = document.createElement('span');
    const glyph = document.createElement('span');
    const isHeart = kind === 'heart';

    particle.className = `falling-particle ${isHeart ? 'heart' : 'snow'}`;
    particle.setAttribute('aria-hidden', 'true');
    glyph.className = 'particle-glyph';
    glyph.textContent = isHeart ? '♡' : snowGlyphs[index % snowGlyphs.length];

    const duration = isHeart ? 23 + Math.random() * 12 : 17 + Math.random() * 16;
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.setProperty('--particle-size', `${isHeart ? 10 + Math.random() * 5 : 7 + Math.random() * 8}px`);
    particle.style.setProperty('--particle-opacity', `${isHeart ? .24 + Math.random() * .22 : .2 + Math.random() * .32}`);
    particle.style.setProperty('--particle-duration', `${duration}s`);
    particle.style.setProperty('--particle-delay', `${-Math.random() * duration}s`);
    particle.style.setProperty('--particle-drift', `${-38 + Math.random() * 76}px`);
    particle.style.setProperty('--particle-rotation', `${-100 + Math.random() * 200}deg`);
    particle.style.setProperty('--sway-duration', `${3.8 + Math.random() * 4.5}s`);
    particle.style.setProperty('--particle-sway-delay', `${-Math.random() * 5}s`);

    particle.appendChild(glyph);
    layer.appendChild(particle);
  }

  particleLayers.forEach((layer) => {
    for (let i = 0; i < snowCount; i += 1) addParticle(layer, 'snow', i);
    for (let i = 0; i < heartCount; i += 1) addParticle(layer, 'heart', i);
  });
}
