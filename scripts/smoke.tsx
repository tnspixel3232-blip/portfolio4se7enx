/**
 * Render smoke test.
 *
 * Runs the whole application inside jsdom with WebGL disabled, so every 3D
 * scene takes its documented static fallback path. Catches runtime errors in
 * the React tree, missing assets references and broken interactions without
 * needing a GPU or a browser binary.
 *
 *   npx tsx scripts/smoke.tsx
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';
import * as React from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';

const dom = new JSDOM('<!doctype html><html><head></head><body><div id="root"></div></body></html>', {
  url: 'http://localhost:5173/',
  pretendToBeVisual: true,
});

const { window } = dom;

class MockIntersectionObserver {
  private callback: IntersectionObserverCallback;
  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
  }
  observe(target: Element) {
    this.callback(
      [{ isIntersecting: true, target, intersectionRatio: 1 } as unknown as IntersectionObserverEntry],
      this as unknown as IntersectionObserver,
    );
  }
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
  root = null;
  rootMargin = '';
  thresholds = [];
}

class MockResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

const matchMedia = (query: string) => ({
  matches: query.includes('prefers-reduced-motion'),
  media: query,
  onchange: null,
  addListener: () => {},
  removeListener: () => {},
  addEventListener: () => {},
  removeEventListener: () => {},
  dispatchEvent: () => false,
});

Object.assign(globalThis, {
  window,
  document: window.document,
  HTMLElement: window.HTMLElement,
  Element: window.Element,
  Node: window.Node,
  Event: window.Event,
  CustomEvent: window.CustomEvent,
  KeyboardEvent: window.KeyboardEvent,
  MouseEvent: window.MouseEvent,
  getComputedStyle: window.getComputedStyle.bind(window),
  requestAnimationFrame: (callback: FrameRequestCallback) => window.setTimeout(() => callback(Date.now()), 16),
  cancelAnimationFrame: (handle: number) => window.clearTimeout(handle),
  IntersectionObserver: MockIntersectionObserver,
  ResizeObserver: MockResizeObserver,
  matchMedia,
  scrollTo: () => {},
  innerWidth: 1440,
  innerHeight: 900,
  devicePixelRatio: 1,
});

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
Object.assign(globalThis, { Window: window.Window, HTMLCanvasElement: window.HTMLCanvasElement });
Object.defineProperty(globalThis, 'navigator', { value: window.navigator, configurable: true });
Object.defineProperty(window, 'innerWidth', { value: 1440, configurable: true });
Object.defineProperty(window, 'innerHeight', { value: 900, configurable: true });

window.matchMedia = matchMedia as unknown as typeof window.matchMedia;
window.IntersectionObserver = MockIntersectionObserver as unknown as typeof IntersectionObserver;
window.ResizeObserver = MockResizeObserver as unknown as typeof ResizeObserver;
Object.defineProperty(window.HTMLElement.prototype, 'scrollIntoView', { value: () => {}, writable: true });
Object.defineProperty(window.Element.prototype, 'getBoundingClientRect', {
  value: () => ({ top: 0, left: 0, right: 1440, bottom: 900, width: 1440, height: 900, x: 0, y: 0, toJSON: () => ({}) }),
  writable: true,
});
// No WebGL: exercises the static fallback of every scene.
window.HTMLCanvasElement.prototype.getContext = (() => null) as unknown as HTMLCanvasElement['getContext'];

(globalThis as unknown as { React: typeof React }).React = React;

setTimeout(() => {
  console.error('SMOKE TIMEOUT');
  process.exit(2);
}, 15000).unref?.();

const failures: string[] = [];
const check = (label: string, condition: boolean) => {
  if (!condition) failures.push(label);
};

const { default: App } = await import('../src/App');

const container = window.document.getElementById('root');
if (!container) throw new Error('root missing');

console.log('· rendering');
const root = createRoot(container);
await act(async () => {
  root.render(<App />);
});
// allow lazy scene imports and effects to settle
await act(async () => {
  await new Promise((resolve) => setTimeout(resolve, 400));
});

console.log('· rendered');
const text = window.document.body.textContent ?? '';
const html = window.document.body.innerHTML;

const required = [
  'The Engineering World',
  'I build intelligent systems that connect people',
  'Five levels',
  'SE7ENX',
  'AUREL HOUSE',
  'NEXORA',
  'NEUROHAND',
  'HAND-SIGN RECOGNITION',
  'IoT MQTT COMMAND SYSTEM',
  'THIRDUNI SPOTLIGHT',
  'First Place',
  'Centre Universitaire Nour Bachir',
  'CFPA Chetit Mebarka',
  'Let’s build',
  'ENGINEERING THROUGH',
  'EXPERIMENTATION.',
  'ENGINEERING EXPERIMENTS',
];

required.forEach((needle) => {
  check(`missing content: ${needle}`, text.toUpperCase().includes(needle.toUpperCase()));
});

check('no unhandled static fallback labels', !text.includes('undefined'));
check('project articles rendered', window.document.querySelectorAll('article.project').length === 8);
check('verification ledger present', window.document.querySelectorAll('.verification__row').length >= 6);
check('external links have rel', [...window.document.querySelectorAll('a[target="_blank"]')].every((a) => (a.getAttribute('rel') ?? '').includes('noopener')));
check('images have alt text', [...window.document.querySelectorAll('img')].every((img) => Boolean(img.getAttribute('alt'))));
check('all images use local assets', [...window.document.querySelectorAll('img')].every((img) => (img.getAttribute('src') ?? '').startsWith('/images/')));
const fs = await import('node:fs');
const path = await import('node:path');
const missingAssets = [...window.document.querySelectorAll('img')]
  .map((img) => img.getAttribute('src') ?? '')
  .filter((src) => src.startsWith('/images/'))
  .filter((src) => !fs.existsSync(path.join(process.cwd(), 'public', src)));
check(`missing image files: ${missingAssets.join(', ')}`, missingAssets.length === 0);
check('skip link present', Boolean(window.document.querySelector('.skip-link')));
check('single h1', window.document.querySelectorAll('h1').length === 1);
check('main landmark', Boolean(window.document.querySelector('main#main')));

// Interaction: switch a signal stage and confirm the panel updates.
const stages = [...window.document.querySelectorAll<HTMLButtonElement>('.signal__stage')];
check('seven signal stages', stages.length === 7);
if (stages[3]) {
  await act(async () => {
    stages[3].dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  });
  const panel = window.document.querySelector('.signal__panel');
  check('signal panel updates', (panel?.textContent ?? '').includes('Controller'));
}

// Interaction: open a lightbox figure.
const figure = window.document.querySelector<HTMLButtonElement>('.figure');
if (figure) {
  await act(async () => {
    figure.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  });
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 60));
  });
  check('lightbox opens', Boolean(window.document.querySelector('.lightbox')));
  const close = window.document.querySelector<HTMLButtonElement>('.lightbox__bar .icon-btn');
  if (close) {
    await act(async () => {
      close.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
    });
  }
}

// Interaction: NODE floating companion.
const nodeButton = [...window.document.querySelectorAll<HTMLButtonElement>('.nav__tools .tool-btn')].find((button) =>
  button.textContent?.includes('NODE'),
);
if (nodeButton) {
  await act(async () => {
    nodeButton.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  });
  check('NODE companion opens', Boolean(window.document.querySelector('.companion__panel')));
  check('NODE shows a caption', (window.document.querySelector('.companion__caption')?.textContent ?? '').length > 20);
  const mute = window.document.querySelector<HTMLButtonElement>('.companion__head-actions .companion__icon');
  if (mute) {
    await act(async () => {
      mute.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
    });
    check('NODE mute is a toggle', mute.getAttribute('aria-pressed') === 'true');
  }
}

// Interaction: project category filters.
const filterChips = [...window.document.querySelectorAll<HTMLButtonElement>('.filter-chip')];
check('project filters render', filterChips.length === 4);
const buildingChip = filterChips.find((chip) => (chip.textContent ?? '').includes('Smart buildings'));
if (buildingChip) {
  await act(async () => {
    buildingChip.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  });
  const remaining = window.document.querySelectorAll('.project').length;
  check('filter narrows the list', remaining > 0 && remaining < 8);
  check('filter is announced', buildingChip.getAttribute('aria-pressed') === 'true');
  const allChip = filterChips.find((chip) => (chip.textContent ?? '').includes('All work'));
  await act(async () => {
    allChip?.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  });
  check('filter restores every project', window.document.querySelectorAll('.project').length === 8);
}

// Interaction: building level rows.
const levelButtons = window.document.querySelectorAll<HTMLButtonElement>('.level-row__btn');
check('five building levels', levelButtons.length === 5);
if (levelButtons[2]) {
  await act(async () => {
    levelButtons[2].dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  });
  check('level row expands', levelButtons[2].getAttribute('aria-expanded') === 'true');
}

// A11y spot checks
check('buttons have accessible names', [...window.document.querySelectorAll('button')].every((button) => {
  const name = button.getAttribute('aria-label') ?? button.textContent ?? '';
  return name.trim().length > 0;
}));
check('no aria-hidden on focusable ancestors', !html.includes('aria-hidden="true" tabindex'));

if (process.env.OUTLINE) {
  const headings = [...window.document.querySelectorAll('h1,h2,h3')].map(
    (h) => `${h.tagName}  ${(h.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 80)}`,
  );
  console.log(headings.join('\n'));
  console.log('sections:', [...window.document.querySelectorAll('section[id], article[id]')].map((s) => s.id).join(' '));
}

// ---- structural audit: links, images, ids, accessible names ----
const doc = window.document;
const ids = [...doc.querySelectorAll('[id]')].map((el) => el.id);
const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
if (dupes.length) failures.push(`duplicate ids: ${dupes.join(', ')}`);

const missingTargets = [...doc.querySelectorAll('a[href^="#"]')]
  .map((a) => a.getAttribute('href') ?? '')
  .filter((href) => href.length > 1 && !doc.getElementById(href.slice(1)));
if (missingTargets.length) failures.push(`anchors without targets: ${missingTargets.join(', ')}`);

const allowedHosts = [
  'github.com',
  'www.linkedin.com',
  'discord.gg',
  'www.youtube.com',
  'youtu.be',
  'se7en-bay.vercel.app',
];
const badLinks = [...doc.querySelectorAll('a[href]')]
  .map((a) => a.getAttribute('href') ?? '')
  .filter((href) => /^https?:/.test(href) && !allowedHosts.some((host) => href.startsWith(`https://${host}/`)));
if (badLinks.length) failures.push(`unexpected external links: ${badLinks.join(', ')}`);

const cvLinks = [...doc.querySelectorAll<HTMLAnchorElement>('a[download]')].map((a) => a.getAttribute('href') ?? '');
check('CV download is wired', cvLinks.length > 0);
const missingCv = cvLinks.filter((href) => !existsSync(join(process.cwd(), 'public', href)));
if (missingCv.length) failures.push(`missing CV file: ${missingCv.join(', ')}`);

const missingImages = [...doc.querySelectorAll('img')]
  .map((img) => img.getAttribute('src') ?? '')
  .filter((src) => src.startsWith('/') && !existsSync(join(process.cwd(), 'public', src)));
if (missingImages.length) failures.push(`missing image files: ${missingImages.join(', ')}`);

const unnamed = [...doc.querySelectorAll('button')].filter(
  (b) => !(b.getAttribute('aria-label') ?? '').trim() && !(b.textContent ?? '').trim(),
);
if (unnamed.length) failures.push(`buttons without accessible names: ${unnamed.length}`);

if (failures.length > 0) {
  console.error(`SMOKE FAILED — ${failures.length} issue(s)`);
  failures.forEach((failure) => console.error(`  · ${failure}`));
  process.exitCode = 1;
} else {
  console.log('SMOKE OK');
  console.log(`  nodes: ${window.document.querySelectorAll('*').length}`);
  console.log(`  projects: ${window.document.querySelectorAll('article.project').length}`);
  console.log(`  figures: ${window.document.querySelectorAll('.figure').length}`);
  console.log(`  images: ${window.document.querySelectorAll('img').length}`);
}

root.unmount();
process.exit(failures.length > 0 ? 1 : 0);
