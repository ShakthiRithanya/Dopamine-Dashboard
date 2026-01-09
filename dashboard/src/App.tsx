import { useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  BrainCircuit,
  Clock,
  LayoutDashboard,
  Settings,
  ShieldAlert,
  Zap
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
    if (score < 40) return 'text-emerald-500';
    if (score < 70) return 'text-amber-500';
    return 'text-rose-500';
  };

  const getScoreLabel = (score: number) => {
    if (score < 40) return 'Optimal Flow';
    if (score < 70) return 'Distracted';
    return 'Dopamine Spike';
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-700">

      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col fixed h-full z-10">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
            <BrainCircuit size={20} />
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-700 to-purple-600">
            Dopamine
          </h1>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          <NavItem icon={<LayoutDashboard size={20} />} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
          <NavItem icon={<BarChart3 size={20} />} label="Analytics" active={activeTab === 'analytics'} onClick={() => setActiveTab('analytics')} />
          <NavItem icon={<ShieldAlert size={20} />} label="Focus Mode" active={activeTab === 'focus'} onClick={() => setActiveTab('focus')} />
        </nav>

        <div className="p-4 border-t border-slate-100">
          <NavItem icon={<Settings size={20} />} label="Settings" />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-8 overflow-y-auto">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">
              {activeTab === 'dashboard' ? 'Overview' : activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
            </h2>
            <p className="text-slate-500 text-sm mt-1">Here is your digital health summary for today.</p>
          </div>
          <div className="flex items-center gap-4">
            <span className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold ${loading ? 'bg-slate-200 text-slate-500' : 'bg-emerald-100 text-emerald-700'}`}>
              <div className={`w-2 h-2 rounded-full ${loading ? 'bg-slate-400' : 'bg-emerald-500 animate-pulse'}`}></div>
              {loading ? 'Connecting...' : 'Live Tracking'}
            </span>
          </div>
        </header>

        {loading && !data ? (
          <div className="flex items-center justify-center h-64 text-slate-400 animate-pulse">
            Loading data...
          </div>
        ) : (
          <div className="space-y-8">

            {/* Top Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

              {/* Dopamine Score Card */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden group hover:shadow-md transition-all">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-slate-500 text-sm font-medium uppercase tracking-wider">Dopamine Score</h3>
                    <p className="text-xs text-slate-400 mt-1">Real-time stimulation index</p>
                  </div>
                  <div className={`p-2 rounded-lg bg-opacity-10 ${getScoreColor(data?.dopamineScore || 0).replace('text-', 'bg-')}`}>
                    <Zap size={20} className={getScoreColor(data?.dopamineScore || 0)} />
                  </div>
                </div>
                <div className="flex items-end gap-3">
                  <span className={`text-4xl font-extrabold ${getScoreColor(data?.dopamineScore || 0)}`}>
                    {data?.dopamineScore}
                  </span>
                  <span className="text-sm text-slate-500 font-medium mb-1.5">/ 100</span>
                </div>
                <div className="mt-4">
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ease-out ${(data?.dopamineScore || 0) < 40 ? 'bg-emerald-500' :
                          (data?.dopamineScore || 0) < 70 ? 'bg-amber-500' : 'bg-rose-500'
                        }`}
                      style={{ width: `${data?.dopamineScore}%` }}
                    />
                  </div>
                  <p className="text-xs text-right mt-2 font-medium text-slate-400">
                    Status: <span className={getScoreColor(data?.dopamineScore || 0)}>{getScoreLabel(data?.dopamineScore || 0)}</span>
                  </p>
                </div>
              </div>

              {/* Active Time Card */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-slate-500 text-sm font-medium uppercase tracking-wider">Active Time</h3>
                    <p className="text-xs text-slate-400 mt-1">Total screen time today</p>
                  </div>
                  <div className="p-2 rounded-lg bg-blue-50">
                    <Clock size={20} className="text-blue-600" />
                  </div>
                </div>
                <div className="flex items-end gap-3">
                  <span className="text-4xl font-bold text-slate-800">
                    {formatTime(data?.totalActiveTime || 0)}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-4">
                  +12% from yesterday
                </p>
              </div>

              {/* Sessions Card */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-slate-500 text-sm font-medium uppercase tracking-wider">Quick Switches</h3>
                    <p className="text-xs text-slate-400 mt-1">Context switching frequency</p>
                  </div>
                  <div className="p-2 rounded-lg bg-purple-50">
                    <Activity size={20} className="text-purple-600" />
                  </div>
                </div>
                <div className="flex items-end gap-3">
                  <span className="text-4xl font-bold text-slate-800">
                    14
                  </span>
                  <span className="text-sm text-slate-500 mb-1">switches/hr</span>
                </div>
                <p className="text-xs text-slate-400 mt-4">
                  High fragmentation detected
                </p>
              </div>

            </div>

            {/* Bottom Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

              {/* Top Sites List */}
              <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                  <BarChart3 size={20} className="text-slate-400" />
                  Most Visited Sites
                </h3>
                <div className="space-y-4">
                  {data?.topSites.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 text-slate-400">
                      <LayoutDashboard size={40} className="mb-2 opacity-20" />
                      <p>No activity recorded yet.</p>
                    </div>
                  ) : (
                    data?.topSites.map((site, idx) => (
                      <div key={idx} className="flex items-center justify-between p-4 rounded-xl bg-slate-50 hover:bg-white hover:shadow-sm border border-transparent hover:border-slate-100 transition-all group">
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${idx < 3 ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-200 text-slate-600'}`}>
                            {idx + 1}
                          </div>
                          <div>
                            <h4 className="font-semibold text-slate-700">{site.domain}</h4>
                            <span className="text-xs text-slate-400">{site.category}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-mono font-bold text-indigo-600">{formatTime(site.time)}</div>
                          <div className="w-24 h-1.5 bg-slate-200 rounded-full mt-1.5 overflow-hidden">
                            <div
                              className="h-full bg-indigo-500 rounded-full"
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
              <div className="bg-gradient-to-br from-indigo-900 to-purple-900 rounded-2xl shadow-lg p-6 text-white text-center flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute top-0 right-0 -mr-10 -mt-10 w-40 h-40 bg-white opacity-5 rounded-full blur-3xl"></div>

                <BrainCircuit size={48} className="mb-4 text-indigo-200" />
                <h3 className="text-xl font-bold mb-2">Smart Insight</h3>
                <p className="text-indigo-100 text-sm mb-6 leading-relaxed">
                  "You tend to scroll social media for 20 mins after checking email. Try grouping these tasks!"
                </p>

                <button className="px-6 py-2 bg-white text-indigo-900 font-bold rounded-full text-sm hover:bg-indigo-50 transition-colors shadow-lg">
                  Start Focus Block
                </button>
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
          ? 'bg-indigo-50 text-indigo-700 shadow-sm'
          : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
        }`}
    >
      <span className={active ? 'text-indigo-600' : 'text-slate-400'}>{icon}</span>
      {label}
    </button>
  );
}

export default App;
