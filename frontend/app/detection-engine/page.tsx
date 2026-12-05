
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ShieldAlert,
  Activity,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Play,
  Clock,
  Network,
  BrainCircuit,
  Sparkles,
  X,
  Database,
} from "lucide-react";
import { apiFetch } from "../../lib/api";

type DetectionAlert = {
  id: number;
  rule_name: string;
  title: string;
  description: string;
  severity: string;
  source_ip: string | null;
  matched_events: number;
  status: string;
  created_at: string;
};

type AIAnalysis = {
  id?: number;
  alert_id: number;
  model: string;
  analysis: string;
  generated_at: string;
  created_at?: string;
};

export default function DetectionEnginePage() {
  const [alerts, setAlerts] = useState<DetectionAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingReports, setLoadingReports] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [analyzingId, setAnalyzingId] = useState<number | null>(null);
  const [aiResults, setAiResults] = useState<Record<number, AIAnalysis>>({});
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [aiError, setAiError] = useState("");

  async function loadAlerts() {
    setLoading(true);
    setError("");

    try {
      const response = await apiFetch("/api/detection/alerts");

      const data = await response.json();

      if (!response.ok || data.status === "error") {
        throw new Error(
          data.detail || data.message || "Unable to load alerts."
        );
      }

      setAlerts(Array.isArray(data.alerts) ? data.alerts : []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not connect to backend."
      );
    } finally {
      setLoading(false);
    }
  }

  async function loadAIReports() {
    setLoadingReports(true);
    setAiError("");

    try {
      const response = await apiFetch("/api/ai/reports");

      const data = await response.json();

      if (!response.ok || data.status === "error") {
        throw new Error(
          data.detail || data.message || "Unable to load saved AI reports."
        );
      }

      const latestReports: Record<number, AIAnalysis> = {};

      for (const report of (data.reports || []) as AIAnalysis[]) {
        const existing = latestReports[report.alert_id];

        if (
          !existing ||
          new Date(report.generated_at).getTime() >
            new Date(existing.generated_at).getTime()
        ) {
          latestReports[report.alert_id] = report;
        }
      }

      setAiResults(latestReports);
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : "Could not retrieve saved AI reports."
      );
    } finally {
      setLoadingReports(false);
    }
  }

  async function refreshPageData() {
    await Promise.all([loadAlerts(), loadAIReports()]);
  }

  async function runDetection() {
    setRunning(true);
    setError("");
    setMessage("");

    try {
      const response = await apiFetch("/api/detection/run", {
        method: "POST",
      });

      const data = await response.json();

      if (!response.ok || data.status === "error") {
        throw new Error(
          data.detail || data.message || "Detection failed."
        );
      }

      setMessage(
        `Analysis complete! ${data.events_analyzed} events analyzed, ${data.detections_found} detections found, ${data.alerts_saved} alerts saved.`
      );

      await loadAlerts();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Detection engine could not run."
      );
    } finally {
      setRunning(false);
    }
  }

  async function analyzeWithAI(alertId: number) {
    setAnalyzingId(alertId);
    setAiError("");
    setExpandedId(alertId);

    try {
      const response = await apiFetch(
        `/api/ai/analyze-alert/${alertId}`,
        { method: "POST" }
      );

      const data = await response.json();

      if (!response.ok || data.status !== "success") {
        throw new Error(
          data.detail || data.message || "AI analysis failed."
        );
      }

      const savedReport: AIAnalysis = {
        id: data.report?.id,
        alert_id: data.alert_id,
        model: data.model,
        analysis: data.analysis,
        generated_at: data.generated_at,
        created_at: data.report?.created_at,
      };

      setAiResults((previous) => ({
        ...previous,
        [alertId]: savedReport,
      }));
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : "Unable to generate AI analysis."
      );
    } finally {
      setAnalyzingId(null);
    }
  }

  useEffect(() => {
    refreshPageData();
  }, []);

  const critical = alerts.filter(
    (a) => a.severity.toLowerCase() === "critical"
  ).length;

  const high = alerts.filter(
    (a) => a.severity.toLowerCase() === "high"
  ).length;

  const medium = alerts.filter(
    (a) => a.severity.toLowerCase() === "medium"
  ).length;

  const low = alerts.filter(
    (a) => a.severity.toLowerCase() === "low"
  ).length;

  function severityStyle(severity: string) {
    switch (severity.toLowerCase()) {
      case "critical":
        return "bg-red-500/15 text-red-400 border-red-500/30";
      case "high":
        return "bg-orange-500/15 text-orange-400 border-orange-500/30";
      case "medium":
        return "bg-yellow-500/15 text-yellow-400 border-yellow-500/30";
      default:
        return "bg-blue-500/15 text-blue-400 border-blue-500/30";
    }
  }

  function formatAIAnalysis(content: string) {
    return content.split("\n").map((line, index) => {
      const trimmed = line.trim();

      if (!trimmed) {
        return <div key={index} className="h-2" />;
      }

      if (/^#{1,6}\s/.test(trimmed)) {
        return (
          <h3
            key={index}
            className="text-lg font-bold text-purple-300 mt-5 mb-2"
          >
            {trimmed.replace(/^#{1,6}\s/, "")}
          </h3>
        );
      }

      if (/^\d+\.\s/.test(trimmed)) {
        return (
          <h3
            key={index}
            className="text-lg font-bold text-purple-300 mt-5 mb-2"
          >
            {trimmed}
          </h3>
        );
      }

      if (trimmed.startsWith("* ") || trimmed.startsWith("- ")) {
        return (
          <p key={index} className="text-sm text-slate-300 ml-3 mb-2">
            <span className="text-purple-400 mr-2">•</span>
            {trimmed.replace(/^[*-]\s/, "").replace(/\*\*/g, "")}
          </p>
        );
      }

      return (
        <p key={index} className="text-sm text-slate-300 leading-7 mb-2">
          {trimmed.replace(/\*\*/g, "")}
        </p>
      );
    });
  }

  return (
    <main className="min-h-screen bg-[#080d1a] text-white p-6 md:p-10">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-8"
      >
        <ArrowLeft size={18} />
        Back to Dashboard
      </Link>

      <div className="flex items-center gap-3 mb-2">
        <ShieldAlert size={30} className="text-purple-400" />
        <h1 className="text-3xl font-bold">Detection Engine</h1>
      </div>

      <p className="text-slate-400 mb-8">
        Analyze security events and identify potentially suspicious activity.
      </p>

      {/* DETECTION STATISTICS */}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <div className="bg-[#111a2e] border border-slate-800 rounded-xl p-5">
          <Activity className="text-blue-400 mb-3" />
          <p className="text-sm text-slate-400">Total Detections</p>
          <h2 className="text-3xl font-bold mt-2">{alerts.length}</h2>
        </div>

        <div className="bg-[#111a2e] border border-slate-800 rounded-xl p-5">
          <ShieldAlert className="text-red-400 mb-3" />
          <p className="text-sm text-slate-400">Critical Alerts</p>
          <h2 className="text-3xl font-bold mt-2">{critical}</h2>
        </div>

        <div className="bg-[#111a2e] border border-slate-800 rounded-xl p-5">
          <AlertTriangle className="text-orange-400 mb-3" />
          <p className="text-sm text-slate-400">High Alerts</p>
          <h2 className="text-3xl font-bold mt-2">{high}</h2>
        </div>

        <div className="bg-[#111a2e] border border-slate-800 rounded-xl p-5">
          <CheckCircle2 className="text-green-400 mb-3" />
          <p className="text-sm text-slate-400">Medium / Low Alerts</p>
          <h2 className="text-3xl font-bold mt-2">{medium + low}</h2>
        </div>
      </div>

      {/* DETECTION CONTROL */}

      <section className="bg-[#111a2e] border border-slate-800 rounded-xl p-6 mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div>
            <h2 className="text-xl font-semibold mb-2">
              Security Event Analysis
            </h2>
            <p className="text-sm text-slate-400">
              Run the detection engine against the latest 500 security events.
            </p>
          </div>

          <button
            onClick={runDetection}
            disabled={running}
            className="flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 px-6 py-3 rounded-lg font-medium"
          >
            {running ? (
              <RefreshCw size={18} className="animate-spin" />
            ) : (
              <Play size={18} />
            )}
            {running ? "Analyzing Events..." : "Run Detection"}
          </button>
        </div>

        {message && (
          <div className="mt-5 p-4 rounded-lg bg-green-500/10 border border-green-500/30 text-green-300 text-sm">
            {message}
          </div>
        )}

        {error && (
          <div className="mt-5 p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
            {error}
          </div>
        )}
      </section>

      {/* DETECTION RULES */}

      <section className="bg-[#111a2e] border border-slate-800 rounded-xl p-6 mb-8">
        <h2 className="text-xl font-semibold mb-5">
          Active Detection Rules
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              name: "Repeated Failed Logins",
              detail: "Five or more failed login events from one IP.",
            },
            {
              name: "Unusual Login Time",
              detail:
                "Successful login events recorded between 00:00 and 05:00 UTC.",
            },
            {
              name: "Port Scan Indicator",
              detail:
                "Security event descriptions containing port-scan indicators.",
            },
          ].map((rule) => (
            <div
              key={rule.name}
              className="bg-[#080d1a] border border-slate-800 rounded-lg p-4"
            >
              <Network className="text-purple-400 mb-3" />
              <h3 className="font-semibold mb-2">{rule.name}</h3>
              <p className="text-sm text-slate-400">{rule.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* DETECTION HISTORY */}

      <section className="bg-[#111a2e] border border-slate-800 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <Clock className="text-blue-400" />
            <div>
              <h2 className="text-xl font-semibold">
                Detection History
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Alerts and saved AI reports retrieved from Supabase.
              </p>
            </div>
          </div>

          <button
            onClick={refreshPageData}
            disabled={loading || loadingReports}
            className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 px-4 py-2 rounded-lg text-sm"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="text-slate-400">Loading detection alerts...</p>
        ) : alerts.length === 0 ? (
          <p className="text-slate-400">
            No detection alerts found. Run the detection engine to begin.
          </p>
        ) : (
          <div className="space-y-4">
            {alerts.map((alert) => {
              const savedAnalysis = aiResults[alert.id];

              return (
                <div
                  key={alert.id}
                  className="border border-slate-700 rounded-lg p-5"
                >
                  <div className="flex flex-col md:flex-row md:justify-between gap-4">
                    <div>
                      <h3 className="font-semibold text-lg">
                        {alert.title}
                      </h3>

                      <p className="text-sm text-purple-300 mt-1">
                        {alert.rule_name}
                      </p>

                      <p className="text-sm text-slate-400 mt-3">
                        {alert.description}
                      </p>

                      <div className="flex flex-wrap gap-4 text-xs text-slate-500 mt-4">
                        <span>Alert ID: {alert.id}</span>
                        <span>
                          Source IP: {alert.source_ip || "Unknown"}
                        </span>
                        <span>Matched events: {alert.matched_events}</span>
                        <span>Status: {alert.status}</span>
                      </div>
                    </div>

                    <div className="flex flex-col items-start md:items-end gap-3">
                      <span
                        className={`px-3 py-1 rounded-full border text-xs ${severityStyle(alert.severity)}`}
                      >
                        {alert.severity}
                      </span>

                      <span className="text-xs text-slate-500">
                        {new Date(alert.created_at).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* GEMINI AI SECTION */}

                  <div className="mt-5 border-t border-slate-800 pt-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        onClick={() => analyzeWithAI(alert.id)}
                        disabled={analyzingId !== null}
                        className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 px-4 py-2.5 rounded-lg text-sm font-semibold"
                      >
                        {analyzingId === alert.id ? (
                          <RefreshCw size={16} className="animate-spin" />
                        ) : (
                          <BrainCircuit size={16} />
                        )}

                        {analyzingId === alert.id
                          ? "Gemini is analyzing..."
                          : savedAnalysis
                            ? "Regenerate AI Analysis"
                            : "Analyze with Gemini AI"}
                      </button>

                      {savedAnalysis && (
                        <span className="flex items-center gap-1.5 text-xs text-green-400">
                          <Database size={14} />
                          Saved Report
                        </span>
                      )}

                      {savedAnalysis && (
                        <button
                          onClick={() =>
                            setExpandedId(
                              expandedId === alert.id ? null : alert.id
                            )
                          }
                          className="text-sm text-purple-300 hover:text-purple-200"
                        >
                          {expandedId === alert.id
                            ? "Hide Analysis"
                            : "View Saved Analysis"}
                        </button>
                      )}
                    </div>

                    {loadingReports && (
                      <p className="text-xs text-slate-500 mt-3">
                        Checking saved AI reports...
                      </p>
                    )}

                    {aiError && (
                      <div className="mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
                        {aiError}
                      </div>
                    )}

                    {analyzingId === alert.id && (
                      <p className="text-sm text-purple-300 mt-3">
                        Gemini is reviewing the alert and preparing
                        investigation recommendations. Please wait...
                      </p>
                    )}

                    {expandedId === alert.id && savedAnalysis && (
                      <div className="mt-5 bg-[#080d1a] border border-purple-500/30 rounded-xl p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4 mb-4">
                          <div className="flex items-center gap-2">
                            <Sparkles
                              className="text-purple-400"
                              size={20}
                            />
                            <h3 className="font-bold text-lg">
                              Gemini AI Security Analysis
                            </h3>
                          </div>

                          <button
                            onClick={() => setExpandedId(null)}
                            className="text-slate-400 hover:text-white"
                            aria-label="Close analysis"
                          >
                            <X size={19} />
                          </button>
                        </div>

                        <div className="flex flex-wrap gap-3 text-xs text-slate-500 mb-5">
                          <span>
                            Report ID: {savedAnalysis.id ?? "Saved"}
                          </span>
                          <span>Model: {savedAnalysis.model}</span>
                          <span>
                            Generated:{" "}
                            {new Date(
                              savedAnalysis.generated_at
                            ).toLocaleString()}
                          </span>
                        </div>

                        <div>
                          {formatAIAnalysis(savedAnalysis.analysis)}
                        </div>

                        <p className="text-xs text-slate-500 border-t border-slate-800 pt-4 mt-5">
                          AI-generated guidance. Verify findings against
                          actual security logs before taking action.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <p className="text-xs text-slate-500 mt-6">
        Detection results are generated using predefined rules. A detection
        indicates suspicious activity for investigation, not confirmation
        of a successful attack.
      </p>
    </main>
  );
}
