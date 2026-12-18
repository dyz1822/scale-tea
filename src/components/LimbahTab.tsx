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

const ES_OPTIONS: {
  label: string;
  sub: string;
  value: "sedikit" | "sedang" | "banyak";
}[] = [
  { label: "Sedikit", sub: "Rp 0", value: "sedikit" },
  { label: "Sedang", sub: "+Rp 1,5rb", value: "sedang" },
  { label: "Banyak", sub: "+Rp 3,5rb", value: "banyak" },
];

export default function LimbahTab({
  riwayatLimbah,
  volumeBatchAktif,
  onSaveLimbah,
  onExportCsv,
}: LimbahTabProps) {
  const [selectedSisa, setSelectedSisa] = useState<number>(1);
  const [selectedEs, setSelectedEs] = useState<"sedikit" | "sedang" | "banyak">(
    "sedikit"
  );
  const [savedNotice, setSavedNotice] = useState(false);

  const rugiSaatIni = hitungKerugianRp(selectedSisa, selectedEs);

  const totalRiwayat = riwayatLimbah.reduce((s, r) => s + r.estimasiRugiRp, 0);
  const rataHarian =
    riwayatLimbah.length > 0
      ? (totalRiwayat + rugiSaatIni) / (riwayatLimbah.length + 1)
      : rugiSaatIni;
  const proyeksi30Hari = Math.round(rataHarian * 30);
  const persenTurun = Math.max(
    0,
    Math.round(
      ((BASELINE_RUGI_BULANAN_RP - proyeksi30Hari) / BASELINE_RUGI_BULANAN_RP) *
        100
    )
  );
  const barPct = Math.min(
    100,
    Math.round((proyeksi30Hari / BASELINE_RUGI_BULANAN_RP) * 100)
  );

  const saran = hitungSaranBatchBesok(riwayatLimbah, volumeBatchAktif);

  const handleSave = () => {
    onSaveLimbah(selectedSisa, selectedEs);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-3.5 pb-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-extrabold text-[#1A1D1B]">
            Log Limbah Tutup Gerai
          </h2>
          <p className="text-xs text-[#646965]">
            Cukup 2 ketuk tanpa mengetik angka
          </p>
        </div>
        <button
          type="button"
          onClick={onExportCsv}
          className="inline-flex items-center gap-1 text-xs font-bold text-[#125E3A] bg-white border border-[#DFDDD7] px-2.5 py-1.5 rounded-xl hover:border-[#125E3A] transition"
          title="Hak portabilitas data pengguna (UU PDP No. 27/2022)"
        >
          <Download className="w-3.5 h-3.5" />
          Ekspor CSV
        </button>
      </div>

      {/* 2-Ketuk Selector Card */}
      <div className="rounded-2xl border-[1.5px] border-[#E7E5E0] bg-white p-3.5 space-y-3 shadow-sm">
        <div>
          <p className="text-xs font-extrabold text-[#1A1D1B] mb-2">
            1. Sisa Teh Terbuang Hari Ini
          </p>
          <div className="grid grid-cols-5 gap-1.5">
            {SISA_OPTIONS.map((opt) => {
              const active = selectedSisa === opt.value;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setSelectedSisa(opt.value)}
                  className={`h-11 rounded-xl text-xs font-extrabold transition active:scale-95 ${
                    active
                      ? "bg-[#125E3A] text-white shadow-[0_4px_10px_-3px_rgba(18,94,58,0.55)]"
                      : "bg-[#FAF8F4] text-[#1A1D1B] border border-[#DFDDD7] hover:border-[#125E3A]"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="text-xs font-extrabold text-[#1A1D1B] mb-2">
            2. Es Batu Mencair Sebelum Terjual
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            {ES_OPTIONS.map((opt) => {
              const active = selectedEs === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setSelectedEs(opt.value)}
                  className={`py-2 px-1 rounded-xl text-center transition active:scale-95 ${
                    active
                      ? "bg-[#125E3A] text-white shadow-[0_4px_10px_-3px_rgba(18,94,58,0.55)]"
                      : "bg-[#FAF8F4] text-[#1A1D1B] border border-[#DFDDD7] hover:border-[#125E3A]"
                  }`}
                >
                  <div className="text-xs font-extrabold">{opt.label}</div>
                  <div className="text-[11px] opacity-80">{opt.sub}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Impact & Savings Meter Card */}
      <div className="rounded-2xl border-[1.5px] border-[#FCA5A5] bg-[#FFF5F5] p-4 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-extrabold text-[#B91C1C]">
              Estimasi Kerugian Hari Ini
            </p>
            <p className="text-2xl font-black text-[#1A1D1B] tabular-nums mt-0.5">
              {formatRupiah(rugiSaatIni)}
            </p>
          </div>
          {persenTurun > 0 && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-[#DCFCE7] text-[#15803D]">
              <TrendingDown className="w-3.5 h-3.5" />
              Hemat {persenTurun}%
            </span>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-[#525652]">
              Proyeksi 30 hari:{" "}
              <strong className="text-[#1A1D1B] tabular-nums">
                {formatRupiah(proyeksi30Hari)}
              </strong>
            </span>
            <span className="text-[#646965]">Baseline Rp220rb</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-white overflow-hidden border border-red-200">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${barPct}%`,
                background: "linear-gradient(90deg, #16A34A, #D97706, #DC2626)",
              }}
            />
          </div>
        </div>
      </div>

      {/* Saran Batch Besok */}
      <div className="rounded-2xl border border-[#86EFAC] bg-[#ECFDF5] p-3.5">
        <p className="text-xs font-extrabold text-[#15803D]">
          Saran Volume Batch Besok (Rata-Rata 7 Hari)
        </p>
        <p className="text-xs text-[#1A1D1B] mt-1 leading-relaxed">
          {saran.pesan}
        </p>
      </div>

      {/* Save CTA */}
      <button
        type="button"
        onClick={handleSave}
        className="w-full h-12 rounded-2xl bg-[#125E3A] hover:bg-[#0D4A2E] active:scale-[0.98] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-[0_6px_14px_-4px_rgba(18,94,58,0.55)] transition"
      >
        <Save className="w-4 h-4" />
        Simpan Log Limbah Hari Ini
      </button>

      {savedNotice && (
        <div className="animate-pop rounded-xl bg-[#15803D] text-white text-xs font-bold text-center py-2 px-3">
          Log limbah tersimpan di perangkat (IndexedDB Offline-First).
        </div>
      )}

      {/* Riwayat 7 Hari Terakhir */}
      {riwayatLimbah.length > 0 && (
        <div className="rounded-2xl border border-[#E7E5E0] bg-white p-3.5 space-y-2">
          <p className="text-xs font-extrabold text-[#1A1D1B]">
            Riwayat Log Limbah Tersimpan ({riwayatLimbah.length})
          </p>
          <div className="space-y-1.5 max-h-44 overflow-y-auto">
            {riwayatLimbah.slice(0, 7).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between text-xs bg-[#FAF8F4] rounded-xl px-3 py-2"
              >
                <span className="text-[#1A1D1B]">
                  <strong>{item.tanggal}</strong> · Sisa {item.sisaTehLiter} L{" "}
                  <span className="text-[#646965]">
                    (es {item.esMencairLevel})
                  </span>
                </span>
                <span className="font-extrabold text-[#B91C1C] tabular-nums">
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
