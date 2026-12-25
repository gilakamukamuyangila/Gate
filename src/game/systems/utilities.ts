import { ITEM_WATTAGE } from "../data/catalog";
import { GameState, Tile } from "../types";

const DIRS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

function inBounds(state: GameState, x: number, y: number): boolean {
  return x >= 0 && y >= 0 && x < state.mapWidth && y < state.mapHeight;
}

function isConductive(t: Tile): boolean {
  return (
    t.hasWire ||
    t.item === "pln_meter" ||
    t.item === "mcb_450" ||
    t.item === "mcb_900" ||
    t.item === "mcb_1300" ||
    t.item === "wall_switch" ||
    t.item === "light_bulb" ||
    t.item === "power_outlet" ||
    t.item === "water_pump" ||
    t.item === "crt_tv" ||
    t.item === "radio_portable" ||
    t.item === "mini_fridge"
  );
}

function isCleanPipeNode(t: Tile): boolean {
  return (
    t.hasCleanPipe ||
    t.item === "water_well" ||
    t.item === "water_pump" ||
    t.item === "toren_air" ||
    t.item === "bak_mandi" ||
    t.item === "toilet_jongkok"
  );
}

function isWastePipeNode(t: Tile): boolean {
  return (
    t.hasWastePipe ||
    t.item === "septic_tank" ||
    t.item === "bak_mandi" ||
    t.item === "toilet_jongkok" ||
    t.zone === "selokan"
  );
}

export function recomputeUtilities(state: GameState, preserveTrip = true): void {
  const { tiles, mapWidth, mapHeight } = state;

  // Reset tile flags
  const meterTiles: Tile[] = [];
  const mcbTiles: Tile[] = [];
  const wellTiles: Tile[] = [];
  const torenTiles: Tile[] = [];
  const septicTiles: Tile[] = [];
  const fixtureTiles: Tile[] = [];
  const electricDevices: Tile[] = [];

  for (let y = 0; y < mapHeight; y++) {
    for (let x = 0; x < mapWidth; x++) {
      const t = tiles[y][x];
      t.powered = false;
      t.hasWater = false;
      t.waterPressure = "none";
      t.hasDrainage = false;
      t.drainToDitch = false;

      if (t.item === "pln_meter") meterTiles.push(t);
      if (t.item === "mcb_450" || t.item === "mcb_900" || t.item === "mcb_1300") {
        mcbTiles.push(t);
      }
      if (t.item === "water_well") wellTiles.push(t);
      if (t.item === "toren_air") torenTiles.push(t);
      if (t.item === "septic_tank") septicTiles.push(t);
      if (t.item === "bak_mandi" || t.item === "toilet_jongkok") {
        fixtureTiles.push(t);
      }
      if (t.item && ITEM_WATTAGE[t.item] !== undefined) {
        electricDevices.push(t);
      }
    }
  }

  // --- ELECTRICAL NETWORK ---
  let mcbCapacity = 0;
  for (const m of mcbTiles) {
    if (m.item === "mcb_450") mcbCapacity = Math.max(mcbCapacity, 450);
    if (m.item === "mcb_900") mcbCapacity = Math.max(mcbCapacity, 900);
    if (m.item === "mcb_1300") mcbCapacity = Math.max(mcbCapacity, 1300);
  }

  const hasMeter = meterTiles.length > 0;
  const hasMcb = mcbTiles.length > 0;

  // Step 1: BFS from PLN meters along conductive tiles to find reachable MCB and energized grid
  const energized = new Set<string>();
  let mcbConnected = false;

  if (hasMeter) {
    const queue: Tile[] = [...meterTiles];
    const visited = new Set<string>();
    for (const m of meterTiles) visited.add(`${m.x},${m.y}`);

    while (queue.length > 0) {
      const cur = queue.shift()!;
      if (
        cur.item === "mcb_450" ||
        cur.item === "mcb_900" ||
        cur.item === "mcb_1300"
      ) {
        mcbConnected = true;
      }
      energized.add(`${cur.x},${cur.y}`);

      for (const [dx, dy] of DIRS) {
        const nx = cur.x + dx;
        const ny = cur.y + dy;
        if (!inBounds(state, nx, ny)) continue;
        const key = `${nx},${ny}`;
        if (visited.has(key)) continue;
        const nt = tiles[ny][nx];
        if (!isConductive(nt)) continue;
        // Respect off wall switches
        if (nt.item === "wall_switch" && !nt.switchOn) {
          visited.add(key);
          energized.add(key);
          continue;
        }
        visited.add(key);
        queue.push(nt);
      }
    }
  }

  let totalLoad = 0;
  let poweredDevices = 0;
  const activeGrid = hasMeter && hasMcb && mcbConnected;

  if (activeGrid) {
    for (const d of electricDevices) {
      if (energized.has(`${d.x},${d.y}`)) {
        totalLoad += ITEM_WATTAGE[d.item!] ?? 0;
      }
    }
  }

  let tripped = preserveTrip ? state.electrical.mcbTripped : false;
  if (activeGrid && totalLoad > mcbCapacity) {
    tripped = true;
  } else if (activeGrid && totalLoad <= mcbCapacity && !preserveTrip) {
    tripped = false;
  }

  if (activeGrid && !tripped) {
    for (const key of energized) {
      const [xs, ys] = key.split(",");
      tiles[Number(ys)][Number(xs)].powered = true;
    }
    for (const d of electricDevices) {
      if (d.powered) poweredDevices++;
    }
  }

  state.electrical = {
    hasMeter,
    hasMcb,
    mcbCapacity,
    mcbTripped: tripped,
    loadWatt: activeGrid ? totalLoad : 0,
    poweredDevices,
    totalDevices: electricDevices.length,
  };

  // --- PLUMBING: CLEAN WATER NETWORK ---
  // BFS from Wells along clean pipes
  const hasWell = wellTiles.length > 0;
  let hasPump = false;
  let pumpPowered = false;
  const cleanReach = new Set<string>();

  if (hasWell) {
    const queue: Tile[] = [...wellTiles];
    for (const w of wellTiles) cleanReach.add(`${w.x},${w.y}`);

    while (queue.length > 0) {
      const cur = queue.shift()!;
      if (cur.item === "water_pump") {
        hasPump = true;
        if (cur.powered) pumpPowered = true;
      }
      for (const [dx, dy] of DIRS) {
        const nx = cur.x + dx;
        const ny = cur.y + dy;
        if (!inBounds(state, nx, ny)) continue;
        const key = `${nx},${ny}`;
        if (cleanReach.has(key)) continue;
        const nt = tiles[ny][nx];
        if (!isCleanPipeNode(nt)) continue;
        cleanReach.add(key);
        queue.push(nt);
      }
    }
  }

  // Also detect any pump/toren placed anywhere on clean network
  const hasTorenConnected = torenTiles.some((t) => cleanReach.has(`${t.x},${t.y}`));
  const anyPump = (() => {
    for (let y = 0; y < mapHeight; y++) {
      for (let x = 0; x < mapWidth; x++) {
        if (tiles[y][x].item === "water_pump") return true;
      }
    }
    return false;
  })();

  let pressure: "ok" | "low" | "none" = "none";
  if (hasWell && cleanReach.size > wellTiles.length) {
    if (pumpPowered || hasTorenConnected) {
      pressure = "ok";
    } else {
      pressure = "low"; // Gravity/manual draw from well without powered pump
    }
  } else if (hasWell) {
    pressure = "low";
  }

  for (const key of cleanReach) {
    const [xs, ys] = key.split(",");
    const t = tiles[Number(ys)][Number(xs)];
    t.hasWater = pressure !== "none";
    t.waterPressure = pressure;
  }

  // --- PLUMBING: WASTEWATER DRAINAGE NETWORK ---
  // BFS from Septic Tanks AND from rear Selokan (ditch) along waste pipes
  const septicReach = new Set<string>();
  const ditchReach = new Set<string>();

  if (septicTiles.length > 0) {
    const q: Tile[] = [...septicTiles];
    for (const s of septicTiles) septicReach.add(`${s.x},${s.y}`);
    while (q.length > 0) {
      const cur = q.shift()!;
      for (const [dx, dy] of DIRS) {
        const nx = cur.x + dx;
        const ny = cur.y + dy;
        if (!inBounds(state, nx, ny)) continue;
        const key = `${nx},${ny}`;
        if (septicReach.has(key)) continue;
        const nt = tiles[ny][nx];
        if (!isWastePipeNode(nt) || nt.zone === "selokan") continue;
        septicReach.add(key);
        q.push(nt);
      }
    }
  }

  // Ditch edges (tiles adjacent to selokan with waste pipe)
  const ditchSeeds: Tile[] = [];
  for (let y = 0; y < mapHeight; y++) {
    for (let x = 0; x < mapWidth; x++) {
      const t = tiles[y][x];
      if (t.zone === "selokan") {
        ditchSeeds.push(t);
        ditchReach.add(`${x},${y}`);
      }
    }
  }
  const dq: Tile[] = [...ditchSeeds];
  while (dq.length > 0) {
    const cur = dq.shift()!;
    for (const [dx, dy] of DIRS) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      if (!inBounds(state, nx, ny)) continue;
      const key = `${nx},${ny}`;
      if (ditchReach.has(key)) continue;
      const nt = tiles[ny][nx];
      if (!isWastePipeNode(nt)) continue;
      ditchReach.add(key);
      dq.push(nt);
    }
  }

  for (const key of septicReach) {
    const [xs, ys] = key.split(",");
    tiles[Number(ys)][Number(xs)].hasDrainage = true;
  }
  for (const key of ditchReach) {
    const [xs, ys] = key.split(",");
    const t = tiles[Number(ys)][Number(xs)];
    if (t.zone !== "selokan") {
      t.hasDrainage = true;
      t.drainToDitch = true;
    }
  }

  let connectedFixtures = 0;
  let drainedFixtures = 0;
  let dischargesToDitch = false;

  for (const f of fixtureTiles) {
    if (f.hasWater) connectedFixtures++;
    if (f.hasDrainage) drainedFixtures++;
    if (f.drainToDitch) dischargesToDitch = true;
  }

  let status: "OK" | "Tekanan Rendah" | "Mati" = "Mati";
  if (fixtureTiles.length > 0) {
    if (connectedFixtures === fixtureTiles.length && drainedFixtures === fixtureTiles.length) {
      status = pressure === "ok" ? "OK" : "Tekanan Rendah";
    } else if (connectedFixtures > 0) {
      status = "Tekanan Rendah";
    } else {
      status = "Mati";
    }
  } else if (hasWell) {
    status = pressure === "ok" ? "OK" : "Tekanan Rendah";
  }

  state.plumbing = {
    hasWell,
    hasPump: hasPump || anyPump,
    pumpPowered,
    hasToren: torenTiles.length > 0,
    hasSeptic: septicTiles.length > 0,
    status,
    connectedFixtures,
    drainedFixtures,
    dischargesToDitch,
  };
}
