import React, { useState, useEffect, useMemo } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { HostCard } from './components/HostCard';
import { Host, CommissionRule, SalesData, MonthlyTarget } from './types';
import { HostDetailPage } from './components/HostDetailPage';
import { HostAdminPage } from './components/HostAdminPage';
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
    monthlyTargets: [
        { id: 't1', year: new Date().getFullYear(), month: new Date().getMonth() + 1, target: 50000000, prizeDescription: 'Bonus Rp 500,000' }
    ],
    salesHistory: [
      { id: 'sale1', startRevenue: 0, endRevenue: 12000000, duration: 4, session: 'Pagi', date: new Date().toISOString().split('T')[0] },
      { id: 'sale2', startRevenue: 12000000, endRevenue: 30000000, duration: 5, session: 'Siang', date: new Date().toISOString().split('T')[0] },
    ],
  },
  {
    id: 'host2',
    name: 'Bob',
    accountName: '@bob.store',
    monthlyTargets: [
        { id: 't2', year: new Date().getFullYear(), month: new Date().getMonth() + 1, target: 75000000, prizeDescription: 'New Smartphone' }
    ],
    salesHistory: [
        { id: 'sale3', startRevenue: 0, endRevenue: 45000000, duration: 6, session: 'Malam', date: new Date(Date.now() - 86400000).toISOString().split('T')[0] }, // Yesterday
    ],
  },
];

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
};

const App: React.FC = () => {
  const [hosts, setHosts] = useState<Host[]>([]);
  const [commissionRules, setCommissionRules] = useState<CommissionRule[]>([]);
  const [view, setView] = useState<'dashboard' | 'admin'>('dashboard');
  const [selectedHostId, setSelectedHostId] = useState<string | null>(null);
  const [selectedHostIdForAdmin, setSelectedHostIdForAdmin] = useState<string | null>(null);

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

  const addHost = (name: string, accountName: string) => {
    const newHost: Host = {
      id: crypto.randomUUID(),
      name,
      accountName,
      monthlyTargets: [],
      salesHistory: [],
    };
    setHosts(prevHosts => [...prevHosts, newHost]);
  };

  const updateHostInfo = (hostId: string, updatedData: Partial<Pick<Host, 'name' | 'accountName'>>) => {
     setHosts(prevHosts =>
      prevHosts.map(host =>
        host.id === hostId ? { ...host, ...updatedData } : host
      )
    );
  }
  
  const deleteHost = (hostId: string) => {
    if(window.confirm('Are you sure you want to delete this host and all their data? This action cannot be undone.')) {
      setHosts(prevHosts => prevHosts.filter(host => host.id !== hostId));
      if(selectedHostId === hostId) setSelectedHostId(null);
      if(selectedHostIdForAdmin === hostId) setSelectedHostIdForAdmin(null);
      setView('dashboard');
    }
  };

  const addMonthlyTarget = (hostId: string, targetData: Omit<MonthlyTarget, 'id'>) => {
      const newTarget: MonthlyTarget = { ...targetData, id: crypto.randomUUID() };
      setHosts(prevHosts => prevHosts.map(host => {
          if (host.id === hostId) {
              // Avoid adding duplicate month/year targets
              const exists = host.monthlyTargets.some(t => t.year === newTarget.year && t.month === newTarget.month);
              if (exists) {
                  alert('A target for this month and year already exists.');
                  return host;
              }
              const updatedTargets = [...host.monthlyTargets, newTarget].sort((a,b) => b.year - a.year || b.month - a.month);
              return { ...host, monthlyTargets: updatedTargets };
          }
          return host;
      }));
  };

  const updateMonthlyTarget = (hostId: string, updatedTarget: MonthlyTarget) => {
      setHosts(prevHosts => prevHosts.map(host => {
          if (host.id === hostId) {
              const updatedTargets = host.monthlyTargets.map(t => t.id === updatedTarget.id ? updatedTarget : t).sort((a,b) => b.year - a.year || b.month - a.month);
              return { ...host, monthlyTargets: updatedTargets };
          }
          return host;
      }));
  };
  
  const deleteMonthlyTarget = (hostId: string, targetId: string) => {
      setHosts(prevHosts => prevHosts.map(host => {
          if (host.id === hostId) {
              const updatedTargets = host.monthlyTargets.filter(t => t.id !== targetId);
              return { ...host, monthlyTargets: updatedTargets };
          }
          return host;
      }));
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

  const selectedHost = useMemo(() => hosts.find(h => h.id === selectedHostId) || null, [selectedHostId, hosts]);
  const selectedHostForAdmin = useMemo(() => hosts.find(h => h.id === selectedHostIdForAdmin) || null, [selectedHostIdForAdmin, hosts]);

  const renderContent = () => {
    if (selectedHost) {
        return <HostDetailPage 
            host={selectedHost} 
            commissionRules={commissionRules}
            onBack={() => setSelectedHostId(null)}
            addSalesData={addSalesData}
            updateSalesData={updateSalesData}
            deleteSalesData={deleteSalesData}
        />
    }

    if (selectedHostForAdmin) {
        return <HostAdminPage 
            host={selectedHostForAdmin}
            onBack={() => setSelectedHostIdForAdmin(null)}
            updateHostInfo={updateHostInfo}
            deleteHost={deleteHost}
            addMonthlyTarget={addMonthlyTarget}
            updateMonthlyTarget={updateMonthlyTarget}
            deleteMonthlyTarget={deleteMonthlyTarget}
        />
    }

    if (view === 'admin') {
      return (
        <>
            <AdminPanel addHost={addHost} commissionRules={commissionRules} setCommissionRules={setCommissionRules} />
            <div className="mt-8">
                <h2 className="text-2xl font-bold mb-4 text-indigo-400">Manage Existing Hosts</h2>
                <div className="space-y-2">
                    <div className="grid grid-cols-4 gap-4 font-semibold text-gray-400 p-2">
                        <span>Host Name</span>
                        <span className="col-span-2">Account Name</span>
                        <span className="text-right">Actions</span>
                    </div>
                    {hosts.map(host => (
                        <div key={host.id} className="grid grid-cols-4 gap-4 items-center bg-gray-800 p-3 rounded hover:bg-gray-700/50">
                            <span className="truncate font-medium">{host.name}</span>
                            <span className="truncate col-span-2">{host.accountName}</span>
                            <div className="flex justify-end">
                                <button onClick={() => setSelectedHostIdForAdmin(host.id)} className="text-sm bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1 rounded">
                                    Kelola Target & Hadiah
                                </button>
                            </div>
                        </div>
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
  
  let subHeaderText = 'Performance Dashboard';
  if (selectedHost) subHeaderText = `Managing Sales: ${selectedHost.name}`;
  else if (selectedHostForAdmin) subHeaderText = `Managing Targets: ${selectedHostForAdmin.name}`;
  else if (view === 'admin') subHeaderText = 'Host & Commission Management';

  return (
    <div className="bg-gray-900 text-white min-h-screen p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        <header className="mb-10">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
             <div className="text-center sm:text-left">
                <h1 className="text-4xl sm:text-5xl font-bold text-indigo-400 tracking-tight">Data Penjualan Host BMS Group</h1>
                <p className="text-gray-400 mt-3 text-lg">{subHeaderText}</p>
             </div>
             {(!selectedHost && !selectedHostForAdmin) && (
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
