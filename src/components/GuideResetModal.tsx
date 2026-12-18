"use client";

import React, { useState } from "react";
import { X, RotateCcw, BookOpen, RefreshCw, ShieldCheck } from "lucide-react";

interface GuideResetModalProps {
  open: boolean;
  onClose: () => void;
  onResetToday: () => Promise<void>;
  onResetRecipes: () => Promise<void>;
}

export default function GuideResetModal({
  open,
  onClose,
  onResetToday,
  onResetRecipes,
}: GuideResetModalProps) {
  const [confirmToday, setConfirmToday] = useState(false);
  const [confirmRecipes, setConfirmRecipes] = useState(false);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-pop w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl border-t-2 sm:border-2 border-[#B7DFC8] space-y-4 max-h-[88vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-[#E7F5ED] text-[#125E3A] flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#1A1D1B]">
                Panduan &amp; Reset Gerai
              </h3>
              <p className="text-xs text-[#646965]">
                Alur 3 langkah harian + kontrol data demo
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan"
            className="w-9 h-9 rounded-full flex items-center justify-center bg-[#F3F2EE] text-[#525652] hover:bg-[#E7E5E0] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 3-Step Guide */}
        <div className="space-y-2">
          <div className="rounded-2xl bg-[#FAF8F4] border border-[#E7E5E0] p-3 flex gap-3">
            <span className="w-6 h-6 rounded-full bg-[#125E3A] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
              1
            </span>
            <div className="text-xs">
              <p className="font-extrabold text-[#1A1D1B]">Persiapan Pagi (Tab Timer)</p>
              <p className="text-[#646965] mt-0.5">
                Pilih volume seduh (mis. 5 L) lalu ketuk <strong>Mulai Batch Baru</strong> agar timer kesegaran 4 jam aktif otomatis.
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#FAF8F4] border border-[#E7E5E0] p-3 flex gap-3">
            <span className="w-6 h-6 rounded-full bg-[#D97706] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
              2
            </span>
            <div className="text-xs">
              <p className="font-extrabold text-[#1A1D1B]">Jam Ramai (Tab Takaran 1-Tap)</p>
              <p className="text-[#646965] mt-0.5">
                Ketuk <strong>+1</strong> (satuan) atau <strong>+3</strong> (antrean rombongan) untuk melihat panduan takaran Teh, Gula, &amp; Es sambil memantau sisa liter batch.
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#FAF8F4] border border-[#E7E5E0] p-3 flex gap-3">
            <span className="w-6 h-6 rounded-full bg-[#B91C1C] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
              3
            </span>
            <div className="text-xs">
              <p className="font-extrabold text-[#1A1D1B]">Tutup Gerai (Tab Limbah 2-Ketuk)</p>
              <p className="text-[#646965] mt-0.5">
                Pilih sisa teh terbuang &amp; es mencair dalam 2 ketukan untuk hitung rugi rupiah dan saran volume batch esok hari.
              </p>
            </div>
          </div>
        </div>

        {/* Reset Controls */}
        <div className="rounded-2xl border border-[#E7E5E0] bg-[#FAF8F4] p-3.5 space-y-2.5">
          <p className="text-xs font-extrabold text-[#1A1D1B] uppercase tracking-wide">
            Mulai Hari Baru / Bersihkan Demo
          </p>

          {!confirmToday ? (
            <button
              type="button"
              onClick={() => setConfirmToday(true)}
              className="w-full py-2.5 px-3 rounded-xl bg-white border border-[#DFDDD7] hover:border-[#B91C1C] text-xs font-bold text-[#1A1D1B] flex items-center justify-center gap-2 transition"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#B91C1C]" />
              Reset Data Operasional Hari Ini (Cup &amp; Batch)
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  await onResetToday();
                  setConfirmToday(false);
                  onClose();
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#B91C1C] text-white text-xs font-extrabold"
              >
                Ya, Reset Hari Ini
              </button>
              <button
                type="button"
                onClick={() => setConfirmToday(false)}
                className="px-3.5 py-2.5 rounded-xl bg-white border border-[#DFDDD7] text-xs font-bold text-[#525652]"
              >
                Batal
              </button>
            </div>
          )}

          {!confirmRecipes ? (
            <button
              type="button"
              onClick={() => setConfirmRecipes(true)}
              className="w-full py-2.5 px-3 rounded-xl bg-white border border-[#DFDDD7] hover:border-[#125E3A] text-xs font-bold text-[#525652] flex items-center justify-center gap-2 transition"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#125E3A]" />
              Kembalikan Resep &amp; Harga ke Bawaan
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  await onResetRecipes();
                  setConfirmRecipes(false);
                  onClose();
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#125E3A] text-white text-xs font-extrabold"
              >
                Ya, Reset Resep Bawaan
              </button>
              <button
                type="button"
                onClick={() => setConfirmRecipes(false)}
                className="px-3.5 py-2.5 rounded-xl bg-white border border-[#DFDDD7] text-xs font-bold text-[#525652]"
              >
                Batal
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 text-[11px] text-[#646965] pt-0.5">
          <ShieldCheck className="w-4 h-4 text-[#125E3A] shrink-0" />
          <span>
            Privasi UU PDP No. 27/2022: Seluruh catatan disimpan lokal di perangkat (offline-first), tanpa merekam data pribadi pembeli.
          </span>
        </div>
      </div>
    </div>
  );
}
