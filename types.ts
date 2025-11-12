export type SalesSession = 'Pagi' | 'Siang' | 'Malam';

export interface SalesData {
  id: string;
  startRevenue: number;
  endRevenue: number;
  duration: number; // in hours
  session: SalesSession;
  date: string;
}

export interface Host {
  id:string;
  name: string;
  accountName: string;
  target: number;
  salesHistory: SalesData[];
}

export interface CommissionRule {
  id: string;
  threshold: number;
  rate: number; // as a decimal, e.g., 0.05 for 5%
}
