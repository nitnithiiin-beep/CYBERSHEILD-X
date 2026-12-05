
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import jsPDF from "jspdf";
import {
  ArrowLeft,
  BrainCircuit,
  Database,
  RefreshCw,
  Clock,
  Eye,
  X,
  ShieldAlert,
  Download,
} from "lucide-react";
import { apiFetch } from "../../lib/api";

type AIReport = {
  id: number;
  alert_id: number;
  model: string;
  analysis: string;
  generated_at: string;
  created_at: string;
};

export default function AIReportsPage() {
  const [reports, setReports] = useState<AIReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedReport, setSelectedReport] = useState<AIReport | null>(null);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  async function loadReports() {
    setLoading(true);
    setError("");

    try {
      const response = await apiFetch("/api/ai/reports");
      const data = await response.json();

      if (!response.ok || data.status === "error") {
        throw new Error(
          data.detail || data.message || "Unable to retrieve AI reports."
        );
      }

      setReports(data.reports || []);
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

  useEffect(() => {
    loadReports();
  }, []);

  function downloadPDF(report: AIReport) {
    setDownloadingId(report.id);

    try {
      const pdf = new jsPDF();
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 18;
      const contentWidth = pageWidth - margin * 2;
      let y = 20;

      function addPageIfNeeded(requiredHeight = 10) {
        if (y + requiredHeight > pageHeight - 18) {
          pdf.addPage();
          y = 20;
        }
      }

      function addLabel(label: string, value: string) {
        addPageIfNeeded(12);
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(10);
        pdf.text(label, margin, y);
        pdf.setFont("helvetica", "normal");
        pdf.text(value, margin + 34, y);
        y += 9;
      }

      pdf.setFillColor(10, 20, 42);
      pdf.rect(0, 0, pageWidth, 42, "F");

      pdf.setTextColor(255, 255, 255);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(19);
      pdf.text("CYBERSHIELD X", margin, 19);

      pdf.setFontSize(11);
      pdf.setFont("helvetica", "normal");
      pdf.text("AI SECURITY ANALYSIS REPORT", margin, 29);

      pdf.setFontSize(9);
      pdf.text(`Report #${report.id}`, pageWidth - margin, 19, {
        align: "right",
      });

      y = 55;
      pdf.setTextColor(30, 40, 60);

      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(13);
      pdf.text("REPORT INFORMATION", margin, y);
      y += 12;

      addLabel("Report ID:", String(report.id));
      addLabel("Alert ID:", String(report.alert_id));
      addLabel("AI Model:", report.model);
      addLabel("Generated:", new Date(report.generated_at).toLocaleString());
      addLabel("Saved:", new Date(report.created_at).toLocaleString());

      y += 5;
      addPageIfNeeded(18);

      pdf.setDrawColor(180, 185, 200);
      pdf.line(margin, y, pageWidth - margin, y);
      y += 12;

      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(13);
      pdf.text("AI SECURITY ANALYSIS", margin, y);
      y += 10;

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      pdf.setTextColor(45, 50, 65);

      const lines = pdf.splitTextToSize(
        report.analysis.replace(/[^\x20-\x7E\n]/g, " "),
        contentWidth
      );

      for (const line of lines) {
        addPageIfNeeded(6);
        pdf.text(line, margin, y);
        y += 5;
      }

      const totalPages = pdf.getNumberOfPages();

      for (let page = 1; page <= totalPages; page++) {
        pdf.setPage(page);
        pdf.setFontSize(8);
        pdf.setTextColor(120, 125, 140);
        pdf.text(
          "AI-generated guidance. Verify findings against actual security logs.",
          margin,
          pageHeight - 10
        );
        pdf.text(
          `Page ${page} of ${totalPages}`,
          pageWidth - margin,
          pageHeight - 10,
          { align: "right" }
        );
      }

      pdf.save(`CYBERSHIELD-X-Report-${report.id}.pdf`);
    } catch (err) {
      console.error("PDF generation failed:", err);
      window.alert("Could not generate the PDF. Please try again.");
    } finally {
      setDownloadingId(null);
    }
  }

  function formatAnalysis(content: string) {
    return content.split("\n").map((line, index) => {
      const trimmed = line.trim();

      if (!trimmed) {
        return <div key={index} className="h-2" />;
      }

      if (/^#{1,6}\s/.test(trimmed)) {
        return (
          <h3 key={index} className="text-lg font-bold text-purple-300 mt-5 mb-2">
            {trimmed.replace(/^#{1,6}\s/, "")}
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
        href="/detection-engine"
        className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-8"
      >
        <ArrowLeft size={18} />
        Back to Detection Engine
      </Link>

      <div className="flex items-center gap-3 mb-2">
        <BrainCircuit size={30} className="text-purple-400" />
        <h1 className="text-3xl font-bold">AI Report History</h1>
      </div>

      <p className="text-slate-400 mb-8">
        View, investigate and download previously generated Gemini AI security reports.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        <div className="bg-[#111a2e] border border-slate-800 rounded-xl p-5">
          <Database className="text-purple-400 mb-3" />
          <p className="text-sm text-slate-400">Total Saved Reports</p>
          <h2 className="text-3xl font-bold mt-2">{reports.length}</h2>
        </div>

        <div className="bg-[#111a2e] border border-slate-800 rounded-xl p-5">
          <ShieldAlert className="text-blue-400 mb-3" />
          <p className="text-sm text-slate-400">Alerts Analyzed</p>
          <h2 className="text-3xl font-bold mt-2">
            {new Set(reports.map((report) => report.alert_id)).size}
          </h2>
        </div>

        <div className="bg-[#111a2e] border border-slate-800 rounded-xl p-5">
          <BrainCircuit className="text-green-400 mb-3" />
          <p className="text-sm text-slate-400">AI Model</p>
          <h2 className="text-lg font-bold mt-3">Gemini Flash</h2>
        </div>
      </div>

      <section className="bg-[#111a2e] border border-slate-800 rounded-xl p-6">
        <div className="flex justify-between items-center gap-4 mb-6">
          <div>
            <h2 className="text-xl font-semibold">Saved Reports</h2>
            <p className="text-xs text-slate-400 mt-1">
              Report history stored in Supabase.
            </p>
          </div>

          <button
            onClick={loadReports}
            disabled={loading}
            className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 px-4 py-2 rounded-lg text-sm"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="text-slate-400">Loading saved reports...</p>
        ) : error ? (
          <div className="bg-red-500/10 border border-red-500/30 text-red-300 rounded-lg p-4">
            {error}
          </div>
        ) : reports.length === 0 ? (
          <p className="text-slate-400">No saved AI reports found.</p>
        ) : (
          <div className="space-y-4">
            {reports.map((report) => (
              <div
                key={report.id}
                className="border border-slate-700 rounded-xl p-5"
              >
                <div className="flex flex-col md:flex-row md:justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-3 mb-3">
                      <span className="text-purple-300 font-semibold">
                        Report #{report.id}
                      </span>

                      <span className="text-xs px-3 py-1 rounded-full bg-green-500/10 text-green-400 border border-green-500/30">
                        Saved
                      </span>
                    </div>

                    <h3 className="text-lg font-semibold">
                      Alert #{report.alert_id}
                    </h3>

                    <div className="flex flex-wrap gap-4 text-xs text-slate-400 mt-3">
                      <span>Model: {report.model}</span>
                      <span className="flex items-center gap-1">
                        <Clock size={13} />
                        {new Date(report.generated_at).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      onClick={() => setSelectedReport(report)}
                      className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 px-4 py-2.5 rounded-lg text-sm font-semibold"
                    >
                      <Eye size={16} />
                      View Report
                    </button>

                    <button
                      onClick={() => downloadPDF(report)}
                      disabled={downloadingId === report.id}
                      className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 px-4 py-2.5 rounded-lg text-sm font-semibold"
                    >
                      <Download size={16} />
                      {downloadingId === report.id ? "Generating..." : "Download PDF"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {selectedReport && (
        <div className="fixed inset-0 z-50 bg-black/80 p-4 md:p-8 overflow-y-auto">
          <div className="max-w-4xl mx-auto bg-[#111a2e] border border-purple-500/30 rounded-xl p-5 md:p-8 my-6">
            <div className="flex justify-between items-center gap-4 border-b border-slate-700 pb-4 mb-5">
              <div>
                <h2 className="text-xl font-bold">
                  AI Security Report #{selectedReport.id}
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Alert #{selectedReport.alert_id} · {selectedReport.model}
                </p>
              </div>

              <button
                onClick={() => setSelectedReport(null)}
                className="text-slate-400 hover:text-white"
                aria-label="Close report"
              >
                <X size={22} />
              </button>
            </div>

            <div className="flex flex-wrap gap-4 text-xs text-slate-400 mb-6">
              <span>
                Generated: {new Date(selectedReport.generated_at).toLocaleString()}
              </span>
              <span>
                Saved: {new Date(selectedReport.created_at).toLocaleString()}
              </span>
            </div>

            {formatAnalysis(selectedReport.analysis)}

            <p className="text-xs text-slate-500 border-t border-slate-700 pt-4 mt-6">
              AI-generated guidance. Verify findings against actual security logs before taking action.
            </p>

            <button
              onClick={() => downloadPDF(selectedReport)}
              disabled={downloadingId === selectedReport.id}
              className="mt-5 flex items-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 px-5 py-3 rounded-lg text-sm font-semibold"
            >
              <Download size={17} />
              {downloadingId === selectedReport.id ? "Generating PDF..." : "Download This Report"}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
