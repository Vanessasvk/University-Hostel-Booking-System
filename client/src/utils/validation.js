// Only student emails from schools whose students stay at Bani are allowed (change request #5).
// Add a school here to allow its students to sign up.
export const ALLOWED_DOMAINS = [
  { domain: 'st.ug.edu.gh', school: 'University of Ghana' },
  { domain: 'upsamail.edu.gh', school: 'UPSA' },
];

export const UG_DOMAIN = '@st.ug.edu.gh';

export function emailDomain(email = '') {
  return email.trim().toLowerCase().split('@')[1] || '';
}

export function isUgEmail(email = '') {
  const value = email.trim();
  if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(value)) return false;
  return ALLOWED_DOMAINS.some((d) => emailDomain(value) === d.domain);
}

export function schoolForEmail(email = '') {
  return ALLOWED_DOMAINS.find((d) => d.domain === emailDomain(email))?.school || null;
}

export const UG_EMAIL_ERROR = 'Use your student email (ending in @st.ug.edu.gh or @upsamail.edu.gh)';
