
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  BarChart3,
  TrendingUp,
  ShieldAlert,
  Activity,
  Server,
  Globe,
  Clock,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  BrainCircuit,
} from "lucide-react";
import { apiFetch } from "../../lib/api";

interface SecurityEvent {
  id: number;
  event: string;
  severity: string;
  source_ip: string | null;
}

interface Incident {
  id: number;
  title: string;
  severity: string;
  status: string;
  owner: string;
}

interface DetectionAlert {
  id: number;
  rule_name: string;
  title: string;
  description: string;
  severity: string;
  source_ip: string;
  matched_events: number;
  status: string;
  created_at: string;
}

interface TrendItem {
  label: string;
  count: number;
}

const severityColors: Record<string, string> = {
  Critical: "bg-red-500",
  High: "bg-orange-500",
  Medium: "bg-yellow-500",
  Low: "bg-blue-500",
};

export default function AnalyticsPage() {
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [alerts, setAlerts] = useState<DetectionAlert[]>([]);
  const [trendData, setTrendData] = useState<TrendItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  async function loadAnalytics() {
    try {
      setError("");

      const [eventsResponse, incidentsResponse, alertsResponse] =
        await Promise.all([
          apiFetch("/api/events"),
          apiFetch("/api/incidents"),
          apiFetch("/api/detection/alerts"),
        ]);

      if (
        !eventsResponse.ok ||
        !incidentsResponse.ok ||
        !alertsResponse.ok
      ) {
        throw new Error("Unable to retrieve analytics data.");
      }

      const eventsData = await eventsResponse.json();
      const incidentsData = await incidentsResponse.json();
      const alertsData = await alertsResponse.json();

      if (
        eventsData.status === "error" ||
        incidentsData.status === "error" ||
        alertsData.status === "error"
      ) {
        throw new Error("The backend returned a database error.");
      }

      setEvents(Array.isArray(eventsData.events) ? eventsData.events : []);
      setIncidents(
        Array.isArray(incidentsData.incidents) ? incidentsData.incidents : []
      );
      setAlerts(Array.isArray(alertsData.alerts) ? alertsData.alerts : []);
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to the backend."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAnalytics();

    const interval = setInterval(loadAnalytics, 15000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const data = Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - index));

      const dayStart = new Date(date);
      dayStart.setHours(0, 0, 0, 0);

      const dayEnd = new Date(date);
      dayEnd.setHours(23, 59, 59, 999);

      const count = alerts.filter((alert) => {
        const createdAt = new Date(alert.created_at);

        return (
          !Number.isNaN(createdAt.getTime()) &&
          createdAt >= dayStart &&
          createdAt <= dayEnd
        );
      }).length;

      return {
        label: date.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
        }),
        count,
      };
    });

    setTrendData(data);
  }, [alerts]);

  const totalEvents = events.length;
  const totalAlerts = alerts.length;

  const criticalEvents = events.filter(
    (event) => event.severity === "Critical"
  ).length;

  const openIncidents = incidents.filter(
    (incident) => incident.status === "Open"
  ).length;

  const investigatingIncidents = incidents.filter(
    (incident) => incident.status === "Investigating"
  ).length;

  const resolvedIncidents = incidents.filter(
    (incident) => incident.status === "Resolved"
  ).length;

  const severityData = ["Critical", "High", "Medium", "Low"].map(
    (severity) => ({
      name: severity,
      count: events.filter((event) => event.severity === severity).length,
      color: severityColors[severity],
    })
  );

  const maxSeverity = Math.max(
    ...severityData.map((item) => item.count),
    1
  );

  const sourceCounts: Record<string, number> = {};

  events.forEach((event) => {
    const source = event.source_ip || "Unknown source";
    sourceCounts[source] = (sourceCounts[source] || 0) + 1;
  });

  alerts.forEach((alert) => {
    const source = alert.source_ip || "Unknown source";
    sourceCounts[source] = (sourceCounts[source] || 0) + 1;
  });

  const topSources = Object.entries(sourceCounts)
    .map(([ip, count]) => ({ ip, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const ruleCounts: Record<string, number> = {};

  alerts.forEach((alert) => {
    const rule = alert.rule_name || "Unknown rule";
    ruleCounts[rule] = (ruleCounts[rule] || 0) + 1;
  });

  const detectionRules = Object.entries(ruleCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  const alertSeverityData = ["Critical", "High", "Medium", "Low"].map(
    (severity) => ({
      name: severity,
      count: alerts.filter((alert) => alert.severity === severity).length,
      color: severityColors[severity],
    })
  );

  const maxAlertSeverity = Math.max(
    ...alertSeverityData.map((item) => item.count),
    1
  );

  const maxTrend = Math.max(
    ...trendData.map((item) => item.count),
    1
  );

  const stats = [
    {
      name: "Security Events",
      value: totalEvents,
      icon: Activity,
      color: "text-blue-400",
    },
    {
      name: "Detection Alerts",
      value: totalAlerts,
      icon: ShieldAlert,
      color: "text-red-400",
    },
    {
      name: "Critical Events",
      value: criticalEvents,
      icon: AlertTriangle,
      color: "text-orange-400",
    },
    {
      name: "Open Incidents",
      value: openIncidents,
      icon: CheckCircle2,
      color: "text-green-400",
    },
  ];

  return (
    <main className="min-h-screen bg-[#080d1a] text-white p-6 md:p-10">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-8"
      >
        <ArrowLeft size={18} />
        Back to Dashboard
      </Link>

      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-8">
        <div className="flex items-center gap-3">
          <BarChart3 size={32} className="text-blue-400" />
          <div>
            <h1 className="text-3xl font-bold">Advanced Security Analytics</h1>
            <p className="text-sm text-slate-400 mt-1">
              Security events, detection alerts and incident intelligence.
            </p>
          </div>
        </div>

        <button
          onClick={loadAnalytics}
          disabled={loading}
          className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-4 py-2 rounded-lg text-sm"
        >
          <RefreshCw size={16} />
          {loading ? "Refreshing..." : "Refresh Analytics"}
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl mb-6">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.name}
              className="bg-[#111a2e] border border-slate-800 rounded-xl p-5"
            >
              <div className="flex justify-between items-center">
                <p className="text-sm text-slate-400">{item.name}</p>
                <Icon size={21} className={item.color} />
              </div>
              <h2 className="text-3xl font-bold mt-4">
                {loading ? "..." : item.value}
              </h2>
              <p className="text-xs text-slate-500 mt-2">
                Retrieved from backend database
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 mb-8">
        <div className="bg-[#111a2e] border border-slate-800 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-7">
            <TrendingUp className="text-blue-400" />
            <div>
              <h2 className="text-xl font-semibold">Event Severity Distribution</h2>
              <p className="text-xs text-slate-400 mt-1">
                Severity breakdown of recorded security events
              </p>
            </div>
          </div>

          {loading ? (
            <p className="text-slate-400">Loading...</p>
          ) : totalEvents === 0 ? (
            <p className="text-slate-400">No security events recorded.</p>
          ) : (
            <div className="space-y-6">
              {severityData.map((item) => (
                <div key={item.name}>
                  <div className="flex justify-between text-sm mb-2">
                    <span>{item.name}</span>
                    <span className="text-slate-400">{item.count} events</span>
                  </div>
                  <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${item.color} rounded-full`}
                      style={{
                        width: `${(item.count / maxSeverity) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#111a2e] border border-slate-800 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-7">
            <ShieldAlert className="text-orange-400" />
            <div>
              <h2 className="text-xl font-semibold">Incident Status Overview</h2>
              <p className="text-xs text-slate-400 mt-1">
                Current incident management statistics
              </p>
            </div>
          </div>

          <div className="space-y-5">
            {[
              { name: "Open", count: openIncidents, color: "bg-orange-500" },
              {
                name: "Investigating",
                count: investigatingIncidents,
                color: "bg-blue-500",
              },
              {
                name: "Resolved",
                count: resolvedIncidents,
                color: "bg-green-500",
              },
            ].map((item) => (
              <div key={item.name}>
                <div className="flex justify-between text-sm mb-2">
                  <span>{item.name}</span>
                  <span className="text-slate-400">
                    {loading ? "..." : item.count}
                  </span>
                </div>
                <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${item.color} rounded-full`}
                    style={{
                      width: `${
                        incidents.length
                          ? (item.count / incidents.length) * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-[#111a2e] border border-slate-800 rounded-xl p-6 mb-8">
        <div className="flex items-center gap-3 mb-7">
          <BrainCircuit className="text-purple-400" />
          <div>
            <h2 className="text-xl font-semibold">Detection Alert Severity</h2>
            <p className="text-xs text-slate-400 mt-1">
              Severity breakdown from the detection engine
            </p>
          </div>
        </div>

        {loading ? (
          <p className="text-slate-400">Loading alerts...</p>
        ) : totalAlerts === 0 ? (
          <p className="text-slate-400">No detection alerts found.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {alertSeverityData.map((item) => (
              <div
                key={item.name}
                className="bg-[#0b1426] border border-slate-800 rounded-lg p-4"
              >
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${item.color}`} />
                  <span className="text-sm text-slate-400">{item.name}</span>
                </div>
                <p className="text-2xl font-bold mt-3">{item.count}</p>
                <div className="h-2 bg-slate-800 rounded-full mt-3 overflow-hidden">
                  <div
                    className={`h-full ${item.color}`}
                    style={{
                      width: `${(item.count / maxAlertSeverity) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-[#111a2e] border border-slate-800 rounded-xl p-6 mb-8">
        <div className="flex items-center gap-3 mb-7">
          <TrendingUp className="text-cyan-400" />
          <div>
            <h2 className="text-xl font-semibold">Detection Activity Trend</h2>
            <p className="text-xs text-slate-400 mt-1">
              Detection alerts recorded over the last seven days
            </p>
          </div>
        </div>

        {loading ? (
          <p className="text-slate-400">Loading trend...</p>
        ) : (
          <div className="flex items-end justify-between gap-3 h-48">
            {trendData.map((item) => (
              <div
                key={item.label}
                className="flex-1 flex flex-col items-center justify-end h-full gap-2"
              >
                <span className="text-xs text-slate-300">{item.count}</span>
                <div className="w-full flex-1 flex items-end">
                  <div
                    className="w-full bg-cyan-500/80 hover:bg-cyan-400 rounded-t-md transition-all"
                    style={{
                      height: `${Math.max(
                        (item.count / maxTrend) * 100,
                        item.count > 0 ? 8 : 0
                      )}%`,
                    }}
                  />
                </div>
                <span className="text-xs text-slate-500">{item.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-[#111a2e] border border-slate-800 rounded-xl p-6 mb-8">
        <div className="flex items-center gap-3 mb-6">
          <Activity className="text-purple-400" />
          <div>
            <h2 className="text-xl font-semibold">Detection Alerts by Rule</h2>
            <p className="text-xs text-slate-400 mt-1">
              Alerts grouped by the detection rule that generated them
            </p>
          </div>
        </div>

        {loading ? (
          <p className="text-slate-400">Loading detection rules...</p>
        ) : detectionRules.length === 0 ? (
          <p className="text-slate-400">No detection rules have generated alerts.</p>
        ) : (
          <div className="space-y-4">
            {detectionRules.map((rule) => (
              <div
                key={rule.name}
                className="flex justify-between items-center gap-4 border-b border-slate-800 pb-3"
              >
                <span className="text-sm text-slate-300">{rule.name}</span>
                <span className="text-sm font-bold text-purple-400">
                  {rule.count} alerts
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-[#111a2e] border border-slate-800 rounded-xl p-6 mb-8">
        <div className="flex items-center gap-3 mb-6">
          <Globe className="text-purple-400" />
          <div>
            <h2 className="text-xl font-semibold">Top Suspicious Source IPs</h2>
            <p className="text-xs text-slate-400 mt-1">
              Combined counts from security events and detection alerts
            </p>
          </div>
        </div>

        {loading ? (
          <p className="text-slate-400">Loading sources...</p>
        ) : topSources.length === 0 ? (
          <p className="text-slate-400">No source data available.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-slate-400 border-b border-slate-700">
                <tr>
                  <th className="py-3">Source IP</th>
                  <th className="py-3 text-right">Event and Alert Records</th>
                </tr>
              </thead>
              <tbody>
                {topSources.map((source) => (
                  <tr key={source.ip} className="border-b border-slate-800">
                    <td className="py-4 font-mono text-blue-400">{source.ip}</td>
                    <td className="py-4 text-right font-semibold">{source.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="bg-[#111a2e] border border-slate-800 rounded-xl p-6 mb-8">
        <div className="flex items-center gap-3 mb-6">
          <Clock className="text-blue-400" />
          <div>
            <h2 className="text-xl font-semibold">Recorded Security Events</h2>
            <p className="text-xs text-slate-400 mt-1">
              Latest records returned by the events API
            </p>
          </div>
        </div>

        {loading ? (
          <p className="text-slate-400">Loading events...</p>
        ) : events.length === 0 ? (
          <p className="text-slate-400">No security events found.</p>
        ) : (
          <div className="space-y-3">
            {events.slice(0, 8).map((event) => (
              <div
                key={event.id}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border border-slate-800 rounded-lg p-4"
              >
                <div>
                  <p className="font-medium">{event.event}</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Source: {event.source_ip || "Unknown"}
                  </p>
                </div>
                <span
                  className={`text-xs px-3 py-1 rounded-full w-fit ${
                    severityColors[event.severity] || "bg-slate-500"
                  } ${
                    event.severity === "Medium" || event.severity === "Low"
                      ? "text-black"
                      : "text-white"
                  }`}
                >
                  {event.severity}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row sm:justify-between gap-2 text-xs text-slate-500 mt-6">
        <div className="flex items-center gap-2">
          <Server size={15} />
          <p>CYBERSHIELD X Analytics | Connected database records</p>
        </div>
        <p>
          Auto-refresh: 15 seconds
          {lastUpdated ? ` | Last updated: ${lastUpdated}` : ""}
        </p>
      </div>
    </main>
  );
}
