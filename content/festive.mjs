// Christmas and New Year theme. ONE SWITCH for the whole site.
// - Set `enabled: false` to turn the theme off completely.
// - Or leave it on: the build removes the theme by itself after `endsOn` (the site is rebuilt daily).
// Only the English pages get the theme. The Arabic and Gulf pages stay as they are.
export const festiveSettings = { enabled: true, startsOn: '2026-12-01', endsOn: '2027-01-05' };
const today = new Date().toISOString().slice(0, 10);
export const festiveOn = festiveSettings.enabled && today >= festiveSettings.startsOn && today <= festiveSettings.endsOn;
