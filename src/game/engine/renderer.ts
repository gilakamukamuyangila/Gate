import { CROP_INFO, ITEM_LABELS } from "../data/catalog";
import { EAST_PLOT, PLAYER_PLOT } from "../data/worldInit";
import { GameState, Tile } from "../types";

export const TILE_SIZE = 32;

function drawItemIcon(
  ctx: CanvasRenderingContext2D,
  tile: Tile,
  px: number,
  py: number,
  s: number
) {
  const cx = px + s / 2;
  const cy = py + s / 2;
  const item = tile.item;
  if (!item) return;

  switch (item) {
    case "pln_meter":
      ctx.fillStyle = "#4b5563";
      ctx.fillRect(px + 6, py + 5, s - 12, s - 10);
      ctx.fillStyle = tile.powered ? "#fde047" : "#9ca3af";
      ctx.fillRect(px + 9, py + 8, s - 18, 6);
      ctx.fillStyle = "#111827";
      ctx.font = "bold 7px monospace";
      ctx.textAlign = "center";
      ctx.fillText("PLN", cx, py + 23);
      break;
    case "mcb_450":
    case "mcb_900":
    case "mcb_1300":
      ctx.fillStyle = "#e5e7eb";
      ctx.fillRect(px + 8, py + 6, s - 16, s - 12);
      ctx.fillStyle = tile.powered ? "#22c55e" : "#ef4444";
      ctx.fillRect(px + 12, py + 11, s - 24, 6);
      ctx.fillStyle = "#1f2937";
      ctx.font = "bold 6px monospace";
      ctx.textAlign = "center";
      ctx.fillText(item === "mcb_450" ? "450" : item === "mcb_900" ? "900" : "1.3k", cx, py + 24);
      break;
    case "wall_switch":
      ctx.fillStyle = "#f3f4f6";
      ctx.fillRect(px + 11, py + 9, 10, 14);
      ctx.fillStyle = tile.switchOn ? "#22c55e" : "#6b7280";
      ctx.fillRect(px + 13, tile.switchOn ? py + 11 : py + 16, 6, 5);
      break;
    case "light_bulb":
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fillStyle = tile.powered ? "#fef08a" : "#6b7280";
      ctx.fill();
      ctx.strokeStyle = tile.powered ? "#f59e0b" : "#374151";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      break;
    case "power_outlet":
      ctx.fillStyle = "#e5e7eb";
      ctx.fillRect(px + 10, py + 10, 12, 12);
      ctx.fillStyle = tile.powered ? "#eab308" : "#374151";
      ctx.fillRect(px + 13, py + 14, 2, 4);
      ctx.fillRect(px + 17, py + 14, 2, 4);
      break;
    case "water_well":
      ctx.beginPath();
      ctx.arc(cx, cy, 11, 0, Math.PI * 2);
      ctx.fillStyle = "#6b7280";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fillStyle = "#0ea5e9";
      ctx.fill();
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      ctx.stroke();
      break;
    case "water_pump":
      ctx.fillStyle = "#1d4ed8";
      ctx.fillRect(px + 7, py + 9, s - 14, s - 16);
      ctx.fillStyle = tile.powered ? "#38bdf8" : "#64748b";
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fill();
      break;
    case "toren_air":
      ctx.beginPath();
      ctx.arc(cx, cy, 11, 0, Math.PI * 2);
      ctx.fillStyle = "#ea580c";
      ctx.fill();
      ctx.strokeStyle = "#fdba74";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.font = "bold 6px monospace";
      ctx.textAlign = "center";
      ctx.fillText("500L", cx, cy + 2);
      break;
    case "garden_tap":
      ctx.fillStyle = "#475569";
      ctx.fillRect(px + 10, py + 8, 12, 16);
      ctx.fillStyle = tile.hasWater ? "#38bdf8" : "#94a3b8";
      ctx.beginPath();
      ctx.arc(cx, cy - 2, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0284c7";
      ctx.fillRect(px + 14, py + 15, 4, 8);
      break;
    case "septic_tank":
      ctx.fillStyle = "#52525b";
      ctx.fillRect(px + 4, py + 4, s - 8, s - 8);
      ctx.strokeStyle = "#a1a1aa";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px + 4, py + 4, s - 8, s - 8);
      ctx.fillStyle = "#d4d4d8";
      ctx.font = "bold 6px monospace";
      ctx.textAlign = "center";
      ctx.fillText("SEPT", cx, cy + 2);
      break;
    case "bed_single":
      ctx.fillStyle = "#78350f";
      ctx.fillRect(px + 4, py + 3, s - 8, s - 6);
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(px + 6, py + 5, s - 12, 7);
      ctx.fillStyle = "#3b82f6";
      ctx.fillRect(px + 6, py + 12, s - 12, s - 17);
      break;
    case "bak_mandi":
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(px + 4, py + 4, s - 8, s - 8);
      ctx.fillStyle = tile.hasWater ? "#38bdf8" : "#64748b";
      ctx.fillRect(px + 7, py + 7, s - 14, s - 14);
      break;
    case "toilet_jongkok":
      ctx.fillStyle = "#f1f5f9";
      ctx.fillRect(px + 7, py + 5, s - 14, s - 10);
      ctx.fillStyle = tile.hasDrainage ? "#334155" : "#991b1b";
      ctx.fillRect(px + 12, py + 11, 8, 11);
      break;
    case "stove_kompor":
      ctx.fillStyle = "#374151";
      ctx.fillRect(px + 4, py + 6, s - 8, s - 12);
      ctx.fillStyle = "#9ca3af";
      ctx.beginPath();
      ctx.arc(px + 11, cy, 4, 0, Math.PI * 2);
      ctx.arc(px + 21, cy, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.arc(px + 11, cy, 1.8, 0, Math.PI * 2);
      ctx.fill();
      break;
    case "crt_tv":
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(px + 4, py + 7, s - 8, s - 14);
      ctx.fillStyle = tile.powered ? "#60a5fa" : "#0f172a";
      ctx.fillRect(px + 7, py + 10, s - 14, s - 20);
      break;
    case "radio_portable":
      ctx.fillStyle = "#b91c1c";
      ctx.fillRect(px + 7, py + 10, s - 14, 12);
      ctx.fillStyle = "#1f2937";
      ctx.fillRect(px + 9, py + 13, 6, 6);
      ctx.fillRect(px + 17, py + 13, 6, 6);
      break;
    case "mini_fridge":
      ctx.fillStyle = "#dbeafe";
      ctx.fillRect(px + 7, py + 4, s - 14, s - 8);
      ctx.strokeStyle = tile.powered ? "#2563eb" : "#64748b";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px + 7, py + 4, s - 14, s - 8);
      break;
    case "dining_set":
      ctx.fillStyle = "#92400e";
      ctx.fillRect(px + 6, py + 8, s - 12, s - 16);
      ctx.fillStyle = "#b45309";
      ctx.fillRect(px + 10, py + 3, 12, 4);
      ctx.fillRect(px + 10, py + s - 7, 12, 4);
      break;
    case "panel_surya":
      ctx.fillStyle = "#1e3a8a";
      ctx.fillRect(px + 3, py + 5, s - 6, s - 10);
      ctx.strokeStyle = "#93c5fd";
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 3, py + 5, s - 6, s - 10);
      ctx.beginPath();
      ctx.moveTo(px + 12, py + 5);
      ctx.lineTo(px + 12, py + s - 5);
      ctx.moveTo(px + 20, py + 5);
      ctx.lineTo(px + 20, py + s - 5);
      ctx.moveTo(px + 3, py + s / 2);
      ctx.lineTo(px + s - 3, py + s / 2);
      ctx.stroke();
      break;
    case "bank_aki":
      ctx.fillStyle = "#1f2937";
      ctx.fillRect(px + 5, py + 7, s - 10, s - 14);
      ctx.fillStyle = "#22c55e";
      ctx.fillRect(px + 8, py + 11, s - 16, 4);
      ctx.fillStyle = "#e5e7eb";
      ctx.font = "bold 6px monospace";
      ctx.textAlign = "center";
      ctx.fillText("AKI", cx, py + 23);
      break;
    case "inverter_box":
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(px + 6, py + 4, s - 12, s - 8);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(px + 9, py + 7, s - 18, 7);
      ctx.fillStyle = "#facc15";
      ctx.font = "bold 6px monospace";
      ctx.textAlign = "center";
      ctx.fillText("PLTS", cx, py + 23);
      break;
    case "ac_unit":
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(px + 3, py + 8, s - 6, 13);
      ctx.fillStyle = tile.powered ? "#38bdf8" : "#64748b";
      ctx.fillRect(px + 5, py + 17, s - 10, 3);
      break;
    case "rak_simpan":
      ctx.fillStyle = "#475569";
      ctx.fillRect(px + 4, py + 4, s - 8, s - 8);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(px + 6, py + 8, s - 12, 3);
      ctx.fillRect(px + 6, py + 15, s - 12, 3);
      ctx.fillRect(px + 6, py + 22, s - 12, 3);
      break;
    case "gudang_material":
      ctx.fillStyle = "#78350f";
      ctx.fillRect(px + 2, py + 2, s - 4, s - 4);
      ctx.fillStyle = "#d97706";
      ctx.fillRect(px + 5, py + 5, s - 10, s - 10);
      ctx.fillStyle = "#111827";
      ctx.font = "bold 6px monospace";
      ctx.textAlign = "center";
      ctx.fillText("GDG", cx, cy + 2);
      break;
    case "tarp_storage":
      ctx.fillStyle = "#1d4ed8";
      ctx.fillRect(px + 3, py + 4, s - 6, s - 8);
      ctx.strokeStyle = "#93c5fd";
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 3, py + 4, s - 6, s - 8);
      break;
    case "for_sale_sign":
      ctx.fillStyle = "#78350f";
      ctx.fillRect(cx - 2, cy, 4, 14);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(px - 18, py - 4, s + 36, 18);
      ctx.strokeStyle = "#111827";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px - 18, py - 4, s + 36, 18);
      ctx.fillStyle = "#111827";
      ctx.font = "bold 8px monospace";
      ctx.textAlign = "center";
      ctx.fillText("TANAH DIJUAL", cx, py + 8);
      break;
    default:
      break;
  }
}

function drawCrop(
  ctx: CanvasRenderingContext2D,
  tile: Tile,
  px: number,
  py: number,
  s: number,
  timeSec: number
) {
  const crop = tile.crop;
  if (!crop) return;
  const cx = px + s / 2;
  const cy = py + s / 2;
  const info = CROP_INFO[crop.type];

  if (crop.stage === "benih") {
    ctx.fillStyle = "#a3e635";
    ctx.beginPath();
    ctx.arc(cx - 5, cy, 2.2, 0, Math.PI * 2);
    ctx.arc(cx + 5, cy + 3, 2.2, 0, Math.PI * 2);
    ctx.arc(cx, cy - 4, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.stage === "tumbuh") {
    ctx.fillStyle = "#16a34a";
    ctx.beginPath();
    ctx.ellipse(cx - 4, cy + 1, 5, 3, -0.4, 0, Math.PI * 2);
    ctx.ellipse(cx + 4, cy + 1, 5, 3, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#4ade80";
    ctx.beginPath();
    ctx.arc(cx, cy - 3, 4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // siap_panen with gentle pulsing sparkle
    const pulse = 1 + Math.sin(timeSec * 5) * 0.1;
    ctx.fillStyle = "#15803d";
    ctx.beginPath();
    ctx.arc(cx, cy, 9 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = info.color;
    ctx.beginPath();
    ctx.arc(cx - 3, cy - 2, 3.2, 0, Math.PI * 2);
    ctx.arc(cx + 4, cy + 1, 3.2, 0, Math.PI * 2);
    ctx.arc(cx, cy - 5, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(px + 3, py + 3, s - 6, s - 6);
  }
}

export function renderGameCanvas(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  hoverTile: { x: number; y: number } | null,
  timeSec: number
): void {
  const s = TILE_SIZE;
  const w = state.mapWidth * s;
  const h = state.mapHeight * s;

  ctx.clearRect(0, 0, w, h);

  const hr = state.minuteOfDay / 60;
  // Ambient lighting alpha by time of day
  let nightAlpha = 0;
  let nightColor = "10, 18, 36";
  if (hr >= 19 || hr < 5) {
    nightAlpha = 0.46;
  } else if (hr >= 16.5 && hr < 19) {
    nightAlpha = ((hr - 16.5) / 2.5) * 0.46;
    nightColor = "42, 24, 28"; // warm dusk
  } else if (hr >= 5 && hr < 7) {
    nightAlpha = ((7 - hr) / 2) * 0.35;
    nightColor = "30, 32, 48"; // cool dawn
  }

  // 1. Base Floor / Terrain Layer
  for (let y = 0; y < state.mapHeight; y++) {
    for (let x = 0; x < state.mapWidth; x++) {
      const t = state.tiles[y][x];
      const px = x * s;
      const py = y * s;

      switch (t.floor) {
        case "paddy": {
          const ripple = Math.sin(timeSec * 1.4 + x * 0.45 + y * 0.6) * 8;
          ctx.fillStyle = `rgb(${84 + ripple * 0.5}, ${134 + ripple}, ${58})`;
          ctx.fillRect(px, py, s, s);
          ctx.fillStyle = "rgba(190, 230, 120, 0.22)";
          ctx.fillRect(px + 2, py + ((x + y) % 3) * 8 + Math.sin(timeSec * 2 + x) * 2, s - 4, 2);
          break;
        }
        case "water_ditch": {
          ctx.fillStyle = "#2b6cb0";
          ctx.fillRect(px, py, s, s);
          const flow = (timeSec * 28 + x * 12) % s;
          ctx.fillStyle = "rgba(147, 197, 253, 0.35)";
          ctx.fillRect(px + flow - 8, py + (y % 2 === 0 ? 8 : 20), 12, 2);
          ctx.fillStyle = "#1e40af";
          if (y === 5) ctx.fillRect(px, py, s, 3);
          if (y === 7) ctx.fillRect(px, py + s - 3, s, 3);
          break;
        }
        case "road_asphalt":
          ctx.fillStyle = (x + y) % 2 === 0 ? "#3f444a" : "#3a3f45";
          ctx.fillRect(px, py, s, s);
          if (y === 22 && x % 3 !== 0) {
            ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
            ctx.fillRect(px + 4, py + s / 2 - 1, s - 8, 2);
          }
          if (y === 20) {
            ctx.fillStyle = "#6b7280";
            ctx.fillRect(px, py, s, 2);
          }
          if (y === 24) {
            ctx.fillStyle = "#6b7280";
            ctx.fillRect(px, py + s - 2, s, 2);
          }
          break;
        case "grass":
          ctx.fillStyle = (x + y) % 2 === 0 ? "#5a7c45" : "#567742";
          ctx.fillRect(px, py, s, s);
          break;
        case "dirt":
          ctx.fillStyle = t.zone === "expandable_plot" ? "#7e6e53" : "#8c7456";
          ctx.fillRect(px, py, s, s);
          break;
        case "tilled_soil": {
          const wet =
            t.irrigated ||
            state.weather === "hujan" ||
            (t.crop && t.crop.moisture > 45);
          ctx.fillStyle = wet ? "#4a321f" : "#785334";
          ctx.fillRect(px, py, s, s);
          ctx.fillStyle = wet ? "#3b2616" : "#614126";
          for (let ry = 5; ry < s - 3; ry += 7) {
            ctx.fillRect(px + 2, py + ry, s - 4, 2);
          }
          break;
        }
        case "foundation":
          ctx.fillStyle = "#6b7280";
          ctx.fillRect(px, py, s, s);
          break;
        case "semen_plester":
          ctx.fillStyle = "#94a3b8";
          ctx.fillRect(px, py, s, s);
          break;
        case "keramik_polos":
          ctx.fillStyle = (x + y) % 2 === 0 ? "#e2e8f0" : "#cbd5e1";
          ctx.fillRect(px, py, s, s);
          break;
        case "neighbor_floor":
          ctx.fillStyle = "#a8a29e";
          ctx.fillRect(px, py, s, s);
          break;
        default:
          ctx.fillStyle = "#4b5563";
          ctx.fillRect(px, py, s, s);
      }

      ctx.strokeStyle =
        state.overlay === "normal"
          ? "rgba(0,0,0,0.08)"
          : "rgba(255,255,255,0.08)";
      ctx.lineWidth = 1;
      ctx.strokeRect(px, py, s, s);
    }
  }

  // Plot Boundaries
  ctx.save();
  ctx.strokeStyle = "rgba(229, 160, 13, 0.75)";
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  const plotRight = state.landEastOwned ? EAST_PLOT.x2 : PLAYER_PLOT.x2;
  ctx.strokeRect(
    PLAYER_PLOT.x1 * s,
    PLAYER_PLOT.y1 * s,
    (plotRight - PLAYER_PLOT.x1 + 1) * s,
    (PLAYER_PLOT.y2 - PLAYER_PLOT.y1 + 1) * s
  );
  if (!state.landEastOwned) {
    ctx.strokeStyle = "rgba(250, 204, 21, 0.5)";
    ctx.strokeRect(
      EAST_PLOT.x1 * s,
      EAST_PLOT.y1 * s,
      (EAST_PLOT.x2 - EAST_PLOT.x1 + 1) * s,
      (EAST_PLOT.y2 - EAST_PLOT.y1 + 1) * s
    );
  }
  ctx.restore();

  // Zone Labels
  ctx.fillStyle = "rgba(255,255,255,0.6)";
  ctx.font = "bold 11px monospace";
  ctx.textAlign = "left";
  ctx.fillText("SAWAH", 12, 22);
  ctx.fillText("SELOKAN BESAR", 12, 6 * s + 18);
  ctx.fillText("JALAN DESA", 12, 22 * s + 10);
  ctx.fillText("RUMAH TETANGGA", 12, 9 * s - 4);
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.font = "bold 9px monospace";
  ctx.fillText("HALAMAN SAMPING", 11 * s, 10 * s);
  ctx.fillText("HALAMAN DEPAN", 11 * s + 4, 18 * s + 20);

  // 2. Walls & Doors
  for (let y = 0; y < state.mapHeight; y++) {
    for (let x = 0; x < state.mapWidth; x++) {
      const t = state.tiles[y][x];
      const px = x * s;
      const py = y * s;
      if (t.wall === "none") continue;

      switch (t.wall) {
        case "bilik_bambu":
          ctx.fillStyle = "#a17a48";
          ctx.fillRect(px, py, s, s);
          ctx.strokeStyle = "#71532b";
          ctx.strokeRect(px + 2, py + 2, s - 4, s - 4);
          break;
        case "batako":
          ctx.fillStyle = "#64748b";
          ctx.fillRect(px, py, s, s);
          ctx.strokeStyle = "#334155";
          ctx.strokeRect(px + 1, py + 1, s - 2, s - 2);
          break;
        case "bata_merah":
          ctx.fillStyle = "#b45309";
          ctx.fillRect(px, py, s, s);
          ctx.strokeStyle = "#78350f";
          ctx.strokeRect(px + 1, py + 1, s - 2, s - 2);
          break;
        case "door":
          ctx.fillStyle = "#78350f";
          ctx.fillRect(px + 4, py + 10, s - 8, 12);
          ctx.fillStyle = "#f59e0b";
          ctx.fillRect(px + s - 9, py + 14, 3, 3);
          break;
        case "window":
          ctx.fillStyle = "#334155";
          ctx.fillRect(px, py, s, s);
          ctx.fillStyle = "#7dd3fc";
          ctx.fillRect(px + 4, py + 10, s - 8, 12);
          break;
        case "fence_bambu":
          ctx.fillStyle = "#855e34";
          ctx.fillRect(px + 4, py + 13, s - 8, 6);
          ctx.fillRect(px + 13, py + 4, 6, s - 8);
          break;
        case "neighbor_wall":
          ctx.fillStyle = "#57534e";
          ctx.fillRect(px, py, s, s);
          break;
      }
    }
  }

  // 3. Crops & Items
  for (let y = 0; y < state.mapHeight; y++) {
    for (let x = 0; x < state.mapWidth; x++) {
      const t = state.tiles[y][x];
      if (t.crop) drawCrop(ctx, t, x * s, y * s, s, timeSec);
      if (t.item) drawItemIcon(ctx, t, x * s, y * s, s);
    }
  }

  // 4. Utility Overlays
  if (state.overlay === "electrical") {
    ctx.fillStyle = "rgba(10, 14, 18, 0.55)";
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < state.mapHeight; y++) {
      for (let x = 0; x < state.mapWidth; x++) {
        const t = state.tiles[y][x];
        const px = x * s;
        const py = y * s;
        if (t.hasWire) {
          ctx.strokeStyle = t.powered ? "#facc15" : "#ef4444";
          ctx.lineWidth = 4;
          ctx.beginPath();
          const cx = px + s / 2;
          const cy = py + s / 2;
          ctx.arc(cx, cy, 3, 0, Math.PI * 2);
          ctx.stroke();
          const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
          for (const [dx, dy] of dirs) {
            const nx = x + dx;
            const ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < state.mapWidth && ny < state.mapHeight) {
              const nt = state.tiles[ny][nx];
              if (
                nt.hasWire ||
                nt.item === "pln_meter" ||
                nt.item === "mcb_450" ||
                nt.item === "mcb_900" ||
                nt.item === "mcb_1300" ||
                nt.item === "wall_switch" ||
                nt.item === "light_bulb" ||
                nt.item === "power_outlet" ||
                nt.item === "water_pump" ||
                nt.item === "crt_tv" ||
                nt.item === "radio_portable" ||
                nt.item === "mini_fridge" ||
                nt.item === "ac_unit" ||
                nt.item === "panel_surya" ||
                nt.item === "bank_aki" ||
                nt.item === "inverter_box"
              ) {
                ctx.beginPath();
                ctx.moveTo(cx, cy);
                ctx.lineTo(cx + dx * (s / 2), cy + dy * (s / 2));
                ctx.stroke();
              }
            }
          }
        }
        if (t.item) drawItemIcon(ctx, t, px, py, s);
      }
    }
  } else if (state.overlay === "plumbing") {
    ctx.fillStyle = "rgba(10, 18, 24, 0.55)";
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < state.mapHeight; y++) {
      for (let x = 0; x < state.mapWidth; x++) {
        const t = state.tiles[y][x];
        const px = x * s;
        const py = y * s;
        if (t.irrigated) {
          ctx.fillStyle = "rgba(56, 189, 248, 0.16)";
          ctx.fillRect(px, py, s, s);
        }
        const cx = px + s / 2;
        const cy = py + s / 2;
        const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        if (t.hasCleanPipe) {
          ctx.strokeStyle = t.hasWater ? "#38bdf8" : "#94a3b8";
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(cx - 2, cy - 2, 2.5, 0, Math.PI * 2);
          ctx.stroke();
          for (const [dx, dy] of dirs) {
            const nx = x + dx;
            const ny = y + dy;
            if (
              nx >= 0 && ny >= 0 && nx < state.mapWidth && ny < state.mapHeight &&
              (state.tiles[ny][nx].hasCleanPipe ||
                state.tiles[ny][nx].item === "water_well" ||
                state.tiles[ny][nx].item === "water_pump" ||
                state.tiles[ny][nx].item === "toren_air" ||
                state.tiles[ny][nx].item === "garden_tap" ||
                state.tiles[ny][nx].item === "bak_mandi" ||
                state.tiles[ny][nx].item === "toilet_jongkok")
            ) {
              ctx.beginPath();
              ctx.moveTo(cx - 2, cy - 2);
              ctx.lineTo(cx - 2 + dx * (s / 2), cy - 2 + dy * (s / 2));
              ctx.stroke();
            }
          }
        }
        if (t.hasWastePipe) {
          ctx.strokeStyle = t.hasDrainage ? "#a3e635" : "#f97316";
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(cx + 3, cy + 3, 2.5, 0, Math.PI * 2);
          ctx.stroke();
          for (const [dx, dy] of dirs) {
            const nx = x + dx;
            const ny = y + dy;
            if (
              nx >= 0 && ny >= 0 && nx < state.mapWidth && ny < state.mapHeight &&
              (state.tiles[ny][nx].hasWastePipe ||
                state.tiles[ny][nx].item === "septic_tank" ||
                state.tiles[ny][nx].zone === "selokan" ||
                state.tiles[ny][nx].item === "bak_mandi" ||
                state.tiles[ny][nx].item === "toilet_jongkok")
            ) {
              ctx.beginPath();
              ctx.moveTo(cx + 3, cy + 3);
              ctx.lineTo(cx + 3 + dx * (s / 2), cy + 3 + dy * (s / 2));
              ctx.stroke();
            }
          }
        }
        if (
          t.item === "water_well" ||
          t.item === "water_pump" ||
          t.item === "toren_air" ||
          t.item === "garden_tap" ||
          t.item === "septic_tank" ||
          t.item === "bak_mandi" ||
          t.item === "toilet_jongkok"
        ) {
          drawItemIcon(ctx, t, px, py, s);
        }
      }
    }
  }

  if (state.overlay === "thermal") {
    ctx.fillStyle = "rgba(10, 14, 22, 0.52)";
    ctx.fillRect(0, 0, w, h);
    for (const room of state.rooms) {
      const color =
        room.tempC <= 16
          ? "rgba(56, 189, 248, 0.45)"
          : room.tempC <= 24
          ? "rgba(34, 197, 94, 0.36)"
          : room.tempC <= 29
          ? "rgba(250, 204, 21, 0.34)"
          : "rgba(239, 68, 68, 0.42)";
      ctx.fillStyle = color;
      for (const rt of room.tiles) {
        ctx.fillRect(rt.x * s, rt.y * s, s, s);
      }
      const center = room.tiles[Math.floor(room.tiles.length / 2)];
      if (center) {
        ctx.fillStyle = "#fff";
        ctx.font = "bold 10px monospace";
        ctx.textAlign = "center";
        ctx.fillText(
          `${room.tempC.toFixed(1)}°C`,
          center.x * s + s / 2,
          center.y * s + s / 2 + 4
        );
      }
    }
  }

  // Construction Blueprints (CoC-style progress bars)
  for (const bp of state.blueprints) {
    const px = bp.x * s;
    const py = bp.y * s;
    ctx.fillStyle = "rgba(37, 99, 235, 0.35)";
    ctx.fillRect(px + 2, py + 2, s - 4, s - 4);
    ctx.strokeStyle = "#60a5fa";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(px + 2, py + 2, s - 4, s - 4);
    // Progress bar
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(px + 3, py - 7, s - 6, 5);
    ctx.fillStyle = "#facc15";
    ctx.fillRect(px + 3, py - 7, ((s - 6) * Math.min(100, bp.progress)) / 100, 5);
  }

  // Outdoor delivered crates indicator at front gate
  const outdoorTotal =
    state.materialsOutdoor.semen +
    state.materialsOutdoor.pasir +
    state.materialsOutdoor.bata_merah +
    state.materialsOutdoor.kabel;
  if (outdoorTotal > 0) {
    ctx.fillStyle = "#92400e";
    ctx.fillRect(15 * s + 4, 19 * s + 4, 24, 18);
    ctx.fillStyle = "#fde68a";
    ctx.font = "bold 8px monospace";
    ctx.textAlign = "center";
    ctx.fillText(`${outdoorTotal}`, 15 * s + 16, 19 * s + 16);
  }

  // Animated 2005 Pickup Truck (Mobil Pikap)
  if (state.deliveryTruck.active) {
    const tx = state.deliveryTruck.x * s;
    const ty = state.deliveryTruck.y * s;
    ctx.fillStyle = "#1d4ed8"; // Cabin
    ctx.fillRect(tx + 12, ty - 8, 20, 18);
    ctx.fillStyle = "#bae6fd"; // Windshield
    ctx.fillRect(tx + 22, ty - 5, 8, 8);
    ctx.fillStyle = "#334155"; // Open bed
    ctx.fillRect(tx - 24, ty - 4, 36, 14);
    ctx.fillStyle = "#b45309"; // Cargo crates
    ctx.fillRect(tx - 20, ty - 10, 26, 8);
    ctx.fillStyle = "#0f172a"; // Wheels
    ctx.beginPath();
    ctx.arc(tx - 12, ty + 12, 6, 0, Math.PI * 2);
    ctx.arc(tx + 20, ty + 12, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // NPC Village Builder (Sewa Tukang Harian)
  if (state.builderNpc.active) {
    const bx = state.builderNpc.x * s + s / 2;
    const by = state.builderNpc.y * s + s / 2;
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.ellipse(bx, by + 9, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f97316"; // Safety vest
    ctx.beginPath();
    ctx.arc(bx, by, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#facc15"; // Hard hat
    ctx.beginPath();
    ctx.arc(bx, by - 7, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cold Air Spill Frost/Mist Puffs at AC Room Doors
  for (const puff of state.doorPuffs) {
    const alpha = Math.max(0, 1 - puff.age / puff.maxAge) * 0.55;
    const rad = 8 + (puff.age / puff.maxAge) * 24;
    ctx.fillStyle = `rgba(186, 230, 253, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(puff.x * s + s / 2, puff.y * s + s / 2, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // 5. Roof Visibility Toggle
  if (state.showRoofs && state.overlay === "normal") {
    for (let y = 0; y < state.mapHeight; y++) {
      for (let x = 0; x < state.mapWidth; x++) {
        const t = state.tiles[y][x];
        if (!t.hasRoof) continue;
        const px = x * s;
        const py = y * s;
        ctx.fillStyle = t.neighborRoofColor || "#8c4a32";
        ctx.fillRect(px, py, s, s);
        ctx.fillStyle = "rgba(0,0,0,0.12)";
        ctx.fillRect(px, py + s - 4, s, 4);
      }
    }
  }

  // 6. Motor Bebek
  if (state.dot.bikeVisible) {
    const bx = state.dot.bikeX * s;
    const by = state.dot.bikeY * s;
    ctx.save();
    ctx.translate(bx, by);
    if (state.dot.bikeDir < 0) ctx.scale(-1, 1);
    ctx.fillStyle = "#111827";
    ctx.beginPath();
    ctx.arc(-10, 8, 5, 0, Math.PI * 2);
    ctx.arc(10, 8, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(-9, -1, 18, 7);
    ctx.fillStyle = "#e5e7eb";
    ctx.fillRect(4, -5, 6, 6);
    if (state.dot.activity === "commuting_to_work" || state.dot.activity === "commuting_home") {
      ctx.fillStyle = "#1d4ed8";
      ctx.beginPath();
      ctx.arc(-1, -9, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 7. DOT Protagonist
  if (!state.dot.atWork && state.dot.activity !== "commuting_to_work" && state.dot.activity !== "commuting_home") {
    const dx = state.dot.x * s + s / 2;
    const dy = state.dot.y * s + s / 2;
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.ellipse(dx, dy + 9, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2563eb";
    ctx.beginPath();
    ctx.arc(dx, dy, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#fcd34d";
    ctx.beginPath();
    ctx.arc(dx, dy - 7, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle =
      state.dot.thoughtType === "danger"
        ? "#ef4444"
        : state.dot.thoughtType === "warn"
        ? "#facc15"
        : "#22c55e";
    ctx.beginPath();
    ctx.arc(dx + 7, dy - 12, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // 8. Weather Overcast & Animated Rain
  if (state.overlay === "normal") {
    if (state.weather === "mendung") {
      ctx.fillStyle = "rgba(30, 41, 59, 0.16)";
      ctx.fillRect(0, 0, w, h);
    } else if (state.weather === "hujan") {
      ctx.fillStyle = "rgba(15, 23, 42, 0.24)";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(186, 230, 253, 0.35)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let i = 0; i < 95; i++) {
        const rx = ((i * 97 + timeSec * 190) % (w + 60)) - 30;
        const ry = ((i * 61 + timeSec * 460) % (h + 40)) - 20;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 7, ry + 16);
      }
      ctx.stroke();
    }
  }

  // 9. Smooth Day/Night Ambient Lighting + Warm Radial Light Pools
  if (nightAlpha > 0.01 && state.overlay === "normal") {
    ctx.fillStyle = `rgba(${nightColor}, ${nightAlpha.toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);

    // Warm light pools from powered light bulbs
    for (let y = 0; y < state.mapHeight; y++) {
      for (let x = 0; x < state.mapWidth; x++) {
        const t = state.tiles[y][x];
        if (t.item === "light_bulb" && t.powered) {
          const cx = x * s + s / 2;
          const cy = y * s + s / 2;
          const radius = s * 3.4;
          const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, radius);
          grad.addColorStop(0, "rgba(254, 240, 138, 0.42)");
          grad.addColorStop(0.5, "rgba(251, 191, 36, 0.14)");
          grad.addColorStop(1, "rgba(251, 191, 36, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  // 10. Hover Tile Ghost & Tooltip
  if (hoverTile) {
    const px = hoverTile.x * s;
    const py = hoverTile.y * s;
    ctx.strokeStyle = state.selectedTool === "demolish" ? "#ef4444" : "#facc15";
    ctx.lineWidth = 2;
    ctx.strokeRect(px + 1, py + 1, s - 2, s - 2);

    const t = state.tiles[hoverTile.y]?.[hoverTile.x];
    if (t) {
      let label: string | null = null;
      if (t.item && t.item !== "for_sale_sign") {
        label = ITEM_LABELS[t.item];
      } else if (t.crop) {
        const stageText =
          t.crop.stage === "siap_panen"
            ? "SIAP PANEN"
            : `${Math.round(t.crop.progress)}%`;
        label = `${CROP_INFO[t.crop.type].name} (${stageText} | Air ${Math.round(t.crop.moisture)}%)`;
      }
      if (label) {
        ctx.fillStyle = "rgba(17, 21, 24, 0.9)";
        ctx.fillRect(px - 8, py - 20, label.length * 6.2 + 12, 16);
        ctx.fillStyle = "#f8fafc";
        ctx.font = "10px monospace";
        ctx.textAlign = "left";
        ctx.fillText(label, px - 2, py - 9);
      }
    }
  }
}
