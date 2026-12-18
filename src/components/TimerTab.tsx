"use client";

import React, { useState } from "react";
import { PlusCircle, AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import type { BatchSeduh } from "@/lib/db";
import {
  formatCountdown,
  getStatusMutu,
  hitungResepBatch,
} from "@/lib/calculations";

interface TimerTabProps {
  activeBatch: BatchSeduh | null;
  todayBatches: BatchSeduh[];
  nowMs: number;
  saranLiterBesok: number;
  onStartNewBatch: (volumeLiter: number) => void;
  onSimulateStatus: (mode: "segar" | "peringatan" | "kadaluarsa") => void;
}

const VOLUME_PRESETS = [3, 4, 5, 8, 10];

export default function TimerTab({
  activeBatch,
  todayBatches,
  nowMs,
  saranLiterBesok,
  onStartNewBatch,
  onSimulateStatus,
}: TimerTabProps) {
  const [selectedVolume, setSelectedVolume] = useState<number>(
    VOLUME_PRESETS.includes(saranLiterBesok) ? saranLiterBesok : 4
  );

  const resepCalc = hitungResepBatch(selectedVolume);

  let cardBg = "bg-[#ECFDF5] border-[#16A34A]";
  let pillBg = "bg-[#DCFCE7] text-[#15803D]";
  let accentText = "text-[#15803D]";
  let ringColor = "#16A34A";
  let statusBadge = "MUTU SEGAR";
  let warningTitle = "Aman & Harum Disajikan";
  let warningSub =
    "Aroma melati terjaga. Alarm otomatis menyala saat sisa waktu mencapai 30 menit.";
  let countdownStr = "04 : 00 : 00";
  let mulaiLabel = "--.-- WIB";
  let ratio = 1;
  let StatusIcon = CheckCircle2;

  if (activeBatch) {
    const totalMs = activeBatch.batasMenit * 60000;
    const elapsedMs = Math.max(0, nowMs - activeBatch.mulaiAt);
    const elapsedMin = elapsedMs / 60000;
    const remainingMs = Math.max(0, totalMs - elapsedMs);
    ratio = Math.max(0, Math.min(1, remainingMs / totalMs));

    const status = getStatusMutu(elapsedMin, activeBatch.batasMenit);
    countdownStr = formatCountdown(remainingMs);
    const d = new Date(activeBatch.mulaiAt);
    mulaiLabel = `${String(d.getHours()).padStart(2, "0")}.${String(
      d.getMinutes()
    ).padStart(2, "0")} WIB`;

    if (status === "peringatan") {
      cardBg = "bg-[#FFFBEB] border-[#D97706]";
      pillBg = "bg-[#FEF3C7] text-[#B45309]";
      accentText = "text-[#B45309]";
      ringColor = "#D97706";
      statusBadge = "MENDEKATI 4 JAM";
      warningTitle = "Siapkan Seduhan Batch Kecil (3–4 L)";
      warningSub =
        "Kurang dari 30 menit menuju batas 4 jam agar teh tidak berubah sepat/pahit.";
      StatusIcon = AlertTriangle;
    } else if (status === "kadaluarsa") {
      cardBg = "bg-[#FEF2F2] border-[#DC2626]";
      pillBg = "bg-[#FEE2E2] text-[#B91C1C]";
      accentText = "text-[#B91C1C]";
      ringColor = "#DC2626";
      statusBadge = "LEWAT 4 JAM";
      warningTitle = "Batas Kesegaran Terlewati!";
      warningSub =
        "Mutu seduhan berisiko sepat. Hindari oplos air panas; segera mulai batch baru.";
      StatusIcon = XCircle;
    }
  }

  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);

  return (
    <div className="space-y-3.5 pb-4">
      {/* Circular Freshness Timer Card */}
      <div
        className={`rounded-3xl border-[1.5px] p-4 text-center shadow-sm ${cardBg}`}
      >
        {activeBatch ? (
          <>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span
                className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${pillBg}`}
              >
                BATCH #{activeBatch.nomorBatch} · {activeBatch.volumeLiter} LITER
              </span>
              <span className="text-xs font-semibold text-[#525652]">
                Mulai {mulaiLabel}
              </span>
            </div>

            {/* SVG Circular Gauge */}
            <div className="relative inline-flex items-center justify-center my-2">
              <svg width="156" height="156" viewBox="0 0 156 156">
                <circle
                  cx="78"
                  cy="78"
                  r={radius}
                  fill="white"
                  fillOpacity="0.78"
                  stroke="#E5E7EB"
                  strokeWidth="10"
                />
                <circle
                  cx="78"
                  cy="78"
                  r={radius}
                  fill="none"
                  stroke={ringColor}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference.toFixed(1)}
                  strokeDashoffset={dashOffset.toFixed(1)}
                  transform="rotate(-90 78 78)"
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center px-2">
                <span
                  className={`text-[11px] font-extrabold uppercase tracking-wider ${accentText}`}
                >
                  {statusBadge}
                </span>
                <span className="text-xl font-black font-mono tabular-nums text-[#1A1D1B] mt-0.5">
                  {countdownStr.replace(/\s+/g, "")}
                </span>
                <span className="text-[11px] text-[#646965]">batas 4 jam</span>
              </div>
            </div>

            <div
              className={`inline-flex items-center justify-center gap-1.5 text-xs font-extrabold ${accentText}`}
            >
              <StatusIcon className="w-4 h-4 shrink-0" />
              <span>{warningTitle}</span>
            </div>
            <p className="text-xs text-[#4B504C] mt-1 leading-snug">
              {warningSub}
            </p>

            {/* Quick State Simulator for Testing & Pitch Day */}
            <div className="grid grid-cols-3 gap-1.5 mt-3 pt-2.5 border-t border-black/10">
              <button
                type="button"
                onClick={() => onSimulateStatus("segar")}
                className="py-1.5 rounded-xl text-xs font-bold bg-white/85 hover:bg-white text-[#15803D] border border-emerald-200 transition"
              >
                Segar
              </button>
              <button
                type="button"
                onClick={() => onSimulateStatus("peringatan")}
                className="py-1.5 rounded-xl text-xs font-bold bg-white/85 hover:bg-white text-[#B45309] border border-amber-200 transition"
              >
                Demo 3,5 Jam
              </button>
              <button
                type="button"
                onClick={() => onSimulateStatus("kadaluarsa")}
                className="py-1.5 rounded-xl text-xs font-bold bg-white/85 hover:bg-white text-[#B91C1C] border border-red-200 transition"
              >
                Demo &gt;4 Jam
              </button>
            </div>
          </>
        ) : (
          <p className="text-sm font-semibold text-[#5A5954] py-6">
            Belum ada batch seduhan berjalan. Pilih volume di bawah untuk memulai
            timer 4 jam.
          </p>
        )}
      </div>

      {/* Kalkulator Seduhan Batch Baru */}
      <div className="rounded-2xl border-[1.5px] border-[#E7E5E0] bg-white p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-[#1A1D1B]">
            Kalkulator Batch Baru
          </h3>
          <span className="text-xs font-bold text-[#15803D] bg-[#DCFCE7] px-2.5 py-0.5 rounded-full">
            Saran: {saranLiterBesok} L
          </span>
        </div>

        {/* Preset Volume */}
        <div className="grid grid-cols-5 gap-1.5">
          {VOLUME_PRESETS.map((vol) => {
            const active = selectedVolume === vol;
            return (
              <button
                key={vol}
                type="button"
                onClick={() => setSelectedVolume(vol)}
                className={`h-11 rounded-xl text-xs font-extrabold transition active:scale-95 ${
                  active
                    ? "bg-[#125E3A] text-white shadow-[0_4px_10px_-3px_rgba(18,94,58,0.55)]"
                    : "bg-[#FAF8F4] text-[#1A1D1B] border border-[#DFDDD7] hover:border-[#125E3A]"
                }`}
              >
                {vol} L
              </button>
            );
          })}
        </div>

        {/* 3 Precision Ratio Tiles */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl p-2.5 bg-[#FEF3C7]">
            <p className="text-xs font-semibold text-[#92400E]">Daun Teh</p>
            <p className="text-base font-black text-[#1A1D1B] tabular-nums">
              {resepCalc.daunTehGram} g
            </p>
          </div>
          <div className="rounded-xl p-2.5 bg-[#E0F2FE]">
            <p className="text-xs font-semibold text-[#075985]">
              Air {resepCalc.suhuCelcius}°C
            </p>
            <p className="text-base font-black text-[#1A1D1B] tabular-nums">
              {resepCalc.airMl.toLocaleString("id-ID")} ml
            </p>
          </div>
          <div className="rounded-xl p-2.5 bg-[#E7F5ED]">
            <p className="text-xs font-semibold text-[#125E3A]">Rendam</p>
            <p className="text-base font-black text-[#1A1D1B] tabular-nums">
              {resepCalc.rendamMenit} mnt
            </p>
          </div>
        </div>

        <p className="text-xs text-[#646965] text-center">
          Estimasi hasil:{" "}
          <strong className="text-[#1A1D1B]">
            ±{resepCalc.estimasiCupReguler} cup Reguler
          </strong>{" "}
          atau{" "}
          <strong className="text-[#1A1D1B]">
            ±{resepCalc.estimasiCupJumbo} cup Jumbo
          </strong>
        </p>

        <button
          type="button"
          onClick={() => onStartNewBatch(selectedVolume)}
          className="w-full h-12 rounded-2xl bg-[#125E3A] hover:bg-[#0D4A2E] active:scale-[0.98] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-[0_6px_14px_-4px_rgba(18,94,58,0.55)] transition"
        >
          <PlusCircle className="w-4 h-4" />
          Mulai Batch Seduhan Baru ({selectedVolume} Liter)
        </button>
      </div>

      {/* Riwayat Batch Hari Ini */}
      {todayBatches.length > 0 && (
        <div className="rounded-2xl border border-[#E7E5E0] bg-white p-3.5 space-y-2">
          <p className="text-xs font-extrabold text-[#1A1D1B]">
            Riwayat Batch Hari Ini ({todayBatches.length})
          </p>
          <div className="space-y-1.5">
            {todayBatches
              .slice()
              .reverse()
              .map((b) => {
                const dt = new Date(b.mulaiAt);
                const jam = `${String(dt.getHours()).padStart(2, "0")}.${String(
                  dt.getMinutes()
                ).padStart(2, "0")}`;
                return (
                  <div
                    key={b.id}
                    className="flex items-center justify-between text-xs bg-[#FAF8F4] rounded-xl px-3 py-2"
                  >
                    <span className="font-bold text-[#1A1D1B]">
                      Batch #{b.nomorBatch} · {b.volumeLiter} L{" "}
                      <span className="font-normal text-[#646965]">
                        (mulai {jam} WIB)
                      </span>
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                        b.aktif
                          ? "bg-[#DCFCE7] text-[#15803D]"
                          : "bg-[#E5E7EB] text-[#4B5563]"
                      }`}
                    >
                      {b.aktif ? "Aktif" : "Selesai"}
                    </span>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}
