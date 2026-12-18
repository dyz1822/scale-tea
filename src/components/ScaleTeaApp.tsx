"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import {
  Coffee,
  Timer,
  Droplets,
  Wifi,
  WifiOff,
  Leaf,
  Volume2,
  VolumeX,
  HelpCircle,
  Clock,
} from "lucide-react";
import {
  db,
  DEFAULT_RESEP,
  ensureInitialData,
  getTodayKey,
  type BatchSeduh,
  type LogCup,
  type LogLimbah,
  type ResepTakaran,
} from "@/lib/db";
import {
  getStatusMutu,
  hitungKerugianRp,
  hitungResepBatch,
  hitungSaranBatchBesok,
  type StatusMutu,
} from "@/lib/calculations";
import { playAlertBeep, playTapTick } from "@/lib/sound";
import TakaranTab from "./TakaranTab";
import TimerTab from "./TimerTab";
import LimbahTab from "./LimbahTab";
import RecipeModal from "./RecipeModal";
import GuideResetModal from "./GuideResetModal";

type ActiveTab = "takaran" | "timer" | "limbah";
type DesktopRightTab = "timer" | "limbah";

function formatClockWIB(ms: number): { time: string; date: string } {
  const d = new Date(ms);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  const days = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Agu",
    "Sep",
    "Okt",
    "Nov",
    "Des",
  ];
  return {
    time: `${hh}:${mm}:${ss}`,
    date: `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]}`,
  };
}

export default function ScaleTeaApp() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("takaran");
  const [desktopRightTab, setDesktopRightTab] =
    useState<DesktopRightTab>("timer");
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [ready, setReady] = useState<boolean>(false);
  const [nowMs, setNowMs] = useState<number>(0);
  const [lastToast, setLastToast] = useState<string | null>(null);
  const [lastAddedIds, setLastAddedIds] = useState<number[]>([]);

  // Modals
  const [editingResep, setEditingResep] = useState<ResepTakaran | null>(null);
  const [isNewResep, setIsNewResep] = useState<boolean>(false);
  const [guideOpen, setGuideOpen] = useState<boolean>(false);

  // Data from IndexedDB
  const [resepList, setResepList] = useState<ResepTakaran[]>([]);
  const [todayBatches, setTodayBatches] = useState<BatchSeduh[]>([]);
  const [todayCups, setTodayCups] = useState<LogCup[]>([]);
  const [riwayatLimbah, setRiwayatLimbah] = useState<LogLimbah[]>([]);

  const prevStatusRef = useRef<StatusMutu>("segar");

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
    setNowMs(Date.now());

    (async () => {
      await ensureInitialData();
      if (mounted) {
        await reloadData();
        setReady(true);
      }
    })();

    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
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

  // Bunyikan alarm ringan saat status batch berpindah ke peringatan (3,5 jam) atau kadaluarsa (>4 jam)
  useEffect(() => {
    if (!activeBatch || nowMs === 0) return;
    const elapsedMin = Math.max(0, nowMs - activeBatch.mulaiAt) / 60000;
    const currentStatus = getStatusMutu(elapsedMin, activeBatch.batasMenit);
    if (
      soundEnabled &&
      currentStatus !== prevStatusRef.current &&
      (currentStatus === "peringatan" || currentStatus === "kadaluarsa")
    ) {
      playAlertBeep(currentStatus);
    }
    prevStatusRef.current = currentStatus;
  }, [activeBatch, nowMs, soundEnabled]);

  const handleAddCup = async (resep: ResepTakaran, qty = 1) => {
    const today = getTodayKey();
    const addedIds: number[] = [];
    const baseTime = Date.now();

    for (let i = 0; i < qty; i++) {
      const id = await db.logCup.add({
        tanggal: today,
        batchId: activeBatch?.id ?? 0,
        resepId: resep.id,
        namaResep: resep.nama,
        tehMl: resep.tehMl,
        gulaMl: resep.gulaMl,
        esGram: resep.esGram,
        harga: resep.harga,
        createdAt: baseTime + i,
      });
      if (typeof id === "number") addedIds.push(id);
    }

    if (soundEnabled) playTapTick();
    setLastAddedIds(addedIds);
    setLastToast(
      `+${qty} ${resep.nama} dicatat! Tuang Teh ${resep.tehMl * qty} ml · Gula ${
        resep.gulaMl * qty
      } ml · Es ${resep.esGram * qty} g`
    );
    await reloadData();
  };

  const handleUndoLastCup = async () => {
    if (todayCups.length === 0) return;

    if (lastAddedIds.length > 0) {
      await db.logCup.bulkDelete(lastAddedIds);
      const count = lastAddedIds.length;
      setLastAddedIds([]);
      setLastToast(`Pesanan terakhir (${count} cup) dibatalkan.`);
      await reloadData();
      return;
    }

    const last = todayCups[todayCups.length - 1];
    if (last.id !== undefined) {
      await db.logCup.delete(last.id);
      setLastToast(`Pesanan terakhir (${last.namaResep}) dibatalkan.`);
      await reloadData();
    }
  };

  const handleSaveResep = async (updated: ResepTakaran) => {
    await db.resepTakaran.put(updated);
    setEditingResep(null);
    setIsNewResep(false);
    setLastToast(
      isNewResep
        ? `Varian "${updated.nama}" berhasil ditambahkan!`
        : `Resep & harga "${updated.nama}" diperbarui!`
    );
    await reloadData();
  };

  const handleDeleteResep = async (id: string) => {
    if (resepList.length <= 1) return;
    const target = resepList.find((r) => r.id === id);
    await db.resepTakaran.delete(id);
    setEditingResep(null);
    setIsNewResep(false);
    setLastToast(`Varian "${target?.nama ?? "Menu"}" dihapus.`);
    await reloadData();
  };

  const handleStartNewBatch = async (volumeLiter: number) => {
    const today = getTodayKey();
    for (const b of todayBatches) {
      if (b.aktif && b.id !== undefined) {
        await db.batchSeduh.update(b.id, { aktif: false });
      }
    }
    const calc = hitungResepBatch(volumeLiter);
    const nextNomor = todayBatches.length + 1;
    await db.batchSeduh.add({
      nomorBatch: nextNomor,
      tanggal: today,
      volumeLiter,
      daunTehGram: calc.daunTehGram,
      mulaiAt: Date.now(),
      batasMenit: 240,
      aktif: true,
    });
    prevStatusRef.current = "segar";
    await reloadData();
    setActiveTab("takaran");
    setLastToast(
      `Batch #${nextNomor} (${volumeLiter} L) dimulai! Timer kesegaran 4 jam aktif.`
    );
  };

  const handleSimulateStatus = async (
    mode: "segar" | "peringatan" | "kadaluarsa"
  ) => {
    if (!activeBatch || activeBatch.id === undefined) return;
    const offsetMin =
      mode === "segar" ? 45 : mode === "peringatan" ? 212 : 245;
    await db.batchSeduh.update(activeBatch.id, {
      mulaiAt: Date.now() - offsetMin * 60 * 1000,
    });
    if (soundEnabled && mode !== "segar") {
      playAlertBeep(mode);
    }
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
      .map(
        (r) =>
          `${r.tanggal},${r.sisaTehLiter},${r.esMencairLevel},${r.estimasiRugiRp}`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `scale-tea-log-limbah-${getTodayKey()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetToday = async () => {
    const today = getTodayKey();
    await db.logCup.where("tanggal").equals(today).delete();
    await db.batchSeduh.where("tanggal").equals(today).delete();
    // Mulai 1 batch pagi segar 5L agar langsung siap dipakai / demo bersih
    await db.batchSeduh.add({
      nomorBatch: 1,
      tanggal: today,
      volumeLiter: 5,
      daunTehGram: 100,
      mulaiAt: Date.now(),
      batasMenit: 240,
      aktif: true,
    });
    prevStatusRef.current = "segar";
    setLastAddedIds([]);
    setLastToast("Data operasional hari ini direset bersih (Batch #1 · 5 L baru).");
    await reloadData();
  };

  const handleResetRecipes = async () => {
    await db.resepTakaran.clear();
    await db.resepTakaran.bulkAdd(DEFAULT_RESEP);
    setLastToast("Resep & harga dikembalikan ke pengaturan bawaan.");
    await reloadData();
  };

  const handleGoToTimer = () => {
    setActiveTab("timer");
    setDesktopRightTab("timer");
  };

  const clock = nowMs > 0 ? formatClockWIB(nowMs) : { time: "--:--:--", date: "" };

  return (
    <div className="min-h-screen flex items-start lg:items-center justify-center lg:p-6">
      <div className="w-full max-w-[460px] lg:max-w-6xl min-h-screen lg:min-h-[760px] lg:rounded-3xl lg:border lg:border-[#DFDDD7] bg-[#FAF8F4] lg:shadow-2xl flex flex-col overflow-hidden">
        {/* Top App Bar — Tema 1 (Teh Segar) + Live Clock + Sound + Offline + Guide/Reset */}
        <header
          className="text-white px-4 lg:px-6 py-3.5 shrink-0"
          style={{
            background: "linear-gradient(135deg, #0D4A2E 0%, #156B42 100%)",
          }}
        >
          <div className="flex items-center justify-between gap-2">
            {/* Brand */}
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                <Leaf className="w-4 h-4 text-[#A7F3D0]" />
              </div>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-black tracking-wide leading-tight">
                  SCALE-TEA
                </h1>
                <p className="text-[11px] text-white/80 truncate">
                  Gerai Es Teh Mandiri
                </p>
              </div>
            </div>

            {/* Right Controls: Live Clock + Sound + Status + Guide/Reset */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Live Clock WIB */}
              <div
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-black/20 border border-white/15"
                title="Jam operasional saat ini (WIB)"
              >
                <Clock className="w-3.5 h-3.5 text-[#FDE68A] shrink-0" />
                <div className="leading-tight text-right">
                  <div className="text-xs font-mono font-extrabold tabular-nums text-white">
                    {clock.time}{" "}
                    <span className="text-[10px] font-sans font-bold text-white/75">
                      WIB
                    </span>
                  </div>
                  {clock.date && (
                    <div className="hidden sm:block text-[10px] text-white/75">
                      {clock.date}
                    </div>
                  )}
                </div>
              </div>

              {/* Audio Alert Toggle */}
              <button
                type="button"
                onClick={() => {
                  const next = !soundEnabled;
                  setSoundEnabled(next);
                  if (next) playTapTick();
                }}
                aria-label={
                  soundEnabled ? "Matikan suara alarm" : "Aktifkan suara alarm"
                }
                title={
                  soundEnabled
                    ? "Suara alarm aktif (ketuk untuk bisukan)"
                    : "Suara alarm dibisukan (ketuk untuk aktifkan)"
                }
                className={`w-8 h-8 rounded-xl flex items-center justify-center border transition ${
                  soundEnabled
                    ? "bg-white/15 border-white/20 text-[#A7F3D0] hover:bg-white/25"
                    : "bg-black/20 border-white/10 text-white/60 hover:bg-black/30"
                }`}
              >
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4" />
                )}
              </button>

              {/* Offline Badge */}
              <div
                className={`hidden sm:inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full ${
                  isOnline
                    ? "bg-[#10B981]/25 text-[#A7F3D0]"
                    : "bg-[#F59E0B]/30 text-[#FDE68A]"
                }`}
              >
                {isOnline ? (
                  <>
                    <Wifi className="w-3.5 h-3.5" />
                    <span>Offline Siap</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="w-3.5 h-3.5" />
                    <span>Mode Offline</span>
                  </>
                )}
              </div>

              {/* Panduan & Reset Button */}
              <button
                type="button"
                onClick={() => setGuideOpen(true)}
                aria-label="Panduan dan Reset Data"
                title="Panduan 3 Langkah & Reset Hari Baru"
                className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white flex items-center justify-center transition"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Mobile compact offline strip when offline */}
          {!isOnline && (
            <div className="sm:hidden mt-2 text-[11px] font-bold text-[#FDE68A] bg-black/20 rounded-lg px-2.5 py-1 flex items-center gap-1.5">
              <WifiOff className="w-3.5 h-3.5" />
              Mode Offline Aktif — semua data tersimpan aman di perangkat
            </div>
          )}
        </header>

        {/* Main Workspace */}
        <main className="flex-1 overflow-y-auto">
          {!ready ? (
            <div className="py-20 text-center text-sm text-[#646965]">
              Memuat data lokal IndexedDB...
            </div>
          ) : (
            <>
              {/* MOBILE / TABLET VIEW (< lg): 1 Column Tabbed */}
              <div className="lg:hidden px-3.5 pt-3.5">
                {activeTab === "takaran" ? (
                  <TakaranTab
                    resepList={resepList}
                    activeBatch={activeBatch}
                    todayCups={todayCups}
                    nowMs={nowMs}
                    lastToast={lastToast}
                    onAddCup={handleAddCup}
                    onUndoLastCup={handleUndoLastCup}
                    onEditResep={(r) => {
                      setIsNewResep(false);
                      setEditingResep(r);
                    }}
                    onAddNewResep={() => {
                      setIsNewResep(true);
                      setEditingResep({
                        id: `custom-${Date.now()}`,
                        nama: "Teh Lemon",
                        ukuran: "16 oz",
                        harga: 5000,
                        tehMl: 200,
                        gulaMl: 35,
                        esGram: 140,
                      });
                    }}
                    onGoToTimer={handleGoToTimer}
                  />
                ) : activeTab === "timer" ? (
                  <TimerTab
                    activeBatch={activeBatch}
                    todayBatches={todayBatches}
                    nowMs={nowMs}
                    saranLiterBesok={saranObj.saranLiter}
                    onStartNewBatch={handleStartNewBatch}
                    onSimulateStatus={handleSimulateStatus}
                  />
                ) : (
                  <LimbahTab
                    riwayatLimbah={riwayatLimbah}
                    volumeBatchAktif={activeBatch?.volumeLiter ?? 5}
                    onSaveLimbah={handleSaveLimbah}
                    onExportCsv={handleExportCsv}
                  />
                )}
              </div>

              {/* DESKTOP SPLIT VIEW (>= lg): 2 Columns */}
              <div className="hidden lg:grid lg:grid-cols-12 gap-6 p-6 items-start">
                {/* Left Column: Always-On Takaran 1-Tap */}
                <section className="lg:col-span-7">
                  <TakaranTab
                    resepList={resepList}
                    activeBatch={activeBatch}
                    todayCups={todayCups}
                    nowMs={nowMs}
                    lastToast={lastToast}
                    onAddCup={handleAddCup}
                    onUndoLastCup={handleUndoLastCup}
                    onEditResep={(r) => {
                      setIsNewResep(false);
                      setEditingResep(r);
                    }}
                    onAddNewResep={() => {
                      setIsNewResep(true);
                      setEditingResep({
                        id: `custom-${Date.now()}`,
                        nama: "Teh Lemon",
                        ukuran: "16 oz",
                        harga: 5000,
                        tehMl: 200,
                        gulaMl: 35,
                        esGram: 140,
                      });
                    }}
                    onGoToTimer={() => setDesktopRightTab("timer")}
                  />
                </section>

                {/* Right Column: Timer 4 Jam & Log Limbah Switcher */}
                <section className="lg:col-span-5 space-y-3.5">
                  <div className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-white border border-[#E7E5E0]">
                    <button
                      type="button"
                      onClick={() => setDesktopRightTab("timer")}
                      className={`py-2.5 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
                        desktopRightTab === "timer"
                          ? "bg-[#125E3A] text-white shadow-sm"
                          : "text-[#646965] hover:text-[#1A1D1B]"
                      }`}
                    >
                      <Timer className="w-4 h-4" />
                      Timer Kesegaran 4 Jam
                    </button>
                    <button
                      type="button"
                      onClick={() => setDesktopRightTab("limbah")}
                      className={`py-2.5 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
                        desktopRightTab === "limbah"
                          ? "bg-[#125E3A] text-white shadow-sm"
                          : "text-[#646965] hover:text-[#1A1D1B]"
                      }`}
                    >
                      <Droplets className="w-4 h-4" />
                      Log Limbah &amp; Rupiah
                    </button>
                  </div>

                  {desktopRightTab === "timer" ? (
                    <TimerTab
                      activeBatch={activeBatch}
                      todayBatches={todayBatches}
                      nowMs={nowMs}
                      saranLiterBesok={saranObj.saranLiter}
                      onStartNewBatch={handleStartNewBatch}
                      onSimulateStatus={handleSimulateStatus}
                    />
                  ) : (
                    <LimbahTab
                      riwayatLimbah={riwayatLimbah}
                      volumeBatchAktif={activeBatch?.volumeLiter ?? 5}
                      onSaveLimbah={handleSaveLimbah}
                      onExportCsv={handleExportCsv}
                    />
                  )}
                </section>
              </div>
            </>
          )}
        </main>

        {/* Mobile Bottom Pill Navigation (hidden on lg desktop split view) */}
        <nav className="lg:hidden bg-white border-t border-[#E7E5E0] px-3 py-2 flex items-center gap-2 shrink-0 sticky bottom-0 z-10">
          {(
            [
              { id: "takaran", label: "Takaran", Icon: Coffee },
              { id: "timer", label: "Timer", Icon: Timer },
              { id: "limbah", label: "Limbah", Icon: Droplets },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex-1 py-2 px-3 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-xs transition ${
                  active
                    ? "bg-[#E7F5ED] text-[#0F5132] font-extrabold"
                    : "text-[#646965] font-semibold hover:text-[#1A1D1B]"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Modals */}
      <RecipeModal
        resep={editingResep}
        isNew={isNewResep}
        canDelete={resepList.length > 1}
        onClose={() => {
          setEditingResep(null);
          setIsNewResep(false);
        }}
        onSave={handleSaveResep}
        onDelete={handleDeleteResep}
      />

      <GuideResetModal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        onResetToday={handleResetToday}
        onResetRecipes={handleResetRecipes}
      />
    </div>
  );
}
