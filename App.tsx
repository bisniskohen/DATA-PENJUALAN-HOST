import React, { useState, useEffect, useMemo } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { HostCard } from './components/HostCard';
import { Host, CommissionRule, SalesData } from './types';
import { HostDetailPage } from './components/HostDetailPage';
import { EditIcon, TrashIcon } from './components/icons';

const SAMPLE_RULES: CommissionRule[] = [
  { id: '1', threshold: 10000000, rate: 0.05 },
  { id: '2', threshold: 25000000, rate: 0.075 },
  { id: '3', threshold: 50000000, rate: 0.1 },
];

const SAMPLE_HOSTS: Host[] = [
  {
    id: 'host1',
    name: 'Alice',
    accountName: '@alice.shop',
    target: 50000000,
    salesHistory: [
      { id: 'sale1', startRevenue: 0, endRevenue: 12000000, duration: 4, session: 'Pagi', date: '2023-10-26' },
      { id: 'sale2', startRevenue: 12000000, endRevenue: 30000000, duration: 5, session: 'Siang', date: '2023-10-26' },
    ],
  },
  {
    id: 'host2',
    name: 'Bob',
    accountName: '@bob.store',
    target: 75000000,
    salesHistory: [
        { id: 'sale3', startRevenue: 0, endRevenue: 45000000, duration: 6, session: 'Malam', date: '2023-10-25' },
    ],
  },
];

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
};

const EditableHostRow: React.FC<{ host: Host; onSave: (id: string, data: Partial<Host>) => void; onCancel: () => void; }> = ({ host, onSave, onCancel }) => {
    const [name, setName] = useState(host.name);
    const [accountName, setAccountName] = useState(host.accountName);
    const [target, setTarget] = useState(host.target.toString());

    const handleSave = () => {
        onSave(host.id, { name, accountName, target: parseFloat(target) });
    };

    return (
        <div className="grid grid-cols-5 gap-4 items-center bg-gray-700 p-2 rounded">
            <input value={name} onChange={e => setName(e.target.value)} className="col-span-1 bg-gray-600 p-1 rounded" />
            <input value={accountName} onChange={e => setAccountName(e.target.value)} className="col-span-1 bg-gray-600 p-1 rounded" />
            <input type="number" value={target} onChange={e => setTarget(e.target.value)} className="col-span-1 bg-gray-600 p-1 rounded" />
            <div className="col-span-2 flex justify-end gap-2">
                <button onClick={handleSave} className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm">Save</button>
                <button onClick={onCancel} className="bg-gray-500 hover:bg-gray-600 text-white px-3 py-1 rounded text-sm">Cancel</button>
            </div>
        </div>
    );
};


const App: React.FC = () => {
  const [hosts, setHosts] = useState<Host[]>([]);
  const [commissionRules, setCommissionRules] = useState<CommissionRule[]>([]);
  const [view, setView] = useState<'dashboard' | 'admin'>('dashboard');
  const [selectedHostId, setSelectedHostId] = useState<string | null>(null);
  const [editingHostId, setEditingHostId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedHosts = localStorage.getItem('hosts');
      setHosts(savedHosts ? JSON.parse(savedHosts) : SAMPLE_HOSTS);
    } catch (error) {
      console.error("Failed to parse hosts from localStorage", error);
      setHosts(SAMPLE_HOSTS);
    }

    try {
      const savedRules = localStorage.getItem('commissionRules');
      setCommissionRules(savedRules ? JSON.parse(savedRules) : SAMPLE_RULES);
    } catch (error) {
      console.error("Failed to parse commission rules from localStorage", error);
      setCommissionRules(SAMPLE_RULES);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('hosts', JSON.stringify(hosts));
  }, [hosts]);

  useEffect(() => {
    localStorage.setItem('commissionRules', JSON.stringify(commissionRules));
  }, [commissionRules]);

  const addHost = (name: string, target: number, accountName: string) => {
    const newHost: Host = {
      id: crypto.randomUUID(),
      name,
      accountName,
      target,
      salesHistory: [],
    };
    setHosts(prevHosts => [...prevHosts, newHost]);
  };

  const updateHost = (hostId: string, updatedData: Partial<Pick<Host, 'name' | 'target' | 'accountName'>>) => {
    setHosts(prevHosts =>
      prevHosts.map(host =>
        host.id === hostId ? { ...host, ...updatedData } : host
      )
    );
    setEditingHostId(null);
  };
  
  const deleteHost = (hostId: string) => {
    if(window.confirm('Are you sure you want to delete this host and all their sales data? This action cannot be undone.')) {
      setHosts(prevHosts => prevHosts.filter(host => host.id !== hostId));
      // If we are on the detail page of the deleted host, go back to dashboard
      if(selectedHostId === hostId) {
          setSelectedHostId(null);
          setView('dashboard');
      }
    }
  };

  const addSalesData = (hostId: string, data: Omit<SalesData, 'id'>) => {
    const newSalesData: SalesData = { ...data, id: crypto.randomUUID() };
    setHosts(prevHosts =>
      prevHosts.map(host => {
        if (host.id === hostId) {
          const updatedHistory = [...host.salesHistory, newSalesData].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
          return { ...host, salesHistory: updatedHistory };
        }
        return host;
      })
    );
  };
  
  const updateSalesData = (hostId: string, data: SalesData) => {
    setHosts(prevHosts =>
      prevHosts.map(host => {
        if (host.id === hostId) {
          const updatedHistory = host.salesHistory.map(sale =>
            sale.id === data.id ? data : sale
          ).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
          return { ...host, salesHistory: updatedHistory };
        }
        return host;
      })
    );
  };
  
  const deleteSalesData = (hostId: string, salesDataId: string) => {
    setHosts(prevHosts =>
      prevHosts.map(host => {
        if (host.id === hostId) {
          const updatedHistory = host.salesHistory.filter(sale => sale.id !== salesDataId);
          return { ...host, salesHistory: updatedHistory };
        }
        return host;
      })
    );
  };

  const accountSales = useMemo(() => {
    const salesByAccount: { [key: string]: number } = {};
    hosts.forEach(host => {
        const totalOmset = host.salesHistory.reduce((acc, sale) => acc + (sale.endRevenue - sale.startRevenue), 0);
        if (salesByAccount[host.accountName]) {
            salesByAccount[host.accountName] += totalOmset;
        } else {
            salesByAccount[host.accountName] = totalOmset;
        }
    });
    return Object.entries(salesByAccount).sort(([, a], [, b]) => b - a);
  }, [hosts]);

  const selectedHost = useMemo(() => {
    return hosts.find(h => h.id === selectedHostId) || null;
  }, [selectedHostId, hosts]);

  const renderContent = () => {
    if (selectedHost) {
        return <HostDetailPage 
            host={selectedHost} 
            commissionRules={commissionRules}
            onBack={() => setSelectedHostId(null)}
            updateHost={updateHost}
            deleteHost={deleteHost}
            addSalesData={addSalesData}
            updateSalesData={updateSalesData}
            deleteSalesData={deleteSalesData}
        />
    }

    if (view === 'admin') {
      return (
        <>
            <AdminPanel addHost={addHost} commissionRules={commissionRules} setCommissionRules={setCommissionRules} />
            <div className="mt-8">
                <h2 className="text-2xl font-bold mb-4 text-indigo-400">Manage Existing Hosts</h2>
                <div className="space-y-2">
                    <div className="grid grid-cols-5 gap-4 font-semibold text-gray-400 p-2">
                        <span>Host Name</span>
                        <span>Account Name</span>
                        <span>Sales Target</span>
                        <span className="col-span-2 text-right">Actions</span>
                    </div>
                    {hosts.map(host => (
                        editingHostId === host.id ? (
                            <EditableHostRow key={host.id} host={host} onSave={updateHost} onCancel={() => setEditingHostId(null)} />
                        ) : (
                            <div key={host.id} className="grid grid-cols-5 gap-4 items-center bg-gray-800 p-2 rounded hover:bg-gray-700/50">
                                <span className="truncate">{host.name}</span>
                                <span className="truncate">{host.accountName}</span>
                                <span>{formatCurrency(host.target)}</span>
                                <div className="col-span-2 flex justify-end gap-2">
                                    <button onClick={() => setEditingHostId(host.id)} className="text-gray-400 hover:text-indigo-400 p-1"><EditIcon className="h-5 w-5"/></button>
                                    <button onClick={() => deleteHost(host.id)} className="text-gray-400 hover:text-red-400 p-1"><TrashIcon className="h-5 w-5"/></button>
                                </div>
                            </div>
                        )
                    ))}
                </div>
            </div>
        </>
      )
    }

    return ( // Dashboard view
      <>
        <div className="bg-gray-800 p-6 rounded-lg shadow-xl mb-8">
            <h2 className="text-2xl font-bold mb-4 text-indigo-400">Analisa Penjualan Akun</h2>
            {accountSales.length > 0 ? (
                <div className="space-y-2">
                    {accountSales.map(([accountName, total]) => (
                        <div key={accountName} className="flex justify-between items-center bg-gray-700 p-3 rounded">
                            <span className="font-semibold">{accountName}</span>
                            <span className="text-lg font-bold text-green-400">{formatCurrency(total)}</span>
                        </div>
                    ))}
                </div>
            ) : (
                <p className="text-gray-400">No sales data available for analysis.</p>
            )}
        </div>
        <div>
            <h2 className="text-2xl font-bold text-indigo-400 mt-8 mb-4">Host Performance</h2>
            {hosts.length > 0 ? (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {hosts.map(host => (
                    <HostCard 
                        key={host.id}
                        host={host}
                        commissionRules={commissionRules}
                        onManageSales={() => setSelectedHostId(host.id)}
                    />
                ))}
            </div>
            ) : (
                <div className="text-center py-10 px-6 bg-gray-800 rounded-lg">
                    <p className="text-gray-400">No hosts found. Add a new host from the Admin page.</p>
                </div>
            )}
        </div>
      </>
    )
  }

  return (
    <div className="bg-gray-900 text-white min-h-screen p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        <header className="mb-10">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
             <div className="text-center sm:text-left">
                <h1 className="text-4xl sm:text-5xl font-bold text-indigo-400 tracking-tight">Data Penjualan Host BMS Group</h1>
                <p className="text-gray-400 mt-3 text-lg">
                  {selectedHost ? `Managing: ${selectedHost.name}` : view === 'admin' ? 'Host & Commission Management' : 'Performance Dashboard'}
                </p>
             </div>
             {!selectedHost && (
                <nav className="flex gap-2 p-1 bg-gray-800 rounded-lg">
                    <button onClick={() => setView('dashboard')} className={`px-4 py-2 rounded-md text-sm font-medium transition ${view === 'dashboard' ? 'bg-indigo-600 text-white' : 'text-gray-300 hover:bg-gray-700'}`}>Dashboard</button>
                    <button onClick={() => setView('admin')} className={`px-4 py-2 rounded-md text-sm font-medium transition ${view === 'admin' ? 'bg-indigo-600 text-white' : 'text-gray-300 hover:bg-gray-700'}`}>Admin Host</button>
                </nav>
             )}
          </div>
        </header>
        <main>
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default App;
