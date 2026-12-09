const hero = document.querySelector('.cinematic-hero');
const shots = [...hero.querySelectorAll('.hero-shot')];
const title = hero.querySelector('h1');
const caption = hero.querySelector('.hero-shot-label');
const progress = document.querySelector('#hero-progress');
const count = document.querySelector('#hero-scene-count');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const categoryLink = hero.querySelector('.hero-category-link');
const dockButtons = [...hero.querySelectorAll('.selected-dock [data-scene]')];
const format = value => String(value).padStart(2, '0');
progress.max = String((shots.length - 1) * 100);
let target = 0;
let current = 0;
let vertical = 0;
let renderedVertical = 0;
let frame = 0;
let activeScene = -1;

function render() {
  frame = 0;
  const immediate = reducedMotion.matches;
  current += (target - current) * (immediate ? 1 : .13);
  renderedVertical += (vertical - renderedVertical) * (immediate ? 1 : .13);
  if (Math.abs(current - target) < .002) current = target;
  if (Math.abs(renderedVertical - vertical) < .002) renderedVertical = vertical;

  const index = Math.round(current);
  for (const [shotIndex, shot] of shots.entries()) {
    const offset = current - shotIndex;
    const distance = Math.min(1, Math.abs(offset));
    const blend = 1 - distance * distance * (3 - 2 * distance);
    const visible = immediate ? Number(shotIndex === index) : blend;
    shot.style.opacity = String(visible);
    shot.style.setProperty('--shift-x', immediate ? '0%' : `${offset * -8}%`);
    shot.style.setProperty('--shift-y', immediate ? '0%' : `${renderedVertical * -2}%`);
    shot.style.setProperty('--turn', immediate ? '0deg' : `${offset * -30}deg`);
    shot.style.setProperty('--tilt', immediate ? '0deg' : `${renderedVertical * 4}deg`);
    shot.style.setProperty('--zoom', immediate ? '1' : String(1.04 + distance * .11));
  }
  if (index !== activeScene) {
    activeScene = index;
    shots.forEach((shot, shotIndex) => shot.setAttribute('aria-hidden', String(shotIndex !== index)));
    title.replaceChildren(...shots[index].dataset.title.split('|').flatMap((line, i) =>
      i ? [document.createElement('br'), document.createTextNode(line)] : [document.createTextNode(line)]));
    caption.textContent = shots[index].dataset.caption || shots[index].dataset.label;
    count.textContent = `${format(index + 1)} / ${format(shots.length)}`;
    dockButtons.forEach(button => button.toggleAttribute('data-active', Number(button.dataset.scene) === index));
  }
  if (current !== target || renderedVertical !== vertical) frame = requestAnimationFrame(render);
}

function setPlayhead(value) {
  target = Math.max(0, Math.min(shots.length - 1, value));
  progress.value = String(Math.round(target * 100));
  progress.setAttribute('aria-valuetext', shots[Math.round(target)].dataset.label);
  if (!frame) frame = requestAnimationFrame(render);
}

hero.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || reducedMotion.matches || event.target.closest('a, .hero-playback')) return;
  const rect = hero.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width;
  vertical = Math.max(-1, Math.min(1, 2 * (event.clientY - rect.top) / rect.height - 1));
  setPlayhead((x - .12) / .76 * (shots.length - 1));
});
hero.addEventListener('pointerleave', () => {
  vertical = 0;
  setPlayhead(Math.round(target));
});
categoryLink.addEventListener('click', event => {
  const name = shots[activeScene < 0 ? 0 : activeScene].dataset.label;
  const list = document.querySelector('.index-list');
  const row = list && [...list.querySelectorAll('.index-row')]
    .find(candidate => candidate.querySelector('strong').textContent === name);
  if (row) {
    event.preventDefault();
    row.click();
  }
});
progress.addEventListener('input', () => setPlayhead(Number(progress.value) / 100));
dockButtons.forEach(button => {
  button.addEventListener('mouseenter', () => setPlayhead(Number(button.dataset.scene)));
  button.addEventListener('focus', () => setPlayhead(Number(button.dataset.scene)));
  button.addEventListener('click', () => categoryLink.click());
});
setPlayhead(0);
