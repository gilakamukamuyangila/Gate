import { soundEngine } from "../audio/soundEngine";
import {
  CATALOG_MAP,
  CROP_INFO,
  formatRp,
  getFloorCost,
  getItemCost,
  getWallCost,
  toolToCropType,
  toolToItemId,
} from "../data/catalog";
import { generateBuyerOrder } from "../data/tasks";
import { EAST_PLOT } from "../data/worldInit";
import { stepDotAI } from "../systems/dotAI";
import {
  cancelBlueprint,
  createBlueprint,
  getBlueprintMaterials,
  stepBuilderNpc,
  stepPickupTruck,
  stepRainCementDamage,
} from "../systems/logistics";
import {
  stepFoodFreshness,
  stepRoomThermodynamics,
  stepSolarGrid,
} from "../systems/solarAndThermal";
import { getItemCircuitZone, recomputeUtilities } from "../systems/utilities";
import { GameState, Tile, ToolId, WeatherType } from "../types";

export function getTilePowerOffReason(state: GameState, tile: Tile): string | null {
  if (tile.powered) return null;
  if (state.plnDisconnected && state.solar.mode !== "plts") {
    return "Diputus PLN (Tagihan Menunggak)";
  }
  if (state.solar.mode === "plts" && state.solar.pltsBlackout) {
    return "Baterai PLTS Habis";
  }
  if (state.electrical.mcbTripped) {
    return "MCB Jeglek";
  }
  const zone = getItemCircuitZone(tile.item);
  if (zone && !state.solar.circuits[zone]) {
    return state.solar.autoShedActive ? "Jalur Dimatikan (Auto-Shed)" : "Jalur Dimatikan";
  }
  return "Belum Tersambung Kabel";
}

const DAYS_ID = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
const MONTHS_ID = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

export function formatGameDate(dayCount: number): string {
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
  type: "note" | "bill" | "task" | "work" | "system" | "event" = "note",
  extra?: { billId?: string; offerCost?: number; offerTool?: ToolId }
): void {
  state.inbox.unshift({
    id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    dateLabel: formatGameDate(state.dayCount).replace(/^[A-Za-z]+,\s*/, ""),
    sender,
    subject,
    body,
    type,
    read: false,
    ...extra,
  });
  if (state.inbox.length > 45) state.inbox.pop();
}

export function payPlnBill(state: GameState, billId: string): { ok: boolean; msg: string } {
  const bill = state.plnBills.find((b) => b.id === billId);
  if (!bill || bill.paid) return { ok: false, msg: "Tagihan sudah lunas." };
  if (state.money < bill.totalAmount) {
    return { ok: false, msg: `Saldo tidak cukup (${formatRp(bill.totalAmount)}).` };
  }
  state.money -= bill.totalAmount;
  state.dailyExpense += bill.totalAmount;
  bill.paid = true;
  // Reconnect if all overdue bills paid
  const hasOverdue = state.plnBills.some((b) => !b.paid && state.dayCount > b.dueDay);
  if (!hasOverdue && state.plnDisconnected) {
    state.plnDisconnected = false;
    recomputeUtilities(state, false);
  }
  soundEngine.playClick();
  return { ok: true, msg: `Tagihan ${bill.periodLabel} lunas (${formatRp(bill.totalAmount)}).` };
}

export function fulfillBuyerOrder(state: GameState, orderId: string): { ok: boolean; msg: string } {
  const order = state.buyerOrders.find((o) => o.id === orderId);
  if (!order || order.completed) return { ok: false, msg: "Pesanan sudah selesai." };
  const owned = state.pantry[order.crop] ?? 0;
  if (owned < order.quantity) {
    return {
      ok: false,
      msg: `Butuh ${order.quantity} ${CROP_INFO[order.crop].name}, stok Anda ${owned}.`,
    };
  }
  state.pantry[order.crop] -= order.quantity;
  state.money += order.totalPayout;
  state.dailyIncome += order.totalPayout;
  order.completed = true;
  // Add a fresh replacement order
  state.buyerOrders.push(generateBuyerOrder(state.dayCount + state.buyerOrders.length + 1));
  if (state.buyerOrders.length > 6) {
    state.buyerOrders = state.buyerOrders.filter((o) => !o.completed).slice(0, 4);
  }
  soundEngine.playPlace();
  return {
    ok: true,
    msg: `Terjual ke ${order.buyerName} (+${formatRp(order.totalPayout)})`,
  };
}

export function evaluateTasks(state: GameState): void {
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
      case "task_first_harvest":
        done = state.cropsHarvestedTotal >= 1;
        task.progressText = `${Math.min(1, state.cropsHarvestedTotal)}/1 panen`;
        break;
      case "task_upgrade_mcb":
        done = state.electrical.mcbCapacity >= 900;
        break;
      case "task_entertainment":
        done = tvOk;
        break;
      case "task_expand_house":
        done = ceramicCount >= 10;
        task.progressText = `${Math.min(10, ceramicCount)}/10 ubin`;
        break;
      case "task_buy_east_plot":
        done = state.landEastOwned;
        break;
      case "task_solar_plts":
        done =
          state.solar.panelCount >= 1 &&
          state.solar.batteryCount >= 1 &&
          state.solar.hasInverter;
        break;
      case "task_cold_storage":
        done = state.rooms.some((r) => r.hasAc && r.hasRack);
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
  soundEngine.playClick();
  return true;
}

export function resetBreaker(state: GameState): { ok: boolean; msg: string } {
  if (state.plnDisconnected) {
    return { ok: false, msg: "Meteran diputus PLN. Lunasi tagihan bulanan di Kotak Masuk dulu." };
  }
  recomputeUtilities(state, false);
  if (state.electrical.loadWatt > state.electrical.mcbCapacity) {
    state.electrical.mcbTripped = true;
    soundEngine.playBreakerTrip();
    return {
      ok: false,
      msg: `Beban (${state.electrical.loadWatt} W) melebihi kapasitas MCB (${state.electrical.mcbCapacity} W)!`,
    };
  }
  state.electrical.mcbTripped = false;
  recomputeUtilities(state, true);
  soundEngine.playClick();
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
  for (let y = 9; y <= 18; y++) {
    if (state.tiles[y][27].wall === "fence_bambu") {
      state.tiles[y][27].wall = "none";
    }
  }
  addInboxMessage(
    state,
    "Kantor Desa Suka Maju",
    "Akta Jual Beli Tanah Timur Sah",
    `Pembayaran ${formatRp(cost)} lunas. Pagar pembatas dibuka, tanah kosong timur siap dibangun atau ditanami!`,
    "system"
  );
  soundEngine.playPlace();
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

  // Select tool records selection for Tile Inspector, toggles switches, opens PLTS switch box, resets MCB, or harvests ripe crop manually
  if (tool === "select") {
    state.selectedTilePos = { x: tx, y: ty };
    if (tile.item === "inverter_box") {
      state.solar.switchBoxOpen = true;
      soundEngine.playClick();
      return { ok: true };
    }
    if (tile.crop && tile.crop.stage === "siap_panen") {
      const type = tile.crop.type;
      state.pantry[type] = (state.pantry[type] ?? 0) + 1;
      state.cropsHarvestedTotal += 1;
      tile.crop = null;
      soundEngine.playPlace();
      evaluateTasks(state);
      return { ok: true, msg: `Panen manual: +1 ${CROP_INFO[type].name}` };
    }
    if (tile.item === "wall_switch") {
      tile.switchOn = !tile.switchOn;
      recomputeUtilities(state, true);
      soundEngine.playClick();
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

  if (tile.zone !== "player_plot") {
    if (tile.zone === "expandable_plot") {
      return { ok: false, msg: "Beli Sertifikat Tanah Timur di tab Land Deeds terlebih dahulu." };
    }
    return { ok: false, msg: "Tidak dapat membangun di luar batas tanah Anda." };
  }

  if (tool === "demolish") {
    // Check active blueprint first and cancel/refund cleanly
    const bp = state.blueprints.find((b) => b.x === tx && b.y === ty);
    if (bp) {
      return cancelBlueprint(state, bp);
    }

    let refunded = 0;
    let changed = false;
    const wireRefund = Math.round((CATALOG_MAP["elec_wire"]?.cost ?? 12000) * 0.5);
    const cleanPipeRefund = Math.round((CATALOG_MAP["plumb_pipe_clean"]?.cost ?? 15000) * 0.5);
    const wastePipeRefund = Math.round((CATALOG_MAP["plumb_pipe_waste"]?.cost ?? 15000) * 0.5);

    if (tile.crop) {
      refunded += Math.round((CROP_INFO[tile.crop.type]?.seedCost ?? 0) * 0.5);
      tile.crop = null;
      changed = true;
    } else if (tile.item) {
      if (tile.item === "for_sale_sign" || tile.item === "neighbor_prop") {
        return { ok: false, msg: "Objek peta ini tidak dapat dibongkar." };
      }
      refunded += Math.round(getItemCost(tile.item) * 0.5);
      tile.item = null;
      changed = true;
    } else if (tile.hasWire && state.overlay === "electrical") {
      tile.hasWire = false;
      refunded += wireRefund;
      changed = true;
    } else if ((tile.hasCleanPipe || tile.hasWastePipe) && state.overlay === "plumbing") {
      if (tile.hasCleanPipe) refunded += cleanPipeRefund;
      if (tile.hasWastePipe) refunded += wastePipeRefund;
      tile.hasCleanPipe = false;
      tile.hasWastePipe = false;
      changed = true;
    } else if (tile.wall !== "none") {
      refunded += Math.round(getWallCost(tile.wall) * 0.5);
      tile.wall = "none";
      changed = true;
    } else if (tile.hasWire) {
      tile.hasWire = false;
      refunded += wireRefund;
      changed = true;
    } else if (tile.hasCleanPipe || tile.hasWastePipe) {
      if (tile.hasCleanPipe) refunded += cleanPipeRefund;
      if (tile.hasWastePipe) refunded += wastePipeRefund;
      tile.hasCleanPipe = false;
      tile.hasWastePipe = false;
      changed = true;
    } else if (tile.floor !== "grass" && tile.floor !== "dirt") {
      refunded += Math.round(getFloorCost(tile.floor) * 0.5);
      tile.floor = "grass";
      tile.hasRoof = false;
      changed = true;
    }
    if (changed) {
      if (refunded > 0) {
        state.money += refunded;
        state.dailyIncome += refunded;
      }
      recomputeUtilities(state, true);
      evaluateTasks(state);
      soundEngine.playClick();
      return { ok: true, msg: `Dibongkar (+${formatRp(refunded)})` };
    }
    return { ok: false };
  }

  const catalogItem = CATALOG_MAP[tool];
  if (!catalogItem) return { ok: false };

  // Crop planting requires tilled soil
  const cropType = toolToCropType(tool);
  if (cropType) {
    if (tile.floor !== "tilled_soil") {
      return { ok: false, msg: "Tanam bibit di atas Petak Tanah Garapan." };
    }
    if (tile.crop) {
      return { ok: false, msg: "Petak sudah terisi tanaman." };
    }
    if (state.money < catalogItem.cost) {
      return { ok: false, msg: `Rupiah tidak cukup (${formatRp(catalogItem.cost)}).` };
    }
    tile.crop = {
      type: cropType,
      progress: 0,
      moisture: tile.irrigated || state.weather === "hujan" ? 85 : 55,
      stage: "benih",
    };
    state.money -= catalogItem.cost;
    state.dailyExpense += catalogItem.cost;
    soundEngine.playPlace();
    return { ok: true, msg: `Menanam ${CROP_INFO[cropType].name}` };
  }

  // Avoid double charging
  if (tool === "floor_foundation" && tile.floor === "foundation") return { ok: false };
  if (tool === "floor_semen" && tile.floor === "semen_plester") return { ok: false };
  if (tool === "floor_keramik" && tile.floor === "keramik_polos") return { ok: false };
  if (tool === "garden_soil" && tile.floor === "tilled_soil") return { ok: false };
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

  // Create timed construction blueprint for heavy/structural tools
  const bpMat = getBlueprintMaterials(tool);
  if (bpMat) {
    return createBlueprint(state, tx, ty, tool, bpMat);
  }

  switch (tool) {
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
    case "garden_soil":
      tile.floor = "tilled_soil";
      tile.hasRoof = false;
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
      if (itemId === "garden_tap") {
        tile.hasCleanPipe = true;
      }
      break;
    }
  }

  state.money -= catalogItem.cost;
  state.dailyExpense += catalogItem.cost;
  recomputeUtilities(state, true);
  evaluateTasks(state);
  soundEngine.playPlace();
  return { ok: true };
}

function stepWeatherAndCrops(state: GameState, deltaMinutes: number): void {
  const deltaHours = deltaMinutes / 60;
  // Weather state transitions
  state.weatherTimerMin -= deltaMinutes;
  if (state.weatherTimerMin <= 0) {
    const r = Math.random();
    const next: WeatherType = r < 0.55 ? "cerah" : r < 0.8 ? "mendung" : "hujan";
    state.weather = next;
    state.weatherTimerMin = 240 + Math.floor(Math.random() * 360);
    if (next === "hujan") {
      addInboxMessage(
        state,
        "BMKG / Info Kampung",
        "Hujan Kampung Turun",
        "Hujan membasahi kebun secara alami dan mengisi ulang Toren Air di halaman.",
        "event"
      );
    }
  }

  // Refill toren during rain
  if (state.plumbing.hasToren) {
    if (state.weather === "hujan") {
      state.plumbing.torenLevel = Math.min(100, (state.plumbing.torenLevel ?? 50) + deltaHours * 18);
    } else if (state.plumbing.pumpPowered) {
      state.plumbing.torenLevel = Math.min(100, (state.plumbing.torenLevel ?? 50) + deltaHours * 25);
    } else {
      state.plumbing.torenLevel = Math.max(0, (state.plumbing.torenLevel ?? 50) - deltaHours * 1.2);
    }
  }

  // Daylight factor for crop growth
  const hr = state.minuteOfDay / 60;
  const isDaylight = hr >= 6 && hr <= 18;
  const isRain = state.weather === "hujan";

  for (let y = 0; y < state.mapHeight; y++) {
    for (let x = 0; x < state.mapWidth; x++) {
      const t = state.tiles[y][x];
      if (!t.crop) continue;
      const info = CROP_INFO[t.crop.type];

      if (t.irrigated || isRain) {
        t.crop.moisture = Math.min(100, t.crop.moisture + deltaHours * 28);
      } else {
        t.crop.moisture = Math.max(0, t.crop.moisture - deltaHours * info.waterDrainPerHour);
      }

      if (t.crop.stage !== "siap_panen" && t.crop.moisture > 15) {
        const sunMult = isDaylight ? 1.0 : 0.35;
        const wetMult = t.crop.moisture > 40 ? 1.0 : 0.55;
        t.crop.progress = Math.min(
          100,
          t.crop.progress + deltaHours * info.growthPerHour * sunMult * wetMult
        );
        if (t.crop.progress >= 100) t.crop.stage = "siap_panen";
        else if (t.crop.progress >= 35) t.crop.stage = "tumbuh";
      }
    }
  }
}

function triggerNarrativeEvent(state: GameState): void {
  const pool = [
    {
      sender: "Bu RT 03",
      subject: "Arisan & Kabar Jalan Desa",
      body: "Bulan ini kas kampung dipakai untuk menambal aspal jalan desa dekat pos ronda. Semoga arus paket makin lancar!",
    },
    {
      sender: "Pak Maman (Tetangga Barat)",
      subject: "Tawaran TV Tabung Bekas",
      body: "Ada tetangga pindah kota yang menjual TV tabung 21 inci mulus. Kalau belum punya, segera beli di tab Furniture ya.",
    },
    {
      sender: "Mang Ujang (Pasar)",
      subject: "Harga Cabai Rawit Naik!",
      body: "Permintaan cabai rawit dan tomat segar lagi bagus di pasar kecamatan. Cek daftar Pesanan Tengkulak di sidebar kanan.",
    },
  ];
  const pick = pool[state.dayCount % pool.length];
  addInboxMessage(state, pick.sender, pick.subject, pick.body, "event");
}

export function stepSimulation(state: GameState, realDeltaSec: number): void {
  state.tickCount++;
  if (state.speed === 0 || state.shiftPrompt.open) return;

  const speedMult = state.speed === 1 ? 4 : state.speed === 2 ? 12 : 30;
  const deltaMinutes = Math.min(realDeltaSec, 0.1) * speedMult;
  const deltaHours = deltaMinutes / 60;

  state.minuteOfDay += deltaMinutes;

  // Step DIY Solar grid & only bill PLN for net grid deficit Wh
  const { plnDrawWh } = stepSolarGrid(state, deltaHours);
  if (plnDrawWh > 0) {
    state.whAccumulated += plnDrawWh;
  }

  // Day rollover
  if (state.minuteOfDay >= 1440) {
    state.minuteOfDay -= 1440;
    state.dayCount += 1;
    state.dot.workedToday = false;
    state.dailyIncome = 0;
    state.dailyExpense = 0;

    // Daily village builder wage only when worked on a blueprint or haul task
    const builderHadWork =
      Boolean(state.builderNpc.workedToday) ||
      state.blueprints.length > 0 ||
      state.materialsOutdoor.semen +
        state.materialsOutdoor.pasir +
        state.materialsOutdoor.bata_merah +
        state.materialsOutdoor.kabel >
        0;
    if (state.builderNpc.hired && builderHadWork) {
      if (state.money >= state.builderNpc.dailyWage) {
        state.money -= state.builderNpc.dailyWage;
        state.dailyExpense += state.builderNpc.dailyWage;
      } else {
        state.builderNpc.hired = false;
        addInboxMessage(
          state,
          "Tukang Harian Desa",
          "Kontrak Tukang Dihentikan Sementara",
          "Saldo tidak cukup untuk upah harian tukang. Anda bisa menyewa kembali lewat Toko Bangunan 2005.",
          "note"
        );
      }
    }
    state.builderNpc.workedToday = false;

    // Periodic 2005 narrative events every 4 days
    if (state.dayCount - state.lastNarrativeEventDay >= 4) {
      state.lastNarrativeEventDay = state.dayCount;
      triggerNarrativeEvent(state);
    }

    // Monthly itemized 2005 PLN Electricity Bill (every 30 in-game days)
    if (state.dayCount - state.lastBillDay >= 30) {
      state.lastBillDay = state.dayCount;
      const kwh = Math.max(0, Math.round(state.whAccumulated / 1000));
      const tariffBase =
        state.electrical.hasMeter && !state.plnDisconnected
          ? state.electrical.mcbCapacity >= 900
            ? 22000
            : 12000
          : 0;
      const usageCost = kwh * 550;
      const totalAmount = tariffBase + usageCost;
      state.whAccumulated = 0;
      const billMonth = Math.max(1, Math.floor((state.dayCount - 1) / 30));
      if (totalAmount > 0) {
        const billId = `pln_bill_${state.dayCount}`;
        state.plnBills.unshift({
          id: billId,
          periodLabel: `Bulan ke-${billMonth}`,
          issuedDay: state.dayCount,
          dueDay: state.dayCount + 7,
          kwhUsed: kwh,
          tariffBase,
          usageCost,
          totalAmount,
          paid: false,
          overdueNotified: false,
        });
        addInboxMessage(
          state,
          "PLN Ranting Kecamatan",
          `Tagihan Listrik PLN 2005 (${formatRp(totalAmount)})`,
          `Pemakaian: ${kwh} kWh × Rp 550 = ${formatRp(usageCost)} + Abodemen ${formatRp(tariffBase)}. Jatuh tempo hari ke-${state.dayCount + 7}.`,
          "bill",
          { billId }
        );
      } else {
        addInboxMessage(
          state,
          "PLN Ranting Kecamatan",
          "Tagihan PLN Bulan Ini: Rp 0 (Mandiri PLTS)",
          "Selamat! Sistem PLTS rakitan mandiri Anda menutupi seluruh kebutuhan listrik bulan ini.",
          "event"
        );
      }
    }

    // Check overdue PLN bills
    for (const bill of state.plnBills) {
      if (!bill.paid && state.dayCount > bill.dueDay) {
        state.plnDisconnected = true;
        recomputeUtilities(state, true);
        if (!bill.overdueNotified) {
          bill.overdueNotified = true;
          addInboxMessage(
            state,
            "PLN Ranting Kecamatan",
            "PERINGATAN: Meteran Diputus Sementara",
            `Tagihan ${bill.periodLabel} melewati jatuh tempo. Lunasi di Kotak Masuk agar listrik kembali menyala.`,
            "bill",
            { billId: bill.id }
          );
        }
      }
    }
  }

  // Step weather, crops, logistics, room thermodynamics, food freshness, builder NPC, DOT AI
  stepWeatherAndCrops(state, deltaMinutes);
  stepPickupTruck(state, realDeltaSec);
  stepRainCementDamage(state, deltaHours);
  stepRoomThermodynamics(state, deltaHours);
  stepFoodFreshness(state, deltaHours);
  stepBuilderNpc(state, deltaMinutes, realDeltaSec);
  stepDotAI(state, deltaMinutes);

  const hr = state.minuteOfDay / 60;
  const isNight = hr >= 19 || hr < 5;
  if (state.weather === "hujan" || isNight) {
    soundEngine.playAmbientPulse(state.weather === "hujan", isNight);
  }

  if (state.tickCount % 30 === 0) {
    evaluateTasks(state);
  }
}
