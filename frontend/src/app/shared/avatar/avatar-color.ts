const PERSON_COLORS = ['c-indigo', 'c-rose', 'c-gold'] as const;

/** The same person gets the same color everywhere, however the name is capitalized. */
export function avatarColor(name: string): string {
  // The mockup hashes names as usually written ("Sheba"), so normalize to that form.
  const lower = name.trim().toLowerCase();
  const key = lower.charAt(0).toUpperCase() + lower.slice(1);
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return PERSON_COLORS[hash % PERSON_COLORS.length];
}
