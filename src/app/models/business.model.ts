export type BusinessType = 'Ecommerce' | 'Restaurant';
export interface NewBusiness { name: string; type: BusinessType; primaryColor: string; secondaryColor: string; }
export interface Business extends NewBusiness { id: string; }
