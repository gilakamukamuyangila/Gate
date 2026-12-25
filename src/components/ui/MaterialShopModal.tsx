"use client";

import { useState } from "react";
import { Hammer, Truck, Warehouse, X } from "lucide-react";
import { formatRp } from "@/game/data/catalog";
import { MATERIAL_LABELS, MATERIAL_PRICES } from "@/game/systems/logistics";
import { GameState, MaterialStock, MaterialType } from "@/game/types";

interface MaterialShopModalProps {
  open: boolean;
  state: GameState;
  onClose: () => void;
  onOrder: (basket: MaterialStock) => void;
  onToggleBuilder: () => void;
}

const MAT_KEYS: MaterialType[] = ["semen", "pasir", "bata_merah", "kabel"];

export function MaterialShopModal({
  open,
  state,
  onClose,
  onOrder,
  onToggleBuilder,
}: MaterialShopModalProps) {
  const [basket, setBasket] = useState<MaterialStock>({
    semen: 2,
    pasir: 2,
    bata_merah: 4,
    kabel: 2,
  });

  if (!open) return null;

  const totalCost = MAT_KEYS.reduce((sum, k) => sum + basket[k] * MATERIAL_PRICES[k], 0);

  return (
    <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-hud-panel border border-hud-border rounded shadow-2xl overflow-hidden text-xs">
        <div className="px-4 py-3 bg-hud-bg border-b border-hud-border flex items-center justify-between">
          <div className="flex items-center gap-2 font-mono font-bold text-hud-accent uppercase">
            <Truck className="w-4 h-4" />
            Toko Bangunan 2005 &amp; Logistik
          </div>
          <button onClick={onClose} className="text-hud-muted hover:text-hud-text">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Current Warehouse & Outdoor Stock */}
          <div className="grid grid-cols-2 gap-2 p-2.5 bg-hud-bg border border-hud-border rounded font-mono text-[11px]">
            <div>
              <div className="text-hud-muted flex items-center gap-1 mb-1">
                <Warehouse className="w-3.5 h-3.5 text-hud-accent" />
                Stok Gudang
              </div>
              <div>Semen: {state.materialsWarehouse.semen} | Pasir: {state.materialsWarehouse.pasir}</div>
              <div>Bata: {state.materialsWarehouse.bata_merah} | Kabel: {state.materialsWarehouse.kabel}</div>
            </div>
            <div>
              <div className="text-hud-muted mb-1">Luar / Risiko Hujan</div>
              <div>Semen Luar: {state.materialsOutdoor.semen}</div>
              <div className="text-hud-danger">Semen Membatu: {state.semenMembatu}</div>
            </div>
          </div>

          {/* Order Form */}
          <div className="space-y-2">
            {MAT_KEYS.map((k) => (
              <div
                key={k}
                className="flex items-center justify-between p-2 bg-hud-bg border border-hud-border rounded"
              >
                <div>
                  <div className="font-semibold text-hud-text">{MATERIAL_LABELS[k]}</div>
                  <div className="text-[10px] font-mono text-hud-accent">
                    {formatRp(MATERIAL_PRICES[k])} / unit
                  </div>
                </div>
                <div className="flex items-center gap-2 font-mono">
                  <button
                    onClick={() =>
                      setBasket((b) => ({ ...b, [k]: Math.max(0, b[k] - 1) }))
                    }
                    className="w-6 h-6 bg-hud-panelAlt border border-hud-border rounded"
                  >
                    -
                  </button>
                  <span className="w-6 text-center font-bold">{basket[k]}</span>
                  <button
                    onClick={() => setBasket((b) => ({ ...b, [k]: b[k] + 1 }))}
                    className="w-6 h-6 bg-hud-panelAlt border border-hud-border rounded"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={() => onOrder(basket)}
            className="w-full py-2.5 bg-hud-accent text-black font-bold rounded hover:brightness-110 flex items-center justify-center gap-1.5"
          >
            <Truck className="w-4 h-4" />
            Pesan &amp; Kirim Mobil Pikap ({formatRp(totalCost)})
          </button>

          {/* Hire Daily Village Builder */}
          <div className="p-3 bg-hud-bg border border-hud-border rounded flex items-center justify-between gap-3">
            <div>
              <div className="font-semibold text-hud-text flex items-center gap-1.5">
                <Hammer className="w-3.5 h-3.5 text-orange-400" />
                Sewa Tukang Harian
              </div>
              <div className="text-[11px] text-hud-muted">
                Membantu angkut material &amp; bangun cetak biru (08:00–16:00). Upah{" "}
                {formatRp(state.builderNpc.dailyWage)}/hari.
              </div>
            </div>
            <button
              onClick={onToggleBuilder}
              className={`px-3 py-1.5 rounded font-bold text-[11px] shrink-0 ${
                state.builderNpc.hired
                  ? "bg-hud-ok text-black"
                  : "bg-hud-panelAlt border border-hud-border text-hud-text"
              }`}
            >
              {state.builderNpc.hired ? "AKTIF" : "SEWA"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
