import { soundEngine } from "../audio/soundEngine";
import { CROP_INFO } from "../data/catalog";
import { CropType, GameState, ItemId, Tile } from "../types";
import { findPath } from "./pathfinding";

function findItemTile(state: GameState, itemId: ItemId): Tile | null {
  let best: Tile | null = null;
  let bestDist = Infinity;
  for (let y = 0; y < state.mapHeight; y++) {
    for (let x = 0; x < state.mapWidth; x++) {
      const t = state.tiles[y][x];
      if (t.item === itemId) {
        const d = Math.hypot(t.x - state.dot.x, t.y - state.dot.y);
        if (d < bestDist) {
          bestDist = d;
          best = t;
        }
      }
    }
  }
  return best;
}

function findRipeCropTile(state: GameState): Tile | null {
  let best: Tile | null = null;
  let bestDist = Infinity;
  for (let y = 0; y < state.mapHeight; y++) {
    for (let x = 0; x < state.mapWidth; x++) {
      const t = state.tiles[y][x];
      if (t.crop && t.crop.stage === "siap_panen") {
        const d = Math.hypot(t.x - state.dot.x, t.y - state.dot.y);
        if (d < bestDist) {
          bestDist = d;
          best = t;
        }
      }
    }
  }
  return best;
}

function findDryCropTile(state: GameState): Tile | null {
  if (!state.plumbing.hasWell) return null;
  let best: Tile | null = null;
  let bestDist = Infinity;
  for (let y = 0; y < state.mapHeight; y++) {
    for (let x = 0; x < state.mapWidth; x++) {
      const t = state.tiles[y][x];
      if (t.crop && !t.irrigated && t.crop.moisture < 35 && t.crop.stage !== "siap_panen") {
        const d = Math.hypot(t.x - state.dot.x, t.y - state.dot.y);
        if (d < bestDist) {
          bestDist = d;
          best = t;
        }
      }
    }
  }
  return best;
}

function getAvailablePantryCrop(state: GameState): CropType | null {
  const order: CropType[] = ["singkong", "tomat", "kangkung", "cabai_rawit"];
  for (const c of order) {
    if ((state.pantry[c] ?? 0) > 0) return c;
  }
  return null;
}

function clamp(v: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, v));
}

export function stepDotAI(state: GameState, deltaMinutes: number): void {
  const { dot } = state;

  if (!dot.atWork && dot.activity !== "sleeping") {
    dot.needs.hunger = clamp(dot.needs.hunger - deltaMinutes * 0.055);
    dot.needs.energy = clamp(dot.needs.energy - deltaMinutes * 0.045);
    dot.needs.hygiene = clamp(dot.needs.hygiene - deltaMinutes * 0.035);
    dot.needs.bladder = clamp(dot.needs.bladder - deltaMinutes * 0.06);
    const moodTarget =
      (dot.needs.hunger + dot.needs.energy + dot.needs.hygiene + dot.needs.bladder) / 4;
    dot.needs.mood = clamp(dot.needs.mood + (moodTarget - dot.needs.mood) * deltaMinutes * 0.02);
  }

  // Motorbike commute to work
  if (dot.activity === "commuting_to_work") {
    dot.bikeVisible = true;
    dot.bikeDir = 1;
    dot.bikeX += deltaMinutes * 0.65;
    dot.activityLabel = "Berangkat kerja naik motor bebek";
    dot.thought = "OTW Pos Paket 2005...";
    dot.thoughtType = "ok";
    if (dot.bikeX >= state.mapWidth + 2) {
      dot.bikeVisible = false;
      dot.atWork = true;
      dot.activity = "working";
      dot.activityLabel = "Bekerja di Pos Paket 2005";
      if (!state.shiftPrompt.open) {
        state.shiftPrompt = {
          open: true,
          mode: "choice",
          ordersCompleted: 0,
          ordersFailed: 0,
          earnedManualBonus: 0,
          baseWage: 65000,
        };
      }
    }
    return;
  }

  // Motorbike commute home
  if (dot.activity === "commuting_home") {
    dot.bikeVisible = true;
    dot.bikeDir = -1;
    dot.bikeX -= deltaMinutes * 0.65;
    dot.activityLabel = "Pulang kerja naik motor bebek";
    dot.thought = "Akhirnya pulang ke rumah.";
    dot.thoughtType = "ok";
    if (dot.bikeX <= 16.5) {
      dot.bikeX = 16.5;
      dot.bikeDir = 1;
      dot.atWork = false;
      dot.x = 16;
      dot.y = 19;
      dot.activity = "idle";
      dot.activityLabel = "Baru tiba di halaman";
    }
    return;
  }

  if (dot.atWork) {
    dot.activityLabel = "Shift di Pos Paket 2005 (08:00 - 16:00)";
    if (state.minuteOfDay >= 16 * 60 && !state.shiftPrompt.open) {
      dot.activity = "commuting_home";
      dot.bikeX = state.mapWidth + 1;
      dot.bikeY = 20.6;
      dot.bikeVisible = true;
      soundEngine.playMotorbike();
    }
    return;
  }

  // Trigger work commute at 08:00
  if (
    state.minuteOfDay >= 8 * 60 &&
    state.minuteOfDay < 15 * 60 &&
    !dot.workedToday &&
    !dot.atWork
  ) {
    dot.workedToday = true;
    dot.path = [];
    dot.activity = "commuting_to_work";
    dot.bikeX = 16.5;
    dot.bikeY = 20.6;
    dot.bikeVisible = true;
    dot.activityLabel = "Menyalakan motor bebek menuju Pos Paket";
    soundEngine.playMotorbike();
    return;
  }

  // Utility warning thoughts
  if (state.plnDisconnected) {
    dot.thought = "Listrik diputus PLN! Lunasi tagihan di Kotak Masuk.";
    dot.thoughtType = "danger";
  } else if (state.electrical.mcbTripped) {
    dot.thought = "Listrik jeglek! Reset atau upgrade MCB dulu.";
    dot.thoughtType = "danger";
  } else if (state.plumbing.status === "Mati") {
    dot.thought = "Air sumur belum tersambung ke kamar mandi!";
    dot.thoughtType = "warn";
  } else if (dot.thoughtType === "danger" || dot.thoughtType === "warn") {
    if (dot.needs.mood > 55) {
      dot.thought = "Rumah terasa nyaman untuk ditinggali.";
      dot.thoughtType = "ok";
    }
  }

  // Follow walking path
  if (dot.path.length > 0) {
    const next = dot.path[0];
    const dx = next.x - dot.x;
    const dy = next.y - dot.y;
    const dist = Math.hypot(dx, dy);
    const step = deltaMinutes * 0.25;
    if (dist <= step) {
      dot.x = next.x;
      dot.y = next.y;
      dot.path.shift();
    } else {
      dot.x += (dx / dist) * step;
      dot.y += (dy / dist) * step;
    }
    return;
  }

  // Complete ongoing timed activity
  if (dot.activityTimer > 0) {
    dot.activityTimer = Math.max(0, dot.activityTimer - deltaMinutes);
    switch (dot.activity) {
      case "sleeping":
        dot.needs.energy = clamp(dot.needs.energy + deltaMinutes * 0.22);
        dot.activityLabel = "Tidur di kasur kayu";
        break;
      case "eating":
        dot.needs.hunger = clamp(dot.needs.hunger + deltaMinutes * 1.1);
        dot.needs.mood = clamp(dot.needs.mood + deltaMinutes * 0.2);
        dot.activityLabel = "Makan di rumah";
        break;
      case "cooking":
        dot.needs.hunger = clamp(dot.needs.hunger + deltaMinutes * 1.5);
        dot.needs.mood = clamp(dot.needs.mood + deltaMinutes * 0.4);
        dot.activityLabel = "Memasak hasil kebun sendiri";
        break;
      case "bathing":
        dot.needs.hygiene = clamp(dot.needs.hygiene + deltaMinutes * 1.2);
        dot.needs.mood = clamp(dot.needs.mood + deltaMinutes * 0.25);
        dot.activityLabel = "Mandi di kamar mandi";
        break;
      case "toilet":
        dot.needs.bladder = clamp(dot.needs.bladder + deltaMinutes * 2.2);
        dot.activityLabel = "Buang air di WC jongkok";
        break;
      case "watching_tv":
        dot.needs.mood = clamp(dot.needs.mood + deltaMinutes * 0.7);
        dot.activityLabel = "Menonton TV Tabung 2005";
        break;
      case "listening_radio":
        dot.needs.mood = clamp(dot.needs.mood + deltaMinutes * 0.45);
        dot.activityLabel = "Mendengarkan radio kaset";
        break;
      case "watering_crop":
        dot.activityLabel = "Menyiram kebun dengan gembor";
        break;
      case "harvesting_crop":
        dot.activityLabel = "Memanen sayur segar";
        break;
      default:
        break;
    }

    if (dot.activityTimer <= 0) {
      // Apply end-of-action crop effects
      if (dot.activity === "watering_crop" && dot.targetCropPos) {
        const ct = state.tiles[dot.targetCropPos.y]?.[dot.targetCropPos.x];
        if (ct && ct.crop) {
          ct.crop.moisture = 100;
          dot.thought = `Sudah menyiram ${CROP_INFO[ct.crop.type].name}!`;
          dot.thoughtType = "ok";
        }
        dot.targetCropPos = null;
      } else if (dot.activity === "harvesting_crop" && dot.targetCropPos) {
        const ct = state.tiles[dot.targetCropPos.y]?.[dot.targetCropPos.x];
        if (ct && ct.crop && ct.crop.stage === "siap_panen") {
          const type = ct.crop.type;
          state.pantry[type] = (state.pantry[type] ?? 0) + 1;
          state.cropsHarvestedTotal += 1;
          ct.crop = null;
          dot.thought = `Panen ${CROP_INFO[type].name} masuk ke dapur!`;
          dot.thoughtType = "ok";
          soundEngine.playPlace();
        }
        dot.targetCropPos = null;
      }
      dot.activity = "idle";
      dot.targetItem = null;
    }
    return;
  }

  const isNight = state.minuteOfDay >= 21 * 60 + 30 || state.minuteOfDay < 5 * 60 + 30;

  const tryGoTo = (
    itemId: ItemId,
    activity: typeof dot.activity,
    label: string,
    duration: number,
    requirePower = false,
    requireWater = false
  ): boolean => {
    const t = findItemTile(state, itemId);
    if (!t) return false;
    if (requirePower && !t.powered) {
      dot.thought = state.plnDisconnected
        ? "Listrik diputus PLN! Lunasi tagihan bulanan."
        : state.electrical.mcbTripped
        ? "Listrik jeglek! Tidak bisa menyalakan alat."
        : "Alat belum tersambung kabel listrik!";
      dot.thoughtType = "danger";
      return false;
    }
    if (requireWater && (!t.hasWater || !t.hasDrainage)) {
      dot.thought = !t.hasWater
        ? "Air bersih belum sampai ke kamar mandi!"
        : "Pipa limbah belum tersambung ke septic/selokan!";
      dot.thoughtType = "warn";
      return false;
    }
    const p = findPath(state, dot.x, dot.y, t.x, t.y);
    if (p.length === 0 && (Math.round(dot.x) !== t.x || Math.round(dot.y) !== t.y)) {
      dot.thought = `Tidak ada jalan menuju ${label}.`;
      dot.thoughtType = "warn";
      return false;
    }
    dot.path = p;
    dot.activity = activity;
    dot.activityLabel = label;
    dot.activityTimer = duration;
    dot.targetItem = itemId;
    return true;
  };

  if (dot.needs.bladder < 35) {
    if (tryGoTo("toilet_jongkok", "toilet", "Menuju WC jongkok", 20, false, true)) return;
  }
  if (dot.needs.hygiene < 40) {
    if (tryGoTo("bak_mandi", "bathing", "Mandi di kamar mandi", 30, false, true)) return;
  }
  if (dot.needs.hunger < 45) {
    // Prioritize cooking harvested crops at the stove for free!
    const crop = getAvailablePantryCrop(state);
    if (crop) {
      const stove = findItemTile(state, "stove_kompor");
      if (stove && tryGoTo("stove_kompor", "cooking", `Masak ${CROP_INFO[crop].name} gratis`, 28)) {
        state.pantry[crop] = Math.max(0, state.pantry[crop] - 1);
        dot.thought = `Memasak ${CROP_INFO[crop].name} dari hasil kebun sendiri.`;
        dot.thoughtType = "ok";
        return;
      }
    }
    if (
      tryGoTo("dining_set", "eating", "Makan di meja makan", 30) ||
      tryGoTo("stove_kompor", "eating", "Masak & makan", 35)
    ) {
      return;
    }
  }
  if (isNight || dot.needs.energy < 25) {
    if (tryGoTo("bed_single", "sleeping", "Istirahat di kasur", isNight ? 180 : 90)) return;
  }

  // Autonomous gardening during daylight
  if (!isNight) {
    const ripe = findRipeCropTile(state);
    if (ripe && ripe.crop) {
      const p = findPath(state, dot.x, dot.y, ripe.x, ripe.y);
      if (p.length > 0 || (Math.round(dot.x) === ripe.x && Math.round(dot.y) === ripe.y)) {
        dot.path = p;
        dot.activity = "harvesting_crop";
        dot.activityLabel = `Memanen ${CROP_INFO[ripe.crop.type].name}`;
        dot.activityTimer = 14;
        dot.targetCropPos = { x: ripe.x, y: ripe.y };
        return;
      }
    }
    if (state.weather !== "hujan") {
      const dry = findDryCropTile(state);
      if (dry && dry.crop) {
        const p = findPath(state, dot.x, dot.y, dry.x, dry.y);
        if (p.length > 0 || (Math.round(dot.x) === dry.x && Math.round(dot.y) === dry.y)) {
          dot.path = p;
          dot.activity = "watering_crop";
          dot.activityLabel = `Menyiram ${CROP_INFO[dry.crop.type].name}`;
          dot.activityTimer = 14;
          dot.targetCropPos = { x: dry.x, y: dry.y };
          return;
        }
      }
    }
  }

  if (dot.needs.mood < 75) {
    if (
      tryGoTo("crt_tv", "watching_tv", "Menonton TV Tabung 2005", 45, true) ||
      tryGoTo("radio_portable", "listening_radio", "Mendengarkan radio", 40, true)
    ) {
      return;
    }
  }

  dot.activity = "idle";
  dot.activityLabel = "Santai di rumah";
}
