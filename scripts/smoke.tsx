/**
 * Render smoke test.
 *
 * Runs the whole site inside jsdom with WebGL disabled, so both scenes take
 * their static fallback path. It checks the content, the light interaction,
 * the gallery, NODE and the structural/a11y basics — no GPU, no browser.
 *
 *   npm run smoke
 */
import { existsSync, readFileSync } from 'node:fs';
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
}, 20000).unref?.();

const failures: string[] = [];
const check = (label: string, condition: boolean) => {
  if (!condition) failures.push(label);
};
const click = async (element: Element | null) => {
  if (!element) return;
  await act(async () => {
    element.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  });
};
const wait = async (ms: number) => {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, ms));
  });
};

const { default: App } = await import('../src/App');

const container = window.document.getElementById('root');
if (!container) throw new Error('root missing');

console.log('· rendering');
const root = createRoot(container);
await act(async () => {
  root.render(<App />);
});
await wait(500);

const doc = window.document;
const text = doc.body.textContent ?? '';

// ---------- content ----------
const required = [
  'Abdelkhalek',
  'Mammeri',
  'Building ideas into connected systems',
  'Electronics and embedded-systems student',
  'Algeria',
  'SE7ENX',
  'AUREL HOUSE',
  'NEUROHAND',
  'NEXORA',
  'First place',
  'Thirduni Spotlight 2026',
  'Interactive simulation',
  'Try the light',
  'Let’s build something.',
  'AB40D — ALGERIA',
  'SE7ENX Community',
];
required.forEach((needle) => {
  check(`missing content: ${needle}`, text.toLowerCase().includes(needle.toLowerCase()));
});

const forbidden = [
  'GAM Assurances',
  'El Bayadh',
  'CFPA',
  'Nour Bachir',
  'Instagram',
  '@gmail',
  'mailto:',
  'Certification',
  'BMS dashboard',
];
forbidden.forEach((needle) => {
  check(`removed content still present: ${needle}`, !text.toLowerCase().includes(needle.toLowerCase()));
});

check('four project articles', doc.querySelectorAll('article.project').length === 4);
check('one h1', doc.querySelectorAll('h1').length === 1);
check('main landmark', Boolean(doc.querySelector('main#main')));
check('skip link', Boolean(doc.querySelector('.skip-link')));
check('navigation ids match sections', ['home', 'work', 'light', 'about', 'contact'].every((id) => Boolean(doc.getElementById(id))));
check('recognition section exists', Boolean(doc.getElementById('recognition')));
check('thirduni award shown once in work', (text.match(/First Place — Thirduni Spotlight 2026/gi) ?? []).length >= 1);
check('simulated prototype note', /simulated/i.test(text));
check('no undefined text', !text.includes('undefined') && !text.includes('NaN'));

// ---------- portraits and images ----------
const images = [...doc.querySelectorAll('img')];
check('images have alt text', images.every((img) => Boolean(img.getAttribute('alt')?.trim())));
check('lazy project images', images.filter((img) => img.closest('.project')).every((img) => img.getAttribute('loading') === 'lazy'));
const missingImages = images
  .map((img) => img.getAttribute('src') ?? '')
  .filter((src) => src.startsWith('/'))
  .filter((src) => !existsSync(join(process.cwd(), 'public', src)));
check(`missing image files: ${missingImages.join(', ')}`, missingImages.length === 0);
check('portrait used in hero and about', images.filter((img) => img.getAttribute('src') === '/images/portrait.webp').length === 2);

// ---------- light interaction ----------
const stage = doc.querySelector('.light__stage');
check('light stage renders', Boolean(stage));
check('light starts off', stage?.getAttribute('data-state') === 'off');
check('static room fallback active', Boolean(doc.querySelector('.lightfallback')));
check('fallback reflects off state', doc.querySelector('.lightfallback')?.getAttribute('data-on') === 'false');

const onButton = [...doc.querySelectorAll<HTMLButtonElement>('.light__btn')].find((b) => /light on/i.test(b.textContent ?? ''));
const offButton = [...doc.querySelectorAll<HTMLButtonElement>('.light__btn')].find((b) => /light off/i.test(b.textContent ?? ''));
check('two light controls', Boolean(onButton && offButton));

await click(onButton ?? null);
check('light turns on', stage?.getAttribute('data-state') === 'on');
check('light button reflects state', onButton?.getAttribute('aria-pressed') === 'true');
check('fallback reflects on state', doc.querySelector('.lightfallback')?.getAttribute('data-on') === 'true');
check('status announced', /light on/i.test(doc.querySelector('.light__live')?.textContent ?? ''));

await click(offButton ?? null);
check('light turns off again', stage?.getAttribute('data-state') === 'off');
check('off status announced', /light off/i.test(doc.querySelector('.light__live')?.textContent ?? ''));

// ---------- gallery ----------
const photo = doc.querySelector<HTMLButtonElement>('.photo');
await click(photo);
await wait(60);
check('lightbox opens', Boolean(doc.querySelector('.lightbox')));
await click(doc.querySelector('.lightbox__bar .icon-btn'));
await wait(260);
check('lightbox closes', !doc.querySelector('.lightbox'));

// ---------- NODE ----------
await wait(1500);
const nodeBubble = doc.querySelector<HTMLButtonElement>('.node__bubble');
check('NODE bubble exists', Boolean(nodeBubble));
await click(nodeBubble);
check('NODE panel opens', Boolean(doc.querySelector('.node__panel')));
check('NODE text is written copy', (doc.querySelector('.node__text')?.textContent ?? '').length > 20);
check('NODE explains it is not live', /not a live assistant/i.test(doc.querySelector('.node__foot')?.textContent ?? ''));
await click(doc.querySelector('.node__close'));
check('NODE panel closes', !doc.querySelector('.node__panel'));

// ---------- header / menu ----------
const mobileMenu = doc.getElementById('site-menu');
check('mobile menu starts closed', mobileMenu?.hasAttribute('hidden') === true);
const menuButton = doc.querySelector<HTMLButtonElement>('.menu-btn');
await click(menuButton);
check('mobile menu opens', mobileMenu?.hasAttribute('hidden') === false);
await click(menuButton);

// ---------- links ----------
const blankLinks = [...doc.querySelectorAll<HTMLAnchorElement>('a[target="_blank"]')];
check('external links use noopener', blankLinks.every((a) => (a.getAttribute('rel') ?? '').includes('noopener')));
const allowedHosts = ['github.com', 'www.linkedin.com', 'discord.gg', 'www.youtube.com', 'youtu.be'];
const badLinks = [...doc.querySelectorAll<HTMLAnchorElement>('a[href]')]
  .map((a) => a.getAttribute('href') ?? '')
  .filter((href) => /^https?:/.test(href) && !allowedHosts.some((host) => href.startsWith(`https://${host}/`)));
check(`unexpected external links: ${badLinks.join(', ')}`, badLinks.length === 0);
check('GitHub profile linked', blankLinks.some((a) => a.href === 'https://github.com/Ab40D'));
check('LinkedIn linked', blankLinks.some((a) => (a.getAttribute('href') ?? '').includes('linkedin.com/in/abdelkhalekmammeri')));
check('Discord community linked', blankLinks.some((a) => (a.getAttribute('href') ?? '') === 'https://discord.gg/mbAgnsdsG'));

const cvLinks = [...doc.querySelectorAll<HTMLAnchorElement>('a[download]')];
check('CV download wired', cvLinks.length >= 2);
const missingCv = cvLinks
  .map((a) => a.getAttribute('href') ?? '')
  .filter((href) => !existsSync(join(process.cwd(), 'public', href)));
check(`missing CV file: ${missingCv.join(', ')}`, missingCv.length === 0);

const missingTargets = [...doc.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')]
  .map((a) => a.getAttribute('href') ?? '')
  .filter((href) => href.length > 1 && !doc.getElementById(href.slice(1)));
check(`anchors without targets: ${missingTargets.join(', ')}`, missingTargets.length === 0);

const ids = [...doc.querySelectorAll('[id]')].map((el) => el.id);
const dupes = ids.filter((id, index) => ids.indexOf(id) !== index);
check(`duplicate ids: ${dupes.join(', ')}`, dupes.length === 0);

const unnamed = [...doc.querySelectorAll('button')].filter(
  (button) => !(button.getAttribute('aria-label') ?? '').trim() && !(button.textContent ?? '').trim(),
);
check(`buttons without accessible names: ${unnamed.length}`, unnamed.length === 0);

// ---------- static document ----------
const html = readFileSync(join(process.cwd(), 'index.html'), 'utf8');
check('Changa One stylesheet', /fonts\.googleapis\.com[^"]*Changa\+One/.test(html));
check('font preconnect', /fonts\.gstatic\.com/.test(html) && /fonts\.googleapis\.com/.test(html));
check('dark theme colour', /theme-color" content="#080808"/.test(html));
check('document language', /<html lang="en"/.test(html));

if (process.env.OUTLINE) {
  const headings = [...doc.querySelectorAll('h1,h2,h3')].map(
    (heading) => `${heading.tagName}  ${(heading.textContent ?? '').replace(/\s+/g, ' ').trim()}`,
  );
  console.log(headings.join('\n'));
  console.log('sections:', [...doc.querySelectorAll('main > section, article[id], footer')].map((el) => el.id || el.className).join(' | '));
  console.log('CTAs:', [...doc.querySelectorAll('.btn, .work__all')].map((el) => (el.textContent ?? '').replace(/\s+/g, ' ').trim()).join(' | '));
}

// ---------- report ----------
if (failures.length > 0) {
  console.error(`SMOKE FAILED — ${failures.length} issue(s)`);
  failures.forEach((failure) => console.error(`  · ${failure}`));
  process.exitCode = 1;
} else {
  console.log('SMOKE OK');
  console.log(`  nodes: ${doc.querySelectorAll('*').length}`);
  console.log(`  projects: ${doc.querySelectorAll('article.project').length}`);
  console.log(`  photos: ${doc.querySelectorAll('.photo').length}`);
  console.log(`  images: ${doc.querySelectorAll('img').length}`);
}

await act(async () => {
  root.unmount();
});
process.exit(failures.length > 0 ? 1 : 0);
