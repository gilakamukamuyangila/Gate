"use client";

import {
  Building2,
  Droplets,
  FileBadge,
  Hammer,
  MousePointerClick,
  Sofa,
  Sprout,
  Sun,
  Trash2,
  Warehouse,
  Zap,
} from "lucide-react";
import { CATALOG, formatRp } from "@/game/data/catalog";
import { BuildCategory, GameState, ToolId } from "@/game/types";

interface BuildDockProps {
  state: GameState;
  onSelectCategory: (cat: BuildCategory) => void;
  onSelectTool: (tool: ToolId) => void;
  onBuyEastPlot: () => void;
}

const CATEGORIES: Array<{
  id: BuildCategory;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "structure", label: "Structure", icon: Building2 },
  { id: "electrical", label: "Electrical", icon: Zap },
  { id: "plumbing", label: "Plumbing", icon: Droplets },
  { id: "gardening", label: "Kebun & Irigasi", icon: Sprout },
  { id: "logistics", label: "Logistik", icon: Warehouse },
  { id: "solar", label: "PLTS & AC", icon: Sun },
  { id: "furniture", label: "Furniture", icon: Sofa },
  { id: "deeds", label: "Land Deeds", icon: FileBadge },
];

export function BuildDock({
  state,
  onSelectCategory,
  onSelectTool,
  onBuyEastPlot,
}: BuildDockProps) {
  const items = CATALOG.filter((c) => c.category === state.activeCategory);

  return (
    <footer className="bg-hud-panel border-t border-hud-border shrink-0">
      <div className="flex items-center justify-between px-3 border-b border-hud-border">
        <div className="flex items-center gap-1 overflow-x-auto">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = state.activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.id)}
                className={`px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 border-b-2 transition-colors whitespace-nowrap ${
                  active
                    ? "border-hud-accent text-hud-text bg-hud-panelAlt"
                    : "border-transparent text-hud-muted hover:text-hud-text"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 py-1 shrink-0">
          <button
            onClick={() => onSelectTool("select")}
            className={`px-2.5 py-1 rounded text-xs font-mono flex items-center gap-1 border ${
              state.selectedTool === "select"
                ? "bg-hud-accent text-black border-hud-accent font-bold"
                : "bg-hud-bg border-hud-border text-hud-muted hover:text-hud-text"
            }`}
          >
            <MousePointerClick className="w-3.5 h-3.5" />
            Pilih / Panen
          </button>
          <button
            onClick={() => onSelectTool("demolish")}
            className={`px-2.5 py-1 rounded text-xs font-mono flex items-center gap-1 border ${
              state.selectedTool === "demolish"
                ? "bg-hud-danger text-white border-hud-danger font-bold"
                : "bg-hud-bg border-hud-border text-hud-muted hover:text-hud-text"
            }`}
          >
            <Trash2 className="w-3.5 h-3.5" />
            Bongkar
          </button>
        </div>
      </div>

      <div className="px-3 py-2 flex items-center gap-2 overflow-x-auto">
        {items.map((item) => {
          const isDeed = item.id === "deed_east_plot";
          const owned = isDeed && state.landEastOwned;
          const active = state.selectedTool === item.id;
          const canAfford = state.money >= item.cost;

          return (
            <button
              key={item.id}
              disabled={owned}
              onClick={() => {
                if (isDeed) {
                  onBuyEastPlot();
                } else {
                  onSelectTool(item.id);
                }
              }}
              className={`min-w-[155px] text-left p-2 rounded border transition-colors shrink-0 ${
                owned
                  ? "bg-hud-bg/40 border-hud-border/50 opacity-50 cursor-not-allowed"
                  : active
                  ? "bg-hud-panelAlt border-hud-accent ring-1 ring-hud-accent"
                  : "bg-hud-bg border-hud-border hover:border-hud-muted"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-semibold text-hud-text truncate">
                  {item.name}
                </span>
                {item.wattage ? (
                  <span className="text-[10px] font-mono text-hud-elec shrink-0">
                    {item.wattage}W
                  </span>
                ) : item.mcbCapacity ? (
                  <span className="text-[10px] font-mono text-hud-ok shrink-0">
                    {item.mcbCapacity}VA
                  </span>
                ) : (
                  <Hammer className="w-3 h-3 text-hud-muted/50 shrink-0" />
                )}
              </div>
              <div className="text-[10px] text-hud-muted truncate mt-0.5">
                {item.shortDesc}
              </div>
              <div
                className={`text-[11px] font-mono font-bold mt-1 ${
                  owned
                    ? "text-hud-ok"
                    : canAfford
                    ? "text-hud-accent"
                    : "text-hud-danger"
                }`}
              >
                {owned ? "SUDAH DIMILIKI" : formatRp(item.cost)}
              </div>
            </button>
          );
        })}
      </div>
    </footer>
  );
}
