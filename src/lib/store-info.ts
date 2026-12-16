export const STORE_NAME = 'MAISON ÉLITE';
export const STORE_TAGLINE = 'Where world-class fashion meets your doorstep';

export const CONTACT = {
  email: 'gurmeetsingh854105@gmail.com',
  phone: '9162478890',
  phoneDisplay: '+91 91624 78890',
  address: 'Fashion District, Mumbai, India',
};

export function formatPrice(value: number): string {
  return `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
