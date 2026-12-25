"use client";

import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Mail,
  ShoppingBag,
  Sprout,
  User,
} from "lucide-react";
import { useState } from "react";
import { CROP_INFO, formatRp, ITEM_LABELS } from "@/game/data/catalog";
import { getTilePowerOffReason } from "@/game/engine/simulation";
import { CropType, GameState } from "@/game/types";

interface RightSidebarProps {
  state: GameState;
  onClaimTask: (taskId: string) => void;
  onPayBill: (billId: string) => void;
  onFulfillOrder: (orderId: string) => void;
}

function NeedBar({ label, value, color }: { label: string; value: number; color: string }) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-[11px] font-mono">
        <span className="text-hud-muted">{label}</span>
        <span className={pct < 30 ? "text-hud-danger font-bold" : "text-hud-text"}>
          {pct}%
        </span>
      </div>
      <div className="h-2 bg-hud-bg border border-hud-border rounded-sm overflow-hidden">
        <div
          className={`h-full transition-all duration-200 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function RightSidebar({
  state,
  onClaimTask,
  onPayBill,
  onFulfillOrder,
}: RightSidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [tab, setTab] = useState<"tasks" | "dot">("tasks");

  if (collapsed) {
    return (
      <aside className="w-9 bg-hud-panel border-l border-hud-border flex flex-col items-center py-2 shrink-0">
        <button
          onClick={() => setCollapsed(false)}
          className="p-1 text-hud-muted hover:text-hud-text"
          title="Buka Sidebar"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </aside>
    );
  }

  const pendingClaims = state.tasks.filter((t) => t.completed && !t.claimed).length;
  const unpaidBills = state.plnBills.filter((b) => !b.paid);
  const activeOrders = state.buyerOrders.filter((o) => !o.completed);
  const cropKeys: CropType[] = ["kangkung", "cabai_rawit", "tomat", "singkong"];

  return (
    <aside className="w-80 bg-hud-panel border-l border-hud-border flex flex-col shrink-0 min-h-0">
      {/* Header Tabs */}
      <div className="flex items-center border-b border-hud-border shrink-0">
        <button
          onClick={() => setTab("tasks")}
          className={`flex-1 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
            tab === "tasks"
              ? "border-hud-accent text-hud-text bg-hud-panelAlt"
              : "border-transparent text-hud-muted hover:text-hud-text"
          }`}
        >
          <ClipboardList className="w-3.5 h-3.5" />
          Tugas &amp; Inbox
          {pendingClaims + unpaidBills.length > 0 && (
            <span className="px-1.5 py-0.2 bg-hud-accent text-black rounded-full text-[10px] font-bold">
              {pendingClaims + unpaidBills.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setTab("dot")}
          className={`flex-1 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
            tab === "dot"
              ? "border-hud-accent text-hud-text bg-hud-panelAlt"
              : "border-transparent text-hud-muted hover:text-hud-text"
          }`}
        >
          <User className="w-3.5 h-3.5" />
          Inspektor DOT
        </button>
        <button
          onClick={() => setCollapsed(true)}
          className="px-2 py-2 text-hud-muted hover:text-hud-text border-l border-hud-border"
          title="Ciutkan Sidebar"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {(() => {
          const sel = state.selectedTilePos;
          const tile = sel ? state.tiles[sel.y]?.[sel.x] : null;
          if (!tile) return null;
          const powerOffReason = getTilePowerOffReason(state, tile);
          const roomTemp =
            typeof tile.roomTempC === "number"
              ? `${tile.roomTempC.toFixed(1)}°C`
              : `${state.outdoorTempC.toFixed(1)}°C (luar)`;
          const cleanWaterLabel = tile.hasWater
            ? tile.waterPressure === "ok"
              ? "Mengalir (OK)"
              : "Tekanan Rendah"
            : "Tidak Ada";
          const wasteLabel = tile.hasDrainage
            ? tile.drainToDitch
              ? "Ke Selokan"
              : "Ke Septic Tank"
            : "Tidak Terhubung";

          return (
            <div className="p-2.5 bg-hud-bg border border-hud-accent/60 rounded space-y-1 text-[11px] font-mono">
              <div className="flex items-center justify-between text-[10px] uppercase text-hud-accent font-bold">
                <span>Inspektor Ubin ({tile.x}, {tile.y})</span>
                {tile.item && <span className="text-hud-text">{ITEM_LABELS[tile.item]}</span>}
              </div>
              <div className="flex justify-between">
                <span className="text-hud-muted">Lantai / Dinding:</span>
                <span>
                  {tile.floor} / {tile.wall}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-hud-muted">Suhu Ruang:</span>
                <span>{roomTemp}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-hud-muted">Listrik:</span>
                <span className={tile.powered ? "text-hud-ok" : "text-hud-danger text-right"}>
                  {tile.powered ? "ON (Berdaya)" : powerOffReason || "Mati"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-hud-muted">Air Bersih:</span>
                <span className={tile.hasWater ? "text-hud-water" : "text-hud-muted"}>
                  {cleanWaterLabel}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-hud-muted">Limbah:</span>
                <span className={tile.hasDrainage ? "text-hud-ok" : "text-hud-muted"}>
                  {wasteLabel}
                </span>
              </div>
            </div>
          );
        })()}
        {tab === "tasks" ? (
          <>
            {/* Unpaid Monthly PLN Bills */}
            {unpaidBills.length > 0 && (
              <section className="space-y-2">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-hud-danger font-mono">
                  Tagihan PLN Belum Lunas
                </h3>
                {unpaidBills.map((bill) => (
                  <div
                    key={bill.id}
                    className="p-2.5 bg-red-950/40 border border-red-700/70 rounded text-xs space-y-1"
                  >
                    <div className="flex justify-between font-mono text-[10px]">
                      <span className="text-red-300 font-bold">{bill.periodLabel}</span>
                      <span className="text-red-200">Jatuh tempo H-{bill.dueDay}</span>
                    </div>
                    <div className="font-mono text-[11px] text-hud-text">
                      {bill.kwhUsed} kWh • Total: {formatRp(bill.totalAmount)}
                    </div>
                    <button
                      onClick={() => onPayBill(bill.id)}
                      className="w-full mt-1 py-1 bg-hud-danger text-white font-bold rounded text-[10px] hover:opacity-90"
                    >
                      BAYAR TAGIHAN PLN
                    </button>
                  </div>
                ))}
              </section>
            )}

            {/* Village Buyer Orders */}
            {activeOrders.length > 0 && (
              <section className="space-y-2">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-hud-ok font-mono flex items-center gap-1.5">
                  <ShoppingBag className="w-3.5 h-3.5" />
                  Pesanan Tengkulak Desa
                </h3>
                {activeOrders.slice(0, 2).map((o) => {
                  const stock = state.pantry[o.crop] ?? 0;
                  const ready = stock >= o.quantity;
                  return (
                    <div
                      key={o.id}
                      className="p-2.5 bg-hud-bg border border-hud-border rounded text-xs space-y-1"
                    >
                      <div className="flex justify-between text-[10px] font-mono">
                        <span className="text-hud-accent font-semibold">{o.buyerName}</span>
                        <span className="text-hud-ok font-bold">{formatRp(o.totalPayout)}</span>
                      </div>
                      <div className="text-[11px] text-hud-text flex justify-between">
                        <span>
                          {o.quantity}× {CROP_INFO[o.crop].name}
                        </span>
                        <span className="font-mono text-[10px] text-hud-muted">
                          Stok: {stock}
                        </span>
                      </div>
                      <button
                        disabled={!ready}
                        onClick={() => onFulfillOrder(o.id)}
                        className={`w-full mt-1 py-1 rounded text-[10px] font-bold ${
                          ready
                            ? "bg-hud-ok text-black hover:brightness-110"
                            : "bg-hud-panelAlt text-hud-muted cursor-not-allowed"
                        }`}
                      >
                        {ready ? "JUAL HASIL PANEN" : "STOK BELUM CUKUP"}
                      </button>
                    </div>
                  );
                })}
              </section>
            )}

            {/* Tasks */}
            <section className="space-y-2">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-hud-muted font-mono">
                Daftar Tugas Renovasi
              </h3>
              <div className="space-y-2">
                {state.tasks.map((t) => (
                  <div
                    key={t.id}
                    className={`p-2.5 rounded border text-xs ${
                      t.claimed
                        ? "bg-hud-bg/50 border-hud-border/50 opacity-60"
                        : t.completed
                        ? "bg-emerald-950/30 border-emerald-600/60"
                        : "bg-hud-bg border-hud-border"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-semibold text-hud-text flex items-center gap-1.5">
                        <CheckCircle2
                          className={`w-3.5 h-3.5 shrink-0 ${
                            t.completed ? "text-hud-ok" : "text-hud-muted/40"
                          }`}
                        />
                        <span>{t.title}</span>
                      </div>
                      <span className="font-mono text-[10px] text-hud-accent shrink-0">
                        {formatRp(t.reward)}
                      </span>
                    </div>
                    <p className="text-[11px] text-hud-muted mt-1 leading-snug">
                      {t.description}
                    </p>
                    <div className="flex items-center justify-between mt-1.5">
                      <span className="text-[10px] font-mono text-hud-muted">
                        {t.progressText || t.category.toUpperCase()}
                      </span>
                      {t.completed && !t.claimed && (
                        <button
                          onClick={() => onClaimTask(t.id)}
                          className="px-2 py-0.5 bg-hud-accent text-black font-bold rounded text-[10px] hover:brightness-110"
                        >
                          KLAIM HADIAH
                        </button>
                      )}
                      {t.claimed && (
                        <span className="text-[10px] font-mono text-hud-ok">SELESAI</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Inbox */}
            <section className="space-y-2">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-hud-muted font-mono flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" />
                Kotak Masuk 2005
              </h3>
              <div className="space-y-2">
                {state.inbox.map((m) => (
                  <div
                    key={m.id}
                    className="p-2.5 bg-hud-bg border border-hud-border rounded text-xs space-y-1"
                  >
                    <div className="flex justify-between items-center text-[10px] font-mono">
                      <span className="text-hud-accent font-semibold">{m.sender}</span>
                      <span className="text-hud-muted">{m.dateLabel}</span>
                    </div>
                    <div className="font-semibold text-hud-text">{m.subject}</div>
                    <p className="text-[11px] text-hud-muted leading-snug">{m.body}</p>
                  </div>
                ))}
              </div>
            </section>
          </>
        ) : (
          <div className="space-y-4">
            <div className="p-3 bg-hud-bg border border-hud-border rounded space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase text-hud-muted">
                  Aktivitas Otonom
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-hud-panelAlt text-hud-text">
                  {state.dot.atWork ? "DI KANTOR POS" : "DI RUMAH"}
                </span>
              </div>
              <div className="text-sm font-semibold text-hud-text">
                {state.dot.activityLabel}
              </div>
              <div
                className={`p-2 rounded border text-[11px] flex items-start gap-2 ${
                  state.dot.thoughtType === "danger"
                    ? "bg-red-950/40 border-red-700/60 text-red-200"
                    : state.dot.thoughtType === "warn"
                    ? "bg-amber-950/40 border-amber-700/60 text-amber-200"
                    : "bg-emerald-950/30 border-emerald-700/40 text-emerald-200"
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{state.dot.thought}</span>
              </div>
            </div>

            <div className="p-3 bg-hud-bg border border-hud-border rounded space-y-2.5">
              <h4 className="text-[11px] font-mono uppercase text-hud-muted font-bold">
                Kebutuhan Hidup DOT
              </h4>
              <NeedBar label="Lapar (Hunger)" value={state.dot.needs.hunger} color="bg-amber-400" />
              <NeedBar label="Energi (Energy)" value={state.dot.needs.energy} color="bg-blue-400" />
              <NeedBar label="Kebersihan (Hygiene)" value={state.dot.needs.hygiene} color="bg-sky-400" />
              <NeedBar label="Buang Air (Bladder)" value={state.dot.needs.bladder} color="bg-emerald-400" />
              <NeedBar label="Mood (Semangat)" value={state.dot.needs.mood} color="bg-violet-400" />
            </div>

            {/* Pantry / Hasil Panen Inventory */}
            <div className="p-3 bg-hud-bg border border-hud-border rounded space-y-1.5 text-[11px] font-mono">
              <h4 className="uppercase text-hud-muted font-bold mb-1 flex items-center gap-1.5">
                <Sprout className="w-3.5 h-3.5 text-hud-ok" />
                Pantry / Hasil Panen
              </h4>
              {cropKeys.map((k) => {
                const count = state.pantry[k] ?? 0;
                const fresh = Math.round(state.pantryFreshness[k] ?? 100);
                return (
                  <div key={k} className="flex justify-between">
                    <span className="text-hud-muted">{CROP_INFO[k].name}:</span>
                    <span className="text-hud-text font-bold">
                      {count} ({fresh}%)
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="p-3 bg-hud-bg border border-hud-border rounded space-y-1.5 text-[11px] font-mono">
              <h4 className="uppercase text-hud-muted font-bold mb-1">
                Diagnostik Rumah &amp; Suhu
              </h4>
              <div className="flex justify-between">
                <span className="text-hud-muted">Suhu Luar Kampung:</span>
                <span>{state.outdoorTempC.toFixed(1)}°C</span>
              </div>
              <div className="flex justify-between">
                <span className="text-hud-muted">Antrean Cetak Biru:</span>
                <span>{state.blueprints.length} proyek</span>
              </div>
              <div className="flex justify-between">
                <span className="text-hud-muted">Tukang Harian:</span>
                <span className={state.builderNpc.hired ? "text-hud-ok" : "text-hud-muted"}>
                  {state.builderNpc.hired ? state.builderNpc.activityLabel : "Tidak disewa"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-hud-muted">Meteran &amp; MCB:</span>
                <span
                  className={
                    state.plnDisconnected || state.electrical.mcbTripped
                      ? "text-hud-danger"
                      : "text-hud-ok"
                  }
                >
                  {state.plnDisconnected
                    ? "PUTUS PLN"
                    : state.electrical.mcbTripped
                    ? "JEGLEK"
                    : `${state.electrical.mcbCapacity} VA`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-hud-muted">Akumulasi Listrik:</span>
                <span>{(state.whAccumulated / 1000).toFixed(2)} kWh</span>
              </div>
              <div className="flex justify-between">
                <span className="text-hud-muted">Sanitasi Air Bersih:</span>
                <span>{state.plumbing.connectedFixtures}/2 titik</span>
              </div>
              <div className="flex justify-between">
                <span className="text-hud-muted">Pipa Air Limbah:</span>
                <span>{state.plumbing.drainedFixtures}/2 titik</span>
              </div>
              {state.plumbing.hasToren && (
                <div className="flex justify-between">
                  <span className="text-hud-muted">Level Toren Air:</span>
                  <span className="text-hud-water">
                    {Math.round(state.plumbing.torenLevel)}%
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-hud-muted">Pembuangan Akhir:</span>
                <span className="text-hud-water">
                  {state.plumbing.hasSeptic
                    ? "Septic Tank"
                    : state.plumbing.dischargesToDitch
                    ? "Selokan Besar"
                    : "Belum ada"}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
