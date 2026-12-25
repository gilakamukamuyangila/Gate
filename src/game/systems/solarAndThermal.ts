import { soundEngine } from "../audio/soundEngine";
import { CropType, GameState, RoomInfo, Tile } from "../types";
import { getEffectiveAcWatt, recomputeUtilities } from "./utilities";

const DIRS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

function isRoomInteriorTile(t: Tile): boolean {
  return (
    (t.floor === "semen_plester" || t.floor === "keramik_polos") &&
    t.wall === "none" &&
    (t.zone === "player_plot" || t.zone === "expandable_plot")
  );
}

function getWallInsulation(wall: Tile["wall"]): number {
  switch (wall) {
    case "bata_merah": return 0.9;
    case "batako": return 0.62;
    case "bilik_bambu": return 0.25;
    case "window": return 0.35;
    case "door": return 0.45;
    default: return 0.0;
  }
}

export function computeOutdoorTempC(state: GameState): number {
  const hr = state.minuteOfDay / 60;
  // Daily sinusoidal curve: coolest ~23C at 04:00, warmest ~33C at 14:00
  const base = 28 + Math.sin(((hr - 8) / 24) * Math.PI * 2) * 5;
  const weatherMod =
    state.weather === "hujan" ? -4.2 : state.weather === "mendung" ? -1.8 : 0.6;
  return Math.round((base + weatherMod) * 10) / 10;
}

export function computeSolarOutputW(state: GameState, panelCount: number): number {
  if (panelCount <= 0) return 0;
  const hr = state.minuteOfDay / 60;
  if (hr < 6 || hr > 18) return 0;
  const curve = Math.sin(((hr - 6) / 12) * Math.PI); // 0..1..0 peaking at noon
  const weatherFactor =
    state.weather === "hujan" ? 0.2 : state.weather === "mendung" ? 0.48 : 1.0;
  return Math.round(panelCount * 380 * curve * weatherFactor);
}

export function stepSolarGrid(state: GameState, deltaHours: number): { plnDrawWh: number } {
  let panelCount = 0;
  let batteryCount = 0;
  let hasInverter = false;
  for (let y = 0; y < state.mapHeight; y++) {
    for (let x = 0; x < state.mapWidth; x++) {
      const item = state.tiles[y][x].item;
      if (item === "panel_surya") panelCount++;
      else if (item === "bank_aki") batteryCount++;
      else if (item === "inverter_box") hasInverter = true;
    }
  }

  const s = state.solar;
  s.panelCount = panelCount;
  s.batteryCount = batteryCount;
  s.hasInverter = hasInverter;
  s.batteryCapWh = batteryCount * 1200;
  if (s.batteryWh > s.batteryCapWh) s.batteryWh = s.batteryCapWh;

  // Decay AC door-spill spike
  if (s.acSpikeTimer > 0) {
    s.acSpikeTimer = Math.max(0, s.acSpikeTimer - deltaHours * 60);
    if (s.acSpikeTimer <= 0) s.acSpikeW = 0;
  }

  s.solarOutputW = hasInverter ? computeSolarOutputW(state, panelCount) : 0;

  // Compute load respecting circuit toggles and AC thermostat cycling
  let houseLoadW = 0;
  for (let y = 0; y < state.mapHeight; y++) {
    for (let x = 0; x < state.mapWidth; x++) {
      const t = state.tiles[y][x];
      if (!t.item) continue;
      const isEnergizedOrPlts = t.powered || (s.mode === "plts" && s.pltsBlackout);
      if (!isEnergizedOrPlts) continue;
      if (t.item === "light_bulb" || t.item === "crt_tv" || t.item === "radio_portable") {
        if (s.circuits.rumah) {
          houseLoadW += t.item === "light_bulb" ? 20 : t.item === "crt_tv" ? 90 : 15;
        }
      } else if (t.item === "ac_unit") {
        if (s.circuits.pendingin) {
          houseLoadW += getEffectiveAcWatt(state, t);
        }
      } else if (t.item === "mini_fridge") {
        if (s.circuits.pendingin) {
          houseLoadW += 110;
        }
      } else if (t.item === "water_pump") {
        if (s.circuits.pompa) houseLoadW += 125;
      }
    }
  }
  s.houseLoadW = houseLoadW + s.acSpikeW;
  s.netFlowW = s.solarOutputW - s.houseLoadW;

  let plnDrawWh = 0;
  const activePlts = hasInverter && (panelCount > 0 || batteryCount > 0);
  const prevBlackout = Boolean(s.pltsBlackout);
  const prevAutoShed = Boolean(s.autoShedActive);
  let nextBlackout = false;

  if (activePlts && s.mode !== "pln") {
    const netWh = s.netFlowW * deltaHours;
    if (netWh >= 0) {
      s.batteryWh = Math.min(s.batteryCapWh, s.batteryWh + netWh);
    } else {
      const neededWh = Math.abs(netWh);
      if (s.batteryWh >= neededWh) {
        s.batteryWh -= neededWh;
      } else {
        const deficitWh = neededWh - s.batteryWh;
        s.batteryWh = 0;
        if (s.mode === "hybrid" && !state.plnDisconnected) {
          plnDrawWh = deficitWh;
        } else if (s.mode === "plts") {
          nextBlackout = s.houseLoadW > 0;
        }
      }
    }
  } else if (s.mode === "plts" && !activePlts) {
    nextBlackout = s.houseLoadW > 0;
  } else if (!state.plnDisconnected && !state.electrical.mcbTripped) {
    plnDrawWh = s.houseLoadW * deltaHours;
  }

  s.pltsBlackout = nextBlackout;
  s.batteryPct = s.batteryCapWh > 0 ? Math.round((s.batteryWh / s.batteryCapWh) * 100) : 0;

  // Low-battery auto-cutoff ONLY when running off-grid (PLTS mode or PLN disconnected)
  const isOffGrid = s.mode === "plts" || state.plnDisconnected;
  if (isOffGrid && activePlts && s.batteryCapWh > 0) {
    if (s.batteryPct <= s.lowBatteryCutoffPct && !s.manualCircuitOverride) {
      if (!s.autoShedActive) {
        s.autoShedActive = true;
        s.circuits.rumah = false;
        s.circuits.pompa = false;
      }
    } else if (
      s.autoShedActive &&
      (s.batteryPct >= s.lowBatteryCutoffPct + 5 || s.solarOutputW >= s.houseLoadW)
    ) {
      s.autoShedActive = false;
      s.manualCircuitOverride = false;
      s.circuits.rumah = true;
      s.circuits.pompa = true;
    } else if (s.batteryPct >= s.lowBatteryCutoffPct + 5) {
      s.manualCircuitOverride = false;
    }
  } else if (s.autoShedActive) {
    // Switching back to hybrid/PLN with grid available releases auto-shed immediately
    s.autoShedActive = false;
    s.manualCircuitOverride = false;
    s.circuits.rumah = true;
    s.circuits.pompa = true;
  }

  if (prevBlackout !== s.pltsBlackout || prevAutoShed !== s.autoShedActive) {
    recomputeUtilities(state, true);
  }

  return { plnDrawWh };
}

export function stepRoomThermodynamics(state: GameState, deltaHours: number): void {
  state.outdoorTempC = computeOutdoorTempC(state);
  const visited = new Set<string>();
  const rooms: RoomInfo[] = [];
  let roomId = 1;

  for (let y = 0; y < state.mapHeight; y++) {
    for (let x = 0; x < state.mapWidth; x++) {
      const t = state.tiles[y][x];
      const key = `${x},${y}`;
      if (visited.has(key) || !isRoomInteriorTile(t)) continue;

      const queue: Tile[] = [t];
      const roomTiles: Array<{ x: number; y: number }> = [];
      visited.add(key);
      let hasAc = false;
      let acPowered = false;
      let hasStove = false;
      let hasRack = false;
      let insSum = 0;
      let insCount = 0;
      let tempSum = 0;

      while (queue.length > 0) {
        const cur = queue.shift()!;
        roomTiles.push({ x: cur.x, y: cur.y });
        tempSum += typeof cur.roomTempC === "number" ? cur.roomTempC : state.outdoorTempC;
        if (cur.item === "ac_unit") {
          hasAc = true;
          if (cur.powered && state.solar.circuits.pendingin) acPowered = true;
        }
        if (cur.item === "stove_kompor") hasStove = true;
        if (cur.item === "rak_simpan") hasRack = true;

        for (const [dx, dy] of DIRS) {
          const nx = cur.x + dx;
          const ny = cur.y + dy;
          if (nx < 0 || ny < 0 || nx >= state.mapWidth || ny >= state.mapHeight) {
            // Open map boundary decays insulation toward 0
            insSum += 0;
            insCount++;
            continue;
          }
          const nt = state.tiles[ny][nx];
          if (nt.wall !== "none") {
            insSum += getWallInsulation(nt.wall);
            insCount++;
            continue;
          }
          const nk = `${nx},${ny}`;
          if (isRoomInteriorTile(nt)) {
            if (!visited.has(nk)) {
              visited.add(nk);
              queue.push(nt);
            }
          } else {
            // Unenclosed edge exposed to exterior decays insulation toward 0
            insSum += 0;
            insCount++;
          }
        }
      }

      const insulation = insCount > 0 ? Math.max(0, Math.min(0.92, insSum / insCount)) : 0;
      const curTemp = tempSum / roomTiles.length;
      const heatOffset = hasStove ? 3.5 : 0;
      const targetTempC = acPowered ? 13 : state.outdoorTempC + heatOffset;
      const leakRate = acPowered ? 0.55 + (1 - insulation) * 0.4 : (1 - insulation) * 0.85 + 0.15;
      const nextTemp = curTemp + (targetTempC - curTemp) * Math.min(1, deltaHours * leakRate);

      for (const rt of roomTiles) {
        state.tiles[rt.y][rt.x].roomTempC = Math.round(nextTemp * 10) / 10;
        state.tiles[rt.y][rt.x].roomId = roomId;
      }

      rooms.push({
        id: roomId,
        tiles: roomTiles,
        tempC: Math.round(nextTemp * 10) / 10,
        targetTempC,
        insulation: Math.round(insulation * 100) / 100,
        hasAc,
        acPowered,
        hasStove,
        hasRack,
      });
      roomId++;
    }
  }

  state.rooms = rooms;

  // Clear roomId/roomTempC for non-interior tiles (e.g. demolished rooms or raw foundation)
  for (let y = 0; y < state.mapHeight; y++) {
    for (let x = 0; x < state.mapWidth; x++) {
      const t = state.tiles[y][x];
      if (!isRoomInteriorTile(t)) {
        t.roomId = undefined;
        t.roomTempC = undefined;
      }
    }
  }

  // Step door thermal puff visuals
  for (let i = state.doorPuffs.length - 1; i >= 0; i--) {
    state.doorPuffs[i].age += deltaHours * 60;
    if (state.doorPuffs[i].age >= state.doorPuffs[i].maxAge) {
      state.doorPuffs.splice(i, 1);
    }
  }
}

export function triggerDoorThermalSpill(state: GameState, doorX: number, doorY: number): void {
  const checked = new Set<number>();
  for (const [dx, dy] of DIRS) {
    const nx = doorX + dx;
    const ny = doorY + dy;
    if (nx < 0 || ny < 0 || nx >= state.mapWidth || ny >= state.mapHeight) continue;
    const nt = state.tiles[ny][nx];
    if (!nt.roomId || checked.has(nt.roomId)) continue;
    checked.add(nt.roomId);
    const room = state.rooms.find((r) => r.id === nt.roomId);
    // Only trigger spike when AC is actively cooling and room temp > 20C
    if (room && room.acPowered && room.tempC > 20) {
      room.tempC = Math.min(state.outdoorTempC, room.tempC + 2.0);
      for (const rt of room.tiles) {
        state.tiles[rt.y][rt.x].roomTempC = room.tempC;
      }
      state.solar.acSpikeW = Math.max(state.solar.acSpikeW, 60);
      state.solar.acSpikeTimer = 10;
      state.doorPuffs.push({ x: doorX, y: doorY, age: 0, maxAge: 28 });
      soundEngine.playThermalHiss();
    }
  }
}

function hasPoweredMiniFridge(state: GameState): boolean {
  for (let y = 0; y < state.mapHeight; y++) {
    for (let x = 0; x < state.mapWidth; x++) {
      const t = state.tiles[y][x];
      if (t.item === "mini_fridge" && t.powered && state.solar.circuits.pendingin) {
        return true;
      }
    }
  }
  return false;
}

export function stepFoodFreshness(state: GameState, deltaHours: number): void {
  let hasColdRack = false;
  for (const r of state.rooms) {
    if (r.hasRack && r.tempC <= 18) {
      hasColdRack = true;
      break;
    }
  }
  const hasFridge = hasPoweredMiniFridge(state);

  // Baseline uncooled: 1.0%/hr; mini_fridge: 60% slower (0.4%/hr); AC cold rack: 85% slower (0.15%/hr)
  const decayPerHour = hasColdRack ? 0.15 : hasFridge ? 0.4 : 1.0;
  const crops: CropType[] = ["kangkung", "cabai_rawit", "tomat", "singkong"];
  for (const c of crops) {
    if ((state.pantry[c] ?? 0) <= 0) {
      state.pantryFreshness[c] = 100;
      continue;
    }
    const mult = c === "singkong" ? 0.5 : c === "kangkung" ? 1.3 : 1.0;
    state.pantryFreshness[c] = Math.max(
      0,
      (state.pantryFreshness[c] ?? 95) - deltaHours * decayPerHour * mult
    );
    if (state.pantryFreshness[c] <= 0) {
      state.pantry[c] = Math.max(0, state.pantry[c] - 1);
      state.pantryFreshness[c] = state.pantry[c] > 0 ? 75 : 100;
    }
  }
}
