export function formatGHS(amount, { decimals = 0 } = {}) {
  const value = Number(amount || 0);
  return `GH₵ ${value.toLocaleString('en-GH', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function formatDate(value, { withYear = true } = {}) {
  if (!value) return '';
  const date = new Date(value);
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    ...(withYear ? { year: 'numeric' } : {}),
  });
}

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export function maskPhone(phone = '') {
  const digits = phone.replace(/\s/g, '');
  if (digits.length < 7) return phone;
  return `${digits.slice(0, 3)} *** ${digits.slice(-4)}`;
}
