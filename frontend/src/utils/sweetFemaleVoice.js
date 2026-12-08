const FEMALE_VOICE_PATTERNS = [
  'swara',
  'neerja',
  'heera',
  'kalpana',
  'aditi',
  'raveena',
  'veena',
  'priya',
  'kajal',
  'ananya',
  'shruti',
  'google हिन्दी',
  'google hindi',
  'google uk english female',
  'google us english',
  'aria',
  'jenny',
  'zira',
  'samantha',
  'victoria',
  'karen',
  'moira',
  'tessa',
  'serena',
  'female',
  'woman',
  'girl',
];

const MALE_VOICE_PATTERNS = [
  'ravi',
  'hemant',
  'prabhat',
  'madhur',
  'mark',
  'david',
  'george',
  'daniel',
  'alex',
  'ryan',
  'guy',
  'male',
  'man',
  'boy',
];

function isExplicitMale(voice) {
  const name = (voice?.name || '').toLowerCase();
  const gender = (voice?.gender || '').toLowerCase();
  if (gender === 'male') return true;
  return MALE_VOICE_PATTERNS.some((p) => new RegExp(`\\b${p}\\b`, 'i').test(name));
}

function isSweetFemale(voice) {
  const name = (voice?.name || '').toLowerCase();
  const gender = (voice?.gender || '').toLowerCase();
  if (gender === 'female') return true;
  return FEMALE_VOICE_PATTERNS.some((p) => name.includes(p));
}

/**
 * Picks a consistent sweet female voice matching the greeting voice across Hindi, Hinglish, and English.
 */
export function pickSweetFemaleVoice(synth, preferredLang = 'hi-IN') {
  if (!synth || typeof synth.getVoices !== 'function') return null;
  const voices = synth.getVoices();
  if (!Array.isArray(voices) || voices.length === 0) return null;

  const langPrefix = preferredLang.split('-')[0].toLowerCase();

  // 1. Exact language + known sweet female voice (same voice family as greeting)
  const exactFemale = voices.find(
    (v) => v.lang?.toLowerCase() === preferredLang.toLowerCase() && isSweetFemale(v) && !isExplicitMale(v)
  );
  if (exactFemale) return exactFemale;

  // 2. Same base language + known female voice
  const baseFemale = voices.find(
    (v) => v.lang?.toLowerCase().startsWith(langPrefix) && isSweetFemale(v) && !isExplicitMale(v)
  );
  if (baseFemale) return baseFemale;

  // 3. Any Indian female voice (hi-IN / en-IN) so Hinglish & English stay consistent with Hindi greeting
  const indianFemale = voices.find(
    (v) =>
      ['hi-in', 'en-in'].includes((v.lang || '').toLowerCase()) &&
      isSweetFemale(v) &&
      !isExplicitMale(v)
  );
  if (indianFemale) return indianFemale;

  // 4. Any non-male voice in preferred language or English
  const nonMalePreferred = voices.find(
    (v) => v.lang?.toLowerCase().startsWith(langPrefix) && !isExplicitMale(v)
  );
  if (nonMalePreferred) return nonMalePreferred;

  // 5. Any known sweet female voice available on the system (never fall back to a male voice if avoidable)
  const anyFemale = voices.find((v) => isSweetFemale(v) && !isExplicitMale(v));
  if (anyFemale) return anyFemale;

  return voices.find((v) => !isExplicitMale(v)) || voices[0];
}
