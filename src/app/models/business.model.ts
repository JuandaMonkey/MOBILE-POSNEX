export type BusinessType = 'Ecommerce' | 'Restaurant';
export interface NewBusiness { name: string; type: BusinessType; primaryColor: string; secondaryColor: string; }
export interface Business extends NewBusiness { id: string; }

export interface BrandPalette { name: string; primary: string; secondary: string; }

/** Combinaciones listas para elegir con un toque; también se puede ajustar cada color. */
export const BRAND_PALETTES: readonly BrandPalette[] = [
  { name: 'Tinta y oro', primary: '#171614', secondary: '#d5bd8d' },
  { name: 'Bosque', primary: '#304d3d', secondary: '#e6c98b' },
  { name: 'Marino', primary: '#1f3a5f', secondary: '#f2c14e' },
  { name: 'Vino', primary: '#6d1f3a', secondary: '#f3d9b1' },
  { name: 'Terracota', primary: '#b5543c', secondary: '#fff1df' },
  { name: 'Lavanda', primary: '#4b3f72', secondary: '#e7dcff' }
];
