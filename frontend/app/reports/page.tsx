
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  FileText,
  Download,
  ShieldAlert,
  Activity,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  Printer,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";
import { apiFetch } from "../../lib/api";

type SecurityEvent = {
  id: number;
  event: string;
  severity: string;
  source_ip: string | null;
};

type SecurityIncident = {
  id: number;
  title: string;
  description?: string;
  severity: string;
  status: string;
  owner?: string;
  created_at?: string;
};

export default function ReportsPage() {
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [incidents, setIncidents] = useState<SecurityIncident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadReports() {
    setLoading(true);
    setError("");

    try {
      const [eventsResponse, incidentsResponse] = await Promise.all([
        apiFetch("/api/events"),
        apiFetch("/api/incidents"),
      ]);

      if (!eventsResponse.ok || !incidentsResponse.ok) {
        throw new Error("Unable to retrieve report data from the backend.");
      }

      const eventsData = await eventsResponse.json();
      const incidentsData = await incidentsResponse.json();

      if (eventsData.status === "error" || incidentsData.status === "error") {
        throw new Error("The backend returned an error while loading reports.");
      }

      setEvents(eventsData.events || []);
      setIncidents(incidentsData.incidents || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReports();
  }, []);

  const criticalEvents = events.filter(
    (event) => event.severity?.toLowerCase() === "critical"
  ).length;

  const resolvedIncidents = incidents.filter(
    (incident) => incident.status?.toLowerCase() === "resolved"
  ).length;

  const openIncidents = incidents.filter(
    (incident) => incident.status?.toLowerCase() === "open"
  ).length;

  const investigatingIncidents = incidents.filter(
    (incident) => incident.status?.toLowerCase() === "investigating"
  ).length;

  const severityCounts = ["Critical", "High", "Medium", "Low"].map(
    (severity) => ({
      name: severity,
      count: events.filter(
        (event) => event.severity?.toLowerCase() === severity.toLowerCase()
      ).length,
    })
  );

  function exportCSV() {
    const headers = [
      "Record Type",
      "ID",
      "Name",
      "Description",
      "Severity",
      "Status",
      "Source IP / Owner",
    ];

    const rows = [
      ...events.map((event) => [
        "Security Event",
        event.id,
        event.event,
        "",
        event.severity,
        "Recorded",
        event.source_ip || "",
      ]),
      ...incidents.map((incident) => [
        "Security Incident",
        incident.id,
        incident.title,
        incident.description || "",
        incident.severity,
        incident.status,
        incident.owner || "",
      ]),
    ];

    const escapeCSV = (value: string | number) =>
      `"${String(value).replace(/"/g, '""')}"`;

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "CYBERSHIELD-X-Security-Report.csv";
    link.click();

    URL.revokeObjectURL(url);
  }

  function exportPDF() {
    window.print();
  }

  return (
    <main className="min-h-screen bg-[#080d1a] text-white p-6 md:p-10">
      <div className="print:hidden">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-8"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>
      </div>

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 mb-8">
        <div className="flex items-center gap-3">
          <FileText size={32} className="text-blue-400" />
          <div>
            <h1 className="text-3xl font-bold">Security Reports</h1>
            <p className="text-sm text-slate-400 mt-1">
              Live security reports generated from database records.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 print:hidden">
          <button
            onClick={loadReports}
            disabled={loading}
            className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 px-4 py-3 rounded-lg text-sm"
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            onClick={exportCSV}
            disabled={loading || !!error}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-500 disabled:opacity-50 px-4 py-3 rounded-lg text-sm font-medium"
          >
            <FileSpreadsheet size={17} />
            Export CSV
          </button>

          <button
            onClick={exportPDF}
            disabled={loading || !!error}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 px-4 py-3 rounded-lg text-sm font-medium"
          >
            <Download size={17} />
            Save as PDF
          </button>
        </div>
      </div>

      {loading && (
        <div className="bg-[#111a2e] border border-slate-800 rounded-xl p-6 mb-8 text-slate-300">
          Loading security report data...
        </div>
      )}

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-5 mb-8 text-red-300">
          <div className="flex items-center gap-2 font-semibold mb-2">
            <AlertTriangle size={20} />
            Report loading failed
          </div>
          <p className="text-sm">{error}</p>
          <button
            onClick={loadReports}
            className="mt-3 text-sm underline print:hidden"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
          {/* SUMMARY */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
            {[
              {
                label: "Total Events",
                value: events.length,
                icon: Activity,
                color: "text-blue-400",
              },
              {
                label: "Critical Events",
                value: criticalEvents,
                icon: ShieldAlert,
                color: "text-red-400",
              },
              {
                label: "Total Incidents",
                value: incidents.length,
                icon: FileText,
                color: "text-orange-400",
              },
              {
                label: "Resolved Incidents",
                value: resolvedIncidents,
                icon: CheckCircle2,
                color: "text-green-400",
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="bg-[#111a2e] border border-slate-800 rounded-xl p-5"
                >
                  <div className="flex justify-between items-center">
                    <p className="text-sm text-slate-400">{item.label}</p>
                    <Icon size={22} className={item.color} />
                  </div>
                  <h2 className="text-3xl font-bold mt-4">{item.value}</h2>
                  <p className="text-xs text-slate-500 mt-2">
                    Live database records
                  </p>
                </div>
              );
            })}
          </div>

          {/* SECURITY OVERVIEW */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <section className="bg-[#111a2e] border border-slate-800 rounded-xl p-6">
              <h2 className="text-xl font-semibold mb-5">
                Event Severity Summary
              </h2>

              <div className="space-y-5">
                {severityCounts.map((item) => {
                  const percentage =
                    events.length > 0
                      ? (item.count / events.length) * 100
                      : 0;

                  return (
                    <div key={item.name}>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-slate-300">{item.name}</span>
                        <span className="font-semibold">{item.count}</span>
                      </div>
                      <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            item.name === "Critical"
                              ? "bg-red-500"
                              : item.name === "High"
                              ? "bg-orange-500"
                              : item.name === "Medium"
                              ? "bg-yellow-500"
                              : "bg-blue-500"
                          }`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="bg-[#111a2e] border border-slate-800 rounded-xl p-6">
              <h2 className="text-xl font-semibold mb-5">
                Incident Status Summary
              </h2>

              <div className="space-y-4">
                {[
                  {
                    label: "Open",
                    count: openIncidents,
                    color: "text-red-400",
                  },
                  {
                    label: "Investigating",
                    count: investigatingIncidents,
                    color: "text-yellow-400",
                  },
                  {
                    label: "Resolved",
                    count: resolvedIncidents,
                    color: "text-green-400",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between bg-[#080d1a] rounded-lg p-4"
                  >
                    <span className="text-slate-300">{item.label}</span>
                    <span className={`text-2xl font-bold ${item.color}`}>
                      {item.count}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* EVENT RECORDS */}
          <section className="bg-[#111a2e] border border-slate-800 rounded-xl p-6 mb-8">
            <div className="flex items-center gap-3 mb-5">
              <Activity className="text-blue-400" />
              <h2 className="text-xl font-semibold">Security Event Records</h2>
            </div>

            {events.length === 0 ? (
              <p className="text-sm text-slate-400">
                No security events have been recorded yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-slate-400 border-b border-slate-700">
                    <tr>
                      <th className="py-3 pr-4">ID</th>
                      <th className="py-3 pr-4">Event</th>
                      <th className="py-3 pr-4">Severity</th>
                      <th className="py-3">Source IP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {events.map((event) => (
                      <tr key={event.id} className="border-b border-slate-800">
                        <td className="py-3 pr-4 text-blue-400">{event.id}</td>
                        <td className="py-3 pr-4">{event.event}</td>
                        <td className="py-3 pr-4">{event.severity}</td>
                        <td className="py-3 text-slate-400">
                          {event.source_ip || "Not provided"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* INCIDENT RECORDS */}
          <section className="bg-[#111a2e] border border-slate-800 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-5">
              <Clock className="text-blue-400" />
              <h2 className="text-xl font-semibold">
                Incident Investigation Records
              </h2>
            </div>

            {incidents.length === 0 ? (
              <p className="text-sm text-slate-400">
                No incidents have been recorded yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-slate-400 border-b border-slate-700">
                    <tr>
                      <th className="py-3 pr-4">ID</th>
                      <th className="py-3 pr-4">Incident</th>
                      <th className="py-3 pr-4">Severity</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3">Owner</th>
                    </tr>
                  </thead>
                  <tbody>
                    {incidents.map((incident) => (
                      <tr
                        key={incident.id}
                        className="border-b border-slate-800"
                      >
                        <td className="py-3 pr-4 text-blue-400">
                          {incident.id}
                        </td>
                        <td className="py-3 pr-4">{incident.title}</td>
                        <td className="py-3 pr-4">{incident.severity}</td>
                        <td className="py-3 pr-4">{incident.status}</td>
                        <td className="py-3">
                          {incident.owner || "Unassigned"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      <footer className="mt-8 flex items-center gap-2 text-xs text-slate-500">
        <Printer size={15} />
        CYBERSHIELD X | Live Security Reports
      </footer>

      <style jsx global>{`
        @media print {
          body {
            background: white !important;
            color: black !important;
          }

          main {
            background: white !important;
            color: black !important;
            padding: 15px !important;
          }

          section,
          main > div > div {
            break-inside: avoid;
            background: white !important;
            color: black !important;
            border-color: #cccccc !important;
          }

          p,
          h1,
          h2,
          h3,
          td,
          th,
          span {
            color: black !important;
          }
        }
      `}</style>
    </main>
  );
}
