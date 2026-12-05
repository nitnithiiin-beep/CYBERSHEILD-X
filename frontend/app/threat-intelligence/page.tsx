
"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  BrainCircuit,
  Globe,
  Search,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  Clock,
  Fingerprint,
} from "lucide-react";
import { apiFetch } from "../../lib/api";

type Investigation = {
  ip_address: string;
  ip_version: number;
  classification: string;
  risk: string;
  confidence: string;
  description: string;
  source: string;
  verified_threat_intelligence: boolean;
  recommendations: string[];
  investigated_at: string;
};

export default function ThreatIntelligencePage() {
  const [ipAddress, setIpAddress] = useState("");
  const [result, setResult] = useState<Investigation | null>(null);
  const [history, setHistory] = useState<Investigation[]>([]);
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadHistory() {
    setHistoryLoading(true);

    try {
      const response = await apiFetch(
        "/api/threat-intelligence/history"
      );

      const data = await response.json();

      if (!response.ok || data.status === "error") {
        throw new Error(
          data.detail || data.message || "Unable to load investigation history."
        );
      }

      setHistory(data.investigations || []);
    } catch (err) {
      console.error("History error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load investigation history."
      );
    } finally {
      setHistoryLoading(false);
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  async function investigateIP(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!ipAddress.trim()) {
      setError("Please enter an IP address.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await apiFetch(
        "/api/threat-intelligence/investigate",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ip_address: ipAddress.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || data.status === "error") {
        throw new Error(
          data.detail || data.message || "IP investigation failed."
        );
      }

      setResult(data.result);
      setIpAddress("");
      await loadHistory();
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

  function riskColor(risk: string) {
    switch (risk.toLowerCase()) {
      case "malicious":
      case "critical":
        return "bg-red-500/20 text-red-400 border-red-500/30";
      case "suspicious":
      case "high":
        return "bg-orange-500/20 text-orange-400 border-orange-500/30";
      case "informational":
      case "low":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      default:
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
    }
  }

  const uniqueIPs = new Set(
    history.map((item) => item.ip_address)
  ).size;

  const verifiedCount = history.filter(
    (item) => item.verified_threat_intelligence
  ).length;

  const suspiciousCount = history.filter((item) =>
    ["malicious", "suspicious", "critical", "high"].includes(
      item.risk.toLowerCase()
    )
  ).length;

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
        <BrainCircuit size={30} className="text-purple-400" />
        <h1 className="text-3xl font-bold">Threat Intelligence</h1>
      </div>

      <p className="text-slate-400 mb-8">
        Investigate IP addresses and assess potential network threats.
      </p>

      {/* STATISTICS */}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        <div className="bg-[#111a2e] border border-slate-800 rounded-xl p-5">
          <Globe className="text-blue-400 mb-3" />
          <p className="text-slate-400 text-sm">
            Unique IPs Investigated
          </p>
          <h2 className="text-3xl font-bold mt-2">{uniqueIPs}</h2>
        </div>

        <div className="bg-[#111a2e] border border-slate-800 rounded-xl p-5">
          <ShieldAlert className="text-red-400 mb-3" />
          <p className="text-slate-400 text-sm">Suspicious Results</p>
          <h2 className="text-3xl font-bold mt-2">{suspiciousCount}</h2>
        </div>

        <div className="bg-[#111a2e] border border-slate-800 rounded-xl p-5">
          <Fingerprint className="text-purple-400 mb-3" />
          <p className="text-slate-400 text-sm">
            Externally Verified Results
          </p>
          <h2 className="text-3xl font-bold mt-2">{verifiedCount}</h2>
        </div>
      </div>

      {/* IP INVESTIGATION */}

      <section className="bg-[#111a2e] border border-slate-800 rounded-xl p-6 mb-8">
        <h2 className="text-xl font-semibold mb-2">
          Indicator Investigation
        </h2>

        <p className="text-sm text-slate-400 mb-5">
          Enter an IPv4 or IPv6 address to investigate its network
          classification.
        </p>

        <form onSubmit={investigateIP}>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={ipAddress}
              onChange={(e) => setIpAddress(e.target.value)}
              placeholder="Example: 8.8.8.8"
              className="flex-1 bg-[#080d1a] border border-slate-700 rounded-lg px-4 py-3 outline-none focus:border-blue-500"
            />

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 px-5 py-3 rounded-lg font-medium"
            >
              {loading ? (
                <RefreshCw size={18} className="animate-spin" />
              ) : (
                <Search size={18} />
              )}
              {loading ? "Investigating..." : "Investigate IP"}
            </button>
          </div>
        </form>

        <p className="text-xs text-slate-500 mt-3">
          Supports IPv4 and IPv6 addresses. Domain and file hash searches
          are not enabled yet.
        </p>

        {error && (
          <div className="mt-4 p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm flex gap-2">
            <AlertTriangle size={18} className="shrink-0" />
            {error}
          </div>
        )}
      </section>

      {/* INVESTIGATION RESULT */}

      {result && (
        <section className="bg-[#111a2e] border border-blue-500/30 rounded-xl p-6 mb-8">
          <div className="flex flex-col md:flex-row md:justify-between gap-4 mb-5">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <ShieldCheck className="text-blue-400" />
                <h2 className="text-xl font-semibold">
                  Investigation Result
                </h2>
              </div>

              <p className="text-2xl font-mono break-all">
                {result.ip_address}
              </p>

              <p className="text-xs text-slate-400 mt-2">
                IPv{result.ip_version} · {result.classification}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 items-start">
              <span
                className={`text-xs px-3 py-2 rounded-full border ${riskColor(result.risk)}`}
              >
                {result.risk}
              </span>

              <span className="text-xs px-3 py-2 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                {result.confidence} confidence
              </span>
            </div>
          </div>

          <div className="bg-[#080d1a] rounded-lg p-4 mb-5">
            <h3 className="text-sm font-semibold mb-2">Analysis</h3>
            <p className="text-sm text-slate-300">
              {result.description}
            </p>
          </div>

          <div className="mb-5">
            <h3 className="font-semibold mb-3">
              Investigation Recommendations
            </h3>

            <div className="space-y-2">
              {result.recommendations.map((recommendation, index) => (
                <div
                  key={index}
                  className="flex gap-3 text-sm text-slate-300"
                >
                  <ShieldCheck
                    size={17}
                    className="text-green-400 shrink-0"
                  />
                  <span>{recommendation}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-800 pt-4 text-xs text-slate-500 space-y-1">
            <p>Source: {result.source}</p>
            <p>
              External verification:{" "}
              {result.verified_threat_intelligence
                ? "Verified"
                : "Not performed"}
            </p>
            <p>
              Investigated:{" "}
              {new Date(result.investigated_at).toLocaleString()}
            </p>
          </div>
        </section>
      )}

      {/* INVESTIGATION HISTORY */}

      <section className="bg-[#111a2e] border border-slate-800 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <Clock className="text-blue-400" />
            <div>
              <h2 className="text-xl font-semibold">
                Investigation History
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Latest IP investigations during this backend session.
              </p>
            </div>
          </div>

          <button
            onClick={loadHistory}
            disabled={historyLoading}
            className="flex items-center justify-center gap-2 text-sm bg-slate-700 hover:bg-slate-600 disabled:opacity-50 px-4 py-2 rounded-lg"
          >
            <RefreshCw size={15} />
            Refresh History
          </button>
        </div>

        {historyLoading ? (
          <p className="text-slate-400 text-sm">Loading history...</p>
        ) : history.length === 0 ? (
          <p className="text-slate-400 text-sm">
            No investigations yet. Search an IP address to begin.
          </p>
        ) : (
          <div className="space-y-3">
            {history.map((item, index) => (
              <button
                type="button"
                key={`${item.ip_address}-${index}`}
                onClick={() => setResult(item)}
                className="w-full text-left border border-slate-700 hover:border-blue-500/50 rounded-lg p-4 transition"
              >
                <div className="flex flex-col md:flex-row md:justify-between gap-3">
                  <div>
                    <p className="font-mono font-semibold break-all">
                      {item.ip_address}
                    </p>

                    <p className="text-xs text-slate-400 mt-2">
                      {item.classification}
                    </p>

                    <p className="text-xs text-slate-500 mt-1">
                      {new Date(item.investigated_at).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex gap-2 items-start">
                    <span
                      className={`text-xs px-3 py-1 rounded-full border ${riskColor(item.risk)}`}
                    >
                      {item.risk}
                    </span>

                    <span className="text-xs text-slate-400 px-2 py-1">
                      {item.confidence}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* NOTICE */}

      <div className="mt-6 flex items-start gap-3 text-xs text-slate-500">
        <AlertTriangle size={17} className="shrink-0" />
        <p>
          Local IP classification only. Public IP addresses have not been
          checked against a live threat intelligence provider. Investigation
          history is temporary and resets when the backend restarts.
        </p>
      </div>
    </main>
  );
}
