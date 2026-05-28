"use client";

import { useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Camera,
  CheckCircle,
  XCircle,
  AlertCircle,
  Save,
  RotateCcw,
  Loader2,
  ImageIcon,
  Zap,
  LayoutDashboard,
  Receipt,
  FileText,
  Settings,
  ChevronUp,
  ChevronDown,
  Upload,
} from "lucide-react";
import { auditReceipt, saveReceipt, AuditedReceipt, fmt } from "@/lib/api";

type Stage = "idle" | "loading" | "result" | "saving" | "saved" | "error";

export default function UploadPage() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [stage, setStage] = useState<Stage>("idle");
  const [preview, setPreview] = useState<string | null>(null);
  const [auditData, setAuditData] = useState<AuditedReceipt | null>(null);
  const [imageBase64, setImageBase64] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback(async (file: File) => {
    if (file.size > 4 * 1024 * 1024) {
      setErrorMsg("Image is too large. Maximum allowed size is 4MB.");
      setStage("error");
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    setStage("loading");
    setErrorMsg("");
    try {
      const result = await auditReceipt(file);
      setAuditData(result.data);
      setImageBase64(result.imageBase64);
      setStage("result");
    } catch (e) {
      setErrorMsg(
        e instanceof Error
          ? e.message
          : "Could not read receipt clearly. Please check the image quality and try again.",
      );
      setStage("error");
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const handleSave = async () => {
    if (!auditData) return;
    setStage("saving");
    try {
      await saveReceipt(auditData, imageBase64);
      setStage("saved");
      setTimeout(() => router.push("/"), 1600);
    } catch (e) {
      setErrorMsg(
        e instanceof Error ? e.message : "Failed to save. Please try again.",
      );
      setStage("error");
    }
  };

  const reset = () => {
    setStage("idle");
    setPreview(null);
    setAuditData(null);
    setImageBase64("");
    setErrorMsg("");
    if (fileRef.current) fileRef.current.value = "";
  };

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
            {
              icon: LayoutDashboard,
              label: "Dashboard",
              active: false,
              href: "/",
            },
            { icon: Receipt, label: "Receipts", active: false, href: "/" },
            { icon: FileText, label: "Reports", active: false, href: "/" },
          ].map(({ icon: Icon, label, active, href }) => (
            <button
              key={label}
              onClick={() => router.push(href)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                active
                  ? "bg-violet-600/20 text-violet-300 border border-violet-500/20"
                  : "text-white/40 hover:text-white/70 hover:bg-white/[0.04]"
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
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
              <p className="text-sm font-semibold text-white truncate">
                Demo Trader
              </p>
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
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.back()}
              className="w-8 h-8 rounded-xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center text-white/40 hover:text-white hover:bg-white/[0.08] transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-lg font-bold text-white leading-none">
                Scan Receipt
              </h1>
              <p className="text-xs text-white/25 mt-0.5">
                AI-powered math audit
              </p>
            </div>
          </div>

          {stage === "result" && auditData && (
            <div className="flex items-center gap-2">
              <button
                onClick={reset}
                className="flex items-center gap-1.5 text-sm text-white/40 hover:text-white font-medium px-3 py-1.5 rounded-lg hover:bg-white/[0.05] transition-all border border-white/[0.06]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Rescan
              </button>
              <button
                onClick={handleSave}
                className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm px-4 py-2 rounded-xl transition-all shadow-lg shadow-violet-700/30 active:scale-[0.98]"
              >
                <Save className="w-3.5 h-3.5" />
                Save Receipt
              </button>
            </div>
          )}
        </header>

        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-5xl mx-auto">
            {stage === "idle" && (
              <div className="flex flex-col items-center justify-center min-h-[calc(100vh-12rem)]">
                <div className="w-full max-w-2xl">
                  <div className="text-center mb-8">
                    <p className="text-violet-400 text-xs font-semibold tracking-[0.25em] uppercase mb-3">
                      Step 1 of 2
                    </p>
                    <h2 className="text-3xl font-extrabold text-white tracking-tight">
                      Upload your receipt
                    </h2>
                    <p className="text-white/30 text-sm mt-2">
                      Our AI will scan and audit every line item for math errors
                    </p>
                  </div>
                  <div
                    className={`relative border-2 border-dashed rounded-3xl p-16 text-center cursor-pointer transition-all ${
                      isDragging
                        ? "border-violet-400 bg-violet-500/10 scale-[0.99]"
                        : "border-white/[0.12] bg-white/[0.02] hover:border-violet-500/40 hover:bg-white/[0.04]"
                    }`}
                    onClick={() => fileRef.current?.click()}
                    onDrop={handleDrop}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                  >
                    <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-violet-600/10 rounded-full blur-3xl" />
                    </div>

                    <div className="relative">
                      <div className="w-20 h-20 bg-violet-500/15 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-violet-500/20">
                        <Upload className="w-9 h-9 text-violet-400" />
                      </div>
                      <p className="font-bold text-white text-xl mb-2">
                        Drop your receipt here
                      </p>
                      <p className="text-white/30 text-sm mb-6">
                        JPG or PNG · Maximum 4MB
                      </p>
                      <button
                        className="bg-violet-600 hover:bg-violet-500 text-white font-semibold px-8 py-3 rounded-xl text-sm transition-all shadow-lg shadow-violet-700/30 inline-flex items-center gap-2"
                        onClick={(e) => {
                          e.stopPropagation();
                          fileRef.current?.click();
                        }}
                      >
                        <Camera className="w-4 h-4" />
                        Browse files
                      </button>
                    </div>

                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/jpeg,image/jpg,image/png"
                      className="hidden"
                      onChange={(e) =>
                        e.target.files?.[0] && handleFile(e.target.files[0])
                      }
                    />
                  </div>

                  <div className="flex items-center justify-center gap-4 mt-6">
                    {[
                      "Instant AI audit",
                      "Math error detection",
                      "Secure & private",
                    ].map((t) => (
                      <div
                        key={t}
                        className="flex items-center gap-1.5 text-xs text-white/25"
                      >
                        <CheckCircle className="w-3 h-3 text-violet-500/60" />
                        {t}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {stage === "loading" && (
              <div className="grid grid-cols-2 gap-6">
                <div className="bg-[#0e0e1e] rounded-2xl border border-white/[0.07] overflow-hidden">
                  <div className="px-5 py-4 border-b border-white/[0.06]">
                    <p className="text-sm font-semibold text-white/40">
                      Receipt Preview
                    </p>
                  </div>
                  {preview && (
                    <div className="relative">
                      <img
                        src={preview}
                        alt="Receipt"
                        className="w-full object-contain max-h-[500px]"
                      />
                      <div className="absolute inset-0 bg-[#07070f]/75 backdrop-blur-sm flex flex-col items-center justify-center gap-4">
                        <div className="w-14 h-14 bg-violet-500/20 rounded-2xl flex items-center justify-center border border-violet-500/30">
                          <Loader2 className="w-7 h-7 text-violet-400 animate-spin" />
                        </div>
                        <div className="text-center">
                          <p className="font-bold text-white text-base">
                            Analysing receipt…
                          </p>
                          <p className="text-white/40 text-sm mt-1">
                            AI is auditing the math
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  {[80, 200, 150, 100].map((h, i) => (
                    <div
                      key={i}
                      className="rounded-2xl bg-white/[0.04] animate-pulse"
                      style={{ height: h, opacity: 1 - i * 0.18 }}
                    />
                  ))}
                </div>
              </div>
            )}

            {stage === "error" && (
              <div className="flex flex-col items-center justify-center min-h-[calc(100vh-12rem)]">
                <div className="w-full max-w-lg">
                  <div className="bg-[#0e0e1e] border border-rose-500/20 rounded-2xl p-8 text-center">
                    <div className="w-14 h-14 bg-rose-500/15 rounded-2xl flex items-center justify-center mx-auto mb-5">
                      <AlertCircle className="w-7 h-7 text-rose-400" />
                    </div>
                    <h3 className="font-bold text-white text-lg mb-2">
                      Scan Failed
                    </h3>
                    <p className="text-white/40 text-sm leading-relaxed mb-6">
                      {errorMsg}
                    </p>
                    <button
                      onClick={reset}
                      className="w-full bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/30 text-rose-400 font-semibold py-3 rounded-xl flex items-center justify-center gap-2 text-sm transition-all"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Try Again
                    </button>
                  </div>
                </div>
              </div>
            )}

            {(stage === "result" || stage === "saving" || stage === "saved") &&
              auditData && (
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div
                      className={`rounded-2xl p-5 flex items-start gap-4 border ${
                        auditData.auditPassed
                          ? "bg-emerald-500/8 border-emerald-500/20"
                          : "bg-rose-500/8 border-rose-500/20"
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                          auditData.auditPassed
                            ? "bg-emerald-500/15"
                            : "bg-rose-500/15"
                        }`}
                      >
                        {auditData.auditPassed ? (
                          <CheckCircle className="w-5 h-5 text-emerald-400" />
                        ) : (
                          <XCircle className="w-5 h-5 text-rose-400" />
                        )}
                      </div>
                      <div>
                        <p
                          className={`font-bold text-base ${auditData.auditPassed ? "text-emerald-400" : "text-rose-400"}`}
                        >
                          {auditData.auditPassed
                            ? "✓ Audit Passed"
                            : "⚠ Audit Failed"}
                        </p>
                        <p className="text-white/40 text-sm mt-1 leading-relaxed">
                          {auditData.auditNotes}
                        </p>
                      </div>
                    </div>
                    {preview && (
                      <div className="bg-[#0e0e1e] rounded-2xl border border-white/[0.07] overflow-hidden">
                        <div className="px-5 py-3.5 border-b border-white/[0.06] flex items-center gap-2">
                          <ImageIcon className="w-3.5 h-3.5 text-white/25" />
                          <p className="text-xs font-semibold text-white/30">
                            Receipt Image
                          </p>
                        </div>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={preview}
                          alt="Receipt"
                          className="w-full object-contain max-h-72"
                        />
                      </div>
                    )}

                    <div className="bg-[#0e0e1e] rounded-2xl border border-white/[0.07] p-5">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-bold text-white text-lg">
                            {auditData.merchantName}
                          </p>
                          <p className="text-white/30 text-sm mt-0.5">
                            {auditData.date}
                          </p>
                        </div>
                        <span className="text-sm bg-violet-500/15 text-violet-300 font-bold px-3 py-1.5 rounded-xl border border-violet-500/20">
                          {auditData.currency}
                        </span>
                      </div>
                    </div>

                    {stage === "result" && (
                      <div className="flex gap-3">
                        <button
                          onClick={reset}
                          className="flex-1 border border-white/[0.1] text-white/40 hover:text-white font-medium py-3.5 rounded-xl text-sm transition-all flex items-center justify-center gap-2 hover:bg-white/[0.04]"
                        >
                          <RotateCcw className="w-4 h-4" />
                          Rescan
                        </button>
                        <button
                          onClick={handleSave}
                          className="flex-[2] bg-violet-600 hover:bg-violet-500 text-white font-bold py-3.5 rounded-xl text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-violet-700/30 active:scale-[0.98]"
                        >
                          <Save className="w-4 h-4" />
                          Save Receipt
                        </button>
                      </div>
                    )}

                    {stage === "saving" && (
                      <div className="flex items-center justify-center gap-2.5 py-4 text-white/40">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-sm">Saving to database…</span>
                      </div>
                    )}

                    {stage === "saved" && (
                      <div className="flex items-center justify-center gap-2.5 py-4 text-emerald-400 font-semibold">
                        <CheckCircle className="w-5 h-5" />
                        <span>Saved! Redirecting…</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    {auditData.items.length > 0 && (
                      <div className="bg-[#0e0e1e] rounded-2xl border border-white/[0.07] overflow-hidden">
                        <div className="px-5 py-4 border-b border-white/[0.06] flex items-center justify-between">
                          <h3 className="font-bold text-white text-sm">
                            Line Items
                          </h3>
                          <span className="text-xs text-white/30 bg-white/[0.05] px-2.5 py-1 rounded-lg">
                            {auditData.items.length} item
                            {auditData.items.length !== 1 ? "s" : ""}
                          </span>
                        </div>

                        <div className="grid grid-cols-12 px-5 py-2.5 text-[10px] font-semibold text-white/20 uppercase tracking-widest border-b border-white/[0.04] bg-white/[0.02]">
                          <span className="col-span-5">Item</span>
                          <span className="col-span-3">Qty × Price</span>
                          <span className="col-span-2 text-right">Stated</span>
                          <span className="col-span-2 text-right">
                            Expected
                          </span>
                        </div>

                        <div className="divide-y divide-white/[0.04]">
                          {auditData.items.map((item, i) => {
                            const expected =
                              Math.round(item.quantity * item.unitPrice * 100) /
                              100;
                            const hasError =
                              Math.abs(expected - item.totalPrice) > 0.5;
                            return (
                              <div
                                key={i}
                                className={`grid grid-cols-12 px-5 py-3.5 items-center ${hasError ? "bg-rose-500/[0.04]" : ""}`}
                              >
                                <div className="col-span-5 min-w-0 pr-3">
                                  <p
                                    className={`text-sm font-medium truncate ${hasError ? "text-rose-400" : "text-white"}`}
                                  >
                                    {hasError && (
                                      <span className="mr-1.5">⚠</span>
                                    )}
                                    {item.name}
                                  </p>
                                </div>
                                <div className="col-span-3">
                                  <p className="text-xs text-white/35">
                                    {item.quantity} × {fmt(item.unitPrice)}
                                  </p>
                                </div>
                                <div className="col-span-2 text-right">
                                  <p
                                    className={`text-sm font-semibold ${hasError ? "text-rose-400 line-through opacity-60" : "text-white"}`}
                                  >
                                    {fmt(item.totalPrice)}
                                  </p>
                                </div>
                                <div className="col-span-2 text-right">
                                  {hasError ? (
                                    <p className="text-sm font-semibold text-emerald-400">
                                      {fmt(expected)}
                                    </p>
                                  ) : (
                                    <p className="text-sm text-emerald-400/40">
                                      ✓
                                    </p>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="bg-[#0e0e1e] rounded-2xl border border-white/[0.07] p-5">
                      <h3 className="font-bold text-white text-sm mb-4">
                        Receipt Totals
                      </h3>
                      <div className="space-y-3">
                        {auditData.statedSubtotal > 0 && (
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-white/40">
                              Subtotal
                            </span>
                            <span className="text-sm text-white/60 font-medium">
                              {fmt(auditData.statedSubtotal)}
                            </span>
                          </div>
                        )}
                        {auditData.statedTax > 0 && (
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-white/40">
                              VAT / Tax
                            </span>
                            <span className="text-sm text-white/60 font-medium">
                              {fmt(auditData.statedTax)}
                            </span>
                          </div>
                        )}
                        <div className="border-t border-white/[0.08] pt-3 flex justify-between items-center">
                          <span className="font-bold text-white">
                            Stated Total
                          </span>
                          <span className="font-extrabold text-white text-lg">
                            {fmt(auditData.statedTotal)}
                          </span>
                        </div>
                        <div
                          className={`flex justify-between items-center ${auditData.auditPassed ? "text-emerald-400" : "text-rose-400"}`}
                        >
                          <span className="text-sm font-semibold">
                            AI Verified Total
                          </span>
                          <span className="text-sm font-bold">
                            {fmt(auditData.calculatedTotal)}
                          </span>
                        </div>

                        {!auditData.auditPassed && (
                          <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl px-4 py-3 mt-2">
                            <div className="flex items-center justify-between">
                              <span className="text-rose-400 text-sm font-semibold">
                                Discrepancy
                              </span>
                              <span className="text-rose-400 font-extrabold">
                                {fmt(
                                  Math.abs(
                                    auditData.statedTotal -
                                      auditData.calculatedTotal,
                                  ),
                                )}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
          </div>
        </div>
      </div>
    </div>
  );
}
