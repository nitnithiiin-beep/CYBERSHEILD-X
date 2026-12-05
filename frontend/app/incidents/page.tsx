
"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  Siren,
  Clock,
  ShieldAlert,
  CheckCircle2,
  Search,
  User,
  Activity,
  PlusCircle,
} from "lucide-react";
import { apiFetch } from "../../lib/api";

interface Incident {
  id: number;
  title: string;
  description: string;
  severity: string;
  status: string;
  owner: string;
  created_at: string;
}

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("Medium");
  const [owner, setOwner] = useState("Security Analyst");
  const [creating, setCreating] = useState(false);

  async function fetchIncidents() {
    try {
      const response = await apiFetch("/api/incidents");

      const data = await response.json();

      if (!response.ok || data.status === "error") {
        throw new Error(
          data.detail || data.message || "Failed to fetch incidents."
        );
      }

      setIncidents(data.incidents || []);
      setError("");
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

  async function updateStatus(id: number, newStatus: string) {
    try {
      const response = await apiFetch(
        `/api/incidents/${id}?status=${encodeURIComponent(newStatus)}`,
        { method: "PATCH" }
      );

      const data = await response.json();

      if (!response.ok || data.status === "error") {
        throw new Error(
          data.detail || data.message || "Failed to update status."
        );
      }

      setSuccessMessage("Incident status updated successfully!");
      await fetchIncidents();
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Could not update incident status. Please try again."
      );
    }
  }

  async function createIncident(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setCreating(true);
    setError("");
    setSuccessMessage("");

    try {
      const response = await apiFetch("/api/incidents", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          severity,
          owner: owner.trim() || "Unassigned",
        }),
      });

      const data = await response.json();

      if (!response.ok || data.status === "error") {
        throw new Error(
          data.detail || data.message || "Failed to create incident."
        );
      }

      setTitle("");
      setDescription("");
      setSeverity("Medium");
      setOwner("Security Analyst");

      setSuccessMessage("Incident created successfully!");

      await fetchIncidents();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create incident. Please try again."
      );
    } finally {
      setCreating(false);
    }
  }

  useEffect(() => {
    fetchIncidents();
  }, []);

  const total = incidents.length;

  const critical = incidents.filter(
    (i) => i.severity === "Critical"
  ).length;

  const investigating = incidents.filter(
    (i) => i.status === "Investigating"
  ).length;

  const resolved = incidents.filter(
    (i) => i.status === "Resolved"
  ).length;

  const stats = [
    { label: "Total Incidents", value: total, icon: Activity },
    { label: "Critical Incidents", value: critical, icon: ShieldAlert },
    { label: "Under Investigation", value: investigating, icon: Search },
    { label: "Resolved Incidents", value: resolved, icon: CheckCircle2 },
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

      <div className="flex items-center gap-3 mb-2">
        <Siren size={30} className="text-orange-400" />
        <h1 className="text-3xl font-bold">Incident Management</h1>
      </div>

      <p className="text-slate-400 mb-8">
        Monitor, investigate and manage security incidents.
      </p>

      {/* STATISTICS */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="bg-[#111a2e] border border-slate-800 rounded-xl p-5"
            >
              <div className="flex justify-between items-center">
                <p className="text-sm text-slate-400">{item.label}</p>
                <Icon size={21} className="text-blue-400" />
              </div>

              <h2 className="text-3xl font-bold mt-4">
                {item.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* CREATE INCIDENT */}

      <div className="bg-[#111a2e] border border-slate-800 rounded-xl p-6 mb-8">
        <div className="flex items-center gap-2 mb-6">
          <PlusCircle className="text-blue-400" size={23} />
          <h2 className="text-xl font-semibold">
            Create New Incident
          </h2>
        </div>

        <form
          onSubmit={createIncident}
          className="grid grid-cols-1 md:grid-cols-2 gap-5"
        >
          <div>
            <label className="block text-sm text-slate-400 mb-2">
              Incident Title *
            </label>

            <input
              required
              maxLength={150}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter incident title"
              className="w-full bg-[#080d1a] border border-slate-700 rounded-lg p-3 text-white outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-2">
              Severity *
            </label>

            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
              className="w-full bg-[#080d1a] border border-slate-700 rounded-lg p-3 text-white outline-none focus:border-blue-500"
            >
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm text-slate-400 mb-2">
              Incident Description
            </label>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the security incident..."
              rows={3}
              className="w-full bg-[#080d1a] border border-slate-700 rounded-lg p-3 text-white outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-2">
              Assigned Analyst
            </label>

            <input
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              placeholder="Enter analyst name"
              className="w-full bg-[#080d1a] border border-slate-700 rounded-lg p-3 text-white outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={creating}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg p-3 font-semibold transition"
            >
              {creating ? "Creating Incident..." : "Create Incident"}
            </button>
          </div>
        </form>

        {successMessage && (
          <p className="text-green-400 mt-4">{successMessage}</p>
        )}

        {error && (
          <p className="text-red-400 mt-4">{error}</p>
        )}
      </div>

      {/* INCIDENT LIST */}

      <div className="bg-[#111a2e] border border-slate-800 rounded-xl p-5">
        <h2 className="text-xl font-semibold mb-6">
          Security Incidents
        </h2>

        {loading && (
          <p className="text-slate-400">Loading incidents...</p>
        )}

        {!loading && incidents.length === 0 && !error && (
          <p className="text-slate-400">No incidents found.</p>
        )}

        <div className="space-y-4">
          {incidents.map((incident) => (
            <div
              key={incident.id}
              className="border border-slate-700 rounded-xl p-5"
            >
              <div className="flex flex-col lg:flex-row lg:justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-500 mb-2">
                    INC-{String(incident.id).padStart(3, "0")}
                  </p>

                  <h3 className="font-semibold text-lg">
                    {incident.title}
                  </h3>

                  <p className="text-sm text-slate-400 mt-2">
                    {incident.description}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 items-start">
                  <span
                    className={`text-xs px-3 py-1 rounded-full ${
                      incident.severity === "Critical"
                        ? "bg-red-500/20 text-red-400"
                        : incident.severity === "High"
                          ? "bg-orange-500/20 text-orange-400"
                          : incident.severity === "Medium"
                            ? "bg-yellow-500/20 text-yellow-400"
                            : "bg-slate-500/20 text-slate-300"
                    }`}
                  >
                    {incident.severity}
                  </span>

                  <span
                    className={`text-xs px-3 py-1 rounded-full ${
                      incident.status === "Resolved"
                        ? "bg-green-500/20 text-green-400"
                        : incident.status === "Investigating"
                          ? "bg-blue-500/20 text-blue-400"
                          : "bg-slate-500/20 text-slate-300"
                    }`}
                  >
                    {incident.status}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-5 mt-5 text-xs text-slate-400">
                <span className="flex items-center gap-2">
                  <Clock size={14} />
                  {new Date(incident.created_at).toLocaleString()}
                </span>

                <span className="flex items-center gap-2">
                  <User size={14} />
                  {incident.owner}
                </span>
              </div>

              {/* UPDATE STATUS */}

              <div className="mt-5 flex flex-col sm:flex-row sm:items-center gap-3">
                <label className="text-sm text-slate-400">
                  Update incident status:
                </label>

                <select
                  value={incident.status}
                  onChange={(e) =>
                    updateStatus(incident.id, e.target.value)
                  }
                  className="bg-[#080d1a] border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
                >
                  <option value="Open">Open</option>
                  <option value="Investigating">Investigating</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="text-xs text-slate-500 mt-6">
        Incident records are loaded from the CYBERSHIELD X database.
      </p>
    </main>
  );
}
