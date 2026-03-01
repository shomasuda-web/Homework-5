import { useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export default function MetricVsTimeChart({ data, metricField }) {
  const [enlarged, setEnlarged] = useState(false);

  if (!data?.length) return null;

  const chartData = data.map((d) => ({
    ...d,
    dateLabel: d.date ? new Date(d.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: '2-digit' }) : '',
  }));

  const handleDownload = () => {
    const csv = ['date,value,title'].concat(
      data.map((d) => `"${d.date || ''}",${d.value},"${(d.title || '').replace(/"/g, '""')}"`)
    ).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `metric_vs_time_${metricField || 'chart'}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const content = (
    <div className="metric-vs-time-wrap">
      <p className="metric-vs-time-label">{metricField || 'Metric'} vs time</p>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart
          data={chartData}
          margin={{ top: 8, right: 16, left: 0, bottom: 64 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" vertical={false} />
          <XAxis
            dataKey="dateLabel"
            tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 11 }}
            axisLine={{ stroke: 'rgba(255,255,255,0.12)' }}
            tickLine={false}
            angle={-30}
            textAnchor="end"
            interval={0}
          />
          <YAxis
            tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={55}
          />
          <Tooltip
            contentStyle={{
              background: 'rgba(15,15,35,0.92)',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: 10,
              color: '#e2e8f0',
            }}
            formatter={(value) => [value?.toLocaleString?.() ?? value, metricField]}
            labelFormatter={(label) => label}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke="rgba(129, 140, 248, 0.9)"
            strokeWidth={2}
            dot={{ fill: 'rgba(99, 102, 241, 0.8)', r: 4 }}
            name={metricField}
          />
        </LineChart>
      </ResponsiveContainer>
      <div className="metric-vs-time-actions" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="metric-vs-time-btn" onClick={handleDownload}>
          Download CSV
        </button>
        <button
          type="button"
          className="metric-vs-time-btn"
          onClick={() => setEnlarged(true)}
        >
          Enlarge
        </button>
      </div>
    </div>
  );

  if (enlarged) {
    return (
      <div className="metric-vs-time-modal" onClick={() => setEnlarged(false)} role="presentation">
        <div className="metric-vs-time-modal-inner" onClick={(e) => e.stopPropagation()}>
          {content}
          <button type="button" className="metric-vs-time-close" onClick={() => setEnlarged(false)}>
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="metric-vs-time-click-wrap" onClick={() => setEnlarged(true)} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && setEnlarged(true)}>
      {content}
    </div>
  );
}
