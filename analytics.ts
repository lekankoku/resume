export type ConsentChoice = 'granted' | 'denied';

type ClarityFunction = ((...args: unknown[]) => void) & { q?: unknown[][] };

declare global {
  interface Window {
    clarity?: ClarityFunction;
  }
}

const CLARITY_PROJECT_ID = 'zwy7qcrge1';
const CONSENT_STORAGE_KEY = 'analytics-consent';
const CLARITY_COOKIE_NAMES = ['_clck', '_clsk'];
const TRACKED_SECTIONS = {
  'viewed-ai': '#ai',
  'viewed-experience': '#experience',
  'viewed-skills': '#skills',
  'viewed-references': '#background',
  'viewed-contact': '#contact',
};

export function readConsent(): ConsentChoice | null {
  try {
    const storedChoice = localStorage.getItem(CONSENT_STORAGE_KEY);
    return storedChoice === 'granted' || storedChoice === 'denied' ? storedChoice : null;
  } catch {
    return null;
  }
}

export function saveConsent(consentChoice: ConsentChoice): void {
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, consentChoice);
  } catch {
    console.warn('Consent choice could not be stored');
  }
}

export function startClarity(): () => void {
  loadClarity();
  return trackPageInteractions();
}

export function stopClarity(): void {
  sendClarityConsent('denied');
  for (const cookieName of CLARITY_COOKIE_NAMES) {
    document.cookie = `${cookieName}=; Max-Age=0; Path=/`;
    document.cookie = `${cookieName}=; Max-Age=0; Path=/; Domain=${location.hostname}`;
  }
  location.reload();
}

export function trackEvent(eventName: string): void {
  window.clarity?.('event', eventName);
}

function loadClarity(): void {
  if (window.clarity) return;
  const queuedCalls: unknown[][] = [];
  window.clarity = Object.assign((...args: unknown[]) => void queuedCalls.push(args), {
    q: queuedCalls,
  });
  sendClarityConsent('granted');
  const clarityScript = document.createElement('script');
  clarityScript.async = true;
  clarityScript.src = `https://www.clarity.ms/tag/${CLARITY_PROJECT_ID}`;
  document.head.append(clarityScript);
}

function sendClarityConsent(analyticsConsent: ConsentChoice): void {
  window.clarity?.('consentv2', { ad_Storage: 'denied', analytics_Storage: analyticsConsent });
}

function trackPageInteractions(): () => void {
  const handleClick = (event: MouseEvent) => {
    if ((event.target as Element).closest('a[href^="mailto:"]')) trackEvent('clicked-email');
  };
  document.addEventListener('click', handleClick);

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries.filter(({ isIntersecting }) => isIntersecting)) {
        const viewedSection = Object.entries(TRACKED_SECTIONS).find(([, selector]) =>
          entry.target.matches(selector)
        );
        if (viewedSection) trackEvent(viewedSection[0]);
        sectionObserver.unobserve(entry.target);
      }
    },
    { rootMargin: '-30% 0px' }
  );
  document
    .querySelectorAll(Object.values(TRACKED_SECTIONS).join(','))
    .forEach((section) => sectionObserver.observe(section));

  return () => {
    document.removeEventListener('click', handleClick);
    sectionObserver.disconnect();
  };
}
