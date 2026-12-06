
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getSupabaseClient } from "../lib/supabase";

import {
  getSecurityEvents,
  getDetectionAlerts,
  getSecurityIncidents,
  type SecurityEvent,
} from "../lib/api";

import {
  Shield,
  LogOut,
  LayoutDashboard,
  ShieldAlert,
  Siren,
  BrainCircuit,
  BarChart3,
  FileText,
  Settings,
  Activity,
  Server,
  TrendingUp,
  ArrowUpRight,
  Clock,
  ChevronRight,
} from "lucide-react";

const stats = [
  {
    title: "Total Security Events",
    change: "+12.5%",
    icon: Activity,
    color: "text-blue-400",
  },
  {
    title: "Threats Detected",
    change: "+8.2%",
    icon: ShieldAlert,
    color: "text-red-400",
  },
  {
    title: "Active Incidents",
    change: "-4.3%",
    icon: Siren,
    color: "text-orange-400",
  },
  {
    title: "Systems Protected",
    value: "96",
    change: "+2.1%",
    icon: Server,
    color: "text-green-400",
  },
];

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Security Alerts", href: "/alerts", icon: ShieldAlert },
  { name: "Incidents", href: "/incidents", icon: Siren },
  { name: "Threat Intelligence", href: "/threat-intelligence", icon: BrainCircuit },
  { name: "Reports", href: "/reports", icon: FileText },
  { name: "AI Reports", href: "/ai-reports", icon: BrainCircuit },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Settings", href: "/settings", icon: Settings },
  { name: "Detection Engine", href: "/detection-engine", icon: Activity },
];

export default function Home() {
  const router = useRouter();

  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [totalAlerts, setTotalAlerts] = useState(0);
  const [totalIncidents, setTotalIncidents] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [backendConnected, setBackendConnected] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);

    const { error } = await getSupabaseClient().auth.signOut();

    if (error) {
      console.error("Logout failed:", error.message);
      setError("Logout failed. Please try again.");
      setLoggingOut(false);
      return;
    }

    router.replace("/login");
  }

  useEffect(() => {
    let isMounted = true;

    async function loadDashboard() {
      try {
        const [eventsData, alertsData, incidentsData] = await Promise.all([
          getSecurityEvents(),
          getDetectionAlerts(),
          getSecurityIncidents(),
        ]);

        if (isMounted) {
          setEvents(Array.isArray(eventsData.events) ? eventsData.events : []);
          setTotalAlerts(alertsData.total);
          setTotalIncidents(incidentsData.total_incidents);
          setError("");
          setBackendConnected(true);
        }
      } catch (err) {
        if (isMounted) {
          setError("Could not connect to the Python backend.");
          setBackendConnected(false);
        }

        console.error(err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    const interval = setInterval(loadDashboard, 10000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <main className="min-h-screen bg-[#080d1a] text-white flex">

      {/* SIDEBAR */}
      <aside className="hidden md:flex w-64 flex-col bg-[#0d1527] border-r border-slate-800 p-5">
        <div className="flex items-center gap-3 mb-10">
          <div className="bg-blue-600 p-2 rounded-xl">
            <Shield size={25} />
          </div>

          <div>
            <h1 className="font-bold text-lg tracking-wide">CYBERSHIELD X</h1>
            <p className="text-xs text-slate-400">Security Operations Center</p>
          </div>
        </div>

        <p className="text-xs text-slate-500 uppercase mb-4">Main Menu</p>

        <nav className="space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition ${
                  item.href === "/"
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon size={19} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto bg-[#15233c] p-4 rounded-xl">
          <div className="flex items-center gap-2 mb-2">
            <Activity size={17} className="text-green-400" />
            <span className="text-sm font-semibold">System Status</span>
          </div>

          <p className="text-xs text-green-400">● All systems operational</p>
          <p className="text-xs text-slate-500 mt-2">Demonstration environment</p>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <section className="flex-1 min-w-0 p-5 md:p-8">

        {/* TOP BAR */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold">Security Dashboard</h2>
            <p className="text-slate-400 text-sm mt-2">
              Monitor, detect and investigate security threats.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <span
              className={`text-xs px-3 py-2 rounded-lg ${
                backendConnected
                  ? "bg-green-500/10 text-green-400"
                  : "bg-red-500/10 text-red-400"
              }`}
            >
              ● {backendConnected ? "Live Monitoring" : "Backend Disconnected"}
            </span>

            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition disabled:opacity-50"
            >
              <LogOut size={17} />
              {loggingOut ? "Signing out..." : "Logout"}
            </button>

            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center font-bold">
              A
            </div>
          </div>
        </header>

        {/* STATISTICS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
          {stats.map((stat) => {
            const Icon = stat.icon;

            const displayValue =
              stat.title === "Total Security Events"
                ? events.length.toLocaleString()
                : stat.title === "Threats Detected"
                ? totalAlerts.toLocaleString()
                : stat.title === "Active Incidents"
                ? totalIncidents.toLocaleString()
                : stat.value;

            return (
              <div
                key={stat.title}
                className="bg-[#111a2e] border border-slate-800 p-5 rounded-xl"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-400">{stat.title}</p>
                  <Icon size={21} className={stat.color} />
                </div>

                <h3 className="text-3xl font-bold mt-4">{displayValue}</h3>

                <p className="text-xs text-slate-500 mt-2">
                  {stat.title === "Total Security Events"
                    ? "Live count from backend"
                    : stat.title === "Threats Detected"
                    ? "Live detection alert count"
                    : stat.title === "Active Incidents"
                    ? "Live incident count from backend"
                    : (
                      <>
                        <span className={stat.color}>{stat.change}</span>
                        {" "}compared to last period
                      </>
                    )}
                </p>
              </div>
            );
          })}
        </div>

        {/* CHART AND DISTRIBUTION */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 mb-8">
          <div className="xl:col-span-2 bg-[#111a2e] border border-slate-800 rounded-xl p-5">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="font-semibold">Threat Activity</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Sample weekly security events
                </p>
              </div>

              <TrendingUp className="text-blue-400" />
            </div>

            <div className="flex items-end justify-between gap-3 h-48">
              {[45, 70, 55, 90, 65, 80, 50].map((height, index) => (
                <div
                  key={index}
                  className="flex-1 flex flex-col items-center gap-2 h-full justify-end"
                >
                  <div
                    className="w-full max-w-12 rounded-t-md bg-blue-500/80"
                    style={{ height: `${height}%` }}
                  />

                  <span className="text-xs text-slate-500">
                    {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][index]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#111a2e] border border-slate-800 rounded-xl p-5">
            <h3 className="font-semibold mb-2">Threat Distribution</h3>
            <p className="text-xs text-slate-400 mb-6">
              Illustrative threat severity
            </p>

            {[
              { name: "Critical", value: 85, color: "bg-red-500" },
              { name: "High", value: 65, color: "bg-orange-500" },
              { name: "Medium", value: 45, color: "bg-yellow-500" },
              { name: "Low", value: 25, color: "bg-blue-500" },
            ].map((item) => (
              <div key={item.name} className="mb-5">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-300">{item.name}</span>
                  <span className="text-slate-400">{item.value}%</span>
                </div>

                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${item.color} rounded-full`}
                    style={{ width: `${item.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RECENT ALERTS */}
        <div className="bg-[#111a2e] border border-slate-800 rounded-xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h3 className="font-semibold">Recent Security Alerts</h3>
              <p className="text-xs text-slate-400 mt-1">
                Latest security events from your backend
              </p>
            </div>

            <Link
              href="/alerts"
              className="flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300"
            >
              View all alerts
              <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="space-y-3">
            {loading && (
              <p className="text-sm text-slate-400">
                Loading security events from Python...
              </p>
            )}

            {error && <p className="text-sm text-red-400">{error}</p>}

            {!loading && !error && events.length === 0 && (
              <p className="text-sm text-slate-400">No security events found.</p>
            )}

            {events.map((event) => (
              <div
                key={event.id}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-800 pb-4"
              >
                <div>
                  <p className="text-sm font-medium">{event.event}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Source: {event.source_ip}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <span
                    className={`text-xs px-3 py-1 rounded-full ${
                      event.severity === "Critical"
                        ? "bg-red-500/10 text-red-400"
                        : event.severity === "High"
                        ? "bg-orange-500/10 text-orange-400"
                        : event.severity === "Medium"
                        ? "bg-yellow-500/10 text-yellow-400"
                        : "bg-blue-500/10 text-blue-400"
                    }`}
                  >
                    {event.severity}
                  </span>

                  <span className="text-xs text-slate-500 flex items-center gap-1">
                    <Clock size={13} />
                    Backend event
                  </span>
                </div>
              </div>
            ))}
          </div>

          <Link
            href="/alerts"
            className="mt-5 flex items-center justify-center gap-2 text-sm text-slate-400 hover:text-white"
          >
            Open Security Alerts
            <ChevronRight size={16} />
          </Link>
        </div>

        {/* FOOTER */}
        <footer className="mt-8 text-center text-xs text-slate-600">
          CYBERSHIELD X | Security Operations Platform | Demo Version
        </footer>
      </section>
    </main>
  );
}
