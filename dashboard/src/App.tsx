import { useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  BrainCircuit,
  Clock,
  LayoutDashboard,
  Settings,
  ShieldAlert,
  Zap,
  Moon,
  Sun
} from 'lucide-react';

interface AnalyticsData {
  totalActiveTime: number; // seconds
  dopamineScore: number;
  topSites: { domain: string; time: number; category: string }[];
}

function App() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');

  const fetchData = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/analytics/summary');
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error("Failed to fetch analytics:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (hrs > 0) return `${hrs}h ${mins}m`;
    return `${mins}m`;
  };

  const getScoreColor = (score: number) => {
    if (score < 40) return 'text-emerald-400';
    if (score < 70) return 'text-amber-400';
    return 'text-rose-400';
  };

  const getScoreLabel = (score: number) => {
    if (score < 40) return 'Optimal Flow';
    if (score < 70) return 'Distracted';
    return 'Dopamine Spike';
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500/30 selection:text-indigo-200">

      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 hidden md:flex flex-col fixed h-full z-10 glass-panel">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-indigo-600/20">
            <BrainCircuit size={20} />
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">
            Dopamine
          </h1>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          <NavItem icon={<LayoutDashboard size={20} />} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
          <NavItem icon={<BarChart3 size={20} />} label="Analytics" active={activeTab === 'analytics'} onClick={() => setActiveTab('analytics')} />
          <NavItem icon={<ShieldAlert size={20} />} label="Focus Mode" active={activeTab === 'focus'} onClick={() => setActiveTab('focus')} />
        </nav>

        <div className="p-4 border-t border-slate-800">
          <NavItem icon={<Settings size={20} />} label="Settings" />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-8 overflow-y-auto bg-mesh">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h2 className="text-2xl font-bold text-white">
              {activeTab === 'dashboard' ? 'Overview' : activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
            </h2>
            <p className="text-slate-400 text-sm mt-1">Your digital biometrics at a glance.</p>
          </div>
          <div className="flex items-center gap-4">
            <span className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border ${loading ? 'bg-slate-800 border-slate-700 text-slate-400' : 'bg-emerald-950/30 border-emerald-900/50 text-emerald-400'}`}>
              <div className={`w-2 h-2 rounded-full ${loading ? 'bg-slate-600' : 'bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]'}`}></div>
              {loading ? 'Connecting...' : 'Live Tracking'}
            </span>
          </div>
        </header>

        {loading && !data ? (
          <div className="flex items-center justify-center h-64 text-slate-500 animate-pulse">
            Loading neural interface...
          </div>
        ) : (
          <div className="space-y-8">

            {/* Top Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

              {/* Dopamine Score Card */}
              <div className="bg-slate-900/50 backdrop-blur-xl p-6 rounded-2xl border border-slate-800 relative overflow-hidden group hover:border-slate-700 transition-all shadow-xl">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Dopamine Score</h3>
                    <p className="text-[10px] text-slate-500 mt-1">REAL-TIME INDEX</p>
                  </div>
                  <div className={`p-2 rounded-lg bg-opacity-10 ${getScoreColor(data?.dopamineScore || 0).replace('text-', 'bg-')}`}>
                    <Zap size={20} className={getScoreColor(data?.dopamineScore || 0)} />
                  </div>
                </div>
                <div className="flex items-end gap-3">
                  <span className={`text-4xl font-extrabold ${getScoreColor(data?.dopamineScore || 0)} drop-shadow-lg`}>
                    {data?.dopamineScore}
                  </span>
                  <span className="text-sm text-slate-600 font-medium mb-1.5">/ 100</span>
                </div>
                <div className="mt-4">
                  <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ease-out shadow-[0_0_10px_currentColor] ${(data?.dopamineScore || 0) < 40 ? 'bg-emerald-500 text-emerald-500' :
                          (data?.dopamineScore || 0) < 70 ? 'bg-amber-500 text-amber-500' : 'bg-rose-500 text-rose-500'
                        }`}
                      style={{ width: `${data?.dopamineScore}%` }}
                    />
                  </div>
                  <p className="text-xs text-right mt-2 font-medium text-slate-500">
                    Status: <span className={getScoreColor(data?.dopamineScore || 0)}>{getScoreLabel(data?.dopamineScore || 0)}</span>
                  </p>
                </div>
              </div>

              {/* Active Time Card */}
              <div className="bg-slate-900/50 backdrop-blur-xl p-6 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all shadow-xl">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Active Time</h3>
                    <p className="text-[10px] text-slate-500 mt-1">SESSION DURATION</p>
                  </div>
                  <div className="p-2 rounded-lg bg-blue-500/10">
                    <Clock size={20} className="text-blue-400" />
                  </div>
                </div>
                <div className="flex items-end gap-3">
                  <span className="text-4xl font-bold text-white tracking-tight">
                    {formatTime(data?.totalActiveTime || 0)}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-4">
                  <span className="text-emerald-400">+12%</span> from average
                </p>
              </div>

              {/* Sessions Card */}
              <div className="bg-slate-900/50 backdrop-blur-xl p-6 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all shadow-xl">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Quick Switches</h3>
                    <p className="text-[10px] text-slate-500 mt-1">FRAGMENTATION</p>
                  </div>
                  <div className="p-2 rounded-lg bg-purple-500/10">
                    <Activity size={20} className="text-purple-400" />
                  </div>
                </div>
                <div className="flex items-end gap-3">
                  <span className="text-4xl font-bold text-white tracking-tight">
                    14
                  </span>
                  <span className="text-sm text-slate-600 mb-1">/hr</span>
                </div>
                <p className="text-xs text-slate-500 mt-4">
                  High fragmentation detected
                </p>
              </div>

            </div>

            {/* Bottom Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

              {/* Top Sites List */}
              <div className="lg:col-span-2 bg-slate-900/50 backdrop-blur-xl rounded-2xl border border-slate-800 p-6 shadow-xl">
                <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                  <BarChart3 size={20} className="text-indigo-400" />
                  Most Visited Sites
                </h3>
                <div className="space-y-4">
                  {data?.topSites.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 text-slate-600">
                      <LayoutDashboard size={40} className="mb-2 opacity-20" />
                      <p>No activity recorded yet.</p>
                    </div>
                  ) : (
                    data?.topSites.map((site, idx) => (
                      <div key={idx} className="flex items-center justify-between p-4 rounded-xl bg-slate-800/50 hover:bg-slate-800 border border-transparent hover:border-slate-700 transition-all group">
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${idx < 3 ? 'bg-indigo-500/20 text-indigo-300' : 'bg-slate-800 text-slate-500'}`}>
                            {idx + 1}
                          </div>
                          <div>
                            <h4 className="font-semibold text-slate-200">{site.domain}</h4>
                            <span className="text-xs text-slate-500 uppercase tracking-wide">{site.category}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-mono font-bold text-indigo-400">{formatTime(site.time)}</div>
                          <div className="w-24 h-1.5 bg-slate-800 rounded-full mt-2 overflow-hidden">
                            <div
                              className="h-full bg-indigo-500 rounded-full shadow-[0_0_8px_rgba(99,102,241,0.5)]"
                              style={{ width: `${Math.min(100, (site.time / (data.totalActiveTime || 1)) * 100)}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Insights Column */}
              <div className="bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900 rounded-2xl p-6 text-white text-center flex flex-col items-center justify-center relative overflow-hidden border border-indigo-500/20 shadow-2xl">
                <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 bg-indigo-500 opacity-20 rounded-full blur-[60px]"></div>
                <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-48 h-48 bg-purple-500 opacity-20 rounded-full blur-[60px]"></div>

                <div className="relative z-10">
                  <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center mx-auto mb-6 backdrop-blur-md border border-white/10 text-indigo-200">
                    <BrainCircuit size={32} />
                  </div>

                  <h3 className="text-xl font-bold mb-2 text-white">Neural Insight</h3>
                  <p className="text-indigo-200 text-sm mb-8 leading-relaxed">
                    "Pattern detected: You check emails every 15 mins. Grouping this into hourly blocks could recover <span className="text-white font-bold">45 mins</span> of focus today."
                  </p>

                  <button className="w-full py-3 bg-white text-indigo-900 font-bold rounded-xl text-sm hover:bg-indigo-50 transition-colors shadow-lg hover:shadow-indigo-500/20 flex items-center justify-center gap-2">
                    <Zap size={16} fill="currentColor" />
                    Activate Focus Block
                  </button>
                </div>
              </div>

            </div>

          </div>
        )}
      </main>
    </div>
  );
}

function NavItem({ icon, label, active = false, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${active
          ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/10'
          : 'text-slate-500 hover:bg-slate-800 hover:text-slate-300'
        }`}
    >
      <span className={active ? 'text-indigo-400' : 'text-slate-600'}>{icon}</span>
      {label}
    </button>
  );
}

export default App;
