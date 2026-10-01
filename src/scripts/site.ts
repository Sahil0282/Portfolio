/**
 * The one script every page loads (bundled + deferred by Astro). Page-specific
 * behaviour — the hero lens, the contact form, the lightbox — lives next to
 * the component that needs it.
 */
import { initTheme } from './theme';
import { initXray } from './xray';
import { initCounters, initImageDevelop, initMagnetic, initReveals } from './motion';
import { initClock, initCopy } from './details';
import { initCursor, initTilt } from './interactions';

initTheme();
initXray();
initReveals();
initImageDevelop();
initCounters();
initMagnetic();
initTilt();
initCursor();
initClock();
initCopy();
