export function formatINR(amount, compact = false) {
  const num = Number(amount || 0);
  if (compact) {
    if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
    if (num >= 100000) return `₹${(num / 100000).toFixed(2)} L`;
    if (num >= 1000) return `₹${(num / 1000).toFixed(0)}K`;
  }
  return `₹${Math.round(num).toLocaleString('en-IN')}`;
}

export function formatKM(km) {
  const num = Number(km || 0);
  if (num === 0) return 'Brand New';
  return `${num.toLocaleString('en-IN')} km`;
}

export function calculateEMI(principal, annualRate = 9.5, tenureMonths = 60) {
  const p = Number(principal || 0);
  if (p <= 0 || tenureMonths <= 0) return { emi: 0, totalPayment: 0, totalInterest: 0 };
  const r = annualRate / 12 / 100;
  if (r === 0) {
    const emi = Math.round(p / tenureMonths);
    return { emi, totalPayment: p, totalInterest: 0 };
  }
  const factor = Math.pow(1 + r, tenureMonths);
  const emi = (p * r * factor) / (factor - 1);
  const totalPayment = emi * tenureMonths;
  return {
    emi: Math.round(emi),
    totalPayment: Math.round(totalPayment),
    totalInterest: Math.round(totalPayment - p),
  };
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function titleCase(str) {
  if (!str) return '';
  return String(str)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export const VEHICLE_TYPE_LABELS = {
  new: { label: 'Brand New', badge: 'badge-emerald' },
  used: { label: 'Certified Used', badge: 'badge-blue' },
  scrap: { label: 'Eco Scrap', badge: 'badge-gold' },
};

export const STATUS_BADGE_MAP = {
  available: 'badge-emerald',
  reserved: 'badge-gold',
  pending: 'badge-blue',
  sold: 'badge-accent',
  confirmed: 'badge-blue',
  processing: 'badge-purple',
  shipped: 'badge-gold',
  delivered: 'badge-emerald',
  in_progress: 'badge-purple',
  completed: 'badge-emerald',
  cancelled: 'badge-accent',
  scheduled: 'badge-emerald',
  contacted: 'badge-gold',
  closed: 'badge-neutral',
};

export const FALLBACK_CAR_IMAGE =
  'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200';
