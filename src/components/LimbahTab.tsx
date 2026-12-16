"use client";

import React, { useState } from "react";
import { Save, Download, TrendingDown } from "lucide-react";
import type { LogLimbah } from "@/lib/db";
import {
  BASELINE_RUGI_BULANAN_RP,
  formatRupiah,
  hitungKerugianRp,
  hitungSaranBatchBesok,
} from "@/lib/calculations";

interface LimbahTabProps {
  riwayatLimbah: LogLimbah[];
  volumeBatchAktif: number;
  onSaveLimbah: (
    sisaTehLiter: number,
    esMencairLevel: "sedikit" | "sedang" | "banyak"
  ) => void;
  onExportCsv: () => void;
}

const SISA_OPTIONS = [
  { label: "0 L", value: 0 },
  { label: "0,5 L", value: 0.5 },
  { label: "1 L", value: 1 },
  { label: "2 L", value: 2 },
  { label: ">3 L", value: 3.5 },
];

const ES_OPTIONS: { label: string; value: "sedikit" | "sedang" | "banyak" }[] = [
  { label: "Sedikit (Rp0)", value: "sedikit" },
  { label: "Sedang (+Rp1,5rb)", value: "sedang" },
  { label: "Banyak (+Rp3,5rb)", value: "banyak" },
];

export default function LimbahTab({
  riwayatLimbah,
  volumeBatchAktif,
  onSaveLimbah,
  onExportCsv,
}: LimbahTabProps) {
  const [selectedSisa, setSelectedSisa] = useState<number>(1);
  const [selectedEs, setSelectedEs] = useState<"sedikit" | "sedang" | "banyak">("sedikit");
  const [savedNotice, setSavedNotice] = useState(false);

  const rugiSaatIni = hitungKerugianRp(selectedSisa, selectedEs);

  // Hitung estimasi proyeksi 30 hari dari riwayat aktual (atau simulasi hari ini jika belum ada riwayat)
  const totalRiwayat = riwayatLimbah.reduce((s, r) => s + r.estimasiRugiRp, 0);
  const rataHarian =
    riwayatLimbah.length > 0 ? totalRiwayat / riwayatLimbah.length : rugiSaatIni;
  const proyeksi30Hari = Math.round(rataHarian * 30);
  const persenTurun = Math.max(
    0,
    Math.round(((BASELINE_RUGI_BULANAN_RP - proyeksi30Hari) / BASELINE_RUGI_BULANAN_RP) * 100)
  );

  const saran = hitungSaranBatchBesok(riwayatLimbah, volumeBatchAktif);

  const handleSave = () => {
    onSaveLimbah(selectedSisa, selectedEs);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-3.5 pb-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-[#1C1C1A]">
          Catat Sisa Tutup Gerai (2 Ketuk)
        </h2>
        <button
          type="button"
          onClick={onExportCsv}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#2B4A6F] bg-white border border-[#C4C1BA] px-2.5 py-1 rounded-md hover:border-[#2B4A6F]"
          title="Hak portabilitas data pengguna (UU PDP No. 27/2022)"
        >
          <Download className="w-3.5 h-3.5" />
          Ekspor CSV
        </button>
      </div>

      {/* Input Cepat 2 Ketuk */}
      <div className="rounded-xl border border-[#C4C1BA] bg-[#F7F6F2] p-3 space-y-2.5">
        <div>
          <p className="text-xs font-bold text-[#1C1C1A] mb-1.5">
            1. Sisa Teh Terbuang Hari Ini:
          </p>
          <div className="grid grid-cols-5 gap-1.5">
            {SISA_OPTIONS.map((opt) => {
              const active = selectedSisa === opt.value;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setSelectedSisa(opt.value)}
                  className={`min-h-[44px] rounded-lg border text-xs font-bold transition ${
                    active
                      ? "bg-[#2B4A6F] text-white border-[#2B4A6F]"
                      : "bg-white text-[#1C1C1A] border-[#C4C1BA]"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="text-xs font-bold text-[#1C1C1A] mb-1.5">
            2. Es Batu Mencair Sebelum Terjual:
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            {ES_OPTIONS.map((opt) => {
              const active = selectedEs === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setSelectedEs(opt.value)}
                  className={`min-h-[38px] rounded-lg border text-[11px] font-bold transition px-1 ${
                    active
                      ? "bg-[#2B4A6F] text-white border-[#2B4A6F]"
                      : "bg-white text-[#1C1C1A] border-[#C4C1BA]"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Kartu Kalkulasi Dampak Rupiah */}
      <div className="rounded-xl border-2 border-[#B91C1C] bg-[#FDE2E2] p-3.5">
        <p className="text-xs font-extrabold text-[#B91C1C]">
          Estimasi Kerugian Hari Ini:
        </p>
        <p className="text-2xl font-black text-[#1C1C1A] my-1">
          {formatRupiah(rugiSaatIni)}
        </p>
        <p className="text-xs text-[#1C1C1A]/90">
          Proyeksi 30 Hari: <strong>{formatRupiah(proyeksi30Hari)}</strong>{" "}
          {persenTurun > 0 && (
            <span className="inline-flex items-center gap-0.5 text-[#237A48] font-bold">
              (<TrendingDown className="w-3 h-3" /> Turun {persenTurun}% vs baseline Rp220.000)
            </span>
          )}
        </p>
      </div>

      {/* Rekomendasi Batch Besok */}
      <div className="rounded-xl border border-[#237A48] bg-[#E1F5E8] p-3">
        <p className="text-xs font-extrabold text-[#237A48]">
          Saran Volume Batch Besok (Rata-Rata 7 Hari):
        </p>
        <p className="text-xs text-[#1C1C1A] mt-0.5">{saran.pesan}</p>
      </div>

      {/* Tombol Simpan */}
      <button
        type="button"
        onClick={handleSave}
        className="w-full min-h-[50px] rounded-xl bg-[#2B4A6F] hover:bg-[#1E3652] active:scale-[0.99] text-white font-bold text-sm flex items-center justify-center gap-2 shadow transition"
      >
        <Save className="w-4 h-4" />
        Simpan Log Limbah Hari Ini
      </button>

      {savedNotice && (
        <div className="rounded-lg bg-[#237A48] text-white text-xs font-semibold text-center py-2">
          Log limbah tersimpan di perangkat (IndexedDB Offline-First).
        </div>
      )}

      {/* Riwayat 7 Hari Terakhir */}
      {riwayatLimbah.length > 0 && (
        <div className="rounded-xl border border-[#C4C1BA] bg-white p-3">
          <p className="text-xs font-bold text-[#1C1C1A] mb-2">
            Riwayat Log Limbah Tersimpan ({riwayatLimbah.length} catatan):
          </p>
          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {riwayatLimbah.slice(0, 7).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between text-xs bg-[#F7F6F2] rounded-md px-2.5 py-1.5"
              >
                <span>
                  <strong>{item.tanggal}</strong> · Sisa {item.sisaTehLiter} L (es{" "}
                  {item.esMencairLevel})
                </span>
                <span className="font-bold text-[#B91C1C]">
                  {formatRupiah(item.estimasiRugiRp)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
