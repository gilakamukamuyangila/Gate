"use client";

import { BatteryCharging, Power, Sun, X, Zap } from "lucide-react";
import { CircuitZoneId, GameState, PowerSourceMode } from "@/game/types";

interface SwitchBoxModalProps {
  state: GameState;
  onClose: () => void;
  onSetMode: (mode: PowerSourceMode) => void;
  onToggleCircuit: (zone: CircuitZoneId) => void;
  onSetCutoff: (pct: number) => void;
}

const ZONES: Array<{ id: CircuitZoneId; label: string; desc: string }> = [
  { id: "rumah", label: "Jalur Lampu & Rumah", desc: "Lampu, TV Tabung, Radio" },
  { id: "pendingin", label: "Jalur Gudang Pendingin / AC", desc: "Unit AC Split & Kulkas Mini" },
  { id: "pompa", label: "Jalur Pompa & Kebun", desc: "Pompa Air & Irigasi" },
];

export function SwitchBoxModal({
  state,
  onClose,
  onSetMode,
  onToggleCircuit,
  onSetCutoff,
}: SwitchBoxModalProps) {
  const s = state.solar;
  if (!s.switchBoxOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-hud-panel border-2 border-hud-border rounded shadow-2xl overflow-hidden text-xs font-mono">
        <div className="px-4 py-3 bg-hud-bg border-b border-hud-border flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-hud-elec uppercase">
            <Zap className="w-4 h-4" />
            Kotak Sakelar &amp; Inverter PLTS 2005
          </div>
          <button onClick={onClose} className="text-hud-muted hover:text-hud-text">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Analog-Digital Telemetry Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="p-2.5 bg-hud-bg border border-hud-border rounded">
              <div className="text-[10px] text-hud-muted flex items-center gap-1">
                <Sun className="w-3 h-3 text-amber-400" />
                SURYA
              </div>
              <div className="text-sm font-bold text-amber-300">{s.solarOutputW} W</div>
            </div>
            <div className="p-2.5 bg-hud-bg border border-hud-border rounded">
              <div className="text-[10px] text-hud-muted">BEBAN</div>
              <div className="text-sm font-bold text-hud-text">{s.houseLoadW} W</div>
            </div>
            <div className="p-2.5 bg-hud-bg border border-hud-border rounded">
              <div className="text-[10px] text-hud-muted flex items-center gap-1">
                <BatteryCharging className="w-3 h-3 text-hud-ok" />
                AKI
              </div>
              <div className="text-sm font-bold text-hud-ok">{s.batteryPct}%</div>
            </div>
            <div className="p-2.5 bg-hud-bg border border-hud-border rounded">
              <div className="text-[10px] text-hud-muted">NET FLOW</div>
              <div
                className={`text-sm font-bold ${
                  s.netFlowW >= 0 ? "text-hud-ok" : "text-hud-danger"
                }`}
              >
                {s.netFlowW >= 0 ? "+" : ""}
                {s.netFlowW} W
              </div>
            </div>
          </div>

          {s.mode === "plts" && s.pltsBlackout && (
            <div className="px-2.5 py-2 bg-red-950/60 border border-red-600/80 rounded text-[11px] text-red-200 font-semibold">
              PADAM PLTS: Daya surya &amp; baterai 0% tidak cukup menanggung beban! Pindah ke Hybrid Auto atau matikan sebagian jalur.
            </div>
          )}

          {s.autoShedActive && (
            <div className="px-2.5 py-2 bg-amber-950/60 border border-amber-500/80 rounded text-[11px] text-amber-200">
              Auto-Shed aktif: Jalur Rumah &amp; Pompa diputus sementara untuk melindungi pendingin. Pulih otomatis saat aki ≥ {s.lowBatteryCutoffPct + 5}%.
            </div>
          )}

          {s.acSpikeW > 0 && (
            <div className="px-2.5 py-1.5 bg-sky-950/50 border border-sky-600/60 rounded text-[11px] text-sky-200">
              Lonjakan kompresor AC (+{s.acSpikeW} W) karena pintu ruang pendingin baru dibuka!
            </div>
          )}

          {/* Source Transfer Switch */}
          <div>
            <div className="text-[10px] text-hud-muted uppercase mb-1.5">
              Sakelar Sumber Daya Utama
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(["pln", "plts", "hybrid"] as PowerSourceMode[]).map((m) => (
                <button
                  key={m}
                  onClick={() => onSetMode(m)}
                  className={`py-2 rounded border font-bold uppercase text-[11px] ${
                    s.mode === m
                      ? "bg-hud-accent text-black border-hud-accent"
                      : "bg-hud-bg border-hud-border text-hud-text"
                  }`}
                >
                  {m === "pln" ? "PLN Saja" : m === "plts" ? "PLTS Surya" : "Hybrid Auto"}
                </button>
              ))}
            </div>
          </div>

          {/* 3 Circuit Zones */}
          <div className="space-y-2">
            <div className="text-[10px] text-hud-muted uppercase">
              Kontrol 3 Jalur Sirkuit
            </div>
            {ZONES.map((z) => {
              const on = s.circuits[z.id];
              return (
                <div
                  key={z.id}
                  className="p-2.5 bg-hud-bg border border-hud-border rounded flex items-center justify-between"
                >
                  <div>
                    <div className="font-bold text-hud-text">{z.label}</div>
                    <div className="text-[10px] text-hud-muted">{z.desc}</div>
                  </div>
                  <button
                    onClick={() => onToggleCircuit(z.id)}
                    className={`px-3 py-1 rounded font-bold flex items-center gap-1 text-[11px] ${
                      on
                        ? "bg-hud-ok text-black"
                        : "bg-hud-panelAlt border border-hud-border text-hud-muted"
                    }`}
                  >
                    <Power className="w-3 h-3" />
                    {on ? "ON" : "OFF"}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Low-Battery Auto-Cutoff */}
          <div className="p-2.5 bg-hud-bg border border-hud-border rounded space-y-1.5">
            <div className="flex justify-between text-[11px]">
              <span className="text-hud-muted">Auto-Cutoff Aki Rendah (Proteksi AC):</span>
              <span className="font-bold text-hud-accent">{s.lowBatteryCutoffPct}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={50}
              step={5}
              value={s.lowBatteryCutoffPct}
              onChange={(e) => onSetCutoff(Number(e.target.value))}
              className="w-full accent-amber-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
