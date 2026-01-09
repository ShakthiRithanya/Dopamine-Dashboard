import { useEffect, useState } from 'react';

interface AnalyticsData {
  totalActiveTime: number; // seconds
  dopamineScore: number;
  topSites: { domain: string; time: number; category: string }[];
}

function App() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch data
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
    // Poll every 5 seconds for updates
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    if (min === 0) return `${sec}s`;
    return `${min}m ${sec}s`;
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans p-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-10 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-500">
              Dopamine Dashboard
            </h1>
            <p className="text-gray-500 mt-2">Track. Reflect. Focus.</p>
          </div>
          <div className="bg-white px-4 py-2 rounded-lg shadow-sm text-sm font-medium text-gray-600">
            {loading ? 'Connecting...' : '🟢 Live'}
          </div>
        </header>

        {loading && !data ? (
          <div className="text-center py-20 text-gray-400">Loading your brain state...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {/* Dopamine Score Card */}
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 flex flex-col items-center justify-center relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-red-400 to-purple-500"></div>
              <h2 className="text-lg font-semibold text-gray-700 mb-4">Current Dopamine Score</h2>
              <div className={`text-6xl font-black ${data!.dopamineScore > 70 ? 'text-red-500' :
                  data!.dopamineScore > 40 ? 'text-yellow-500' : 'text-green-500'
                }`}>
                {data?.dopamineScore}
              </div>
              <p className="mt-2 text-sm text-gray-400">
                {data!.dopamineScore > 70 ? 'High Stimulation (Beware!)' : 'Balanced State'}
              </p>
            </div>

            {/* Total Time Card */}
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 flex flex-col items-center justify-center">
              <h2 className="text-lg font-semibold text-gray-700 mb-4">Total Active Time</h2>
              <div className="text-5xl font-bold text-gray-800">
                {formatTime(data?.totalActiveTime || 0)}
              </div>
              <p className="mt-2 text-sm text-gray-400">Tracked this session</p>
            </div>

            {/* Top Sites List */}
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 col-span-1 md:col-span-2">
              <h2 className="text-xl font-bold text-gray-800 mb-6">Top Activities</h2>
              <div className="space-y-4">
                {data?.topSites.length === 0 ? (
                  <p className="text-gray-400 italic">No activity recorded yet.</p>
                ) : (
                  data?.topSites.map((site, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs">
                          {idx + 1}
                        </div>
                        <span className="font-medium text-gray-700">{site.domain}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-xs px-2 py-1 bg-gray-100 rounded text-gray-500">{site.category}</span>
                        <span className="font-mono text-gray-600 font-bold">{formatTime(site.time)}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}

export default App;
