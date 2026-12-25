"use client";

import {
  Cloud,
  CloudRain,
  Download,
  Droplets,
  Eye,
  EyeOff,
  FastForward,
  Pause,
  Play,
  RotateCcw,
  Save,
  Sun,
  Upload,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import { formatRp } from "@/game/data/catalog";
import { formatGameClock, formatGameDate } from "@/game/engine/simulation";
import { GameState, OverlayMode } from "@/game/types";

interface TopHudProps {
  state: GameState;
  muted: boolean;
  onToggleMute: () => void;
  onSetSpeed: (s: 0 | 1 | 2 | 3) => void;
  onSetOverlay: (o: OverlayMode) => void;
  onToggleRoofs: () => void;
  onResetBreaker: () => void;
  onOpenMaterialShop: () => void;
  onOpenSwitchBox: () => void;
  onSave: () => void;
  onExport: () => void;
  onImport: (file: File) => void;
}

export function TopHud({
  state,
  muted,
  onToggleMute,
  onSetSpeed,
  onSetOverlay,
  onToggleRoofs,
  onResetBreaker,
  onOpenMaterialShop,
  onOpenSwitchBox,
  onSave,
  onExport,
  onImport,
}: TopHudProps) {
  const netCash = state.dailyIncome - state.dailyExpense;
  const elecPct =
    state.electrical.mcbCapacity > 0
      ? Math.round((state.electrical.loadWatt / state.electrical.mcbCapacity) * 100)
      : 0;

  return (
    <header className="h-12 bg-hud-panel border-b border-hud-border px-3 flex items-center justify-between gap-2 text-xs text-hud-text shrink-0 overflow-x-auto">
      {/* Left: Title + Date/Clock + Weather + Speed */}
      <div className="flex items-center gap-2.5 shrink-0">
        <div className="font-bold tracking-wide text-hud-accent uppercase font-mono">
          Kampung 2005
        </div>
        <div className="h-5 w-px bg-hud-border" />
        <div className="font-mono whitespace-nowrap">
          <span>{formatGameDate(state.dayCount)}</span>
          <span className="mx-1.5 text-hud-muted">|</span>
          <span className="text-hud-accent font-semibold">
            {formatGameClock(state.minuteOfDay)}
          </span>
        </div>
        <div
          className="px-2 py-0.5 bg-hud-bg border border-hud-border rounded font-mono flex items-center gap-1 text-[11px]"
          title="Cuaca saat ini"
        >
          {state.weather === "hujan" ? (
            <>
              <CloudRain className="w-3.5 h-3.5 text-sky-400" />
              <span className="text-sky-300">Hujan</span>
            </>
          ) : state.weather === "mendung" ? (
            <>
              <Cloud className="w-3.5 h-3.5 text-slate-300" />
              <span className="text-slate-300">Mendung</span>
            </>
          ) : (
            <>
              <Sun className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-amber-200">Cerah</span>
            </>
          )}
        </div>
        <div className="flex items-center bg-hud-bg border border-hud-border rounded overflow-hidden">
          {([0, 1, 2, 3] as const).map((spd) => (
            <button
              key={spd}
              onClick={() => onSetSpeed(spd)}
              title={spd === 0 ? "Pause" : `Kecepatan ${spd}x`}
              className={`px-2 py-1 font-mono transition-colors ${
                state.speed === spd
                  ? "bg-hud-accent text-black font-bold"
                  : "text-hud-muted hover:text-hud-text hover:bg-hud-panelAlt"
              }`}
            >
              {spd === 0 ? (
                <Pause className="w-3.5 h-3.5" />
              ) : spd === 1 ? (
                <Play className="w-3.5 h-3.5" />
              ) : spd === 2 ? (
                "2x"
              ) : (
                <span className="inline-flex items-center gap-0.5">
                  <FastForward className="w-3 h-3" />
                  3x
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Center: Economy & Utilities */}
      <div className="flex items-center gap-2 font-mono shrink-0">
        <div className="px-2 py-1 bg-hud-bg border border-hud-border rounded">
          <span className="text-hud-muted mr-1">Saldo:</span>
          <span className="font-bold text-hud-ok">{formatRp(state.money)}</span>
        </div>

        <div className="px-2 py-1 bg-hud-bg border border-hud-border rounded">
          <span className="text-hud-muted mr-1">Net:</span>
          <span className={netCash >= 0 ? "text-hud-ok" : "text-hud-danger"}>
            {netCash >= 0 ? "+" : ""}
            {formatRp(netCash)}
          </span>
        </div>

        <div
          className={`px-2 py-1 bg-hud-bg border rounded flex items-center gap-1.5 ${
            state.plnDisconnected || state.electrical.mcbTripped
              ? "border-hud-danger text-hud-danger"
              : elecPct > 85
              ? "border-hud-warn text-hud-warn"
              : "border-hud-border text-hud-elec"
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          <span>
            {state.plnDisconnected
              ? "PUTUS PLN"
              : `${state.electrical.loadWatt}/${state.electrical.mcbCapacity}W`}
          </span>
          {state.electrical.mcbTripped && !state.plnDisconnected && (
            <button
              onClick={onResetBreaker}
              className="ml-1 px-1.5 py-0.5 bg-hud-danger text-white rounded text-[10px] font-bold hover:opacity-90 flex items-center gap-0.5"
            >
              <RotateCcw className="w-2.5 h-2.5" />
              RESET
            </button>
          )}
        </div>

        <div
          className={`px-2 py-1 bg-hud-bg border rounded flex items-center gap-1.5 ${
            state.plumbing.status === "OK"
              ? "border-hud-border text-hud-water"
              : state.plumbing.status === "Tekanan Rendah"
              ? "border-hud-warn text-hud-warn"
              : "border-hud-danger text-hud-danger"
          }`}
        >
          <Droplets className="w-3.5 h-3.5" />
          <span>Air: {state.plumbing.status}</span>
        </div>
      </div>

      {/* Right: Overlays, Audio & Save Controls */}
      <div className="flex items-center gap-1.5 shrink-0">
        <div className="flex items-center bg-hud-bg border border-hud-border rounded overflow-hidden">
          <button
            onClick={() => onSetOverlay("normal")}
            className={`px-2 py-1 ${
              state.overlay === "normal"
                ? "bg-hud-panelAlt text-hud-text font-semibold"
                : "text-hud-muted hover:text-hud-text"
            }`}
          >
            Normal
          </button>
          <button
            onClick={() => onSetOverlay("electrical")}
            className={`px-2 py-1 flex items-center gap-1 ${
              state.overlay === "electrical"
                ? "bg-yellow-500/20 text-yellow-300 font-semibold"
                : "text-hud-muted hover:text-hud-text"
            }`}
          >
            <Zap className="w-3 h-3" />
            Listrik
          </button>
          <button
            onClick={() => onSetOverlay("plumbing")}
            className={`px-2 py-1 flex items-center gap-1 ${
              state.overlay === "plumbing"
                ? "bg-sky-500/20 text-sky-300 font-semibold"
                : "text-hud-muted hover:text-hud-text"
            }`}
          >
            <Droplets className="w-3 h-3" />
            Air
          </button>
          <button
            onClick={() => onSetOverlay("thermal")}
            className={`px-2 py-1 flex items-center gap-1 ${
              state.overlay === "thermal"
                ? "bg-orange-500/20 text-orange-300 font-semibold"
                : "text-hud-muted hover:text-hud-text"
            }`}
          >
            Suhu
          </button>
        </div>

        <button
          onClick={onOpenMaterialShop}
          title="Toko Bangunan 2005 & Tukang Harian"
          className="px-2 py-1 bg-hud-bg border border-hud-border rounded text-hud-accent hover:bg-hud-panelAlt font-mono text-[11px]"
        >
          Toko
        </button>

        <button
          onClick={onOpenSwitchBox}
          title="Kotak Sakelar & Inverter PLTS"
          className="px-2 py-1 bg-hud-bg border border-hud-border rounded text-hud-elec hover:bg-hud-panelAlt font-mono text-[11px]"
        >
          PLTS {state.solar.batteryPct}%
        </button>

        <button
          onClick={onToggleRoofs}
          title="Tampilkan/Sembunyikan Atap"
          className="px-2 py-1 bg-hud-bg border border-hud-border rounded text-hud-muted hover:text-hud-text flex items-center gap-1"
        >
          {state.showRoofs ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          Atap
        </button>

        <button
          onClick={onToggleMute}
          title={muted ? "Nyalakan Suara" : "Bisukan Suara"}
          className={`p-1.5 bg-hud-bg border rounded ${
            muted
              ? "border-hud-danger/60 text-hud-danger"
              : "border-hud-border text-hud-ok hover:text-hud-text"
          }`}
        >
          {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
        </button>

        <button
          onClick={onSave}
          title="Simpan ke Browser"
          className="p-1.5 bg-hud-bg border border-hud-border rounded text-hud-muted hover:text-hud-text"
        >
          <Save className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={onExport}
          title="Ekspor JSON Save"
          className="p-1.5 bg-hud-bg border border-hud-border rounded text-hud-muted hover:text-hud-text"
        >
          <Download className="w-3.5 h-3.5" />
        </button>
        <label
          title="Impor JSON Save"
          className="p-1.5 bg-hud-bg border border-hud-border rounded text-hud-muted hover:text-hud-text cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5" />
          <input
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onImport(f);
              e.target.value = "";
            }}
          />
        </label>
      </div>
    </header>
  );
}
