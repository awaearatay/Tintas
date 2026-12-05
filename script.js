const swatches = document.querySelectorAll('.swatches button');
const colorPreview = document.querySelector('.paint-brush');
const colorLabel = document.querySelector('.color-label b');
swatches.forEach((button) => {
  button.addEventListener('click', () => {
    colorPreview.style.backgroundColor = button.style.getPropertyValue('--swatch');
    colorLabel.textContent = button.dataset.name;
  });
});
const menuButton = document.querySelector('.menu-button');
const menu = document.querySelector('#menu');
menuButton.addEventListener('click', () => {
  const closed = menu.classList.toggle('closed');
  menuButton.setAttribute('aria-expanded', String(!closed));
});

const carousel = document.querySelector('.product-carousel');
// O carrossel anda no celular (1 produto) e no PC (2 ou 3 produtos por vez).
const pcScreen = matchMedia('(min-width: 768px)');
const wideScreen = matchMedia('(min-width: 1181px)');
let carouselStarted = false;
function startCarousel() {
  if (carouselStarted || !carousel) return;
  carouselStarted = true;
  const perView = wideScreen.matches ? 3 : pcScreen.matches ? 2 : 1;
  carousel.style.setProperty('--pv', perView);
  const track = carousel.querySelector('.product-track');
  const slides = [...track.querySelectorAll('.product-slide')];
  const dots = carousel.querySelector('.product-dots');
  const count = document.querySelector('.product-count');
  const pauseButton = carousel.querySelector('.product-pause');
  const headClones = slides.slice(0, perView).map(slide => slide.cloneNode(true));
  const tailClones = slides.slice(-perView).map(slide => slide.cloneNode(true));
  [...headClones, ...tailClones].forEach(clone => {
    clone.inert = true;
    clone.setAttribute('aria-hidden', 'true');
  });
  track.prepend(...tailClones);
  track.append(...headClones);
  let position = perView;
  let moving = false;
  let paused = false;
  let timer;
  let finishTimer;
  let touchX = null;
  function paint(animate = true) {
    track.classList.toggle('is-resetting', !animate);
    track.style.transform = `translate3d(-${position * 100 / perView}%, 0, 0)`;
    const selected = (((position - perView) % slides.length) + slides.length) % slides.length;
    if (perView === 1) slides.forEach((slide, i) => {
      slide.inert = i !== selected;
      slide.setAttribute('aria-hidden', String(i !== selected));
    });
    [...dots.children].forEach((dot, i) => dot.setAttribute('aria-current', String(i === selected)));
    count.textContent = `${selected + 1} / ${slides.length}`;
  }
  function settle() {
    if (!moving) return;
    clearTimeout(finishTimer);
    if (position < perView) position += slides.length;
    else if (position >= slides.length + perView) position -= slides.length;
    paint(false);
    void track.offsetWidth;
    moving = false;
  }
  function moveTo(next) {
    if (moving || next === position) return;
    position = next;
    moving = true;
    paint(true);
    finishTimer = setTimeout(settle, 2200);
  }
  function schedule() {
    clearInterval(timer);
    if (!paused) timer = setInterval(() => moveTo(position + 1), 4000);
  }
  track.addEventListener('transitionend', event => {
    if (event.target === track && event.propertyName === 'transform') settle();
  });
  slides.forEach((slide, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Mostrar produto ${i + 1}`);
    dot.addEventListener('click', () => { moveTo(i + perView); schedule(); });
    dots.appendChild(dot);
  });
  carousel.querySelector('.product-prev').addEventListener('click', () => { moveTo(position - 1); schedule(); });
  carousel.querySelector('.product-next').addEventListener('click', () => { moveTo(position + 1); schedule(); });
  pauseButton.addEventListener('click', () => {
    paused = !paused;
    pauseButton.textContent = paused ? 'Reproduzir' : 'Pausar';
    pauseButton.setAttribute('aria-pressed', String(paused));
    schedule();
  });
  carousel.addEventListener('touchstart', event => { touchX = event.changedTouches[0].clientX; }, { passive: true });
  carousel.addEventListener('touchend', event => {
    if (touchX === null) return;
    const delta = event.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(delta) > 45) { moveTo(position + (delta < 0 ? 1 : -1)); schedule(); }
  }, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearInterval(timer);
    else { settle(); schedule(); }
  });
  paint(false);
  schedule();
}
startCarousel();
[pcScreen, wideScreen].forEach(query => query.addEventListener('change', () => { if (carouselStarted) location.reload(); else startCarousel(); }));
