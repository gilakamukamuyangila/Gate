import { CATALOG_MAP, formatRp, toolToItemId } from "../data/catalog";
import { EAST_PLOT } from "../data/worldInit";
import { stepDotAI } from "../systems/dotAI";
import { recomputeUtilities } from "../systems/utilities";
import { GameState, ToolId } from "../types";

const DAYS_ID = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
const MONTHS_ID = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

export function formatGameDate(dayCount: number): string {
  // Day 1 = Senin, 14 Maret 2005
  const d = new Date(2005, 2, 14 + (dayCount - 1));
  const dayName = DAYS_ID[(d.getDay() + 6) % 7];
  const monthName = MONTHS_ID[d.getMonth()];
  return `${dayName}, ${d.getDate()} ${monthName} ${d.getFullYear()}`;
}

export function formatGameClock(minuteOfDay: number): string {
  const m = Math.floor(minuteOfDay) % 1440;
  const hh = String(Math.floor(m / 60)).padStart(2, "0");
  const mm = String(m % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function addInboxMessage(
  state: GameState,
  sender: string,
  subject: string,
  body: string,
  type: "note" | "bill" | "task" | "work" | "system" = "note"
): void {
  state.inbox.unshift({
    id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    dateLabel: formatGameDate(state.dayCount).replace(/^[A-Za-z]+,\s*/, ""),
    sender,
    subject,
    body,
    type,
    read: false,
  });
  if (state.inbox.length > 40) state.inbox.pop();
}

export function evaluateTasks(state: GameState): void {
  const hasTvPowered = (() => {
    let ceramicCount = 0;
    let tvOk = false;
    for (let y = 0; y < state.mapHeight; y++) {
      for (let x = 0; x < state.mapWidth; x++) {
        const t = state.tiles[y][x];
        if (t.floor === "keramik_polos" && (t.zone === "player_plot" || t.zone === "expandable_plot")) {
          ceramicCount++;
        }
        if (t.item === "crt_tv" && t.powered) tvOk = true;
      }
    }
    return { ceramicCount, tvOk };
  })();

  for (const task of state.tasks) {
    if (task.completed) continue;
    let done = false;
    switch (task.id) {
      case "task_check_utilities":
        done =
          state.electrical.hasMeter &&
          state.electrical.hasMcb &&
          !state.electrical.mcbTripped &&
          state.electrical.poweredDevices >= 2;
        break;
      case "task_plumbing_clean":
        done =
          state.plumbing.connectedFixtures >= 2 &&
          state.plumbing.drainedFixtures >= 2;
        break;
      case "task_first_shift":
        done = state.dot.workedToday && !state.shiftPrompt.open;
        break;
      case "task_upgrade_mcb":
        done = state.electrical.mcbCapacity >= 900;
        break;
      case "task_entertainment":
        done = hasTvPowered.tvOk;
        break;
      case "task_expand_house":
        done = hasTvPowered.ceramicCount >= 10;
        task.progressText = `${Math.min(10, hasTvPowered.ceramicCount)}/10 ubin`;
        break;
      case "task_buy_east_plot":
        done = state.landEastOwned;
        break;
    }
    if (done) {
      task.completed = true;
      addInboxMessage(
        state,
        "Buku Catatan Rumah",
        `Tugas selesai: ${task.title}`,
        `Klik tombol Klaim di tab Tugas untuk menerima hadiah ${formatRp(task.reward)}.`,
        "task"
      );
    }
  }
}

export function claimTaskReward(state: GameState, taskId: string): boolean {
  const task = state.tasks.find((t) => t.id === taskId);
  if (!task || !task.completed || task.claimed) return false;
  task.claimed = true;
  state.money += task.reward;
  state.dailyIncome += task.reward;
  return true;
}

export function resetBreaker(state: GameState): { ok: boolean; msg: string } {
  recomputeUtilities(state, false);
  if (state.electrical.loadWatt > state.electrical.mcbCapacity) {
    state.electrical.mcbTripped = true;
    return {
      ok: false,
      msg: `Beban (${state.electrical.loadWatt} W) melebihi kapasitas MCB (${state.electrical.mcbCapacity} W)! Matikan saklar atau upgrade MCB.`,
    };
  }
  state.electrical.mcbTripped = false;
  recomputeUtilities(state, true);
  return { ok: true, msg: "MCB berhasil dihidupkan kembali." };
}

export function purchaseEastLandDeed(state: GameState): { ok: boolean; msg: string } {
  if (state.landEastOwned) return { ok: false, msg: "Tanah Timur sudah menjadi milik Anda." };
  const cost = CATALOG_MAP["deed_east_plot"].cost;
  if (state.money < cost) {
    return { ok: false, msg: `Saldo belum cukup. Butuh ${formatRp(cost)}.` };
  }
  state.money -= cost;
  state.dailyExpense += cost;
  state.landEastOwned = true;
  for (let y = EAST_PLOT.y1; y <= EAST_PLOT.y2; y++) {
    for (let x = EAST_PLOT.x1; x <= EAST_PLOT.x2; x++) {
      const t = state.tiles[y][x];
      if (t.zone === "expandable_plot") {
        t.zone = "player_plot";
        t.floor = "grass";
        if (t.item === "for_sale_sign") t.item = null;
      }
    }
  }
  // Open dividing bamboo fence between starter and east plot
  for (let y = 9; y <= 18; y++) {
    if (state.tiles[y][27].wall === "fence_bambu") {
      state.tiles[y][27].wall = "none";
    }
  }
  addInboxMessage(
    state,
    "Kantor Desa Suka Maju",
    "Akta Jual Beli Tanah Timur Sah",
    `Pembayaran ${formatRp(cost)} lunas. Pagar pembatas dibuka, tanah kosong timur siap dibangun!`,
    "system"
  );
  evaluateTasks(state);
  return { ok: true, msg: "Sertifikat Tanah Timur berhasil dibeli!" };
}

export function applyToolAtTile(
  state: GameState,
  tx: number,
  ty: number,
  tool: ToolId
): { ok: boolean; msg?: string } {
  if (tx < 0 || ty < 0 || tx >= state.mapWidth || ty >= state.mapHeight) {
    return { ok: false };
  }
  const tile = state.tiles[ty][tx];

  // Select tool toggles wall switches or inspects
  if (tool === "select") {
    if (tile.item === "wall_switch") {
      tile.switchOn = !tile.switchOn;
      recomputeUtilities(state, true);
      return {
        ok: true,
        msg: tile.switchOn ? "Saklar dinyalakan." : "Saklar dimatikan.",
      };
    }
    if (tile.item === "mcb_450" || tile.item === "mcb_900" || tile.item === "mcb_1300") {
      if (state.electrical.mcbTripped) {
        return resetBreaker(state);
      }
    }
    return { ok: true };
  }

  if (tool === "deed_east_plot") {
    return purchaseEastLandDeed(state);
  }

  // Only allow building inside player plot (unless expandable is bought)
  if (tile.zone !== "player_plot") {
    if (tile.zone === "expandable_plot") {
      return { ok: false, msg: "Beli Sertifikat Tanah Timur di tab Land Deeds terlebih dahulu." };
    }
    return { ok: false, msg: "Tidak dapat membangun di luar batas tanah Anda." };
  }

  // Demolish
  if (tool === "demolish") {
    let refunded = 0;
    if (tile.item) {
      tile.item = null;
      refunded += 15000;
    } else if (tile.hasWire && state.overlay === "electrical") {
      tile.hasWire = false;
      refunded += 6000;
    } else if ((tile.hasCleanPipe || tile.hasWastePipe) && state.overlay === "plumbing") {
      tile.hasCleanPipe = false;
      tile.hasWastePipe = false;
      refunded += 8000;
    } else if (tile.wall !== "none") {
      tile.wall = "none";
      refunded += 12000;
    } else if (tile.hasWire) {
      tile.hasWire = false;
      refunded += 6000;
    } else if (tile.hasCleanPipe || tile.hasWastePipe) {
      tile.hasCleanPipe = false;
      tile.hasWastePipe = false;
      refunded += 8000;
    } else if (tile.floor !== "grass" && tile.floor !== "dirt") {
      tile.floor = "grass";
      tile.hasRoof = false;
      refunded += 10000;
    }
    if (refunded > 0) {
      state.money += refunded;
      state.dailyIncome += refunded;
      recomputeUtilities(state, false);
      evaluateTasks(state);
      return { ok: true, msg: `Dibongkar (+${formatRp(refunded)})` };
    }
    return { ok: false };
  }

  const catalogItem = CATALOG_MAP[tool];
  if (!catalogItem) return { ok: false };

  // Avoid double-charging if exact same thing already present
  if (tool === "floor_foundation" && tile.floor === "foundation") return { ok: false };
  if (tool === "floor_semen" && tile.floor === "semen_plester") return { ok: false };
  if (tool === "floor_keramik" && tile.floor === "keramik_polos") return { ok: false };
  if (tool === "wall_bilik" && tile.wall === "bilik_bambu") return { ok: false };
  if (tool === "wall_batako" && tile.wall === "batako") return { ok: false };
  if (tool === "wall_bata" && tile.wall === "bata_merah") return { ok: false };
  if (tool === "wall_door" && tile.wall === "door") return { ok: false };
  if (tool === "wall_window" && tile.wall === "window") return { ok: false };
  if (tool === "elec_wire" && tile.hasWire) return { ok: false };
  if (tool === "plumb_pipe_clean" && tile.hasCleanPipe) return { ok: false };
  if (tool === "plumb_pipe_waste" && tile.hasWastePipe) return { ok: false };

  if (state.money < catalogItem.cost) {
    return { ok: false, msg: `Rupiah tidak cukup (${formatRp(catalogItem.cost)}).` };
  }

  // Apply placement
  switch (tool) {
    case "floor_foundation":
      tile.floor = "foundation";
      break;
    case "floor_semen":
      tile.floor = "semen_plester";
      tile.hasRoof = true;
      break;
    case "floor_keramik":
      tile.floor = "keramik_polos";
      tile.hasRoof = true;
      break;
    case "wall_bilik":
      tile.wall = "bilik_bambu";
      break;
    case "wall_batako":
      tile.wall = "batako";
      break;
    case "wall_bata":
      tile.wall = "bata_merah";
      break;
    case "wall_door":
      tile.wall = "door";
      break;
    case "wall_window":
      tile.wall = "window";
      break;
    case "elec_wire":
      tile.hasWire = true;
      break;
    case "plumb_pipe_clean":
      tile.hasCleanPipe = true;
      break;
    case "plumb_pipe_waste":
      tile.hasWastePipe = true;
      break;
    default: {
      const itemId = toolToItemId(tool);
      if (!itemId) return { ok: false };
      if (tile.item === itemId) return { ok: false };
      tile.item = itemId;
      // Automatically place copper wire under electrical appliances/meters/MCB for convenience
      if (
        itemId === "pln_meter" ||
        itemId === "mcb_450" ||
        itemId === "mcb_900" ||
        itemId === "mcb_1300" ||
        itemId === "wall_switch" ||
        itemId === "light_bulb" ||
        itemId === "power_outlet"
      ) {
        tile.hasWire = true;
        tile.switchOn = true;
      }
      break;
    }
  }

  state.money -= catalogItem.cost;
  state.dailyExpense += catalogItem.cost;
  recomputeUtilities(state, false);
  evaluateTasks(state);
  return { ok: true };
}

export function stepSimulation(state: GameState, realDeltaSec: number): void {
  state.tickCount++;
  if (state.speed === 0 || state.shiftPrompt.open) return;

  // Game speed: 1x = 4 game minutes per real second
  const speedMult = state.speed === 1 ? 4 : state.speed === 2 ? 12 : 30;
  const deltaMinutes = Math.min(realDeltaSec, 0.1) * speedMult;

  state.minuteOfDay += deltaMinutes;

  // New day rollover
  if (state.minuteOfDay >= 1440) {
    state.minuteOfDay -= 1440;
    state.dayCount += 1;
    state.dot.workedToday = false;
    state.dailyIncome = 0;
    state.dailyExpense = 0;

    // 2005 Paper utility bill every 3 days
    if (state.dayCount - state.lastBillDay >= 3) {
      state.lastBillDay = state.dayCount;
      const elecBill = Math.max(18000, Math.round(state.electrical.loadWatt * 180));
      const waterBill = state.plumbing.hasPump ? 12000 : 0;
      const totalBill = elecBill + waterBill;
      state.money -= totalBill;
      state.dailyExpense += totalBill;
      addInboxMessage(
        state,
        "PLN & Rekening 2005",
        `Tagihan Utilitas Hari ${state.dayCount}`,
        `Pembayaran rekening kertas otomatis: Listrik ${formatRp(elecBill)}${waterBill > 0 ? ` + Air/Pompa ${formatRp(waterBill)}` : ""} = ${formatRp(totalBill)}.`,
        "bill"
      );
    }
  }

  // Step DOT autonomous AI
  stepDotAI(state, deltaMinutes);

  // Periodically recompute tasks
  if (state.tickCount % 30 === 0) {
    evaluateTasks(state);
  }
}
