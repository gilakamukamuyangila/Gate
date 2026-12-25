import { GameState, Tile } from "../types";
import { createInitialInbox, createInitialTasks, generateBuyerOrder } from "./tasks";

export const MAP_WIDTH = 42;
export const MAP_HEIGHT = 26;

export const PLAYER_PLOT = { x1: 10, y1: 8, x2: 27, y2: 19 };
export const EAST_PLOT = { x1: 28, y1: 8, x2: 41, y2: 19 };
export const ROAD_Y_START = 20;
export const ROAD_Y_END = 24;
export const DITCH_Y_START = 5;
export const DITCH_Y_END = 7;

function makeTile(x: number, y: number): Tile {
  let zone: Tile["zone"] = "village_grass";
  let floor: Tile["floor"] = "grass";

  if (y <= 4) {
    zone = "sawah";
    floor = "paddy";
  } else if (y >= DITCH_Y_START && y <= DITCH_Y_END) {
    zone = "selokan";
    floor = "water_ditch";
  } else if (y >= ROAD_Y_START && y <= ROAD_Y_END) {
    zone = "road";
    floor = "road_asphalt";
  } else if (y >= 8 && y <= 19) {
    if (x < PLAYER_PLOT.x1) {
      zone = "neighbor_plot";
      floor = "grass";
    } else if (x <= PLAYER_PLOT.x2) {
      zone = "player_plot";
      floor = "grass";
    } else {
      zone = "expandable_plot";
      floor = "dirt";
    }
  } else if (y === 25) {
    zone = "village_grass";
    floor = "grass";
  }

  return {
    x,
    y,
    zone,
    floor,
    wall: "none",
    hasRoof: false,
    hasWire: false,
    hasCleanPipe: false,
    hasWastePipe: false,
    item: null,
    crop: null,
    powered: false,
    hasWater: false,
    waterPressure: "none",
    hasDrainage: false,
    drainToDitch: false,
    switchOn: true,
    irrigated: false,
  };
}

function buildNeighborHouse(
  tiles: Tile[][],
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  roofColor: string
) {
  for (let y = y1; y <= y2; y++) {
    for (let x = x1; x <= x2; x++) {
      const t = tiles[y][x];
      const onEdge = x === x1 || x === x2 || y === y1 || y === y2;
      t.floor = "neighbor_floor";
      t.hasRoof = true;
      t.neighborRoofColor = roofColor;
      if (onEdge) {
        if (y === y2 && x === Math.floor((x1 + x2) / 2)) {
          t.wall = "door";
        } else {
          t.wall = "neighbor_wall";
        }
      }
    }
  }
}

export function createInitialGameState(): GameState {
  const tiles: Tile[][] = [];
  for (let y = 0; y < MAP_HEIGHT; y++) {
    const row: Tile[] = [];
    for (let x = 0; x < MAP_WIDTH; x++) {
      row.push(makeTile(x, y));
    }
    tiles.push(row);
  }

  buildNeighborHouse(tiles, 1, 9, 6, 13, "#7c4a38");
  buildNeighborHouse(tiles, 2, 15, 7, 18, "#5d6d5a");

  for (let y = 8; y <= 19; y++) {
    tiles[y][PLAYER_PLOT.x1].wall = y === 19 ? "none" : "fence_bambu";
    tiles[y][PLAYER_PLOT.x2].wall = y === 19 ? "none" : "fence_bambu";
  }
  for (let x = PLAYER_PLOT.x1; x <= PLAYER_PLOT.x2; x++) {
    if (x === 16 || x === 17) continue;
    tiles[19][x].wall = "fence_bambu";
  }

  tiles[14][34].item = "for_sale_sign";

  // Player starter house at bottom-right corner
  const hx1 = 19;
  const hy1 = 13;
  const hx2 = 26;
  const hy2 = 18;

  for (let y = hy1; y <= hy2; y++) {
    for (let x = hx1; x <= hx2; x++) {
      const t = tiles[y][x];
      const onEdge = x === hx1 || x === hx2 || y === hy1 || y === hy2;
      t.floor = "semen_plester";
      t.hasRoof = true;
      if (onEdge) {
        t.wall = "bilik_bambu";
      }
    }
  }

  tiles[14][23].wall = "bilik_bambu";
  tiles[15][23].wall = "door";
  tiles[15][24].wall = "bilik_bambu";
  tiles[15][25].wall = "bilik_bambu";

  tiles[18][21].wall = "door";
  tiles[18][23].wall = "window";
  tiles[13][21].wall = "window";
  tiles[15][19].wall = "window";
  tiles[16][19].wall = "door";

  for (let x = 16; x <= 21; x++) {
    if (tiles[18][x].floor === "grass") tiles[18][x].floor = "dirt";
  }
  tiles[19][16].floor = "dirt";
  tiles[19][17].floor = "dirt";

  // Starter Electrical setup
  tiles[18][20].item = "pln_meter";
  tiles[17][20].item = "mcb_450";
  tiles[17][21].item = "wall_switch";
  tiles[16][21].item = "light_bulb";
  tiles[14][22].item = "radio_portable";
  const starterWires: Array<[number, number]> = [
    [20, 18], [20, 17], [21, 17], [21, 16], [22, 16], [22, 15], [22, 14],
  ];
  for (const [wx, wy] of starterWires) {
    tiles[wy][wx].hasWire = true;
  }

  // Starter Plumbing setup
  tiles[12][16].item = "water_well";
  tiles[14][25].item = "bak_mandi";
  tiles[14][24].item = "toilet_jongkok";
  tiles[13][24].hasWastePipe = true;

  // Starter modest garden plot in the left side yard
  tiles[12][12].floor = "tilled_soil";
  tiles[12][12].crop = { type: "kangkung", progress: 42, moisture: 65, stage: "tumbuh" };
  tiles[12][13].floor = "tilled_soil";
  tiles[12][13].crop = { type: "cabai_rawit", progress: 15, moisture: 50, stage: "benih" };
  tiles[13][12].floor = "tilled_soil";

  // Starter Furniture
  tiles[14][20].item = "bed_single";
  tiles[17][24].item = "stove_kompor";
  tiles[17][22].item = "dining_set";

  return {
    version: 3,
    mapWidth: MAP_WIDTH,
    mapHeight: MAP_HEIGHT,
    tiles,
    dot: {
      x: 21,
      y: 16,
      targetX: null,
      targetY: null,
      path: [],
      activity: "idle",
      activityLabel: "Memeriksa rumah warisan",
      activityTimer: 0,
      targetItem: null,
      targetCropPos: null,
      needs: {
        hunger: 78,
        energy: 86,
        hygiene: 72,
        bladder: 80,
        mood: 74,
      },
      thought: "Rumah sudah ada listrik, tapi pipa air kamar mandi belum tersambung.",
      thoughtType: "warn",
      atWork: false,
      workedToday: false,
      bikeVisible: true,
      bikeX: 16.5,
      bikeY: 20.6,
      bikeDir: 1,
    },
    money: 850000,
    dayCount: 1,
    minuteOfDay: 7 * 60 + 15,
    speed: 1,
    dailyIncome: 0,
    dailyExpense: 0,
    landEastOwned: false,
    overlay: "normal",
    showRoofs: false,
    selectedTool: "select",
    activeCategory: "structure",
    electrical: {
      hasMeter: true,
      hasMcb: true,
      mcbCapacity: 450,
      mcbTripped: false,
      loadWatt: 35,
      poweredDevices: 2,
      totalDevices: 2,
      disconnectedByPln: false,
    },
    plumbing: {
      hasWell: true,
      hasPump: false,
      pumpPowered: false,
      hasToren: false,
      hasSeptic: false,
      status: "Mati",
      connectedFixtures: 0,
      drainedFixtures: 0,
      dischargesToDitch: false,
      torenLevel: 0,
    },
    tasks: createInitialTasks(),
    inbox: createInitialInbox(),
    shiftPrompt: {
      open: false,
      mode: "choice",
      ordersCompleted: 0,
      ordersFailed: 0,
      earnedManualBonus: 0,
      baseWage: 65000,
    },
    lastBillDay: 1,
    pendingBill: 0,
    saveStatus: "Siap",
    tickCount: 0,
    // Phase 2 state
    weather: "cerah",
    weatherTimerMin: 420,
    pantry: {
      kangkung: 1,
      cabai_rawit: 0,
      tomat: 0,
      singkong: 0,
    },
    buyerOrders: [generateBuyerOrder(1), generateBuyerOrder(2)],
    plnBills: [],
    whAccumulated: 0,
    plnDisconnected: false,
    lastNarrativeEventDay: 1,
    cropsHarvestedTotal: 0,
    // Phase 3 state
    materialsWarehouse: { semen: 4, pasir: 4, bata_merah: 6, kabel: 4 },
    materialsOutdoor: { semen: 0, pasir: 0, bata_merah: 0, kabel: 0 },
    semenMembatu: 0,
    deliveryTruck: {
      active: false,
      phase: "arriving",
      x: -4,
      y: 21.4,
      cargo: { semen: 0, pasir: 0, bata_merah: 0, kabel: 0 },
      unloadTimer: 0,
    },
    blueprints: [],
    builderNpc: {
      hired: false,
      dailyWage: 20000,
      active: false,
      x: 10,
      y: 20,
      path: [],
      activityLabel: "Siap disewa",
      targetBlueprintId: null,
      workedToday: false,
    },
    solar: {
      mode: "hybrid",
      panelCount: 0,
      batteryCount: 0,
      hasInverter: false,
      batteryWh: 0,
      batteryCapWh: 0,
      batteryPct: 0,
      solarOutputW: 0,
      houseLoadW: 0,
      acSpikeW: 0,
      acSpikeTimer: 0,
      netFlowW: 0,
      circuits: { rumah: true, pendingin: true, pompa: true },
      lowBatteryCutoffPct: 20,
      autoShedActive: false,
      pltsBlackout: false,
      manualCircuitOverride: false,
      switchBoxOpen: false,
    },
    rooms: [],
    outdoorTempC: 29,
    doorPuffs: [],
    pantryFreshness: { kangkung: 95, cabai_rawit: 95, tomat: 95, singkong: 98 },
    materialShopOpen: false,
    selectedTilePos: null,
  };
}
