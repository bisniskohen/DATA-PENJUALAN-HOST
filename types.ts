export type SalesSession = 'Pagi' | 'Siang' | 'Malam';

export interface SalesData {
  id: string;
  startRevenue: number;
  endRevenue: number;
  duration: number; // in hours
  session: SalesSession;
  date: string;
}

export interface MonthlyTarget {
  id: string;
  year: number;
  month: number; // 1-12
  target: number;
  prizeDescription: string;
}

export interface Host {
  id:string;
  name: string;
  accountName: string;
  monthlyTargets: MonthlyTarget[];
  salesHistory: SalesData[];
}

export interface CommissionRule {
  id: string;
  threshold: number;
  rate: number; // as a decimal, e.g., 0.05 for 5%
}
