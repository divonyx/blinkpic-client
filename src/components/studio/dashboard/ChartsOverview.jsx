import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from "recharts";

const ChartsOverview = ({ chartData = [], storageUsage }) => {
  const formatBytes = (bytes) => {
    if (bytes >= 1024 * 1024 * 1024 * 1024)
      return (bytes / (1024 * 1024 * 1024 * 1024)).toFixed(2) + " TB";
    if (bytes >= 1024 * 1024 * 1024)
      return (bytes / (1024 * 1024 * 1024)).toFixed(2) + " GB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  };

  const usedPhotosTB = parseFloat(storageUsage?.usedPhotosTB ?? 0);
  const usedThumbnailsTB = parseFloat(storageUsage?.usedThumbnailsTB ?? 0);
  const planLimitTB = parseFloat(storageUsage?.availableTB ?? 5.0);

  const usedBytes = (usedPhotosTB + usedThumbnailsTB) * 1024 * 1024 * 1024 * 1024;
  const limitBytes = planLimitTB * 1024 * 1024 * 1024 * 1024;

  const storageData = [
    {
      name: "Photos",
      value: usedPhotosTB,
      color: "#f43f5e",
      bytes: usedPhotosTB * 1024 * 1024 * 1024 * 1024
    },
    {
      name: "Thumbnails",
      value: usedThumbnailsTB,
      color: "#f59e0b",
      bytes: usedThumbnailsTB * 1024 * 1024 * 1024 * 1024
    },
    {
      name: "Available",
      value: Math.max(0, planLimitTB - usedPhotosTB - usedThumbnailsTB),
      color: "#f8fafc",
      bytes: Math.max(0, limitBytes - usedBytes)
    },
  ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

      <div className="xl:col-span-2 bg-white rounded-2xl border border-rose-100/30 p-6 shadow-sm hover:shadow-md transition-all duration-300 min-w-0">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-semibold text-slate-800">Guest Activity</h3>
          <div className="flex gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-rose-500 animate-pulse"></div>
              <span className="text-slate-500 font-semibold">Uploads</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-amber-400"></div>
              <span className="text-slate-500 font-semibold">Matched</span>
            </div>
          </div>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#f1f5f9" />
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#94a3b8', fontSize: 12 }}
                dy={10} />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <RechartsTooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: 'none',
                  boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.05), 0 4px 6px -4px rgb(0 0 0 / 0.05)'
                }}
              />
              <Line
                type="monotone"
                dataKey="uploads"
                stroke="#f43f5e"
                strokeWidth={3}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }} />
              <Line
                type="monotone"
                dataKey="matched"
                stroke="#fbbf24"
                strokeWidth={3}
                strokeDasharray="5 5"
                dot={{ r: 4 }}
                activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-rose-100/30 p-6 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col min-w-0">
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-semibold text-slate-800">Storage Usage</h3>
          <span className="text-xs font-bold text-rose-500 hover:text-rose-600 transition-colors uppercase tracking-wider">Active</span>
        </div>
        <div className="flex-1 flex items-center justify-center relative min-h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={storageData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
                stroke="none"
              >
                {storageData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <RechartsTooltip
                formatter={(value, name, props) => `${formatBytes(props.payload.bytes)}`} />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-xl font-extrabold text-slate-800">{formatBytes(usedBytes).split(" ")[0]}</span>
            <span className="text-[10px] text-slate-400">of {formatBytes(limitBytes)}</span>
          </div>
        </div>
        <div className="mt-4 space-y-2">
          {storageData.map((item) => (
            <div key={item.name} className="flex justify-between items-center text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                <span className="text-slate-500 font-medium">{item.name}</span>
              </div>
              <span className="font-bold text-slate-800">{formatBytes(item.bytes)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ChartsOverview;