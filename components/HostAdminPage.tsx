import React, { useState } from 'react';
import { Host, MonthlyTarget } from '../types';
import { EditIcon, TrashIcon, PlusIcon } from './icons';

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
};

const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// Target Form component, internal to this page
const TargetForm: React.FC<{
    onSubmit: (data: Omit<MonthlyTarget, 'id'>) => void;
    initialData?: MonthlyTarget | null;
    onCancel?: () => void;
}> = ({ onSubmit, initialData = null, onCancel }) => {
    const [year, setYear] = useState(initialData?.year || new Date().getFullYear());
    const [month, setMonth] = useState(initialData?.month || new Date().getMonth() + 1);
    const [target, setTarget] = useState(initialData?.target.toString() || '');
    const [prizeDescription, setPrizeDescription] = useState(initialData?.prizeDescription || '');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit({
            year: Number(year),
            month: Number(month),
            target: parseFloat(target),
            prizeDescription,
        });
        if (!initialData) {
            setTarget('');
            setPrizeDescription('');
        }
    };

    return (
         <form onSubmit={handleSubmit} className="space-y-4 bg-gray-900/50 p-4 rounded-md mt-4">
            <h4 className="text-lg font-semibold text-indigo-400">{initialData ? 'Edit Target' : 'Add New Target'}</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="year" className="block text-sm font-medium text-gray-300">Year</label>
                    <input type="number" id="year" value={year} onChange={e => setYear(Number(e.target.value))} className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" required />
                </div>
                <div>
                    <label htmlFor="month" className="block text-sm font-medium text-gray-300">Month</label>
                    <select id="month" value={month} onChange={e => setMonth(Number(e.target.value))} className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" required>
                        {monthNames.map((name, index) => <option key={index} value={index + 1}>{name}</option>)}
                    </select>
                </div>
                <div className="sm:col-span-2">
                    <label htmlFor="target" className="block text-sm font-medium text-gray-300">Sales Target (IDR)</label>
                    <input type="number" id="target" value={target} onChange={e => setTarget(e.target.value)} placeholder="e.g., 50000000" className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" required />
                </div>
                <div className="sm:col-span-2">
                    <label htmlFor="prize" className="block text-sm font-medium text-gray-300">Prize Description</label>
                    <input type="text" id="prize" value={prizeDescription} onChange={e => setPrizeDescription(e.target.value)} placeholder="e.g., Bonus Rp 500,000" className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" required />
                </div>
            </div>
            <div className="flex gap-2">
                <button type="submit" className="flex-1 flex justify-center items-center gap-2 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-gray-900">
                    <PlusIcon className="h-5 w-5"/> {initialData ? 'Update Target' : 'Add Target'}
                </button>
                {onCancel && <button type="button" onClick={onCancel} className="flex-1 text-center py-2 px-4 border border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-300 bg-gray-700 hover:bg-gray-600">Cancel</button>}
            </div>
        </form>
    );
};


interface HostAdminPageProps {
  host: Host;
  onBack: () => void;
  updateHostInfo: (hostId: string, updatedData: Partial<Pick<Host, 'name' | 'accountName'>>) => void;
  deleteHost: (hostId: string) => void;
  addMonthlyTarget: (hostId: string, data: Omit<MonthlyTarget, 'id'>) => void;
  updateMonthlyTarget: (hostId: string, data: MonthlyTarget) => void;
  deleteMonthlyTarget: (hostId: string, targetId: string) => void;
}

export const HostAdminPage: React.FC<HostAdminPageProps> = ({ host, onBack, updateHostInfo, deleteHost, addMonthlyTarget, updateMonthlyTarget, deleteMonthlyTarget }) => {
  const [editingTarget, setEditingTarget] = useState<MonthlyTarget | null>(null);

  const handleAddSubmit = (data: Omit<MonthlyTarget, 'id'>) => {
    addMonthlyTarget(host.id, data);
  };
  
  const handleUpdateSubmit = (data: Omit<MonthlyTarget, 'id'>) => {
    if (editingTarget) {
      updateMonthlyTarget(host.id, { ...data, id: editingTarget.id });
      setEditingTarget(null);
    }
  };
  
  return (
     <div className="bg-gray-800 rounded-lg shadow-xl p-6">
        <button onClick={onBack} className="mb-6 text-sm font-medium text-indigo-400 hover:text-indigo-300">
            &larr; Back to Admin Panel
        </button>
        <div className="flex justify-between items-start mb-6">
            <div>
            <h3 className="text-3xl font-bold text-white">{host.name}</h3>
            <p className="text-lg text-gray-400">{host.accountName}</p>
            </div>
            <button onClick={() => deleteHost(host.id)} className="flex items-center gap-2 text-sm bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded">
                <TrashIcon className="h-4 w-4" /> Delete Host
            </button>
        </div>
        
        <div className="p-4 border-t border-gray-700">
            <h4 className="text-xl font-semibold mb-2">Monthly Targets</h4>
             <div className="space-y-2 mb-4 max-h-96 overflow-y-auto pr-2">
                {host.monthlyTargets.length > 0 ? host.monthlyTargets.map(target => (
                    <div key={target.id} className="bg-gray-700 p-3 rounded-md flex justify-between items-center">
                        <div>
                            <p className="font-semibold">{monthNames[target.month - 1]} {target.year}</p>
                            <p className="text-sm text-indigo-300">Target: {formatCurrency(target.target)}</p>
                            <p className="text-sm text-yellow-300">Prize: {target.prizeDescription}</p>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => setEditingTarget(target)} className="text-gray-400 hover:text-indigo-400 p-1"><EditIcon className="h-5 w-5"/></button>
                            <button onClick={() => window.confirm('Are you sure?') && deleteMonthlyTarget(host.id, target.id)} className="text-gray-400 hover:text-red-400 p-1"><TrashIcon className="h-5 w-5"/></button>
                        </div>
                    </div>
                )) : <p className="text-sm text-gray-400 text-center py-4">No monthly targets set for this host.</p>}
             </div>

             {editingTarget ? (
                <TargetForm onSubmit={handleUpdateSubmit} initialData={editingTarget} onCancel={() => setEditingTarget(null)} />
             ) : (
                <TargetForm onSubmit={handleAddSubmit} />
             )}
        </div>
    </div>
  );
};
