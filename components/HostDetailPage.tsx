import React, { useState, useMemo } from 'react';
import { Host, SalesData, CommissionRule, SalesSession } from '../types';
import { TrashIcon, EditIcon, PlusIcon } from './icons';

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

// Sales Form component, internal to this page
const SalesForm: React.FC<{
    onSubmit: (data: Omit<SalesData, 'id'>) => void;
    initialData?: SalesData | null;
    onCancel?: () => void;
}> = ({ onSubmit, initialData = null, onCancel }) => {
    const [date, setDate] = useState(initialData?.date || new Date().toISOString().split('T')[0]);
    const [session, setSession] = useState<SalesSession>(initialData?.session || 'Pagi');
    const [startRevenue, setStartRevenue] = useState(initialData?.startRevenue.toString() || '0');
    const [endRevenue, setEndRevenue] = useState(initialData?.endRevenue.toString() || '');
    const [duration, setDuration] = useState(initialData?.duration.toString() || '');
    const [error, setError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const start = parseFloat(startRevenue);
        const end = parseFloat(endRevenue);
        const dur = parseFloat(duration);

        if (end < start) {
            setError('End revenue must be greater than start revenue.');
            return;
        }
        if (isNaN(start) || isNaN(end) || isNaN(dur) || dur <= 0) {
            setError('Please fill in all fields with valid numbers.');
            return;
        }
        setError('');
        onSubmit({ date, session, startRevenue: start, endRevenue: end, duration: dur });
        if (!initialData) { // Clear form only on add, not edit
            setDate(new Date().toISOString().split('T')[0]);
            setSession('Pagi');
            setStartRevenue(end.toString()); // Pre-fill start revenue with last end revenue
            setEndRevenue('');
            setDuration('');
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 bg-gray-900/50 p-4 rounded-md mt-4">
            <h4 className="text-lg font-semibold text-indigo-400">{initialData ? 'Edit Sales' : 'Add New Sales'}</h4>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                 <div>
                    <label htmlFor="date" className="block text-sm font-medium text-gray-300">Date</label>
                    <input type="date" id="date" value={date} onChange={e => setDate(e.target.value)} className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" required />
                </div>
                 <div>
                    <label htmlFor="session" className="block text-sm font-medium text-gray-300">Session</label>
                    <select id="session" value={session} onChange={e => setSession(e.target.value as SalesSession)} className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" required>
                        <option>Pagi</option>
                        <option>Siang</option>
                        <option>Malam</option>
                    </select>
                </div>
                <div>
                    <label htmlFor="startRevenue" className="block text-sm font-medium text-gray-300">Start Revenue</label>
                    <input type="number" id="startRevenue" value={startRevenue} onChange={e => setStartRevenue(e.target.value)} placeholder="0" className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" required />
                </div>
                <div>
                    <label htmlFor="endRevenue" className="block text-sm font-medium text-gray-300">End Revenue</label>
                    <input type="number" id="endRevenue" value={endRevenue} onChange={e => setEndRevenue(e.target.value)} placeholder="e.g., 15000000" className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" required />
                </div>
                <div className="sm:col-span-2">
                    <label htmlFor="duration" className="block text-sm font-medium text-gray-300">Duration (hours)</label>
                    <input type="number" id="duration" value={duration} onChange={e => setDuration(e.target.value)} placeholder="e.g., 4" className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" required />
                </div>
            </div>
            <div className="flex gap-2">
                <button type="submit" className="flex-1 w-full flex justify-center items-center gap-2 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-gray-900">
                    <PlusIcon className="h-5 w-5"/> {initialData ? 'Update Sales' : 'Add Sales'}
                </button>
                {onCancel && <button type="button" onClick={onCancel} className="flex-1 text-center py-2 px-4 border border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-300 bg-gray-700 hover:bg-gray-600">Cancel</button>}
            </div>
        </form>
    )
}

interface HostDetailPageProps {
  host: Host;
  commissionRules: CommissionRule[];
  onBack: () => void;
  addSalesData: (hostId: string, data: Omit<SalesData, 'id'>) => void;
  updateSalesData: (hostId: string, data: SalesData) => void;
  deleteSalesData: (hostId: string, salesDataId: string) => void;
}

export const HostDetailPage: React.FC<HostDetailPageProps> = ({ host, commissionRules, onBack, addSalesData, updateSalesData, deleteSalesData }) => {
  const [editingSales, setEditingSales] = useState<SalesData | null>(null);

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
  
  const handleAddSubmit = (data: Omit<SalesData, 'id'>) => {
    addSalesData(host.id, data);
  };

  const handleUpdateSubmit = (data: Omit<SalesData, 'id'>) => {
    if(editingSales) {
        updateSalesData(host.id, {...data, id: editingSales.id});
        setEditingSales(null);
    }
  };

  return (
    <div className="bg-gray-800 rounded-lg shadow-xl p-6">
        <button onClick={onBack} className="mb-6 text-sm font-medium text-indigo-400 hover:text-indigo-300">
            &larr; Back to Dashboard
        </button>
        <div className="flex justify-between items-start mb-6">
            <div>
            <h3 className="text-3xl font-bold text-white">{host.name}</h3>
            <p className="text-lg text-gray-400">{host.accountName}</p>
            </div>
        </div>

        {/* Performance Summary */}
        <div className="bg-gray-900/50 rounded-lg p-4 mb-6">
            <h4 className="text-xl font-semibold mb-4 text-indigo-300">Ringkasan Bulan Ini</h4>
            {currentTarget ? (
                 <>
                    <div className="mb-4">
                        <div className="flex justify-between items-baseline mb-1">
                            <span className="text-sm text-gray-300">Progress Target ({progress.toFixed(1)}%)</span>
                            <span className="text-sm font-medium text-indigo-400">Target: {formatCurrency(currentTarget.target)}</span>
                        </div>
                        <div className="w-full bg-gray-700 rounded-full h-3">
                            <div className="bg-green-500 h-3 rounded-full" style={{ width: `${Math.min(progress, 100)}%` }}></div>
                        </div>
                    </div>
                    {currentTarget.prizeDescription && (
                         <div className="text-center bg-yellow-500/10 border border-yellow-500/30 text-yellow-300 p-3 rounded-lg">
                            <p className="font-bold text-lg">🎁 Hadiah Bulan Ini 🎁</p>
                            <p className="text-md">{currentTarget.prizeDescription}</p>
                        </div>
                    )}
                 </>
            ) : (
                <p className="text-center text-yellow-400 bg-yellow-900/50 p-3 rounded-lg">Target untuk bulan ini belum diatur. Silakan hubungi admin.</p>
            )}
           
            <div className="mt-4 grid grid-cols-2 gap-4 text-center">
                <div>
                    <p className="text-sm text-gray-400">Total Omset Bulan Ini</p>
                    <p className="text-xl font-semibold text-green-400">{formatCurrency(monthlyOmset)}</p>
                </div>
                <div>
                    <p className="text-sm text-gray-400">Total Komisi Bulan Ini</p>
                    <p className="text-xl font-semibold text-yellow-400">{formatCurrency(monthlyCommission)}</p>
                </div>
            </div>
        </div>

        {/* Sales Management Section */}
        <div className="p-4 border-t border-gray-700">
            <h4 className="text-xl font-semibold mb-2">Riwayat & Entri Penjualan</h4>
            <div className="space-y-2 mb-4 max-h-96 overflow-y-auto pr-2">
                {host.salesHistory.length > 0 ? host.salesHistory.map(sale => {
                    const omset = sale.endRevenue - sale.startRevenue;
                    const commission = calculateCommission(omset, commissionRules);
                    return (
                        <div key={sale.id} className="bg-gray-700 p-3 rounded-md flex justify-between items-center">
                           <div>
                                <p className="font-semibold">{sale.date} - {sale.session}</p>
                                <p className="text-sm text-gray-300">Omset: {formatCurrency(omset)}</p>
                                <p className="text-sm text-yellow-400">Komisi: {formatCurrency(commission)}</p>
                           </div>
                           <div className="flex gap-2">
                                <button onClick={() => setEditingSales(sale)} className="text-gray-400 hover:text-indigo-400 p-1"><EditIcon className="h-5 w-5"/></button>
                                <button onClick={() => window.confirm('Are you sure?') && deleteSalesData(host.id, sale.id)} className="text-gray-400 hover:text-red-400 p-1"><TrashIcon className="h-5 w-5"/></button>
                           </div>
                        </div>
                    )
                }) : <p className="text-sm text-gray-400 text-center py-4">Belum ada data penjualan yang tercatat.</p>}
            </div>

            {editingSales ? (
                <SalesForm onSubmit={handleUpdateSubmit} initialData={editingSales} onCancel={() => setEditingSales(null)} />
            ) : (
                <SalesForm onSubmit={handleAddSubmit} />
            )}
        </div>
    </div>
  );
};
