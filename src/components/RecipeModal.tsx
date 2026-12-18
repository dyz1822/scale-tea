"use client";

import React, { useState, useEffect } from "react";
import { X, Trash2, Check } from "lucide-react";
import type { ResepTakaran } from "@/lib/db";

interface RecipeModalProps {
  resep: ResepTakaran | null;
  isNew: boolean;
  canDelete: boolean;
  onClose: () => void;
  onSave: (updated: ResepTakaran) => void;
  onDelete: (id: string) => void;
}

export default function RecipeModal({
  resep,
  isNew,
  canDelete,
  onClose,
  onSave,
  onDelete,
}: RecipeModalProps) {
  const [nama, setNama] = useState("");
  const [ukuran, setUkuran] = useState("");
  const [harga, setHarga] = useState("3000");
  const [tehMl, setTehMl] = useState("180");
  const [gulaMl, setGulaMl] = useState("30");
  const [esGram, setEsGram] = useState("120");

  useEffect(() => {
    if (resep) {
      setNama(resep.nama);
      setUkuran(resep.ukuran);
      setHarga(String(resep.harga));
      setTehMl(String(resep.tehMl));
      setGulaMl(String(resep.gulaMl));
      setEsGram(String(resep.esGram));
    }
  }, [resep]);

  if (!resep) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      id: resep.id,
      nama: nama.trim() || "Varian Baru",
      ukuran: ukuran.trim() || "16 oz",
      harga: Math.max(500, Number(harga) || 3000),
      tehMl: Math.max(50, Number(tehMl) || 180),
      gulaMl: Math.max(0, Number(gulaMl) || 30),
      esGram: Math.max(0, Number(esGram) || 120),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-pop w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl border-t-2 sm:border-2 border-[#B7DFC8] space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-[#1A1D1B]">
              {isNew ? "Tambah Varian Menu Baru" : "Edit Resep & Harga"}
            </h3>
            <p className="text-xs text-[#646965]">
              Tersimpan otomatis di perangkat (IndexedDB offline)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal resep"
            className="w-9 h-9 rounded-full flex items-center justify-center bg-[#F3F2EE] text-[#525652] hover:bg-[#E7E5E0] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1 text-xs">
              <span className="font-bold text-[#3B3F3C]">Nama Varian</span>
              <input
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Mis. Reguler / Teh Lemon"
                required
                className="w-full px-3 py-2.5 rounded-xl border border-[#DFDDD7] bg-[#FAF8F4] font-semibold text-[#1A1D1B] focus:outline-none focus:border-[#125E3A]"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="font-bold text-[#3B3F3C]">Ukuran Gelas</span>
              <input
                type="text"
                value={ukuran}
                onChange={(e) => setUkuran(e.target.value)}
                placeholder="Mis. 14 oz / 22 oz"
                required
                className="w-full px-3 py-2.5 rounded-xl border border-[#DFDDD7] bg-[#FAF8F4] font-semibold text-[#1A1D1B] focus:outline-none focus:border-[#125E3A]"
              />
            </label>
          </div>

          <label className="block space-y-1 text-xs">
            <span className="font-bold text-[#3B3F3C]">Harga Jual (Rp)</span>
            <input
              type="number"
              min={500}
              step={500}
              value={harga}
              onChange={(e) => setHarga(e.target.value)}
              required
              className="w-full px-3 py-2.5 rounded-xl border border-[#DFDDD7] bg-[#FAF8F4] font-extrabold text-sm text-[#0F5132] tabular-nums focus:outline-none focus:border-[#125E3A]"
            />
          </label>

          <div className="grid grid-cols-3 gap-2.5">
            <label className="block space-y-1 text-xs">
              <span className="font-bold text-[#92400E]">Teh (ml)</span>
              <input
                type="number"
                min={50}
                step={10}
                value={tehMl}
                onChange={(e) => setTehMl(e.target.value)}
                required
                className="w-full px-2.5 py-2.5 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] font-bold text-[#1A1D1B] tabular-nums focus:outline-none focus:border-[#D97706]"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="font-bold text-[#9D174D]">Gula (ml)</span>
              <input
                type="number"
                min={0}
                step={5}
                value={gulaMl}
                onChange={(e) => setGulaMl(e.target.value)}
                required
                className="w-full px-2.5 py-2.5 rounded-xl border border-[#FBCFE8] bg-[#FDF2F8] font-bold text-[#1A1D1B] tabular-nums focus:outline-none focus:border-[#DB2777]"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="font-bold text-[#075985]">Es (gram)</span>
              <input
                type="number"
                min={0}
                step={10}
                value={esGram}
                onChange={(e) => setEsGram(e.target.value)}
                required
                className="w-full px-2.5 py-2.5 rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] font-bold text-[#1A1D1B] tabular-nums focus:outline-none focus:border-[#0284C7]"
              />
            </label>
          </div>

          <div className="flex items-center gap-2.5 pt-2">
            {!isNew && canDelete && (
              <button
                type="button"
                onClick={() => onDelete(resep.id)}
                className="inline-flex items-center justify-center gap-1.5 px-4 h-12 rounded-2xl text-xs font-extrabold text-[#B91C1C] bg-[#FEE2E2] hover:bg-[#FECACA] transition"
              >
                <Trash2 className="w-4 h-4" />
                Hapus
              </button>
            )}
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center gap-1.5 h-12 rounded-2xl text-sm font-extrabold text-white bg-[#125E3A] hover:bg-[#0D4A2E] active:scale-[0.98] shadow-md transition"
            >
              <Check className="w-4 h-4 stroke-[2.5]" />
              {isNew ? "Tambahkan Varian" : "Simpan Perubahan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
