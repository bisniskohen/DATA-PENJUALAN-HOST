import React, { useMemo } from 'react';
import { Host, CommissionRule } from '../types';

interface HostCardProps {
  host: Host;
  commissionRules: CommissionRule[];
  onManageSales: (hostId: string) => void;
}

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
};

const calculateCommission = (omset: number, rules: CommissionRule[]): number => {
    let applicableRate = 0;
    const sortedRules = [...rules].sort((a,b) => a.threshold - b.threshold);
    for (const rule of sortedRules) {
        if (omset >= rule.threshold) {
            applicableRate = rule.rate;
        } else {
            break; 
        }
    }
    return omset * applicableRate;
};

export const HostCard: React.FC<HostCardProps> = ({ host, commissionRules, onManageSales }) => {
  
  const { monthlyOmset, monthlyCommission, currentTarget } = useMemo(() => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    
    const target = host.monthlyTargets.find(t => t.year === currentYear && t.month === currentMonth) || null;

    const currentMonthSales = host.salesHistory.filter(sale => {
      const saleDate = new Date(sale.date);
      return saleDate.getFullYear() === currentYear && saleDate.getMonth() + 1 === currentMonth;
    });

    let omset = 0;
    let commission = 0;
    currentMonthSales.forEach(sale => {
      const saleOmset = sale.endRevenue - sale.startRevenue;
      omset += saleOmset;
      commission += calculateCommission(saleOmset, commissionRules);
    });
    
    return { monthlyOmset: omset, monthlyCommission: commission, currentTarget: target };
  }, [host.salesHistory, host.monthlyTargets, commissionRules]);

  const progress = currentTarget && currentTarget.target > 0 ? (monthlyOmset / currentTarget.target) * 100 : 0;
  
  return (
    <div className="bg-gray-800 rounded-lg shadow-xl flex flex-col transition hover:ring-2 hover:ring-indigo-500">
      <div className="p-4 flex-grow">
        <div className="flex justify-between items-start">
            <div>
              <h3 className="text-2xl font-bold text-white">{host.name}</h3>
              <p className="text-sm text-gray-400">{host.accountName}</p>
              {currentTarget ? (
                <p className="text-sm text-indigo-400 mt-1">Target Bulan Ini: {formatCurrency(currentTarget.target)}</p>
              ) : (
                <p className="text-sm text-yellow-500 mt-1">Target bulan ini belum diatur.</p>
              )}
            </div>
        </div>
      
        <div className="mt-4">
            <p className="text-sm text-gray-300 mb-1">Progress Bulan Ini ({progress.toFixed(1)}%)</p>
            <div className="w-full bg-gray-700 rounded-full h-2.5">
            <div className="bg-green-500 h-2.5 rounded-full" style={{ width: `${Math.min(progress, 100)}%` }}></div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4 text-center">
                <div>
                    <p className="text-sm text-gray-400">Omset Bulan Ini</p>
                    <p className="text-lg font-semibold text-green-400">{formatCurrency(monthlyOmset)}</p>
                </div>
                <div>
                    <p className="text-sm text-gray-400">Komisi Bulan Ini</p>
                    <p className="text-lg font-semibold text-yellow-400">{formatCurrency(monthlyCommission)}</p>
                </div>
            </div>
        </div>
      </div>

      <div className="p-4 bg-gray-800/50 rounded-b-lg">
        <button 
            onClick={() => onManageSales(host.id)} 
            className="w-full text-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-gray-900"
        >
            Kelola Penjualan
        </button>
      </div>
    </div>
  );
};
