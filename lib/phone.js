// Indian mobile numbers arrive as 9876543210, 09876543210, or +91 98765 43210.
// Store and compare the 10-digit local form. Anything else is rejected.

export function normalizeIndianMobile(input) {
  let digits = String(input || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return digits;
}
