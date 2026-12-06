import { copy } from '../copy.js';

export function formatValue(value: number | null, unit: string): string {
  return value === null ? copy.unknown : `${value} ${unit}`;
}

export function signedChange(amount: number | null, unit: string): string {
  if (amount === null) return copy.unavailable;

  return `${amount > 0 ? '+' : ''}${amount} ${unit}`;
}
