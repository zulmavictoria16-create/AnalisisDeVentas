export interface SalesRecord {
  Cliente: string;
  País: string;
  Canal: string;
  "Forma de pago": string;
  Producto: string;
  Vendedor: string;
  Fecha: Date;
  Ventas: number;
  Cantidad: number;
}

export interface DashboardFilters {
  dateRange: { start: Date | null; end: Date | null };
  countries: string[];
  channels: string[];
  sellers: string[];
  products: string[];
  paymentMethods: string[];
}
