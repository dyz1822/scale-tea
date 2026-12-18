"use client";

import React from "react";
import {
  RotateCcw,
  Pencil,
  Plus,
  Flame,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
} from "lucide-react";
import type { BatchSeduh, LogCup, ResepTakaran } from "@/lib/db";
import { formatCountdown, formatRupiah, getStatusMutu } from "@/lib/calculations";

interface TakaranTabProps {
  resepList: ResepTakaran[];
  activeBatch: BatchSeduh | null;
  todayCups: LogCup[];
  nowMs: number;
  lastToast: string | null;
  onAddCup: (resep: ResepTakaran, qty?: number) => void;
  onUndoLastCup: () => void;
  onEditResep: (resep: ResepTakaran) => void;
  onAddNewResep: () => void;
  onGoToTimer: () => void;
}

function CupMiniIcon({ tall }: { tall: boolean }) {
  return (
    <svg
      className={tall ? "w-7 h-7" : "w-6 h-6"}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M6 7h12l-1.4 13a2 2 0 0 1-2 1.8H9.4a2 2 0 0 1-2-1.8L6 7Z"
        fill="#FDE68A"
        stroke="#B45309"
        strokeWidth="1.6"
      />
      <path
        d="M7.1 11.5h9.8l-.8 7.6a1.5 1.5 0 0 1-1.5 1.3H9.4a1.5 1.5 0 0 1-1.5-1.3l-.8-7.6Z"
        fill="#D97706"
        opacity="0.8"
      />
      <rect
        x="4.5"
        y="4.5"
        width="15"
        height="2.6"
        rx="1.3"
        fill="#FFFBEB"
        stroke="#B45309"
        strokeWidth="1.4"
      />
      <path
        d="M14.5 2l-1 5"
        stroke="#0F5132"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function TakaranTab({
  resepList,
  activeBatch,
  todayCups,
  nowMs,
  lastToast,
  onAddCup,
  onUndoLastCup,
  onEditResep,
  onAddNewResep,
  onGoToTimer,
}: TakaranTabProps) {
  const totalCups = todayCups.length;
  const totalOmzet = todayCups.reduce((acc, c) => acc + c.harga, 0);
  const totalTehBatchMl = activeBatch
    ? todayCups
        .filter((c) => c.batchId === activeBatch.id)
        .reduce((acc, c) => acc + c.tehMl, 0)
    : 0;
  const estimasiSisaLiter = activeBatch
    ? Math.max(0, activeBatch.volumeLiter - totalTehBatchMl / 1000)
    : 0;
  const pctSisa =
    activeBatch && activeBatch.volumeLiter > 0
      ? Math.max(
          0,
          Math.min(100, Math.round((estimasiSisaLiter / activeBatch.volumeLiter) * 100))
        )
      : 0;

  let statusKey: "segar" | "peringatan" | "kadaluarsa" = "segar";
  let bannerBg = "bg-[#ECFDF5] border-[#16A34A]";
  let statusText = "MUTU SEGAR";
  let statusColor = "text-[#15803D]";
  let barColor = "#16A34A";
  let countdownStr = "04 : 00 : 00";
  let StatusIcon = CheckCircle2;

  if (activeBatch) {
    const elapsedMs = Math.max(0, nowMs - activeBatch.mulaiAt);
    const elapsedMin = elapsedMs / 60000;
    const remainingMs = activeBatch.batasMenit * 60000 - elapsedMs;
    statusKey = getStatusMutu(elapsedMin, activeBatch.batasMenit);
    countdownStr = formatCountdown(remainingMs);

    if (statusKey === "peringatan") {
      bannerBg = "bg-[#FFFBEB] border-[#D97706]";
      statusText = "MENDEKATI 4 JAM";
      statusColor = "text-[#B45309]";
      barColor = "#D97706";
      StatusIcon = AlertTriangle;
    } else if (statusKey === "kadaluarsa") {
      bannerBg = "bg-[#FEF2F2] border-[#DC2626]";
      statusText = "LEWAT 4 JAM · GANTI BATCH";
      statusColor = "text-[#B91C1C]";
      barColor = "#DC2626";
      StatusIcon = XCircle;
    }
  }

  return (
    <div className="space-y-3.5 pb-4">
      {/* Hero Batch Status & Live Tea Level Card */}
      <div
        className={`rounded-2xl border-[1.5px] p-3.5 transition ${bannerBg}`}
      >
        {activeBatch ? (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={onGoToTimer}
                className={`inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wide ${statusColor}`}
              >
                <StatusIcon className="w-4 h-4 shrink-0" />
                <span>
                  BATCH #{activeBatch.nomorBatch} · {statusText}
                </span>
              </button>
              <button
                type="button"
                onClick={onGoToTimer}
                className={`inline-flex items-center gap-1 text-xs font-mono font-black tabular-nums px-2 py-0.5 rounded-lg bg-white/85 ${statusColor}`}
              >
                <Clock className="w-3.5 h-3.5" />
                {countdownStr}
              </button>
            </div>

            {/* Live Tea Level Bar */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-semibold text-[#3B3F3C]">
                  Estimasi Sisa Seduhan
                </span>
                <span className="font-extrabold text-[#1A1D1B] tabular-nums">
                  {estimasiSisaLiter.toFixed(1)} L / {activeBatch.volumeLiter} L ({pctSisa}%)
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-white/85 overflow-hidden border border-black/5">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${pctSisa}%`,
                    background: `linear-gradient(90deg, ${barColor}, #F59E0B)`,
                  }}
                />
              </div>
            </div>

            {/* Quick Action CTA when mendekati / lewat 4 jam */}
            {statusKey !== "segar" && (
              <div className="flex items-center justify-between gap-2 pt-1 border-t border-black/10">
                <p className="text-[11px] font-semibold text-[#3B3F3C]">
                  {statusKey === "kadaluarsa"
                    ? "Jangan oplos air panas — seduh batch baru agar rasa tidak sepat."
                    : "Siapkan batch kecil (3–4 L) sebelum menit ke-240."}
                </p>
                <button
                  type="button"
                  onClick={onGoToTimer}
                  className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-extrabold text-white shadow-sm active:scale-95 transition ${
                    statusKey === "kadaluarsa"
                      ? "bg-[#B91C1C] hover:bg-[#991B1B]"
                      : "bg-[#B45309] hover:bg-[#92400E]"
                  }`}
                >
                  <Flame className="w-3.5 h-3.5" />
                  Seduh Batch Baru
                </button>
              </div>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={onGoToTimer}
            className="w-full text-left flex items-center justify-between gap-2"
          >
            <div>
              <p className="text-sm font-extrabold text-[#B45309]">
                Belum ada batch aktif hari ini
              </p>
              <p className="text-xs text-[#646965] mt-0.5">
                Ketuk untuk memulai batch pagi dan mengaktifkan timer 4 jam.
              </p>
            </div>
            <span className="px-3 py-1.5 rounded-xl bg-[#125E3A] text-white text-xs font-extrabold shrink-0">
              Mulai Batch
            </span>
          </button>
        )}
      </div>

      {/* Instant Confirmation Toast */}
      {lastToast && (
        <div className="animate-pop rounded-xl bg-[#0D4A2E] text-white text-xs font-semibold px-3.5 py-2.5 shadow-sm leading-snug">
          {lastToast}
        </div>
      )}

      {/* Section Title + Undo */}
      <div className="flex items-center justify-between gap-2 pt-0.5">
        <div>
          <h2 className="text-sm font-extrabold text-[#1A1D1B]">
            Panduan Takaran 1-Tap
          </h2>
          <p className="text-xs text-[#646965]">
            Ketuk <strong>+1</strong> (satuan) atau <strong>+3</strong> (rombongan)
          </p>
        </div>
        {totalCups > 0 && (
          <button
            type="button"
            onClick={onUndoLastCup}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#525652] hover:text-[#B91C1C] px-2.5 py-1.5 rounded-xl bg-white border border-[#DFDDD7] transition active:scale-95"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Batal
          </button>
        )}
      </div>

      {/* 1-Tap + Quick +3 Recipe Cards */}
      <div className="space-y-2.5">
        {resepList.map((resep) => {
          const countResep = todayCups.filter((c) => c.resepId === resep.id).length;
          const isTall =
            resep.ukuran.toLowerCase().includes("22") || resep.tehMl >= 250;

          return (
            <div
              key={resep.id}
              className="rounded-2xl bg-white border-[1.5px] border-[#E7E5E0] p-3 flex items-center justify-between gap-2.5 shadow-[0_2px_8px_rgba(15,23,42,0.04)]"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-[#FAF8F4] border border-[#ECE8DF] flex items-center justify-center shrink-0 mt-0.5">
                  <CupMiniIcon tall={isTall} />
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-sm font-extrabold text-[#1A1D1B]">
                      {resep.nama}
                    </span>
                    <span className="text-xs font-semibold text-[#646965]">
                      {resep.ukuran}
                    </span>
                    <span className="text-xs font-extrabold text-[#125E3A] tabular-nums">
                      · {formatRupiah(resep.harga)}
                    </span>
                    {countResep > 0 && (
                      <span className="text-xs font-extrabold px-2 py-0.5 rounded-full bg-[#E7F5ED] text-[#125E3A] tabular-nums">
                        {countResep}×
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => onEditResep(resep)}
                      aria-label={`Edit resep ${resep.nama}`}
                      className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-lg bg-[#FAF8F4] border border-[#DFDDD7] text-[#525652] hover:text-[#125E3A] hover:border-[#125E3A] transition"
                    >
                      <Pencil className="w-3 h-3" />
                      Edit
                    </button>
                  </div>

                  {/* 3 High-Contrast Measurement Chips */}
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-[#FEF3C7] text-[#92400E] tabular-nums">
                      Teh {resep.tehMl}ml
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-[#FCE7F3] text-[#9D174D] tabular-nums">
                      Gula {resep.gulaMl}ml
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-[#E0F2FE] text-[#075985] tabular-nums">
                      Es {resep.esGram}g
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons: +3 Rombongan & +1 Utama */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onAddCup(resep, 3)}
                  aria-label={`Tambah 3 cup ${resep.nama} rombongan`}
                  title={`Pesanan rombongan 3 cup: Teh ${resep.tehMl * 3}ml · Gula ${resep.gulaMl * 3}ml · Es ${resep.esGram * 3}g`}
                  className="w-11 h-[60px] rounded-2xl bg-[#FEF3C7] hover:bg-[#FDE68A] active:scale-95 border border-[#F59E0B]/50 text-[#92400E] font-extrabold text-xs flex flex-col items-center justify-center transition"
                >
                  <span className="text-sm font-black leading-none">+3</span>
                  <span className="text-[10px] font-bold opacity-80 mt-0.5">
                    Cepat
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onAddCup(resep, 1)}
                  aria-label={`Tambah 1 cup ${resep.nama}`}
                  className="w-[60px] h-[60px] rounded-2xl bg-[#125E3A] hover:bg-[#0D4A2E] active:scale-95 text-white font-black flex flex-col items-center justify-center shadow-[0_6px_14px_-4px_rgba(18,94,58,0.55)] transition"
                >
                  <span className="text-lg leading-none">+1</span>
                  <span className="text-[11px] font-semibold opacity-85 mt-0.5">
                    Catat
                  </span>
                </button>
              </div>
            </div>
          );
        })}

        {/* Add New Variant Button */}
        <button
          type="button"
          onClick={onAddNewResep}
          className="w-full py-2.5 rounded-2xl border-[1.5px] border-dashed border-[#B7DFC8] bg-[#E7F5ED]/45 hover:bg-[#E7F5ED] text-[#125E3A] text-xs font-extrabold flex items-center justify-center gap-1.5 transition"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          Tambah Varian Resep / Harga
        </button>
      </div>

      {/* 2 Daily KPI Cards */}
      <div className="grid grid-cols-2 gap-2.5 pt-0.5">
        <div className="rounded-2xl bg-white border border-[#E7E5E0] p-3">
          <p className="text-xs font-semibold text-[#646965]">Terjual Hari Ini</p>
          <p className="text-xl font-black text-[#1A1D1B] tabular-nums mt-0.5">
            {totalCups}{" "}
            <span className="text-xs font-bold text-[#646965]">Cup</span>
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-[#E7E5E0] p-3">
          <p className="text-xs font-semibold text-[#646965]">Estimasi Omzet</p>
          <p className="text-xl font-black text-[#125E3A] tabular-nums mt-0.5">
            {formatRupiah(totalOmzet)}
          </p>
        </div>
      </div>
    </div>
  );
}
