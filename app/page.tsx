"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  TrendingUp,
  AlertTriangle,
  Receipt,
  Upload,
  ArrowRight,
  CheckCircle,
  XCircle,
  Download,
  Trash2,
  RefreshCw,
  Zap,
  LayoutDashboard,
  FileText,
  Settings,
  LogOut,
  MoreHorizontal,
  Search,
  Bell,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import {
  fetchReceipts,
  exportToCSV,
  deleteReceipt,
  SavedReceipt,
  ReceiptStats,
  fmt,
} from "@/lib/api";

export default function DashboardPage() {
  const router = useRouter();
  const [receipts, setReceipts] = useState<SavedReceipt[]>([]);
  const [stats, setStats] = useState<ReceiptStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchReceipts();
      setReceipts(data.receipts);
      setStats(data.stats);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load receipts.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this receipt?")) return;
    setDeletingId(id);
    try {
      await deleteReceipt(id);
      await load();
    } finally {
      setDeletingId(null);
    }
  };

  const passedCount = receipts.filter((r) => r.auditPassed).length;
  const flaggedCount = receipts.filter((r) => !r.auditPassed).length;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#07070f] text-white">
      <aside className="w-60 shrink-0 flex flex-col border-r border-white/[0.06] bg-[#0b0b18]">
        <div className="flex items-center gap-2.5 px-6 py-5 border-b border-white/[0.06]">
          <div className="w-7 h-7 rounded-lg bg-violet-600 flex items-center justify-center shadow-lg shadow-violet-700/50">
            <Zap className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-bold text-white text-base tracking-tight">
            BizAudit<span className="text-violet-400">AI</span>
          </span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-0.5">
          <p className="text-[10px] font-semibold text-white/20 uppercase tracking-[0.18em] px-3 mb-3">
            Main
          </p>
          {[
            { icon: LayoutDashboard, label: "Dashboard", active: true },
            { icon: Receipt, label: "Receipts", active: false },
            { icon: FileText, label: "Reports", active: false },
          ].map(({ icon: Icon, label, active }) => (
            <button
              key={label}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                active
                  ? "bg-violet-600/20 text-violet-300 border border-violet-500/20"
                  : "text-white/40 hover:text-white/70 hover:bg-white/[0.04]"
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
              {active && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-violet-400" />
              )}
            </button>
          ))}

          <div className="pt-4">
            <p className="text-[10px] font-semibold text-white/20 uppercase tracking-[0.18em] px-3 mb-3">
              System
            </p>
            <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-white/40 hover:text-white/70 hover:bg-white/[0.04] transition-all">
              <Settings className="w-4 h-4" />
              Settings
            </button>
          </div>
        </nav>

        <div className="px-3 py-4 border-t border-white/[0.06]">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/[0.04] cursor-pointer transition-all">
            <div className="w-8 h-8 rounded-full bg-violet-600/40 border border-violet-500/30 flex items-center justify-center flex-shrink-0">
              <span className="text-xs font-bold text-violet-300">DT</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">Demo Trader</p>
              <p className="text-xs text-white/30 truncate">Free Plan</p>
            </div>
            <div className="flex flex-col">
              <ChevronUp className="w-2.5 h-2.5 text-white/20" />
              <ChevronDown className="w-2.5 h-2.5 text-white/20" />
            </div>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        <header className="h-16 shrink-0 flex items-center justify-between px-8 border-b border-white/[0.06] bg-[#07070f]">
          <div>
            <h1 className="text-lg font-bold text-white leading-none">Dashboard</h1>
            <p className="text-xs text-white/25 mt-0.5">
              {new Date().toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative hidden lg:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/25" />
              <input
                type="text"
                placeholder="Search receipts…"
                className="bg-white/[0.05] border border-white/[0.08] text-white text-sm placeholder:text-white/25 rounded-xl pl-9 pr-4 py-2 w-56 focus:outline-none focus:border-violet-500/50 focus:bg-white/[0.07] transition-all"
              />
            </div>

            <button
              onClick={load}
              className="w-9 h-9 rounded-xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center text-white/40 hover:text-white hover:bg-white/[0.08] transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            </button>

            <button className="relative w-9 h-9 rounded-xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center text-white/40 hover:text-white hover:bg-white/[0.08] transition-all">
              <Bell className="w-3.5 h-3.5" />
              {flaggedCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-rose-500 rounded-full" />
              )}
            </button>

            <button
              onClick={() => router.push("/upload")}
              className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm px-4 py-2 rounded-xl transition-all shadow-lg shadow-violet-700/30 active:scale-[0.98]"
            >
              <Upload className="w-3.5 h-3.5" />
              Upload Receipt
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8">

          <div className="grid grid-cols-4 gap-5 mb-8">
            {[
              {
                label: "Monthly Spend",
                value: stats ? fmt(stats.monthlySpend) : "—",
                sub: "This calendar month",
                icon: TrendingUp,
                iconBg: "bg-violet-500/15",
                iconColor: "text-violet-400",
                border: "border-violet-500/15",
                trend: "+12%",
                trendUp: true,
              },
              {
                label: "Total Receipts",
                value: stats ? String(stats.total) : "—",
                sub: "All time uploads",
                icon: Receipt,
                iconBg: "bg-blue-500/15",
                iconColor: "text-blue-400",
                border: "border-blue-500/15",
                trend: `${receipts.length} docs`,
                trendUp: true,
              },
              {
                label: "Verified",
                value: loading ? "—" : String(passedCount),
                sub: "Passed audit",
                icon: CheckCircle,
                iconBg: "bg-emerald-500/15",
                iconColor: "text-emerald-400",
                border: "border-emerald-500/15",
                trend: receipts.length > 0 ? `${Math.round((passedCount / receipts.length) * 100)}%` : "0%",
                trendUp: true,
              },
              {
                label: "Flagged",
                value: stats ? String(stats.failedAudits) : "—",
                sub: "Need your review",
                icon: AlertTriangle,
                iconBg: "bg-rose-500/15",
                iconColor: "text-rose-400",
                border: "border-rose-500/15",
                trend: flaggedCount > 0 ? "Action needed" : "All clear",
                trendUp: flaggedCount === 0,
              },
            ].map((s) => (
              <div
                key={s.label}
                className={`bg-[#0e0e1e] rounded-2xl border ${s.border} p-5 flex flex-col gap-4`}
              >
                <div className="flex items-start justify-between">
                  <div className={`w-9 h-9 ${s.iconBg} rounded-xl flex items-center justify-center`}>
                    <s.icon className={`w-4 h-4 ${s.iconColor}`} />
                  </div>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${s.trendUp ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"}`}>
                    {s.trend}
                  </span>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-white tracking-tight">
                    {loading ? (
                      <span className="inline-block w-16 h-6 bg-white/10 rounded-lg animate-pulse" />
                    ) : (
                      s.value
                    )}
                  </p>
                  <p className="text-sm font-medium text-white/50 mt-0.5">{s.label}</p>
                  <p className="text-xs text-white/20 mt-0.5">{s.sub}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-[#0e0e1e] rounded-2xl border border-white/[0.07] overflow-hidden">

            <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06]">
              <div className="flex items-center gap-3">
                <h2 className="font-bold text-white">Audit History</h2>
                {!loading && (
                  <span className="text-xs bg-white/[0.07] text-white/40 font-medium px-2.5 py-0.5 rounded-full border border-white/[0.06]">
                    {receipts.length} records
                  </span>
                )}
                {stats && stats.failedAudits > 0 && (
                  <span className="text-xs bg-rose-500/15 text-rose-400 border border-rose-500/20 font-semibold px-2.5 py-0.5 rounded-full">
                    {stats.failedAudits} flagged
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {receipts.length > 0 && (
                  <button
                    onClick={() => exportToCSV(receipts)}
                    className="flex items-center gap-1.5 text-sm text-white/40 hover:text-white font-medium px-3 py-1.5 rounded-lg hover:bg-white/[0.05] transition-all border border-white/[0.06]"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export CSV
                  </button>
                )}
              </div>
            </div>

            {!loading && receipts.length > 0 && (
              <div className="grid grid-cols-12 px-6 py-3 text-[10px] font-semibold text-white/20 uppercase tracking-[0.15em] border-b border-white/[0.04] bg-white/[0.02]">
                <div className="col-span-1">Status</div>
                <div className="col-span-3">Merchant</div>
                <div className="col-span-2">Date</div>
                <div className="col-span-3">Audit Notes</div>
                <div className="col-span-1">Items</div>
                <div className="col-span-1 text-right">Amount</div>
                <div className="col-span-1" />
              </div>
            )}

            {error && (
              <div className="mx-6 my-4 bg-rose-500/10 border border-rose-500/20 rounded-xl p-4 text-rose-400 text-sm">
                {error}
              </div>
            )}

            {loading ? (
              <div className="p-6 space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="h-14 rounded-xl bg-white/[0.04] animate-pulse"
                    style={{ opacity: 1 - i * 0.15 }}
                  />
                ))}
              </div>
            ) : receipts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-28 px-6 text-center">
                <div className="w-16 h-16 bg-white/[0.04] rounded-2xl flex items-center justify-center mb-5 border border-white/[0.06]">
                  <Receipt className="w-7 h-7 text-white/15" />
                </div>
                <p className="font-bold text-white/40 text-base">No receipts yet</p>
                <p className="text-sm text-white/20 mt-1 max-w-xs">
                  Upload your first receipt to start running AI-powered audits
                </p>
                <button
                  onClick={() => router.push("/upload")}
                  className="mt-6 bg-violet-600 hover:bg-violet-500 text-white font-semibold py-2.5 px-6 rounded-xl text-sm transition-colors inline-flex items-center gap-2 shadow-lg shadow-violet-700/30"
                >
                  <Upload className="w-4 h-4" />
                  Upload your first receipt
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="divide-y divide-white/[0.04]">
                {receipts.map((r, i) => (
                  <div
                    key={r.id}
                    className="grid grid-cols-12 px-6 py-4 items-center hover:bg-white/[0.025] transition-colors group"
                  >
                    <div className="col-span-1">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                          r.auditPassed ? "bg-emerald-500/10" : "bg-rose-500/10"
                        }`}
                      >
                        {r.auditPassed ? (
                          <CheckCircle className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-400" />
                        )}
                      </div>
                    </div>
                    <div className="col-span-3 min-w-0 pr-4">
                      <p className="font-semibold text-white text-sm truncate leading-tight">
                        {r.merchantName}
                      </p>
                      <span
                        className={`inline-block text-xs font-medium mt-0.5 ${
                          r.auditPassed ? "text-emerald-400/60" : "text-rose-400/60"
                        }`}
                      >
                        {r.auditPassed ? "✓ Verified" : "⚠ Flagged"}
                      </span>
                    </div>

                    <div className="col-span-2">
                      <p className="text-white/45 text-sm">
                        {new Date(r.date).toLocaleDateString("en-NG", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>

                    <div className="col-span-3 pr-4">
                      {!r.auditPassed && r.auditNotes ? (
                        <p className="text-rose-400/70 text-xs bg-rose-500/8 px-2.5 py-1.5 rounded-lg leading-relaxed truncate">
                          {r.auditNotes.length > 60
                            ? r.auditNotes.slice(0, 60) + "…"
                            : r.auditNotes}
                        </p>
                      ) : (
                        <p className="text-white/15 text-xs italic">No issues found</p>
                      )}
                    </div>
                    <div className="col-span-1">
                      <span className="text-xs text-white/30 bg-white/[0.05] px-2.5 py-1 rounded-lg">
                        {r.items.length}
                      </span>
                    </div>
                    <div className="col-span-1 text-right">
                      <p className="font-bold text-white text-sm">{fmt(r.statedTotal)}</p>
                    </div>
                    <div className="col-span-1 flex justify-end">
                      <button
                        onClick={() => handleDelete(r.id)}
                        disabled={deletingId === r.id}
                        className="opacity-0 group-hover:opacity-100 p-1.5 text-white/20 hover:text-rose-400 hover:bg-rose-500/10 transition-all rounded-lg active:scale-90 disabled:opacity-30"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}