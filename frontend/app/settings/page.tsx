
"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  Shield,
  User,
  Bell,
  Lock,
  Server,
  Save,
  Activity,
  Moon,
  Mail,
  Smartphone,
  Database,
  RefreshCw,
} from "lucide-react";

export default function SettingsPage() {
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [securityAlerts, setSecurityAlerts] = useState(true);
  const [incidentNotifications, setIncidentNotifications] = useState(true);
  const [twoFactor, setTwoFactor] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [displayName, setDisplayName] = useState("Security Administrator");
  const [email, setEmail] = useState("admin@cybershieldx.local");
  const [saved, setSaved] = useState(false);

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  const Toggle = ({
    label,
    description,
    enabled,
    onChange,
  }: {
    label: string;
    description: string;
    enabled: boolean;
    onChange: (value: boolean) => void;
  }) => (
    <div className="flex items-center justify-between gap-4 py-4 border-b border-slate-800 last:border-0">
      <div>
        <p className="text-sm font-medium text-white">{label}</p>
        <p className="text-xs text-slate-400 mt-1">{description}</p>
      </div>

      <button
        type="button"
        onClick={() => onChange(!enabled)}
        className={`w-12 h-6 rounded-full p-1 transition ${
          enabled ? "bg-blue-600" : "bg-slate-700"
        }`}
        aria-label={`Toggle ${label}`}
        aria-pressed={enabled}
      >
        <span
          className={`block w-4 h-4 rounded-full bg-white transition ${
            enabled ? "translate-x-6" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );

  return (
    <main className="min-h-screen bg-[#080d1a] text-white p-5 md:p-8">
      <div className="max-w-5xl mx-auto">

        {/* HEADER */}
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="p-2 rounded-lg bg-[#111a2e] hover:bg-slate-800"
            >
              <ArrowLeft size={20} />
            </Link>

            <div>
              <h1 className="text-2xl md:text-3xl font-bold">
                Settings
              </h1>
              <p className="text-sm text-slate-400 mt-1">
                Manage your security platform preferences
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-blue-400">
            <Shield size={24} />
            <span className="font-bold">CYBERSHIELD X</span>
          </div>
        </header>

        {/* PROFILE */}
        <section className="bg-[#111a2e] border border-slate-800 rounded-xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-6">
            <User className="text-blue-400" />
            <div>
              <h2 className="font-semibold">Administrator Profile</h2>
              <p className="text-xs text-slate-400">
                Manage your profile information
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="text-sm text-slate-400 block mb-2">
                Display Name
              </label>
              <input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full bg-[#080d1a] border border-slate-700 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-sm text-slate-400 block mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#080d1a] border border-slate-700 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>
        </section>

        {/* NOTIFICATIONS */}
        <section className="bg-[#111a2e] border border-slate-800 rounded-xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-2">
            <Bell className="text-yellow-400" />
            <div>
              <h2 className="font-semibold">Notification Preferences</h2>
              <p className="text-xs text-slate-400">
                Control notification preferences
              </p>
            </div>
          </div>

          <Toggle
            label="Email Notifications"
            description="Enable email notification preferences"
            enabled={emailNotifications}
            onChange={setEmailNotifications}
          />

          <Toggle
            label="Security Alerts"
            description="Show notifications for newly detected threats"
            enabled={securityAlerts}
            onChange={setSecurityAlerts}
          />

          <Toggle
            label="Incident Notifications"
            description="Show notifications when incidents are updated"
            enabled={incidentNotifications}
            onChange={setIncidentNotifications}
          />
        </section>

        {/* SECURITY */}
        <section className="bg-[#111a2e] border border-slate-800 rounded-xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-2">
            <Lock className="text-green-400" />
            <div>
              <h2 className="font-semibold">Security Preferences</h2>
              <p className="text-xs text-slate-400">
                Configure account security options
              </p>
            </div>
          </div>

          <Toggle
            label="Two-Factor Authentication"
            description="Preference toggle only; authentication is not implemented yet"
            enabled={twoFactor}
            onChange={setTwoFactor}
          />
        </section>

        {/* SYSTEM */}
        <section className="bg-[#111a2e] border border-slate-800 rounded-xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-2">
            <Server className="text-purple-400" />
            <div>
              <h2 className="font-semibold">System Preferences</h2>
              <p className="text-xs text-slate-400">
                Configure dashboard behavior
              </p>
            </div>
          </div>

          <Toggle
            label="Automatic Dashboard Refresh"
            description="Preference toggle; dashboard polling remains active"
            enabled={autoRefresh}
            onChange={setAutoRefresh}
          />

          <div className="flex items-center justify-between py-4 border-b border-slate-800">
            <div>
              <p className="text-sm font-medium">Refresh Interval</p>
              <p className="text-xs text-slate-400 mt-1">
                Current dashboard polling interval
              </p>
            </div>
            <span className="text-sm text-blue-400">10 seconds</span>
          </div>
        </section>

        {/* SYSTEM INFORMATION */}
        <section className="bg-[#111a2e] border border-slate-800 rounded-xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-5">
            <Database className="text-cyan-400" />
            <h2 className="font-semibold">System Information</h2>
          </div>

          <div className="space-y-4 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-slate-400">Platform</span>
              <span>CYBERSHIELD X</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-400">Frontend</span>
              <span>Next.js</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-400">Backend</span>
              <span>Python FastAPI</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-400">Database</span>
              <span>Supabase</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-400">AI Engine</span>
              <span>Gemini 3.8 Flash</span>
            </div>
          </div>
        </section>

        {/* SAVE */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-slate-500">
            Preferences currently apply only to this page session.
          </p>

          <button
            onClick={handleSave}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 px-6 py-3 rounded-lg text-sm font-semibold transition"
          >
            <Save size={17} />
            {saved ? "Preferences Saved" : "Save Preferences"}
          </button>
        </div>

        <footer className="text-center text-xs text-slate-600 mt-10">
          CYBERSHIELD X | Security Operations Platform
        </footer>
      </div>
    </main>
  );
}
