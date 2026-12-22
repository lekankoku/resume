import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import { readConsent, saveConsent, startClarity, stopClarity, trackEvent } from './analytics.ts';

let loadedScripts: { src: string }[];
let writtenCookies: string[];
let observedSections: { matches: (selector: string) => boolean }[];
let reportIntersection: (entries: object[]) => void;
let clickListeners: Set<(event: object) => void>;
let reloadCount: number;

beforeEach(() => {
  loadedScripts = [];
  writtenCookies = [];
  observedSections = [{ matches: (selector) => selector === '#experience' }];
  clickListeners = new Set();
  reloadCount = 0;
  const storedValues = new Map<string, string>();
  setGlobal('window', {});
  setGlobal('localStorage', {
    getItem: (key: string) => storedValues.get(key) ?? null,
    setItem: (key: string, value: string) => storedValues.set(key, value),
  });
  setGlobal('location', { hostname: 'lekankoku.com', reload: () => reloadCount++ });
  setGlobal('document', {
    createElement: () => ({}),
    head: { append: (script: { src: string }) => loadedScripts.push(script) },
    addEventListener: (_: string, listener: (event: object) => void) => clickListeners.add(listener),
    removeEventListener: (_: string, listener: (event: object) => void) => clickListeners.delete(listener),
    querySelectorAll: () => observedSections,
    set cookie(value: string) {
      writtenCookies.push(value);
    },
  });
  setGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: (entries: object[]) => void) {
        reportIntersection = callback;
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  );
});

describe('consent choice', () => {
  it('remembers a stored choice and ignores unknown values', () => {
    // Given no choice yet
    assert.equal(readConsent(), null);

    // When a choice is saved
    saveConsent('denied');

    // Then it is remembered, while unrecognised values count as no choice
    assert.equal(readConsent(), 'denied');
    localStorage.setItem('analytics-consent', 'maybe');
    assert.equal(readConsent(), null);
  });

  it('treats blocked browser storage as no choice', (context) => {
    // Given a browser that blocks storage
    context.mock.method(console, 'warn', () => {});
    const blockStorage = () => {
      throw new Error('blocked');
    };
    setGlobal('localStorage', { getItem: blockStorage, setItem: blockStorage });

    // When a choice is saved and read
    saveConsent('granted');

    // Then the page keeps working without a remembered choice
    assert.equal(readConsent(), null);
  });
});

describe('Clarity', () => {
  it('sends nothing before consent', () => {
    // Given a visitor who has not accepted
    // When an event happens
    trackEvent('clicked-email');

    // Then Clarity is neither loaded nor called
    assert.deepEqual(loadedScripts, []);
    assert.equal(window.clarity, undefined);
  });

  it('loads once with advertising storage denied', () => {
    // Given a visitor who accepted
    // When Clarity is started twice
    startClarity();
    startClarity();

    // Then it loads once and receives analytics consent only
    assert.equal(loadedScripts.length, 1);
    assert.equal(loadedScripts[0].src, 'https://www.clarity.ms/tag/zwy7qcrge1');
    assert.deepEqual(window.clarity?.q, [
      ['consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' }],
    ]);
  });

  it('reports viewed sections and email clicks until cleaned up', () => {
    // Given Clarity is running
    const stopTracking = startClarity();

    // When a section is viewed and links are clicked
    reportIntersection([
      { isIntersecting: false, target: observedSections[0] },
      { isIntersecting: true, target: observedSections[0] },
    ]);
    clickListeners.forEach((listener) => listener({ target: { closest: () => null } }));
    clickListeners.forEach((listener) => listener({ target: { closest: () => ({}) } }));

    // Then only the viewed section and the email click are reported
    assert.deepEqual(window.clarity?.q?.slice(1), [
      ['event', 'viewed-experience'],
      ['event', 'clicked-email'],
    ]);
    stopTracking();
    assert.equal(clickListeners.size, 0);
  });

  it('withdraws consent, clears cookies and reloads', () => {
    // Given Clarity is running
    startClarity();

    // When consent is withdrawn
    stopClarity();

    // Then Clarity is told, its cookies expire and the page restarts without it
    assert.deepEqual(window.clarity?.q?.at(-1), [
      'consentv2',
      { ad_Storage: 'denied', analytics_Storage: 'denied' },
    ]);
    assert.ok(writtenCookies.includes('_clck=; Max-Age=0; Path=/; Domain=lekankoku.com'));
    assert.ok(writtenCookies.includes('_clsk=; Max-Age=0; Path=/; Domain=lekankoku.com'));
    assert.equal(reloadCount, 1);
  });
});

function setGlobal(name: string, value: object): void {
  Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
}
