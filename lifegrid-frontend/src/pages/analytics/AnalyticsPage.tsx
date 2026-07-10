import { useQuery } from "@tanstack/react-query";
import { Bar, Line, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement,
  PointElement, ArcElement, Tooltip, Legend, Filler,
} from "chart.js";
import { AppShell } from "@/layouts/AppShell";
import { GlassPanel, SectionHeading } from "@/components/ui/GlassPanel";
import { StatCard, LoadingSkeleton } from "@/components/ui/StatCard";
import { fetchAnalyticsSummary } from "@/api/resources";
import { Clock, ShieldCheck, TrendingUp, Server } from "lucide-react";

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Tooltip, Legend, Filler);

const CHART_TEXT_COLOR = "#A9B4C7";
const GRID_COLOR = "rgba(255,255,255,0.06)";

const commonScales = {
  x: { ticks: { color: CHART_TEXT_COLOR, font: { size: 10 } }, grid: { color: "transparent" } },
  y: { ticks: { color: CHART_TEXT_COLOR, font: { size: 10 } }, grid: { color: GRID_COLOR } },
};

export default function AnalyticsPage() {
  const { data, isLoading } = useQuery({ queryKey: ["analytics-summary"], queryFn: fetchAnalyticsSummary, refetchInterval: 15000 });

  return (
    <AppShell title="Analytics">
      {isLoading || !data ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => <LoadingSkeleton key={i} className="h-24" />)}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
            <StatCard label="Total Incidents" value={data.total_incidents} icon={<TrendingUp size={18} />} accent="blue" />
            <StatCard label="Resolved" value={data.resolved_incidents} icon={<ShieldCheck size={18} />} accent="teal" />
            <StatCard label="Avg Response Time" value={`${data.avg_response_time_minutes.toFixed(1)} min`} icon={<Clock size={18} />} accent="amber" />
            <StatCard label="Fleet Uptime" value={`${data.fleet_uptime_pct.toFixed(1)}%`} icon={<Server size={18} />} accent="teal" />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            <GlassPanel>
              <SectionHeading title="Incident Frequency" subtitle="Last 7 days" />
              <div style={{ height: 260 }}>
                <Bar
                  data={{
                    labels: data.incident_frequency.map((p) => p.label),
                    datasets: [{ label: "Incidents", data: data.incident_frequency.map((p) => p.count), backgroundColor: "#FF3D1A", borderRadius: 6 }],
                  }}
                  options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: commonScales }}
                />
              </div>
            </GlassPanel>

            <GlassPanel>
              <SectionHeading title="Threat Trend" subtitle="Average fused threat score, last 12 hours" />
              <div style={{ height: 260 }}>
                <Line
                  data={{
                    labels: data.threat_trend.map((p) => p.label),
                    datasets: [{
                      label: "Avg Threat Score", data: data.threat_trend.map((p) => p.avg_threat_score),
                      borderColor: "#00FF9C", backgroundColor: "rgba(0,255,156,0.15)", fill: true, tension: 0.35, pointRadius: 0,
                    }],
                  }}
                  options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: commonScales }}
                />
              </div>
            </GlassPanel>

            <GlassPanel>
              <SectionHeading title="Device Uptime" subtitle="Per-gateway availability" />
              <div style={{ height: 260 }}>
                <Bar
                  data={{
                    labels: data.device_uptime.map((p) => p.label),
                    datasets: [{ label: "Uptime %", data: data.device_uptime.map((p) => p.uptime_pct), backgroundColor: "#00E676", borderRadius: 6 }],
                  }}
                  options={{
                    indexAxis: "y" as const, responsive: true, maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: { x: { ...commonScales.y, min: 0, max: 100 }, y: commonScales.x },
                  }}
                />
              </div>
            </GlassPanel>

            <GlassPanel>
              <SectionHeading title="Incidents by Severity" />
              <div style={{ height: 260 }} className="flex items-center justify-center">
                <Doughnut
                  data={{
                    labels: Object.keys(data.incidents_by_severity),
                    datasets: [{
                      data: Object.values(data.incidents_by_severity),
                      backgroundColor: ["#00E676", "#FFB300", "#FF6A3D", "#FF0A3F"],
                      borderColor: "#070909",
                      borderWidth: 2,
                    }],
                  }}
                  options={{
                    responsive: true, maintainAspectRatio: false,
                    plugins: { legend: { position: "bottom", labels: { color: CHART_TEXT_COLOR, font: { size: 11 } } } },
                  }}
                />
              </div>
            </GlassPanel>
          </div>
        </div>
      )}
    </AppShell>
  );
}
