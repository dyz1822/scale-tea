"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Coffee, Timer, Trash2, Wifi, WifiOff } from "lucide-react";
import {
  db,
  ensureInitialData,
  getTodayKey,
  type BatchSeduh,
  type LogCup,
  type LogLimbah,
  type ResepTakaran,
} from "@/lib/db";
import {
  hitungKerugianRp,
  hitungResepBatch,
  hitungSaranBatchBesok,
} from "@/lib/calculations";
import TakaranTab from "./TakaranTab";
import TimerTab from "./TimerTab";
import LimbahTab from "./LimbahTab";

type ActiveTab = "takaran" | "timer" | "limbah";

export default function ScaleTeaApp() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("takaran");
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [ready, setReady] = useState<boolean>(false);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [lastToast, setLastToast] = useState<string | null>(null);

  const [resepList, setResepList] = useState<ResepTakaran[]>([]);
  const [todayBatches, setTodayBatches] = useState<BatchSeduh[]>([]);
  const [todayCups, setTodayCups] = useState<LogCup[]>([]);
  const [riwayatLimbah, setRiwayatLimbah] = useState<LogLimbah[]>([]);

  const reloadData = useCallback(async () => {
    const today = getTodayKey();
    const [reseps, batches, cups, limbah] = await Promise.all([
      db.resepTakaran.toArray(),
      db.batchSeduh.where("tanggal").equals(today).sortBy("mulaiAt"),
      db.logCup.where("tanggal").equals(today).sortBy("createdAt"),
      db.logLimbah.orderBy("createdAt").reverse().toArray(),
    ]);
    setResepList(reseps);
    setTodayBatches(batches);
    setTodayCups(cups);
    setRiwayatLimbah(limbah);
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      await ensureInitialData();
      if (mounted) {
        await reloadData();
        setReady(true);
      }
    })();

    // Daftarkan Service Worker PWA untuk dukungan offline penuh
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Abaikan bila dijalankan di lingkungan tanpa SW
      });
    }

    const updateNet = () => setIsOnline(navigator.onLine);
    updateNet();
    window.addEventListener("online", updateNet);
    window.addEventListener("offline", updateNet);

    const interval = setInterval(() => setNowMs(Date.now()), 1000);
    return () => {
      mounted = false;
      window.removeEventListener("online", updateNet);
      window.removeEventListener("offline", updateNet);
      clearInterval(interval);
    };
  }, [reloadData]);

  const activeBatch = todayBatches.find((b) => b.aktif) ?? null;
  const saranObj = hitungSaranBatchBesok(
    riwayatLimbah,
    activeBatch?.volumeLiter ?? 5
  );

  const handleAddCup = async (resep: ResepTakaran) => {
    const today = getTodayKey();
    await db.logCup.add({
      tanggal: today,
      batchId: activeBatch?.id ?? 0,
      resepId: resep.id,
      namaResep: resep.nama,
      tehMl: resep.tehMl,
      gulaMl: resep.gulaMl,
      esGram: resep.esGram,
      harga: resep.harga,
      createdAt: Date.now(),
    });
    setLastToast(
      `+1 ${resep.nama} dicatat! Tuang Teh ${resep.tehMl}ml · Gula ${resep.gulaMl}ml · Es ${resep.esGram}g`
    );
    await reloadData();
  };

  const handleUndoLastCup = async () => {
    if (todayCups.length === 0) return;
    const last = todayCups[todayCups.length - 1];
    if (last.id !== undefined) {
      await db.logCup.delete(last.id);
      setLastToast(`Pesanan terakhir (${last.namaResep}) dibatalkan.`);
      await reloadData();
    }
  };

  const handleStartNewBatch = async (volumeLiter: number) => {
    const today = getTodayKey();
    // Nonaktifkan batch aktif sebelumnya
    for (const b of todayBatches) {
      if (b.aktif && b.id !== undefined) {
        await db.batchSeduh.update(b.id, { aktif: false });
      }
    }
    const calc = hitungResepBatch(volumeLiter);
    await db.batchSeduh.add({
      nomorBatch: todayBatches.length + 1,
      tanggal: today,
      volumeLiter,
      daunTehGram: calc.daunTehGram,
      mulaiAt: Date.now(),
      batasMenit: 240,
      aktif: true,
    });
    await reloadData();
    setActiveTab("takaran");
    setLastToast(
      `Batch #${todayBatches.length + 1} (${volumeLiter} L) dimulai! Timer kesegaran 4 jam aktif.`
    );
  };

  const handleSimulateNearExpiry = async () => {
    if (!activeBatch || activeBatch.id === undefined) return;
    // Set mulaiAt menjadi 3 jam 32 menit lalu (sisa 28 menit -> status Peringatan Kuning)
    const simulatedStart = Date.now() - (212 * 60 * 1000);
    await db.batchSeduh.update(activeBatch.id, { mulaiAt: simulatedStart });
    await reloadData();
  };

  const handleSaveLimbah = async (
    sisaTehLiter: number,
    esMencairLevel: "sedikit" | "sedang" | "banyak"
  ) => {
    const today = getTodayKey();
    const rugi = hitungKerugianRp(sisaTehLiter, esMencairLevel);
    await db.logLimbah.add({
      tanggal: today,
      sisaTehLiter,
      esMencairLevel,
      estimasiRugiRp: rugi,
      createdAt: Date.now(),
    });
    await reloadData();
  };

  const handleExportCsv = () => {
    const header = "Tanggal,SisaTehLiter,EsMencair,EstimasiRugiRp\n";
    const rows = riwayatLimbah
      .map((r) => `${r.tanggal},${r.sisaTehLiter},${r.esMencairLevel},${r.estimasiRugiRp}`)
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `scale-tea-log-limbah-${getTodayKey()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen flex items-start sm:items-center justify-center sm:py-6">
      <div className="w-full max-w-[430px] min-h-screen sm:min-h-[760px] sm:rounded-3xl sm:border-2 sm:border-[#3D3C38] bg-white shadow-xl flex flex-col overflow-hidden">
        {/* Top App Bar */}
        <header className="bg-[#2B4A6F] text-white px-4 py-3.5 flex items-center justify-between shrink-0">
          <div>
            <h1 className="text-base font-black tracking-wide leading-tight">
              SCALE-TEA
            </h1>
            <p className="text-[11px] text-white/80">
              Kendali Takaran · Timer 4 Jam · Log Limbah
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold bg-white/15 px-2.5 py-1 rounded-full">
            {isOnline ? (
              <>
                <Wifi className="w-3.5 h-3.5 text-[#A7F3D0]" />
                <span className="text-[#A7F3D0]">Offline Siap</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5 text-[#FEF3C7]" />
                <span className="text-[#FEF3C7]">Mode Offline</span>
              </>
            )}
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 px-4 pt-4 overflow-y-auto">
          {!ready ? (
            <div className="py-16 text-center text-sm text-[#5A5954]">
              Memuat data lokal IndexedDB...
            </div>
          ) : activeTab === "takaran" ? (
            <TakaranTab
              resepList={resepList}
              activeBatch={activeBatch}
              todayCups={todayCups}
              nowMs={nowMs}
              lastToast={lastToast}
              onAddCup={handleAddCup}
              onUndoLastCup={handleUndoLastCup}
              onGoToTimer={() => setActiveTab("timer")}
            />
          ) : activeTab === "timer" ? (
            <TimerTab
              activeBatch={activeBatch}
              todayBatches={todayBatches}
              nowMs={nowMs}
              saranLiterBesok={saranObj.saranLiter}
              onStartNewBatch={handleStartNewBatch}
              onSimulateNearExpiry={handleSimulateNearExpiry}
            />
          ) : (
            <LimbahTab
              riwayatLimbah={riwayatLimbah}
              volumeBatchAktif={activeBatch?.volumeLiter ?? 5}
              onSaveLimbah={handleSaveLimbah}
              onExportCsv={handleExportCsv}
            />
          )}
        </main>

        {/* Bottom Navigation Bar */}
        <nav className="bg-[#F3F2EE] border-t border-[#C4C1BA] grid grid-cols-3 shrink-0 sticky bottom-0">
          {(
            [
              { id: "takaran", label: "Takaran", Icon: Coffee },
              { id: "timer", label: "Timer", Icon: Timer },
              { id: "limbah", label: "Limbah", Icon: Trash2 },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`py-3 flex flex-col items-center justify-center gap-0.5 text-xs transition ${
                  active
                    ? "text-[#2B4A6F] font-extrabold bg-white/80 border-t-2 border-[#2B4A6F]"
                    : "text-[#5A5954] font-medium hover:text-[#1C1C1A]"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
