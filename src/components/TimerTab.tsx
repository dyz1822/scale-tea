"use client";

import React, { useState } from "react";
import { PlusCircle, AlertTriangle, CheckCircle2, XCircle, Sparkles } from "lucide-react";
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
  onSimulateNearExpiry: () => void;
}

const VOLUME_PRESETS = [3, 4, 5, 8, 10];

export default function TimerTab({
  activeBatch,
  todayBatches,
  nowMs,
  saranLiterBesok,
  onStartNewBatch,
  onSimulateNearExpiry,
}: TimerTabProps) {
  const [selectedVolume, setSelectedVolume] = useState<number>(
    VOLUME_PRESETS.includes(saranLiterBesok) ? saranLiterBesok : 3
  );

  const resepCalc = hitungResepBatch(selectedVolume);

  let cardBg = "bg-[#E1F5E8] border-[#237A48]";
  let accentText = "text-[#237A48]";
  let warningTitle = "MUTU SEGAR · AMAN DISAJIKAN";
  let warningSub = "Aroma melati terjaga. Alarm otomatis aktif 30 menit sebelum batas 4 jam.";
  let countdownStr = "04 : 00 : 00";
  let mulaiLabel = "--:-- WIB";
  let StatusIcon = CheckCircle2;

  if (activeBatch) {
    const elapsedMs = Math.max(0, nowMs - activeBatch.mulaiAt);
    const elapsedMin = elapsedMs / 60000;
    const remainingMs = activeBatch.batasMenit * 60000 - elapsedMs;
    const status = getStatusMutu(elapsedMin, activeBatch.batasMenit);
    countdownStr = formatCountdown(remainingMs);
    const d = new Date(activeBatch.mulaiAt);
    mulaiLabel = `${String(d.getHours()).padStart(2, "0")}.${String(d.getMinutes()).padStart(2, "0")} WIB`;

    if (status === "peringatan") {
      cardBg = "bg-[#FEF3C7] border-[#B45309]";
      accentText = "text-[#B45309]";
      warningTitle = "PERINGATAN: Mendekati batas 4 jam!";
      warningSub = "Siapkan seduhan batch kecil (3 L) agar teh tidak berubah sepet/pahit.";
      StatusIcon = AlertTriangle;
    } else if (status === "kadaluarsa") {
      cardBg = "bg-[#FDE2E2] border-[#B91C1C]";
      accentText = "text-[#B91C1C]";
      warningTitle = "BATAS 4 JAM TERLEWATI!";
      warningSub = "Mutu seduhan berisiko sepet. Hindari oplos air panas; mulai batch baru.";
      StatusIcon = XCircle;
    }
  }

  return (
    <div className="space-y-3.5 pb-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-[#1C1C1A]">
          Pemantauan Mutu Seduhan Aktif
        </h2>
        {activeBatch && (
          <button
            type="button"
            onClick={onSimulateNearExpiry}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#B45309] bg-[#FEF3C7] border border-[#B45309]/40 px-2 py-1 rounded-md"
            title="Simulasikan waktu batch ke 3 jam 32 menit untuk uji demo alarm"
          >
            <Sparkles className="w-3 h-3" />
            Demo 3,5 Jam
          </button>
        )}
      </div>

      {/* Kartu Timer Besar */}
      <div className={`rounded-2xl border-2 p-4 text-center shadow-sm ${cardBg}`}>
        {activeBatch ? (
          <>
            <p className={`text-xs font-extrabold tracking-wide uppercase ${accentText}`}>
              BATCH #{activeBatch.nomorBatch} · {activeBatch.volumeLiter} LITER ({mulaiLabel})
            </p>
            <div className="text-4xl font-black font-mono tracking-wider text-[#1C1C1A] my-2.5">
              {countdownStr}
            </div>
            <div className={`inline-flex items-center gap-1.5 text-xs font-extrabold ${accentText}`}>
              <StatusIcon className="w-4 h-4 shrink-0" />
              <span>{warningTitle}</span>
            </div>
            <p className="text-xs text-[#1C1C1A]/85 mt-1">{warningSub}</p>
          </>
        ) : (
          <p className="text-sm font-semibold text-[#5A5954] py-4">
            Belum ada batch seduhan berjalan. Pilih volume di bawah untuk memulai timer 4 jam.
          </p>
        )}
      </div>

      {/* Kalkulator Seduhan Batch Baru */}
      <div className="rounded-xl border border-[#C4C1BA] bg-white p-3.5 shadow-sm space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-extrabold text-[#2B4A6F] uppercase tracking-wide">
            Kalkulator Seduhan Batch Baru
          </h3>
          <span className="text-[11px] font-semibold text-[#237A48] bg-[#E1F5E8] px-2 py-0.5 rounded-full">
            Saran: {saranLiterBesok} L
          </span>
        </div>

        {/* Tombol Preset Volume */}
        <div className="grid grid-cols-5 gap-1.5">
          {VOLUME_PRESETS.map((vol) => {
            const active = selectedVolume === vol;
            return (
              <button
                key={vol}
                type="button"
                onClick={() => setSelectedVolume(vol)}
                className={`min-h-[42px] rounded-lg border text-xs font-bold transition ${
                  active
                    ? "bg-[#2B4A6F] text-white border-[#2B4A6F]"
                    : "bg-[#F7F6F2] text-[#1C1C1A] border-[#C4C1BA] hover:border-[#2B4A6F]"
                }`}
              >
                {vol} L
              </button>
            );
          })}
        </div>

        {/* Rincian Rasio Presisi */}
        <div className="rounded-lg bg-[#F7F6F2] p-2.5 text-xs text-[#1C1C1A] space-y-1">
          <p>
            • Daun Teh Kering: <strong>{resepCalc.daunTehGram} gram</strong> (rasio 20 g/L)
          </p>
          <p>
            • Air Panas {resepCalc.suhuCelcius}°C:{" "}
            <strong>{resepCalc.airMl.toLocaleString("id-ID")} ml</strong> (rendam{" "}
            {resepCalc.rendamMenit} menit)
          </p>
          <p className="text-[#5A5954]">
            • Estimasi hasil: ±{resepCalc.estimasiCupReguler} cup Reguler atau ±
            {resepCalc.estimasiCupJumbo} cup Jumbo
          </p>
        </div>

        <button
          type="button"
          onClick={() => onStartNewBatch(selectedVolume)}
          className="w-full min-h-[50px] rounded-xl bg-[#2B4A6F] hover:bg-[#1E3652] active:scale-[0.99] text-white font-bold text-sm flex items-center justify-center gap-2 shadow transition"
        >
          <PlusCircle className="w-4 h-4" />
          Mulai Batch Seduhan Baru ({selectedVolume} Liter)
        </button>
      </div>

      {/* Riwayat Batch Hari Ini */}
      {todayBatches.length > 0 && (
        <div className="rounded-xl border border-[#C4C1BA] bg-[#F7F6F2] p-3">
          <p className="text-xs font-bold text-[#1C1C1A] mb-1.5">
            Riwayat Batch Hari Ini ({todayBatches.length}):
          </p>
          <div className="space-y-1">
            {todayBatches.map((b) => {
              const dt = new Date(b.mulaiAt);
              const jam = `${String(dt.getHours()).padStart(2, "0")}.${String(dt.getMinutes()).padStart(2, "0")}`;
              return (
                <div
                  key={b.id}
                  className="flex items-center justify-between text-xs bg-white rounded-md px-2.5 py-1.5 border border-[#C4C1BA]/70"
                >
                  <span>
                    <strong>Batch #{b.nomorBatch}</strong> · {b.volumeLiter} L (mulai {jam} WIB)
                  </span>
                  <span
                    className={`font-bold ${
                      b.aktif ? "text-[#237A48]" : "text-[#5A5954]"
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
