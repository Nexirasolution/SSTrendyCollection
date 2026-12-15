export function formatINR(n) {
  const formatted = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n || 0);
  return `Rs. ${formatted}`;
}

// seq 1 -> SSTS001, 25 -> SSTS025, 1000 -> SSTS1000
export function genOrderNumber(seq) {
  return `SSTS${String(seq).padStart(3, '0')}`;
}

export function genCouponCheck(code) {
  return (code || '').trim().toUpperCase();
}

export function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(0, 0, 0, 0);
  return d;
}