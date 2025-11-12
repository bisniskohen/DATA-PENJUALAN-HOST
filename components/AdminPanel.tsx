import React, { useState } from 'react';
import { Host, CommissionRule } from '../types';
import { PlusIcon, TrashIcon } from './icons';

interface AdminPanelProps {
  addHost: (name: string, target: number, accountName: string) => void;
  commissionRules: CommissionRule[];
  setCommissionRules: React.Dispatch<React.SetStateAction<CommissionRule[]>>;
}

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
};

export const AdminPanel: React.FC<AdminPanelProps> = ({ addHost, commissionRules, setCommissionRules }) => {
  const [hostName, setHostName] = useState('');
  const [hostTarget, setHostTarget] = useState('');
  const [hostAccountName, setHostAccountName] = useState('');
  
  const [newRuleThreshold, setNewRuleThreshold] = useState('');
  const [newRuleRate, setNewRuleRate] = useState('');

  const handleAddHost = (e: React.FormEvent) => {
    e.preventDefault();
    if (hostName.trim() && hostTarget && hostAccountName.trim()) {
      addHost(hostName.trim(), parseFloat(hostTarget), hostAccountName.trim());
      setHostName('');
      setHostTarget('');
      setHostAccountName('');
    }
  };
  
  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if(newRuleThreshold && newRuleRate) {
        const newRule: CommissionRule = {
            id: crypto.randomUUID(),
            threshold: parseFloat(newRuleThreshold),
            rate: parseFloat(newRuleRate) / 100,
        };
        const updatedRules = [...commissionRules, newRule].sort((a, b) => a.threshold - b.threshold);
        setCommissionRules(updatedRules);
        setNewRuleThreshold('');
        setNewRuleRate('');
    }
  };
  
  const handleRemoveRule = (id: string) => {
    setCommissionRules(commissionRules.filter(rule => rule.id !== id));
  };

  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-xl mb-8">
      <h2 className="text-2xl font-bold mb-6 text-indigo-400">Admin Controls</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Add Host Form */}
        <div>
          <h3 className="text-xl font-semibold mb-4">Add New Host</h3>
          <form onSubmit={handleAddHost} className="space-y-4">
            <div>
              <label htmlFor="hostName" className="block text-sm font-medium text-gray-300">Host Name</label>
              <input
                id="hostName"
                type="text"
                value={hostName}
                onChange={(e) => setHostName(e.target.value)}
                placeholder="e.g., Jane Doe"
                className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                required
              />
            </div>
             <div>
              <label htmlFor="hostAccountName" className="block text-sm font-medium text-gray-300">Account Name</label>
              <input
                id="hostAccountName"
                type="text"
                value={hostAccountName}
                onChange={(e) => setHostAccountName(e.target.value)}
                placeholder="e.g., @janedoe.shop"
                className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                required
              />
            </div>
            <div>
              <label htmlFor="hostTarget" className="block text-sm font-medium text-gray-300">Sales Target (IDR)</label>
              <input
                id="hostTarget"
                type="number"
                value={hostTarget}
                onChange={(e) => setHostTarget(e.target.value)}
                placeholder="e.g., 50000000"
                className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full flex justify-center items-center gap-2 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-gray-900"
            >
              <PlusIcon className="h-5 w-5" />
              Add Host
            </button>
          </form>
        </div>

        {/* Commission Rules */}
        <div>
          <h3 className="text-xl font-semibold mb-4">Commission Rules</h3>
          <div className="space-y-2 mb-4">
            {commissionRules.map(rule => (
                <div key={rule.id} className="flex justify-between items-center bg-gray-700 p-2 rounded">
                    <span>Omset &gt; {formatCurrency(rule.threshold)}: <span className="font-bold text-green-400">{(rule.rate * 100).toFixed(1)}%</span></span>
                    <button onClick={() => handleRemoveRule(rule.id)} className="text-red-400 hover:text-red-300">
                        <TrashIcon className="h-5 w-5" />
                    </button>
                </div>
            ))}
            {commissionRules.length === 0 && <p className="text-gray-400 text-sm">No commission rules set.</p>}
          </div>
          <form onSubmit={handleAddRule} className="space-y-4 bg-gray-900/50 p-4 rounded-md">
            <div className="flex gap-4">
                <div className="flex-1">
                    <label htmlFor="threshold" className="block text-sm font-medium text-gray-300">Min. Omset (IDR)</label>
                    <input type="number" id="threshold" value={newRuleThreshold} onChange={e => setNewRuleThreshold(e.target.value)} placeholder="e.g., 10000000" className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" required />
                </div>
                <div className="w-1/3">
                    <label htmlFor="rate" className="block text-sm font-medium text-gray-300">Rate (%)</label>
                    <input type="number" id="rate" value={newRuleRate} onChange={e => setNewRuleRate(e.target.value)} placeholder="e.g., 5" className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" required />
                </div>
            </div>
            <button type="submit" className="w-full flex justify-center items-center gap-2 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 focus:ring-offset-gray-900">
                <PlusIcon className="h-5 w-5"/> Add Rule
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
