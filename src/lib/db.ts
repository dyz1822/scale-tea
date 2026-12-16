import Dexie, { type EntityTable } from "dexie";

export interface ResepTakaran {
  id: string;
  nama: string;
  ukuran: string;
  harga: number;
  tehMl: number;
  gulaMl: number;
  esGram: number;
}

export interface BatchSeduh {
  id?: number;
  nomorBatch: number;
  tanggal: string; // YYYY-MM-DD
  volumeLiter: number;
  daunTehGram: number;
  mulaiAt: number; // epoch ms
  batasMenit: number; // default 240 (4 jam)
  aktif: boolean;
}

export interface LogCup {
  id?: number;
  tanggal: string; // YYYY-MM-DD
  batchId: number;
  resepId: string;
  namaResep: string;
  tehMl: number;
  gulaMl: number;
  esGram: number;
  harga: number;
  createdAt: number;
}

export interface LogLimbah {
  id?: number;
  tanggal: string; // YYYY-MM-DD
  sisaTehLiter: number;
  esMencairLevel: "sedikit" | "sedang" | "banyak";
  estimasiRugiRp: number;
  catatan?: string;
  createdAt: number;
}

export const DEFAULT_RESEP: ResepTakaran[] = [
  {
    id: "reguler-14",
    nama: "REGULER",
    ukuran: "14 oz",
    harga: 3000,
    tehMl: 180,
    gulaMl: 30,
    esGram: 120,
  },
  {
    id: "jumbo-22",
    nama: "JUMBO",
    ukuran: "22 oz",
    harga: 5000,
    tehMl: 280,
    gulaMl: 45,
    esGram: 180,
  },
  {
    id: "less-sugar-22",
    nama: "LESS SUGAR",
    ukuran: "22 oz",
    harga: 5000,
    tehMl: 280,
    gulaMl: 25,
    esGram: 180,
  },
];

class ScaleTeaDB extends Dexie {
  resepTakaran!: EntityTable<ResepTakaran, "id">;
  batchSeduh!: EntityTable<BatchSeduh, "id">;
  logCup!: EntityTable<LogCup, "id">;
  logLimbah!: EntityTable<LogLimbah, "id">;

  constructor() {
    super("ScaleTeaOfflineDB");
    this.version(1).stores({
      resepTakaran: "id",
      batchSeduh: "++id, tanggal, aktif, mulaiAt",
      logCup: "++id, tanggal, batchId, resepId, createdAt",
      logLimbah: "++id, tanggal, createdAt",
    });
  }
}

export const db = new ScaleTeaDB();

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export async function ensureInitialData(): Promise<void> {
  const resepCount = await db.resepTakaran.count();
  if (resepCount === 0) {
    await db.resepTakaran.bulkAdd(DEFAULT_RESEP);
  }

  const today = getTodayKey();
  const activeBatch = await db.batchSeduh
    .where("tanggal")
    .equals(today)
    .filter((b) => b.aktif)
    .first();

  if (!activeBatch) {
    // Mulai batch pagi default 5 liter (sudah berjalan 1 jam 15 menit agar demo langsung hidup)
    const countToday = await db.batchSeduh.where("tanggal").equals(today).count();
    if (countToday === 0) {
      await db.batchSeduh.add({
        nomorBatch: 1,
        tanggal: today,
        volumeLiter: 5,
        daunTehGram: 100,
        mulaiAt: Date.now() - 75 * 60 * 1000,
        batasMenit: 240,
        aktif: true,
      });
    }
  }
}
