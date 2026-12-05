
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  ArrowLeft,
  Search,
  Server,
  Plus,
  X,
} from "lucide-react";
import { apiFetch } from "../../lib/api";

interface SecurityEvent {
  id: number;
  event: string;
  severity: string;
  source_ip: string | null;
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<SecurityEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const [eventName, setEventName] = useState("");
  const [severity, setSeverity] = useState("Medium");
  const [sourceIp, setSourceIp] = useState("");
  const [description, setDescription] = useState("");

  async function loadAlerts() {
    try {
      const response = await apiFetch("/api/events");

      if (!response.ok) {
        throw new Error("Could not load alerts");
      }

      const data = await response.json();
      setAlerts(data.events || []);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to load alerts. Check your backend."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAlerts();
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setMessage("");

    try {
      const response = await apiFetch("/api/events", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          event_name: eventName,
          severity: severity,
          source_ip: sourceIp || null,
          description: description || null,
        }),
      });

      const result = await response.json();

      if (!response.ok || result.status === "error") {
        throw new Error(result.message || "Failed to create event");
      }

      setMessage("Security event added successfully!");
      setEventName("");
      setSeverity("Medium");
      setSourceIp("");
      setDescription("");
      setShowForm(false);

      await loadAlerts();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setSubmitting(false);
    }
  }

  const criticalCount = alerts.filter(
    (alert) => alert.severity === "Critical"
  ).length;

  const highCount = alerts.filter(
    (alert) => alert.severity === "High"
  ).length;

  return (
    <main className="min-h-screen bg-[#080d1a] text-white p-8">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-8"
      >
        <ArrowLeft size={18} /> Back to Dashboard
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <ShieldAlert className="text-red-400" size={30} />
            <h1 className="text-3xl font-bold">Security Alerts</h1>
          </div>
          <p className="text-slate-400">
            Monitor and investigate security events.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 px-5 py-3 rounded-lg font-semibold"
        >
          {showForm ? <X size={18} /> : <Plus size={18} />}
          {showForm ? "Close Form" : "Add Security Event"}
        </button>
      </div>

      {message && (
        <div className="mb-6 rounded-lg bg-[#111a2e] border border-slate-700 p-4">
          {message}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-[#111a2e] border border-slate-700 rounded-xl p-6 mb-8 space-y-4"
        >
          <h2 className="text-xl font-semibold">Create Security Event</h2>

          <div>
            <label className="block text-sm text-slate-300 mb-2">
              Event Name
            </label>
            <input
              required
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
              placeholder="Example: Unauthorized Login Attempt"
              className="w-full bg-[#080d1a] border border-slate-700 rounded-lg p-3 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-2">
              Severity
            </label>
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
              className="w-full bg-[#080d1a] border border-slate-700 rounded-lg p-3"
            >
              <option>Critical</option>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-2">
              Source IP
            </label>
            <input
              value={sourceIp}
              onChange={(e) => setSourceIp(e.target.value)}
              placeholder="192.168.1.150"
              className="w-full bg-[#080d1a] border border-slate-700 rounded-lg p-3 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-2">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the security event..."
              rows={3}
              className="w-full bg-[#080d1a] border border-slate-700 rounded-lg p-3 outline-none focus:border-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 px-6 py-3 rounded-lg font-semibold"
          >
            {submitting ? "Saving..." : "Save Security Event"}
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-[#111a2e] p-5 rounded-xl">
          <p className="text-slate-400">Total Alerts</p>
          <h2 className="text-3xl font-bold mt-2">{alerts.length}</h2>
        </div>

        <div className="bg-[#111a2e] p-5 rounded-xl">
          <p className="text-slate-400">Critical Alerts</p>
          <h2 className="text-3xl font-bold text-red-400 mt-2">
            {criticalCount}
          </h2>
        </div>

        <div className="bg-[#111a2e] p-5 rounded-xl">
          <p className="text-slate-400">High Severity Alerts</p>
          <h2 className="text-3xl font-bold text-orange-400 mt-2">
            {highCount}
          </h2>
        </div>
      </div>

      <div className="bg-[#111a2e] rounded-xl p-5">
        <div className="flex items-center gap-2 mb-5">
          <Search size={19} className="text-slate-400" />
          <h2 className="text-xl font-semibold">Recent Alerts</h2>
        </div>

        {loading ? (
          <p className="text-slate-400">Loading alerts...</p>
        ) : alerts.length === 0 ? (
          <p className="text-slate-400">No security events found.</p>
        ) : (
          <div className="space-y-4">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className="border border-slate-700 rounded-lg p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">{alert.event}</p>
                    <p className="text-sm text-slate-400 mt-2">
                      ALT-{String(alert.id).padStart(3, "0")}
                    </p>
                  </div>

                  <span
                    className={`text-sm font-semibold px-3 py-1 rounded-full ${
                      alert.severity === "Critical"
                        ? "bg-red-500/20 text-red-400"
                        : alert.severity === "High"
                        ? "bg-orange-500/20 text-orange-400"
                        : alert.severity === "Medium"
                        ? "bg-yellow-500/20 text-yellow-400"
                        : "bg-blue-500/20 text-blue-400"
                    }`}
                  >
                    {alert.severity}
                  </span>
                </div>

                <div className="flex items-center gap-2 mt-4 text-sm text-slate-400">
                  <Server size={15} />
                  {alert.source_ip || "IP not provided"}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="text-xs text-slate-500 mt-6">
        Events are retrieved from the CYBERSHIELD X Supabase database.
      </p>
    </main>
  );
}
