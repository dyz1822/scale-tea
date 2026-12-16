import type { LogLimbah } from "./db";

// Estimasi biaya bahan baku per liter seduhan teh & gula + penalti es mencair
export const BIAYA_TEH_PER_LITER_RP = 3500;
export const BIAYA_ES_MENCAIR_RP: Record<"sedikit" | "sedang" | "banyak", number> = {
  sedikit: 0,
  sedang: 1500,
  banyak: 3500,
};

// Baseline kerugian bulanan sebelum memakai SCALE-TEA (data responden R04: Rp150–300 rb/bln)
export const BASELINE_RUGI_BULANAN_RP = 220000;

export function hitungKerugianRp(
  sisaTehLiter: number,
  esMencairLevel: "sedikit" | "sedang" | "banyak"
): number {
  return Math.round(
    sisaTehLiter * BIAYA_TEH_PER_LITER_RP + BIAYA_ES_MENCAIR_RP[esMencairLevel]
  );
}

export function hitungResepBatch(volumeLiter: number) {
  return {
    volumeLiter,
    daunTehGram: Math.round(volumeLiter * 20), // 20 gram daun teh kering per liter
    airMl: Math.round(volumeLiter * 1000),
    suhuCelcius: 85,
    rendamMenit: 7,
    estimasiCupReguler: Math.floor((volumeLiter * 1000) / 180),
    estimasiCupJumbo: Math.floor((volumeLiter * 1000) / 280),
  };
}

export function hitungSaranBatchBesok(
  riwayatLimbah: LogLimbah[],
  volumeBatchTerakhir = 5
): { saranLiter: number; pesan: string } {
  if (riwayatLimbah.length === 0) {
    return {
      saranLiter: 5,
      pesan: "Mulai dengan batch pagi 5 L (lalu tambah batch sore 3 L bila ramai) untuk mencegah teh lewat 4 jam.",
    };
  }

  // Rata-rata bergerak maksimal 7 hari terakhir (aturan deterministik tanpa AI eksternal)
  const last7 = riwayatLimbah.slice(0, 7);
  const avgWaste =
    last7.reduce((sum, item) => sum + item.sisaTehLiter, 0) / last7.length;

  if (avgWaste >= 2) {
    const target = Math.max(3, Math.round(volumeBatchTerakhir - 2));
    return {
      saranLiter: target,
      pesan: `Rata-rata sisa ${avgWaste.toFixed(1)} L/hari. Kurangi batch pagi menjadi ${target} L (+1 batch kecil sore bila ramai).`,
    };
  }

  if (avgWaste >= 0.75) {
    const target = Math.max(3, Math.round(volumeBatchTerakhir - 1));
    return {
      saranLiter: target,
      pesan: `Rata-rata sisa ${avgWaste.toFixed(1)} L/hari. Kurangi batch pagi ke ${target} L (+1 batch sore 2–3 L).`,
    };
  }

  return {
    saranLiter: volumeBatchTerakhir,
    pesan: `Limbah sangat rendah (rata-rata ${avgWaste.toFixed(1)} L/hari). Pertahankan batch pagi ${volumeBatchTerakhir} L.`,
  };
}

export function formatRupiah(nominal: number): string {
  return "Rp " + Math.round(nominal).toLocaleString("id-ID");
}

export function formatCountdown(remainingMs: number): string {
  const clamped = Math.max(0, remainingMs);
  const totalSec = Math.floor(clamped / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, "0")} : ${String(m).padStart(2, "0")} : ${String(s).padStart(2, "0")}`;
}

export type StatusMutu = "segar" | "peringatan" | "kadaluarsa";

export function getStatusMutu(elapsedMinutes: number, batasMenit = 240): StatusMutu {
  if (elapsedMinutes >= batasMenit) return "kadaluarsa";
  if (elapsedMinutes >= batasMenit - 30) return "peringatan"; // menit ke-210 (3,5 jam)
  return "segar";
}
