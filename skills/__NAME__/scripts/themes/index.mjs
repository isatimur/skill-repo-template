// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import ruled from './ruled.mjs';
import signal from './signal.mjs';

export const THEMES = Object.fromEntries([ruled, signal].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'ruled';
