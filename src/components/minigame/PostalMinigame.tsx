"use client";

import { useEffect, useRef, useState } from "react";
import { Box, CheckCircle2, Clock, PackageCheck, Scissors, Stamp, Zap } from "lucide-react";
import { soundEngine } from "@/game/audio/soundEngine";
import { DEST_CODES, generateParcelOrder } from "@/game/data/parcels";
import { formatRp } from "@/game/data/catalog";
import { BoxSize, PaddingType, ParcelOrder, ShiftPromptState } from "@/game/types";

interface PostalMinigameProps {
  prompt: ShiftPromptState;
  onStartManual: () => void;
  onAutoShift: () => void;
  onFinishManual: (completed: number, failed: number, bonus: number) => void;
}

const BOX_SIZES: BoxSize[] = ["Kecil", "Sedang", "Besar"];
const PADDING_TYPES: PaddingType[] = [
  "Tidak Perlu",
  "Koran Bekas",
  "Kardus Lipat",
  "Ganda (Koran + Kardus)",
];

export function PostalMinigame({
  prompt,
  onStartManual,
  onAutoShift,
  onFinishManual,
}: PostalMinigameProps) {
  const [orderIndex, setOrderIndex] = useState(1);
  const [order, setOrder] = useState<ParcelOrder>(() => generateParcelOrder(1));
  const [selectedBox, setSelectedBox] = useState<BoxSize | null>(null);
  const [selectedPadding, setSelectedPadding] = useState<PaddingType | null>(null);
  const [taped, setTaped] = useState(false);
  const [selectedDest, setSelectedDest] = useState<string | null>(null);
  const [stamped, setStamped] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(65);
  const [orderTimeLeft, setOrderTimeLeft] = useState(30);
  const [completed, setCompleted] = useState(0);
  const [failed, setFailed] = useState(0);
  const [bonusEarned, setBonusEarned] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  const onFinishRef = useRef(onFinishManual);
  const statsRef = useRef({ completed: 0, failed: 0, bonusEarned: 0 });
  const orderIdxRef = useRef(1);

  useEffect(() => {
    onFinishRef.current = onFinishManual;
  }, [onFinishManual]);

  useEffect(() => {
    statsRef.current = { completed, failed, bonusEarned };
  }, [completed, failed, bonusEarned]);

  useEffect(() => {
    orderIdxRef.current = orderIndex;
  }, [orderIndex]);

  useEffect(() => {
    if (prompt.open && prompt.mode === "minigame") {
      const first = generateParcelOrder(1);
      setOrderIndex(1);
      setOrder(first);
      setOrderTimeLeft(first.timeLimitSec);
      setSelectedBox(null);
      setSelectedPadding(null);
      setTaped(false);
      setSelectedDest(null);
      setStamped(false);
      setSecondsLeft(65);
      setCompleted(0);
      setFailed(0);
      setBonusEarned(0);
      setFeedback(null);
    }
  }, [prompt.open, prompt.mode]);

  useEffect(() => {
    if (!prompt.open || prompt.mode !== "minigame") return;
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          window.clearInterval(timer);
          const { completed: c, failed: f, bonusEarned: b } = statsRef.current;
          onFinishRef.current(c, f, b);
          return 0;
        }
        return s - 1;
      });
      setOrderTimeLeft((ot) => {
        if (ot <= 1) {
          const nextIdx = orderIdxRef.current + 1;
          const nextOrder = generateParcelOrder(nextIdx);
          setFailed((f) => f + 1);
          setFeedback("Waktu paket habis! Paket berikutnya dimulai.");
          setOrderIndex(nextIdx);
          setOrder(nextOrder);
          setSelectedBox(null);
          setSelectedPadding(null);
          setTaped(false);
          setSelectedDest(null);
          setStamped(false);
          return nextOrder.timeLimitSec;
        }
        return ot - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [prompt.open, prompt.mode]);

  if (!prompt.open) return null;

  if (prompt.mode === "choice") {
    return (
      <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-hud-panel border border-hud-border rounded shadow-2xl p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-hud-border pb-3">
            <PackageCheck className="w-5 h-5 text-hud-accent" />
            <div>
              <h2 className="font-bold text-sm text-hud-text font-mono uppercase">
                Tiba di Kantor Pos Paket 2005
              </h2>
              <p className="text-xs text-hud-muted">
                Shift kerja pukul 08:00 – 16:00 dimulai.
              </p>
            </div>
          </div>

          <p className="text-xs text-hud-text leading-relaxed">
            Gaji pokok hari ini sebesar{" "}
            <span className="font-mono font-bold text-hud-ok">
              {formatRp(prompt.baseWage)}
            </span>
            . Kerjakan pengepakan paket (termasuk <strong>Paket Kilat</strong>)
            secara manual untuk bonus gaji besar!
          </p>

          <div className="grid grid-cols-1 gap-2.5">
            <button
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playClick();
                onStartManual();
              }}
              className="w-full py-2.5 px-3 bg-hud-accent text-black font-bold text-xs rounded hover:brightness-110 transition"
            >
              Kerjakan Shift (Manual - Bonus Gaji)
            </button>
            <button
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playClick();
                onAutoShift();
              }}
              className="w-full py-2.5 px-3 bg-hud-bg border border-hud-border text-hud-text font-semibold text-xs rounded hover:bg-hud-panelAlt transition"
            >
              Simulasi Otomatis (Gaji Standar)
            </button>
          </div>
        </div>
      </div>
    );
  }

  const dispatchParcel = () => {
    const boxOk = selectedBox === order.requiredBox;
    const padOk = selectedPadding === order.requiredPadding;
    const destOk = selectedDest === order.destCode;
    const ready = taped && stamped;

    if (!ready) {
      setFeedback("Lakban kardus dan tempel Prangko/Resi terlebih dahulu!");
      return;
    }

    const nextIdx = orderIndex + 1;
    if (boxOk && padOk && destOk) {
      soundEngine.playStampThud();
      const speedBonus = orderTimeLeft >= Math.ceil(order.timeLimitSec * 0.5) ? 4000 : 0;
      const totalBonus = order.wageBonus + speedBonus;
      setCompleted((c) => c + 1);
      setBonusEarned((b) => b + totalBonus);
      setFeedback(
        `AKURAT! Resi ${order.resiCode} terkirim (+${formatRp(totalBonus)}${
          speedBonus > 0 ? " incl. bonus cepat" : ""
        })`
      );
    } else {
      setFailed((f) => f + 1);
      const reasons: string[] = [];
      if (!boxOk) reasons.push(`kardus harus ${order.requiredBox}`);
      if (!padOk) reasons.push(`pelindung harus ${order.requiredPadding}`);
      if (!destOk) reasons.push(`tujuan harus ${order.destCode}`);
      setFeedback(`Kurang tepat: ${reasons.join(", ")}.`);
    }

    const nextOrder = generateParcelOrder(nextIdx);
    setOrderIndex(nextIdx);
    setOrder(nextOrder);
    setOrderTimeLeft(nextOrder.timeLimitSec);
    setSelectedBox(null);
    setSelectedPadding(null);
    setTaped(false);
    setSelectedDest(null);
    setStamped(false);
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-3xl bg-hud-panel border border-hud-border rounded shadow-2xl overflow-hidden">
        <div className="px-4 py-3 bg-hud-bg border-b border-hud-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Box className="w-4 h-4 text-hud-accent" />
            <span className="font-mono font-bold text-xs uppercase text-hud-text">
              Pos Paket 2005 — Meja Pengepakan &amp; Resi Karbon
            </span>
          </div>
          <div className="flex items-center gap-4 font-mono text-xs">
            <span className="text-hud-ok">Terkirim: {completed}</span>
            <span className="text-hud-danger">Salah: {failed}</span>
            <span className="text-hud-accent">Bonus: {formatRp(bonusEarned)}</span>
            <span
              className={`px-2 py-0.5 rounded border flex items-center gap-1 ${
                orderTimeLeft <= 6
                  ? "border-hud-danger text-hud-danger font-bold"
                  : "border-amber-600/60 text-amber-300"
              }`}
              title="Batas waktu paket ini"
            >
              Paket: {orderTimeLeft}s
            </span>
            <span
              className={`px-2 py-0.5 rounded border flex items-center gap-1 ${
                secondsLeft <= 15
                  ? "border-hud-danger text-hud-danger font-bold"
                  : "border-hud-border text-hud-text"
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              {secondsLeft}s
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4">
          <div
            className={`md:col-span-5 p-4 rounded border-2 font-mono text-xs space-y-2.5 shadow-inner ${
              order.isExpress
                ? "bg-[#fff3d6] text-[#1f2937] border-[#d97706]"
                : "bg-[#f4eedc] text-[#1f2937] border-[#b8ab8c]"
            }`}
          >
            <div className="border-b-2 border-dashed border-[#9b8e70] pb-2 flex justify-between items-center">
              <span className="font-bold text-sm">
                {order.isExpress ? "RESI KILAT (EXP)" : "RESI KARBON POS"}
              </span>
              {order.isExpress ? (
                <span className="text-[10px] bg-amber-600 text-white px-1.5 py-0.5 font-bold flex items-center gap-0.5">
                  <Zap className="w-2.5 h-2.5" />
                  KILAT
                </span>
              ) : (
                <span className="text-[10px] bg-[#1f2937] text-[#f4eedc] px-1.5 py-0.5">
                  TAHUN 2005
                </span>
              )}
            </div>
            <div>
              <div className="text-[10px] text-gray-600">NO. RESI</div>
              <div className="font-bold text-sm tracking-wide">{order.resiCode}</div>
            </div>
            <div>
              <div className="text-[10px] text-gray-600">ISI PAKET</div>
              <div className="font-bold">{order.itemName}</div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <div className="text-[10px] text-gray-600">BERAT</div>
                <div className="font-bold">{order.weightKg.toFixed(1)} kg</div>
              </div>
              <div>
                <div className="text-[10px] text-gray-600">KONDISI</div>
                <div
                  className={`font-bold ${
                    order.fragile ? "text-red-700" : "text-emerald-700"
                  }`}
                >
                  {order.fragile ? "PECAH BELAH!" : "NORMAL"}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 border-t border-dashed border-[#9b8e70] pt-2">
              <div>
                <div className="text-[10px] text-gray-600">TUJUAN</div>
                <div className="font-bold text-sm text-blue-900">
                  {order.destCode} ({order.destCity})
                </div>
              </div>
              <div>
                <div className="text-[10px] text-gray-600">BONUS</div>
                <div className="font-bold text-emerald-800">{formatRp(order.wageBonus)}</div>
              </div>
            </div>
            <div className="text-[10px] text-gray-700 pt-1">
              Panduan: {order.requiredBox} • {order.requiredPadding}
            </div>
          </div>

          <div className="md:col-span-7 space-y-3 text-xs">
            <div>
              <div className="text-[11px] font-mono text-hud-muted mb-1">
                1. Pilih Ukuran Kardus
              </div>
              <div className="grid grid-cols-3 gap-2">
                {BOX_SIZES.map((b) => (
                  <button
                    key={b}
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedBox(b);
                    }}
                    className={`py-2 rounded border font-semibold ${
                      selectedBox === b
                        ? "bg-hud-accent text-black border-hud-accent"
                        : "bg-hud-bg border-hud-border text-hud-text hover:border-hud-muted"
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-mono text-hud-muted mb-1">
                2. Pilih Pelindung (Ganda untuk Paket Kilat Pecah Belah)
              </div>
              <div className="grid grid-cols-2 gap-2">
                {PADDING_TYPES.map((p) => (
                  <button
                    key={p}
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedPadding(p);
                    }}
                    className={`py-1.5 px-2 rounded border font-semibold text-[11px] ${
                      selectedPadding === p
                        ? "bg-hud-accent text-black border-hud-accent"
                        : "bg-hud-bg border-hud-border text-hud-text hover:border-hud-muted"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-mono text-hud-muted mb-1">
                3. Tempel Kode Resi Tujuan
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {DEST_CODES.map((d) => (
                  <button
                    key={d.code}
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedDest(d.code);
                    }}
                    className={`py-1.5 rounded border font-mono text-[11px] ${
                      selectedDest === d.code
                        ? "bg-sky-400 text-black border-sky-400 font-bold"
                        : "bg-hud-bg border-hud-border text-hud-text hover:border-hud-muted"
                    }`}
                  >
                    {d.code}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={() => {
                  soundEngine.playTapeTear();
                  setTaped((v) => !v);
                }}
                className={`py-2 rounded border font-semibold flex items-center justify-center gap-1.5 ${
                  taped
                    ? "bg-emerald-600/30 border-emerald-500 text-emerald-200"
                    : "bg-hud-bg border-hud-border text-hud-text hover:border-hud-muted"
                }`}
              >
                <Scissors className="w-3.5 h-3.5" />
                {taped ? "Sudah Dilakban" : "Segel Lakban"}
              </button>
              <button
                onClick={() => {
                  soundEngine.playStampThud();
                  setStamped((v) => !v);
                }}
                className={`py-2 rounded border font-semibold flex items-center justify-center gap-1.5 ${
                  stamped
                    ? "bg-emerald-600/30 border-emerald-500 text-emerald-200"
                    : "bg-hud-bg border-hud-border text-hud-text hover:border-hud-muted"
                }`}
              >
                <Stamp className="w-3.5 h-3.5" />
                {stamped ? "Prangko Tertempel" : "Tempel Prangko"}
              </button>
            </div>

            {feedback && (
              <div className="px-2.5 py-1.5 rounded bg-hud-bg border border-hud-border text-[11px] font-mono text-hud-accent">
                {feedback}
              </div>
            )}

            <div className="flex gap-2 pt-1">
              <button
                onClick={dispatchParcel}
                className="flex-1 py-2.5 bg-hud-ok text-black font-bold rounded flex items-center justify-center gap-1.5 hover:brightness-110"
              >
                <CheckCircle2 className="w-4 h-4" />
                Kirim Paket
              </button>
              <button
                onClick={() => onFinishManual(completed, failed, bonusEarned)}
                className="px-3 py-2.5 bg-hud-bg border border-hud-border text-hud-muted hover:text-hud-text rounded font-semibold"
              >
                Selesai Shift
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
