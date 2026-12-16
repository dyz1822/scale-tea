"use client";

import React from "react";
import { Plus, RotateCcw, Clock, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import type { BatchSeduh, LogCup, ResepTakaran } from "@/lib/db";
import { formatCountdown, formatRupiah, getStatusMutu } from "@/lib/calculations";

interface TakaranTabProps {
  resepList: ResepTakaran[];
  activeBatch: BatchSeduh | null;
  todayCups: LogCup[];
  nowMs: number;
  lastToast: string | null;
  onAddCup: (resep: ResepTakaran) => void;
  onUndoLastCup: () => void;
  onGoToTimer: () => void;
}

export default function TakaranTab({
  resepList,
  activeBatch,
  todayCups,
  nowMs,
  lastToast,
  onAddCup,
  onUndoLastCup,
  onGoToTimer,
}: TakaranTabProps) {
  const totalCups = todayCups.length;
  const totalTehBatchMl = activeBatch
    ? todayCups
        .filter((c) => c.batchId === activeBatch.id)
        .reduce((acc, c) => acc + c.tehMl, 0)
    : 0;
  const estimasiSisaLiter = activeBatch
    ? Math.max(0, activeBatch.volumeLiter - totalTehBatchMl / 1000)
    : 0;

  let bannerStyle = "bg-[#E1F5E8] border-[#237A48] text-[#1C1C1A]";
  let statusText = "SEGAR";
  let statusColor = "text-[#237A48]";
  let countdownStr = "04 : 00 : 00";
  let StatusIcon = CheckCircle2;

  if (activeBatch) {
    const elapsedMs = Math.max(0, nowMs - activeBatch.mulaiAt);
    const elapsedMin = elapsedMs / 60000;
    const remainingMs = activeBatch.batasMenit * 60000 - elapsedMs;
    const status = getStatusMutu(elapsedMin, activeBatch.batasMenit);
    countdownStr = formatCountdown(remainingMs);

    if (status === "peringatan") {
      bannerStyle = "bg-[#FEF3C7] border-[#B45309] text-[#1C1C1A]";
      statusText = "MENDEKATI 4 JAM";
      statusColor = "text-[#B45309]";
      StatusIcon = AlertTriangle;
    } else if (status === "kadaluarsa") {
      bannerStyle = "bg-[#FDE2E2] border-[#B91C1C] text-[#1C1C1A]";
      statusText = "LEWAT 4 JAM — GANTI BATCH";
      statusColor = "text-[#B91C1C]";
      StatusIcon = XCircle;
    }
  }

  return (
    <div className="space-y-3.5 pb-4">
      {/* Status Batch Aktif */}
      <button
        type="button"
        onClick={onGoToTimer}
        className={`w-full text-left rounded-xl border-2 p-3 transition active:scale-[0.99] ${bannerStyle}`}
      >
        {activeBatch ? (
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className={`flex items-center gap-1.5 text-sm font-bold ${statusColor}`}>
                <StatusIcon className="w-4 h-4 shrink-0" />
                <span>
                  Batch #{activeBatch.nomorBatch} ({activeBatch.volumeLiter} Liter) · {statusText}
                </span>
              </div>
              <p className="text-xs mt-1 text-[#1C1C1A]/85 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                Sisa waktu mutu: <strong className="font-mono">{countdownStr}</strong>
              </p>
            </div>
            <span className="text-[11px] font-semibold underline shrink-0 opacity-80">
              Detail
            </span>
          </div>
        ) : (
          <div className="text-sm font-semibold text-[#B45309]">
            Belum ada batch aktif hari ini. Ketuk di sini untuk memulai batch pagi.
          </div>
        )}
      </button>

      {/* Notifikasi instan saat mengetuk +1 */}
      {lastToast && (
        <div className="rounded-lg bg-[#2B4A6F] text-white text-xs font-medium px-3 py-2 shadow-sm animate-pulse">
          {lastToast}
        </div>
      )}

      {/* Judul daftar tombol 1-Tap */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-[#1C1C1A]">
          Pilih Ukuran Cup (1 Ketuk = Catat):
        </h2>
        {totalCups > 0 && (
          <button
            type="button"
            onClick={onUndoLastCup}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#5A5954] hover:text-[#B91C1C] px-2 py-1 rounded-md bg-white border border-[#C4C1BA]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Batal Terakhir
          </button>
        )}
      </div>

      {/* Kartu Tombol 1-Tap (Minimal tinggi sentuh >= 56px agar mudah ditekan satu tangan) */}
      <div className="space-y-2.5">
        {resepList.map((resep) => {
          const countResep = todayCups.filter((c) => c.resepId === resep.id).length;
          return (
            <div
              key={resep.id}
              className="rounded-xl border-2 border-[#2B4A6F] bg-[#EEF3F8] p-3 flex items-center justify-between gap-3 shadow-sm"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-extrabold text-[#2B4A6F]">
                    {resep.nama} ({resep.ukuran}) · {formatRupiah(resep.harga)}
                  </span>
                  {countResep > 0 && (
                    <span className="text-[11px] font-bold bg-white text-[#2B4A6F] border border-[#2B4A6F]/30 px-1.5 py-0.5 rounded-full">
                      {countResep}×
                    </span>
                  )}
                </div>
                <p className="text-xs font-medium text-[#1C1C1A] mt-1">
                  Teh <strong>{resep.tehMl} ml</strong> · Sirup Gula{" "}
                  <strong>{resep.gulaMl} ml</strong> · Es <strong>{resep.esGram} g</strong>
                </p>
              </div>

              <button
                type="button"
                onClick={() => onAddCup(resep)}
                aria-label={`Tambah 1 cup ${resep.nama}`}
                className="min-w-[60px] min-h-[56px] rounded-xl bg-[#2B4A6F] hover:bg-[#1E3652] active:scale-95 text-white font-extrabold text-lg flex items-center justify-center shadow transition shrink-0"
              >
                <Plus className="w-4 h-4 mr-0.5 stroke-[3]" />1
              </button>
            </div>
          );
        })}
      </div>

      {/* Ringkasan Operasional Hari Ini */}
      <div className="rounded-xl border border-[#C4C1BA] bg-[#F7F6F2] p-3.5">
        <div className="flex items-center justify-between text-sm font-bold text-[#1C1C1A]">
          <span>Terjual Hari Ini: {totalCups} Cup</span>
          <span className="text-[#2B4A6F]">
            Estimasi Sisa: {estimasiSisaLiter.toFixed(1)} L
          </span>
        </div>
        <p className="text-xs text-[#5A5954] mt-1">
          Tekan tombol <strong>+1</strong> setiap pesanan selesai diracik untuk melihat panduan
          takaran standar sekaligus melacak sisa volume batch secara otomatis.
        </p>
      </div>
    </div>
  );
}
