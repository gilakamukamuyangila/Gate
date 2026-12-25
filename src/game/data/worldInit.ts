import { GameState, Tile } from "../types";
import { createInitialInbox, createInitialTasks } from "./tasks";

export const MAP_WIDTH = 42;
export const MAP_HEIGHT = 26;

// Spatial zones:
// y 0..4   : Rice paddies (Sawah)
// y 5..7   : Wide irrigation ditch (Selokan Besar)
// y 8..19  : Houses row (neighbors west x 0..9, player plot x 10..27, east expandable x 28..41)
// y 20..24 : Wide village road (Jalan Desa)
// y 25     : Road shoulder grass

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
    powered: false,
    hasWater: false,
    waterPressure: "none",
    hasDrainage: false,
    drainToDitch: false,
    switchOn: true,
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

  // Neighbor houses on the West side (authentic kampung)
  buildNeighborHouse(tiles, 1, 9, 6, 13, "#7c4a38");
  buildNeighborHouse(tiles, 2, 15, 7, 18, "#5d6d5a");

  // Subtle yard bamboo fences along plot borders
  for (let y = 8; y <= 19; y++) {
    tiles[y][PLAYER_PLOT.x1].wall = y === 19 ? "none" : "fence_bambu";
    tiles[y][PLAYER_PLOT.x2].wall = y === 19 ? "none" : "fence_bambu";
  }
  for (let x = PLAYER_PLOT.x1; x <= PLAYER_PLOT.x2; x++) {
    if (x === 16 || x === 17) continue; // front gate open to road
    tiles[19][x].wall = "fence_bambu";
  }

  // East plot "Tanah Dijual" sign
  tiles[14][34].item = "for_sale_sign";

  // Player starter modest worn house (rumah kampung sederhana)
  // Placed specifically at the BOTTOM-RIGHT corner of the player plot (x: 19..26, y: 13..18)
  // Leaving an open Front Yard (y: 19, x: 11..18) and wide Left Side Yard (x: 11..18, y: 8..18)!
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

  // Interior partition wall for bathroom (x=23, y=13..15)
  tiles[14][23].wall = "bilik_bambu";
  tiles[15][23].wall = "door";
  tiles[15][24].wall = "bilik_bambu";
  tiles[15][25].wall = "bilik_bambu";

  // Front entrance door (south side) & windows
  tiles[18][21].wall = "door";
  tiles[18][23].wall = "window";
  tiles[13][21].wall = "window";
  tiles[15][19].wall = "window";
  // Side door to the wide left yard
  tiles[16][19].wall = "door";

  // Pathway dirt from front gate to house door
  for (let x = 16; x <= 21; x++) {
    if (tiles[18][x].floor === "grass") tiles[18][x].floor = "dirt";
  }
  tiles[19][16].floor = "dirt";
  tiles[19][17].floor = "dirt";

  // Starter Electrical setup (partially wired so player immediately sees how it works)
  tiles[18][20].item = "pln_meter";
  tiles[17][20].item = "mcb_450";
  tiles[17][21].item = "wall_switch";
  tiles[16][21].item = "light_bulb";
  tiles[14][22].item = "radio_portable";
  // Wire connecting meter -> mcb -> switch -> light & radio
  const starterWires: Array<[number, number]> = [
    [20, 18], [20, 17], [21, 17], [21, 16], [22, 16], [22, 15], [22, 14],
  ];
  for (const [wx, wy] of starterWires) {
    tiles[wy][wx].hasWire = true;
  }

  // Starter Plumbing setup (Well placed in side yard, NOT yet piped to bathroom — great first task!)
  tiles[12][16].item = "water_well";
  tiles[14][25].item = "bak_mandi";
  tiles[14][24].item = "toilet_jongkok";
  // Starter short drainage stub toward rear ditch (needs finishing!)
  tiles[13][24].hasWastePipe = true;

  // Starter Furniture (essential modest home)
  tiles[14][20].item = "bed_single";
  tiles[17][24].item = "stove_kompor";
  tiles[17][22].item = "dining_set";

  return {
    version: 1,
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
    money: 850000, // Realistic 2005 starter savings (Rp 850.000)
    dayCount: 1,
    minuteOfDay: 7 * 60 + 15, // Starts at 07:15 AM, just before 08:00 work shift!
    speed: 1,
    dailyIncome: 0,
    dailyExpense: 0,
    landEastOwned: false,
    overlay: "normal",
    showRoofs: false, // Default open so player sees interior clearly right away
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
  };
}
