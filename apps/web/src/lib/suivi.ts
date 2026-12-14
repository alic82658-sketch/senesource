/** Suivi volontaire, sans compte. Le stockage peut être refusé sur un navigateur privé. */
const KEY = 'senesource:suivis:v1';
type Suivis = Record<string, string>;
export function lireSuivis(): Suivis {
  try {
    const lecture = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    if (!lecture || typeof lecture !== 'object' || Array.isArray(lecture)) return {};
    return Object.fromEntries(
      Object.entries(lecture).filter(([id, date]) => /^[-a-z0-9]+$/.test(id) && typeof date === 'string'),
    ) as Suivis;
  } catch {
    return {};
  }
}
export function enregistrer(slug: string, edition: string | null) {
  const suivis = lireSuivis();
  if (edition === null) delete suivis[slug];
  else suivis[slug] = edition;
  try {
    localStorage.setItem(KEY, JSON.stringify(suivis));
    window.dispatchEvent(new Event('ss-suivi'));
    return true;
  } catch {
    return false;
  }
}
