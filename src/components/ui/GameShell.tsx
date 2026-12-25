"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { soundEngine } from "@/game/audio/soundEngine";
import { formatRp } from "@/game/data/catalog";
import { createInitialGameState } from "@/game/data/worldInit";
import { renderGameCanvas, TILE_SIZE } from "@/game/engine/renderer";
import {
  addInboxMessage,
  applyToolAtTile,
  claimTaskReward,
  evaluateTasks,
  fulfillBuyerOrder,
  payPlnBill,
  purchaseEastLandDeed,
  resetBreaker,
  stepSimulation,
} from "@/game/engine/simulation";
import { orderMaterials } from "@/game/systems/logistics";
import {
  exportSaveJson,
  importSaveJson,
  loadFromLocalStorage,
  saveToLocalStorage,
} from "@/game/systems/save";
import { recomputeUtilities } from "@/game/systems/utilities";
import { BuildCategory, GameState, OverlayMode, ToolId } from "@/game/types";
import { PostalMinigame } from "../minigame/PostalMinigame";
import { BuildDock } from "./BuildDock";
import { MaterialShopModal } from "./MaterialShopModal";
import { RightSidebar } from "./RightSidebar";
import { SwitchBoxModal } from "./SwitchBoxModal";
import { TopHud } from "./TopHud";

export function GameShell() {
  const stateRef = useRef<GameState | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hoverRef = useRef<{ x: number; y: number } | null>(null);
  const paintingRef = useRef(false);
  const [, setVersion] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3000);
  }, []);

  if (!stateRef.current) {
    const initial = createInitialGameState();
    recomputeUtilities(initial, false);
    evaluateTasks(initial);
    stateRef.current = initial;
  }

  const syncUi = useCallback(() => {
    setVersion((v) => v + 1);
  }, []);

  useEffect(() => {
    setMuted(soundEngine.isMuted());
    const saved = loadFromLocalStorage();
    if (saved) {
      recomputeUtilities(saved, true);
      stateRef.current = saved;
      syncUi();
      showToast("Progres tersimpan berhasil dimuat.");
    }
  }, [syncUi, showToast]);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let uiAccum = 0;

    const loop = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      const state = stateRef.current;

      if (state) {
        stepSimulation(state, dt);
        const canvas = canvasRef.current;
        if (canvas) {
          const ctx = canvas.getContext("2d");
          if (ctx) {
            renderGameCanvas(ctx, state, hoverRef.current, now / 1000);
          }
        }
        uiAccum += dt;
        if (uiAccum >= 0.25) {
          uiAccum = 0;
          syncUi();
        }
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [syncUi]);

  const getTileCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const state = stateRef.current;
    if (!canvas || !state) return null;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const cx = (e.clientX - rect.left) * scaleX;
    const cy = (e.clientY - rect.top) * scaleY;
    const tx = Math.floor(cx / TILE_SIZE);
    const ty = Math.floor(cy / TILE_SIZE);
    if (tx < 0 || ty < 0 || tx >= state.mapWidth || ty >= state.mapHeight) return null;
    return { x: tx, y: ty };
  };

  const handleApplyAt = (tx: number, ty: number) => {
    const state = stateRef.current;
    if (!state) return;
    soundEngine.unlock();
    const res = applyToolAtTile(state, tx, ty, state.selectedTool);
    if (res.msg) showToast(res.msg);
    syncUi();
  };

  const handleStartManual = useCallback(() => {
    const state = stateRef.current;
    if (!state) return;
    state.shiftPrompt.mode = "minigame";
    syncUi();
  }, [syncUi]);

  const handleAutoShift = useCallback(() => {
    const state = stateRef.current;
    if (!state) return;
    const wage = state.shiftPrompt.baseWage;
    state.money += wage;
    state.dailyIncome += wage;
    state.minuteOfDay = 16 * 60;
    state.shiftPrompt.open = false;
    addInboxMessage(
      state,
      "Kantor Pos Paket 2005",
      "Slip Gaji Shift Otomatis",
      `Shift selesai secara otomatis. Gaji standar ${formatRp(wage)} masuk ke saldo.`,
      "work"
    );
    evaluateTasks(state);
    saveToLocalStorage(state);
    showToast(`Gaji shift cair: ${formatRp(wage)}`);
    syncUi();
  }, [showToast, syncUi]);

  const handleFinishManual = useCallback(
    (completed: number, failed: number, bonus: number) => {
      const state = stateRef.current;
      if (!state) return;
      const total = state.shiftPrompt.baseWage + bonus;
      state.money += total;
      state.dailyIncome += total;
      state.minuteOfDay = 16 * 60;
      state.shiftPrompt.open = false;
      addInboxMessage(
        state,
        "Kantor Pos Paket 2005",
        "Slip Gaji Shift Manual",
        `Terkirim: ${completed} paket akurat (${failed} salah). Gaji pokok ${formatRp(state.shiftPrompt.baseWage)} + Bonus ${formatRp(bonus)} = ${formatRp(total)}.`,
        "work"
      );
      evaluateTasks(state);
      saveToLocalStorage(state);
      showToast(`Shift selesai! Total: ${formatRp(total)}`);
      syncUi();
    },
    [showToast, syncUi]
  );

  const state = stateRef.current!;

  return (
    <div
      className="h-screen w-screen flex flex-col bg-hud-bg text-hud-text overflow-hidden select-none"
      onPointerDown={() => soundEngine.unlock()}
    >
      <TopHud
        state={state}
        muted={muted}
        onToggleMute={() => {
          const next = soundEngine.toggleMute();
          setMuted(next);
        }}
        onSetSpeed={(s) => {
          soundEngine.playClick();
          state.speed = s;
          syncUi();
        }}
        onSetOverlay={(o: OverlayMode) => {
          soundEngine.playClick();
          state.overlay = o;
          syncUi();
        }}
        onToggleRoofs={() => {
          soundEngine.playClick();
          state.showRoofs = !state.showRoofs;
          syncUi();
        }}
        onResetBreaker={() => {
          const res = resetBreaker(state);
          showToast(res.msg);
          syncUi();
        }}
        onOpenMaterialShop={() => {
          soundEngine.playClick();
          state.materialShopOpen = true;
          syncUi();
        }}
        onOpenSwitchBox={() => {
          soundEngine.playClick();
          state.solar.switchBoxOpen = true;
          syncUi();
        }}
        onSave={() => {
          const ok = saveToLocalStorage(state);
          soundEngine.playClick();
          showToast(ok ? "Permainan tersimpan di browser." : "Gagal menyimpan.");
        }}
        onExport={() => {
          exportSaveJson(state);
          showToast("File save JSON diunduh.");
        }}
        onImport={async (file) => {
          const loaded = await importSaveJson(file);
          if (loaded) {
            recomputeUtilities(loaded, true);
            stateRef.current = loaded;
            saveToLocalStorage(loaded);
            syncUi();
            showToast("File save JSON berhasil dimuat.");
          } else {
            showToast("File save tidak valid.");
          }
        }}
      />

      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        <main className="flex-1 bg-[#181c20] overflow-auto flex items-center justify-center p-2 relative">
          <canvas
            ref={canvasRef}
            width={state.mapWidth * TILE_SIZE}
            height={state.mapHeight * TILE_SIZE}
            className="border border-hud-border shadow-2xl bg-[#20272e] cursor-crosshair max-w-full h-auto"
            onPointerMove={(e) => {
              const coords = getTileCoords(e);
              hoverRef.current = coords;
              if (
                paintingRef.current &&
                coords &&
                (state.selectedTool === "elec_wire" ||
                  state.selectedTool === "plumb_pipe_clean" ||
                  state.selectedTool === "plumb_pipe_waste" ||
                  state.selectedTool === "floor_semen" ||
                  state.selectedTool === "floor_keramik" ||
                  state.selectedTool === "floor_foundation" ||
                  state.selectedTool === "garden_soil" ||
                  state.selectedTool === "demolish")
              ) {
                handleApplyAt(coords.x, coords.y);
              }
            }}
            onPointerLeave={() => {
              hoverRef.current = null;
              paintingRef.current = false;
            }}
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              paintingRef.current = true;
              const coords = getTileCoords(e);
              if (coords) handleApplyAt(coords.x, coords.y);
            }}
            onPointerUp={() => {
              paintingRef.current = false;
            }}
          />

          {toast && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-hud-panel border border-hud-accent text-xs font-mono text-hud-text rounded shadow-lg pointer-events-none z-20">
              {toast}
            </div>
          )}
        </main>

        <RightSidebar
          state={state}
          onClaimTask={(taskId) => {
            if (claimTaskReward(state, taskId)) {
              showToast("Hadiah tugas berhasil diklaim!");
              saveToLocalStorage(state);
              syncUi();
            }
          }}
          onPayBill={(billId) => {
            const res = payPlnBill(state, billId);
            showToast(res.msg);
            if (res.ok) saveToLocalStorage(state);
            syncUi();
          }}
          onFulfillOrder={(orderId) => {
            const res = fulfillBuyerOrder(state, orderId);
            showToast(res.msg);
            if (res.ok) saveToLocalStorage(state);
            syncUi();
          }}
        />
      </div>

      <BuildDock
        state={state}
        onSelectCategory={(cat: BuildCategory) => {
          soundEngine.playClick();
          state.activeCategory = cat;
          if (cat === "electrical") state.overlay = "electrical";
          else if (cat === "plumbing") state.overlay = "plumbing";
          else state.overlay = "normal";
          syncUi();
        }}
        onSelectTool={(tool: ToolId) => {
          soundEngine.playClick();
          state.selectedTool = tool;
          syncUi();
        }}
        onBuyEastPlot={() => {
          const res = purchaseEastLandDeed(state);
          showToast(res.msg);
          if (res.ok) saveToLocalStorage(state);
          syncUi();
        }}
      />

      <PostalMinigame
        prompt={state.shiftPrompt}
        onStartManual={handleStartManual}
        onAutoShift={handleAutoShift}
        onFinishManual={handleFinishManual}
      />

      <MaterialShopModal
        open={state.materialShopOpen}
        state={state}
        onClose={() => {
          state.materialShopOpen = false;
          syncUi();
        }}
        onOrder={(basket) => {
          const res = orderMaterials(state, basket);
          showToast(res.msg);
          if (res.ok) {
            state.materialShopOpen = false;
            saveToLocalStorage(state);
          }
          syncUi();
        }}
        onToggleBuilder={() => {
          state.builderNpc.hired = !state.builderNpc.hired;
          soundEngine.playClick();
          showToast(
            state.builderNpc.hired
              ? "Tukang harian disewa (aktif 08:00–16:00)."
              : "Kontrak tukang harian dihentikan."
          );
          saveToLocalStorage(state);
          syncUi();
        }}
      />

      <SwitchBoxModal
        state={state}
        onClose={() => {
          state.solar.switchBoxOpen = false;
          syncUi();
        }}
        onSetMode={(mode) => {
          soundEngine.playClick();
          state.solar.mode = mode;
          recomputeUtilities(state, true);
          syncUi();
        }}
        onToggleCircuit={(zone) => {
          soundEngine.playClick();
          state.solar.circuits[zone] = !state.solar.circuits[zone];
          if (state.solar.autoShedActive) {
            state.solar.autoShedActive = false;
            state.solar.manualCircuitOverride = true;
          }
          recomputeUtilities(state, true);
          syncUi();
        }}
        onSetCutoff={(pct) => {
          state.solar.lowBatteryCutoffPct = pct;
          syncUi();
        }}
      />
    </div>
  );
}
