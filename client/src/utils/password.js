// Password rules and stronger-password suggestions (change request #6).

export const PASSWORD_RULES = [
  { label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { label: 'Upper and lower case letters', test: (p) => /[a-z]/.test(p) && /[A-Z]/.test(p) },
  { label: 'A number', test: (p) => /\d/.test(p) },
  { label: 'A special character (e.g. ? , /)', test: (p) => /[^A-Za-z0-9]/.test(p) },
];

const COMMON = ['password', '12345678', 'qwerty', 'letmein', 'welcome', 'legon', 'ghana', 'abc123'];

// 0 = empty, 1 = weak, 2 = fair, 3 = strong
export function passwordStrength(p = '') {
  if (!p) return 0;
  const passed = PASSWORD_RULES.filter((r) => r.test(p)).length;
  const common = COMMON.some((w) => p.toLowerCase().includes(w));
  if (passed === 4 && p.length >= 10 && !common) return 3;
  if (passed >= 3 && !common) return 2;
  return 1;
}

export const STRENGTH_LABEL = ['', 'Weak', 'Fair', 'Strong'];

const WORDS = ['Kente', 'Mango', 'Volta', 'Adinkra', 'Akwaaba', 'Jollof', 'Sankofa', 'Baobab', 'Kenkey', 'Cocoa', 'Harmattan', 'Ashanti', 'Bamboo', 'Plantain'];
const SYMBOLS = ['!', '#', '$', '%', '&', '?', '@'];

function pick(list) {
  if (window.crypto?.getRandomValues) {
    const buf = new Uint32Array(1);
    window.crypto.getRandomValues(buf);
    return list[buf[0] % list.length];
  }
  return list[Math.floor(Math.random() * list.length)];
}

// Easy to remember but strong, e.g. "Sankofa-Volta47!"
export function suggestPassword() {
  let a = pick(WORDS);
  let b = pick(WORDS);
  while (b === a) b = pick(WORDS);
  const n = String(10 + Math.floor(Math.random() * 90));
  return `${a}-${b}${n}${pick(SYMBOLS)}`;
}
