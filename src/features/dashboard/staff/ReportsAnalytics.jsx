// ReportsAnalytics.jsx
// Live charts from api.requests.getAll() data.
// Uses Recharts for crisp SVG rendering — no canvas pixelation.
//   - Bar chart: request count by status
//   - Pie chart: request count by document type
// Export buttons generate Excel (SheetJS) or PDF (browser print).

import { useState, useEffect } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
  PieChart, Pie, Legend,
} from "recharts";
import * as XLSX from "xlsx";
import api from "../../../assets/api";
import "./ReportsAnalytics.css";

const STATUS_CONFIG = [
  { key: "submitted",      label: "Pending",           color: "#f59e0b" },
  { key: "for compliance", label: "Under Review",      color: "#3b82f6" },
  { key: "approved",       label: "Approved",          color: "#00bcd4" },
  { key: "for release",    label: "Ready for Release", color: "#8b5cf6" },
  { key: "released",       label: "Released",          color: "#10b981" },
  { key: "rejected",       label: "Rejected",          color: "#ef4444" },
];

// Doc type colors — keyed to exact doc_name values from the DB
const DOC_COLORS = {
  "Transcript of Records (TOR)": "#3b82f6",   // blue
  "Diploma Copy/Replacement":    "#00bcd4",   // aquamarine/cyan
  "Certificate of Good Moral":   "#f97316",   // orange
  "Certificate of Enrollment":   "#10b981",   // green
};
// Fallback palette for any extra doc types not listed above
const FALLBACK_COLORS = ["#8b5cf6","#ef4444","#f59e0b","#26a69a","#ec4899"];

// Custom tooltip for the bar chart
function BarTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="ra-tooltip">
      <p className="ra-tooltip-label">{label}</p>
      <p className="ra-tooltip-value">{payload[0].value} request{payload[0].value !== 1 ? "s" : ""}</p>
    </div>
  );
}

// Custom tooltip for the pie chart
function PieTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="ra-tooltip">
      <p className="ra-tooltip-label">{payload[0].name}</p>
      <p className="ra-tooltip-value">{payload[0].value} request{payload[0].value !== 1 ? "s" : ""}</p>
    </div>
  );
}

function ReportsAnalytics() {
  const [isLoading,  setIsLoading]  = useState(true);
  const [barData,    setBarData]    = useState([]);
  const [pieData,    setPieData]    = useState([]);
  const [rawRequests, setRawRequests] = useState([]);

  useEffect(() => {
    async function load() {
      const result = await api.requests.getAll();
      if (result.success && result.data) {
        const data = result.data;
        setRawRequests(data);

        // Build bar chart data — count per status
        const statusCounts = {};
        STATUS_CONFIG.forEach(({ key }) => { statusCounts[key] = 0; });
        data.forEach((r) => {
          const s = (r.status || "").toLowerCase();
          if (statusCounts[s] !== undefined) statusCounts[s]++;
        });
        setBarData(
          STATUS_CONFIG.map(({ key, label, color }) => ({
            label,
            count: statusCounts[key],
            color,
          }))
        );

        // Build pie chart data — count per document type
        const docCounts = {};
        data.forEach((r) => {
          const name = r.doc_name || "Unknown";
          docCounts[name] = (docCounts[name] || 0) + 1;
        });
        setPieData(
          Object.entries(docCounts).map(([name, value], i) => ({
            name,
            value,
            color: DOC_COLORS[name] ?? FALLBACK_COLORS[i % FALLBACK_COLORS.length],
          }))
        );
      }
      setIsLoading(false);
    }
    load();
  }, []);

  // Export to Excel
  function handleExportExcel() {
    const statusRows = barData.map(({ label, count }) => ({
      Status: label,
      Count:  count,
    }));
    const docRows = pieData.map(({ name, value }) => ({
      "Document Type": name,
      Count:           value,
    }));
    const wb  = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(statusRows), "By Status");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(docRows),    "By Document");
    XLSX.writeFile(wb, "UEPCreedly_Report.xlsx");
  }

  // Export to PDF via browser print
  function handleExportPDF() {
    const statusRows = barData.map(({ label, count }) =>
      `<tr><td>${label}</td><td>${count}</td></tr>`
    ).join("");
    const docRows = pieData.map(({ name, value }) =>
      `<tr><td>${name}</td><td>${value}</td></tr>`
    ).join("");

    const win = window.open("", "_blank", "width=800,height=600");
    win.document.write(`
      <!DOCTYPE html><html><head>
      <title>UEP Credly — Analytics Report</title>
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; padding: 40px; color: #1a1a2e; }
        h1 { font-size: 22px; color: #00bcd4; margin-bottom: 4px; }
        p.sub { font-size: 12px; color: #888; margin-bottom: 28px; }
        h2 { font-size: 15px; margin: 24px 0 10px; color: #1a1a2e; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
        th { background: #00bcd4; color: #fff; padding: 8px 12px; text-align: left; font-size: 12px; }
        td { padding: 8px 12px; border-bottom: 1px solid #e8eaf0; font-size: 13px; }
        tr:last-child td { border-bottom: none; }
        @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
      </style></head><body>
      <h1>UEP CREDLY — Analytics Report</h1>
      <p class="sub">Generated: ${new Date().toLocaleString("en-PH")}</p>
      <h2>Requests by Status</h2>
      <table><thead><tr><th>Status</th><th>Count</th></tr></thead><tbody>${statusRows}</tbody></table>
      <h2>Requests by Document Type</h2>
      <table><thead><tr><th>Document Type</th><th>Count</th></tr></thead><tbody>${docRows}</tbody></table>
      <script>window.onload = () => { window.print(); window.onafterprint = () => window.close(); }<\/script>
      </body></html>
    `);
    win.document.close();
  }

  if (isLoading) {
    return <div className="ra-loading">Loading analytics...</div>;
  }

  const totalRequests = rawRequests.length;

  return (
    <div className="ra-page">

      {/* Summary stat strip */}
      <div className="ra-stats-row">
        {STATUS_CONFIG.map(({ label, color }, i) => (
          <div key={i} className="ra-stat-chip">
            <span className="ra-stat-dot" style={{ background: color }} />
            <span className="ra-stat-label">{label}</span>
            <span className="ra-stat-count" style={{ color }}>
              {barData[i]?.count ?? 0}
            </span>
          </div>
        ))}
      </div>

      <div className="ra-charts-row">

        {/* Bar chart */}
        <div className="ra-chart-card">
          <h3 className="ra-chart-title">Requests by Status</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f2f8" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "#888" }}
                angle={-30}
                textAnchor="end"
                interval={0}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: "#aaa" }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip content={<BarTooltip />} cursor={{ fill: "#f0f9ff" }} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={48}>
                {barData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart */}
        <div className="ra-chart-card">
          <h3 className="ra-chart-title">Requests by Document Type</h3>
          {pieData.length === 0 ? (
            <div className="ra-no-data">No data available.</div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  innerRadius={40}
                  paddingAngle={3}
                >
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<PieTooltip />} />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  formatter={(value) => (
                    <span style={{ fontSize: 12, color: "#555" }}>{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

      </div>

      {/* Export row */}
      <div className="ra-export-card">
        <div className="ra-export-left">
          <span className="ra-export-title">Export Summary</span>
          <span className="ra-export-sub">{totalRequests} total request{totalRequests !== 1 ? "s" : ""}</span>
        </div>
        <div className="ra-export-btns">
          <button className="ra-export-btn ra-export-btn--excel" onClick={handleExportExcel}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
            Export Excel
          </button>
          <button className="ra-export-btn ra-export-btn--pdf" onClick={handleExportPDF}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
            Export PDF
          </button>
        </div>
      </div>

    </div>
  );
}

export default ReportsAnalytics;
