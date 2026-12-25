import { soundEngine } from "../audio/soundEngine";
import { CATALOG_MAP, formatRp, toolToItemId } from "../data/catalog";
import {
  ConstructionBlueprint,
  GameState,
  MaterialStock,
  MaterialType,
  ToolId,
} from "../types";
import { findPath } from "./pathfinding";
import { triggerDoorThermalSpill } from "./solarAndThermal";
import { recomputeUtilities } from "./utilities";

export const MATERIAL_PRICES: Record<MaterialType, number> = {
  semen: 38000,
  pasir: 22000,
  bata_merah: 15000,
  kabel: 18000,
};

export const MATERIAL_LABELS: Record<MaterialType, string> = {
  semen: "Semen (Sak)",
  pasir: "Pasir (Gerobak)",
  bata_merah: "Bata Merah (Tumpuk)",
  kabel: "Gulungan Kabel",
};

export function getBlueprintMaterials(tool: ToolId): MaterialStock | null {
  switch (tool) {
    case "wall_batako":
    case "wall_bata":
      return { semen: 1, pasir: 1, bata_merah: 2, kabel: 0 };
    case "floor_foundation":
    case "floor_semen":
    case "floor_keramik":
      return { semen: 1, pasir: 1, bata_merah: 0, kabel: 0 };
    case "log_gudang":
      return { semen: 2, pasir: 2, bata_merah: 2, kabel: 0 };
    case "solar_panel":
    case "solar_inverter":
    case "therm_ac":
      return { semen: 0, pasir: 0, bata_merah: 0, kabel: 2 };
    default:
      return null;
  }
}

export function hasRoofedWarehouse(state: GameState): boolean {
  for (let y = 0; y < state.mapHeight; y++) {
    for (let x = 0; x < state.mapWidth; x++) {
      if (state.tiles[y][x].item === "gudang_material") return true;
    }
  }
  return false;
}

export function hasEnoughMaterials(stock: MaterialStock, req: MaterialStock): boolean {
  return (
    stock.semen >= req.semen &&
    stock.pasir >= req.pasir &&
    stock.bata_merah >= req.bata_merah &&
    stock.kabel >= req.kabel
  );
}

export function consumeMaterials(stock: MaterialStock, req: MaterialStock): void {
  stock.semen = Math.max(0, stock.semen - req.semen);
  stock.pasir = Math.max(0, stock.pasir - req.pasir);
  stock.bata_merah = Math.max(0, stock.bata_merah - req.bata_merah);
  stock.kabel = Math.max(0, stock.kabel - req.kabel);
}

export function totalOutdoorStock(stock: MaterialStock): number {
  return stock.semen + stock.pasir + stock.bata_merah + stock.kabel;
}

export function orderMaterials(
  state: GameState,
  basket: MaterialStock
): { ok: boolean; msg: string } {
  const totalCost =
    basket.semen * MATERIAL_PRICES.semen +
    basket.pasir * MATERIAL_PRICES.pasir +
    basket.bata_merah * MATERIAL_PRICES.bata_merah +
    basket.kabel * MATERIAL_PRICES.kabel;
  if (totalCost <= 0) return { ok: false, msg: "Pilih minimal 1 material." };
  if (state.deliveryTruck.active) {
    return { ok: false, msg: "Mobil pikap sedang dalam perjalanan!" };
  }
  if (state.money < totalCost) {
    return { ok: false, msg: `Saldo kurang (${formatRp(totalCost)}).` };
  }
  state.money -= totalCost;
  state.dailyExpense += totalCost;
  state.deliveryTruck = {
    active: true,
    phase: "arriving",
    x: -4,
    y: 21.6,
    cargo: { ...basket },
    unloadTimer: 1.5,
  };
  soundEngine.playTruckHorn();
  return {
    ok: true,
    msg: `Pesanan ${formatRp(totalCost)} diproses! Mobil Pikap meluncur ke depan rumah.`,
  };
}

export function stepPickupTruck(state: GameState, deltaSec: number): void {
  const truck = state.deliveryTruck;
  if (!truck.active) return;

  if (truck.phase === "arriving") {
    truck.x += deltaSec * 6.5;
    if (truck.x >= 15.5) {
      truck.x = 15.5;
      truck.phase = "unloading";
      truck.unloadTimer = 1.6;
      soundEngine.playTruckHorn();
    }
  } else if (truck.phase === "unloading") {
    truck.unloadTimer -= deltaSec;
    if (truck.unloadTimer <= 0) {
      // Unload to outdoor drop-off (or directly into warehouse if no rain + built)
      state.materialsOutdoor.semen += truck.cargo.semen;
      state.materialsOutdoor.pasir += truck.cargo.pasir;
      state.materialsOutdoor.bata_merah += truck.cargo.bata_merah;
      state.materialsOutdoor.kabel += truck.cargo.kabel;
      truck.cargo = { semen: 0, pasir: 0, bata_merah: 0, kabel: 0 };
      truck.phase = "leaving";
      soundEngine.playPlace();
    }
  } else if (truck.phase === "leaving") {
    truck.x += deltaSec * 7.5;
    if (truck.x > state.mapWidth + 5) {
      truck.active = false;
    }
  }
}

export function stepRainCementDamage(state: GameState, deltaHours: number): void {
  if (state.weather !== "hujan") return;
  if (state.materialsOutdoor.semen <= 0) return;
  // Unprotected outdoor cement hardens during rain
  if (Math.random() < deltaHours * 0.45) {
    state.materialsOutdoor.semen -= 1;
    state.semenMembatu += 1;
  }
}

export function createBlueprint(
  state: GameState,
  tx: number,
  ty: number,
  tool: ToolId,
  req: MaterialStock
): { ok: boolean; msg: string } {
  if (state.blueprints.some((b) => b.x === tx && b.y === ty)) {
    return { ok: false, msg: "Sudah ada cetak biru di ubin ini." };
  }
  const cat = CATALOG_MAP[tool];
  if (!cat) return { ok: false, msg: "Alat tidak dikenal." };
  if (state.money < cat.cost) {
    return { ok: false, msg: `Saldo tidak cukup (${formatRp(cat.cost)}).` };
  }
  // Consume from warehouse first if available, else queue waiting for materials
  if (!hasEnoughMaterials(state.materialsWarehouse, req)) {
    return {
      ok: false,
      msg: `Stok gudang kurang! Pesan material di Toko Bangunan 2005.`,
    };
  }
  state.money -= cat.cost;
  state.dailyExpense += cat.cost;
  consumeMaterials(state.materialsWarehouse, req);

  const bp: ConstructionBlueprint = {
    id: `bp_${Date.now()}_${tx}_${ty}`,
    x: tx,
    y: ty,
    tool,
    label: cat.name,
    requiredMaterials: req,
    progress: 0,
    durationSec: 6,
  };
  state.blueprints.push(bp);
  soundEngine.playClick();
  return { ok: true, msg: `Cetak biru ${cat.name} ditambahkan ke antrean.` };
}

export function completeBlueprint(state: GameState, bp: ConstructionBlueprint): void {
  const tile = state.tiles[bp.y]?.[bp.x];
  if (!tile) return;
  switch (bp.tool) {
    case "floor_foundation":
      tile.floor = "foundation";
      tile.crop = null;
      break;
    case "floor_semen":
      tile.floor = "semen_plester";
      tile.hasRoof = true;
      tile.crop = null;
      break;
    case "floor_keramik":
      tile.floor = "keramik_polos";
      tile.hasRoof = true;
      tile.crop = null;
      break;
    case "wall_batako":
      tile.wall = "batako";
      break;
    case "wall_bata":
      tile.wall = "bata_merah";
      break;
    default: {
      const itemId = toolToItemId(bp.tool);
      if (itemId) {
        tile.item = itemId;
        if (itemId === "solar_panel" as never || itemId === "panel_surya" || itemId === "inverter_box" || itemId === "ac_unit") {
          tile.hasWire = true;
        }
      }
      break;
    }
  }
  state.blueprints = state.blueprints.filter((b) => b.id !== bp.id);
  recomputeUtilities(state, false);
  soundEngine.playPlace();
}

export function stepBuilderNpc(state: GameState, deltaMinutes: number, realDeltaSec: number): void {
  const npc = state.builderNpc;
  const hr = state.minuteOfDay / 60;
  const workHours = hr >= 8 && hr < 16;

  if (!npc.hired || !workHours) {
    npc.active = false;
    npc.activityLabel = npc.hired ? "Pulang (08:00-16:00)" : "Siap disewa";
    return;
  }

  npc.active = true;

  // Move along path
  if (npc.path.length > 0) {
    const next = npc.path[0];
    const dx = next.x - npc.x;
    const dy = next.y - npc.y;
    const dist = Math.hypot(dx, dy);
    const step = deltaMinutes * 0.28;
    if (dist <= step) {
      npc.x = next.x;
      npc.y = next.y;
      npc.path.shift();
      const tile = state.tiles[Math.round(npc.y)]?.[Math.round(npc.x)];
      if (tile && tile.wall === "door") {
        triggerDoorThermalSpill(state, tile.x, tile.y);
      }
    } else {
      npc.x += (dx / dist) * step;
      npc.y += (dy / dist) * step;
    }
    return;
  }

  // Haul outdoor materials to warehouse if present
  if (totalOutdoorStock(state.materialsOutdoor) > 0) {
    npc.activityLabel = "Mengangkut material ke gudang";
    state.materialsWarehouse.semen += state.materialsOutdoor.semen;
    state.materialsWarehouse.pasir += state.materialsOutdoor.pasir;
    state.materialsWarehouse.bata_merah += state.materialsOutdoor.bata_merah;
    state.materialsWarehouse.kabel += state.materialsOutdoor.kabel;
    state.materialsOutdoor = { semen: 0, pasir: 0, bata_merah: 0, kabel: 0 };
    soundEngine.playPlace();
    return;
  }

  // Build active blueprint
  if (state.blueprints.length > 0) {
    const bp = state.blueprints[0];
    if (Math.hypot(npc.x - bp.x, npc.y - bp.y) > 1.3) {
      npc.path = findPath(state, npc.x, npc.y, bp.x, bp.y);
      npc.activityLabel = `Menuju cetak biru ${bp.label}`;
      return;
    }
    npc.activityLabel = `Membangun ${bp.label}`;
    bp.progress += (realDeltaSec / bp.durationSec) * 100 * 1.4;
    if (state.tickCount % 25 === 0) soundEngine.playHammer();
    if (bp.progress >= 100) {
      completeBlueprint(state, bp);
    }
    return;
  }

  npc.activityLabel = "Menunggu cetak biru";
}
