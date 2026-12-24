/**
 * Stories: the list, and the card that walks through one (content: src/stories.js, loaded on
 * first use). The reader sets the pace: nothing moves until Next is pressed, and the globe or
 * timeline stays free to explore in between. `?story=<id>&step=<n>` opens a story at a step.
 */
import './stories.css';

const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
};

export function createStories({ showOnGlobe, showOnTimeline, onStart, onStop, onSyncUrl }) {
  let lib = null; // { STORIES, pinForStep }
  let pins = null;
  let story = null;
  let step = 0;
  let turn = 0; // drops the answer of a slow load when another step was asked for since
  let lastFocus = null;

  // ---- list ----
  const list = el('div', 'stories-panel');
  list.id = 'stories-panel';
  list.hidden = true;
  list.setAttribute('role', 'dialog');
  list.setAttribute('aria-modal', 'true');
  list.setAttribute('aria-labelledby', 'stories-title');
  const box = el('div', 'stories-box');
  const head = el('div', 'stories-head');
  const title = el('h3', null, 'Stories');
  title.id = 'stories-title';
  const closeBtn = el('button', 'stories-x', '×');
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', 'Close stories');
  head.append(title, closeBtn);
  const cards = el('div', 'stories-cards');
  box.append(head, el('p', 'stories-intro', 'Pick one and go at your own pace. Each takes about three minutes.'), cards);
  list.append(box);

  // ---- player ----
  const card = el('section', 'story-card');
  card.id = 'story-card';
  card.hidden = true;
  card.setAttribute('aria-label', 'Story');
  const top = el('div', 'story-top');
  const name = el('span', 'story-name');
  const exit = el('button', 'stories-x', '×');
  exit.type = 'button';
  exit.setAttribute('aria-label', 'Leave the story');
  top.append(name, exit);
  const bar = el('div', 'story-bar');
  bar.setAttribute('aria-hidden', 'true');
  const fill = el('div', 'story-bar-fill');
  bar.append(fill);
  const body = el('div', 'story-body');
  body.setAttribute('aria-live', 'polite');
  const when = el('div', 'story-when');
  const heading = el('h4', 'story-heading');
  const text = el('p', 'story-text');
  body.append(when, heading, text);
  const nav = el('div', 'story-nav');
  const back = el('button', 'story-btn', 'Back');
  const count = el('span', 'story-count');
  const next = el('button', 'story-btn is-primary', 'Next');
  back.type = 'button';
  next.type = 'button';
  nav.append(back, count, next);
  card.append(top, bar, body, nav);
  document.body.append(list, card);

  async function load() {
    if (!lib) lib = await import('./stories.js');
    return lib;
  }

  function closeList() {
    if (list.hidden) return;
    list.hidden = true;
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  }

  async function openList() {
    lastFocus = document.activeElement;
    const { STORIES } = await load();
    if (!cards.childElementCount) {
      for (const s of STORIES) {
        const b = el('button', 'stories-card');
        b.type = 'button';
        const words = el('span', 'stories-card-words');
        words.append(el('span', 'stories-card-title', s.title), el('span', 'stories-card-blurb', s.blurb));
        const icon = el('span', 'stories-card-icon', s.icon);
        icon.setAttribute('aria-hidden', 'true');
        b.append(icon, words);
        b.addEventListener('click', () => start(s.id));
        cards.append(b);
      }
    }
    list.hidden = false;
    cards.querySelector('button')?.focus({ preventScroll: true });
  }

  async function show(n) {
    const mine = ++turn;
    step = Math.max(0, Math.min(story.steps.length - 1, n));
    const s = story.steps[step];
    heading.textContent = s.title;
    text.textContent = s.text;
    when.textContent = '';
    body.scrollTop = 0;
    count.textContent = `${step + 1} of ${story.steps.length}`;
    fill.style.width = `${((step + 1) / story.steps.length) * 100}%`;
    back.disabled = step === 0;
    next.textContent = step === story.steps.length - 1 ? 'More stories' : 'Next';
    if (story.on === 'timeline') {
      when.textContent = showOnTimeline(s.at) || '';
    } else {
      pins ||= (await import('./globe-event-pins.js')).EVENT_PINS;
      if (mine !== turn || !story) return;
      const pin = lib.pinForStep(s, pins);
      if (!pin) return;
      const following = story.steps[step + 1];
      const nextPin = following && lib.pinForStep(following, pins);
      when.textContent = showOnGlobe({
        lat: pin.lat, lng: pin.lng, alt: s.alt, year: s.year ?? pin.year, place: pin.place,
        nextYear: following?.year ?? nextPin?.year,
        pin: (s.year ?? pin.year) === pin.year ? pin : null, // shown even when the map is crowded
      });
    }
    onSyncUrl();
  }

  async function start(id, at = 0) {
    const { STORIES } = await load();
    const found = STORIES.find((s) => s.id === id);
    if (!found) return false;
    list.hidden = true;
    story = found;
    name.textContent = `${found.icon} ${found.title}`;
    onStart(found.on === 'timeline' ? 'cosmic' : 'globe');
    card.hidden = false;
    document.body.classList.add('story-open');
    await show(at);
    next.focus({ preventScroll: true });
    return true;
  }

  function stop({ sync = true } = {}) {
    if (!story) return;
    story = null;
    turn += 1;
    onStop();
    card.hidden = true;
    document.body.classList.remove('story-open');
    if (sync) onSyncUrl();
    window.dispatchEvent(new Event('resize')); // the timeline gets its full height back
  }

  const forward = () => {
    if (step < story.steps.length - 1) return show(step + 1);
    stop();
    return openList();
  };
  closeBtn.addEventListener('click', closeList);
  list.addEventListener('click', (e) => {
    if (e.target === list) closeList();
  });
  exit.addEventListener('click', () => stop());
  back.addEventListener('click', () => show(step - 1));
  next.addEventListener('click', forward);
  document.addEventListener('keydown', (e) => {
    if (!list.hidden) {
      if (e.key === 'Escape') {
        closeList();
        e.stopImmediatePropagation();
      } else if (e.key === 'Tab') {
        const stops = [...list.querySelectorAll('button')];
        const edge = e.shiftKey ? stops[0] : stops[stops.length - 1];
        if (document.activeElement === edge) {
          (e.shiftKey ? stops[stops.length - 1] : stops[0]).focus();
          e.preventDefault();
        }
      }
      return;
    }
    if (!story || e.target.closest?.('input, textarea, select')) return;
    if (e.key === 'Escape') {
      stop();
      e.stopImmediatePropagation();
    } else if (e.key === 'ArrowRight' && card.contains(document.activeElement)) forward();
    else if (e.key === 'ArrowLeft' && card.contains(document.activeElement) && step > 0) show(step - 1);
  }, true);

  return { openList, start, stop, current: () => (story ? { id: story.id, step: step + 1, on: story.on } : null) };
}
