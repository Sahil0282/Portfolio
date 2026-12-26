/**
 * The one script every page loads (bundled + deferred by Astro). Page-specific
 * behaviour (the project stages, the exhibits, the contact form, the lightbox)
 * lives next to the component that needs it.
 */
import { initTheme } from './theme';
import { initXray } from './xray';
import { initImageDevelop } from './motion';
import { initClock, initCopy } from './details';

initTheme();
initXray();
initImageDevelop();
initClock();
initCopy();
