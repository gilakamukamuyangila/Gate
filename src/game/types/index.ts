export type ZoneType =
  | "sawah"
  | "selokan"
  | "road"
  | "player_plot"
  | "expandable_plot"
  | "neighbor_plot"
  | "village_grass";

export type FloorType =
  | "none"
  | "grass"
  | "dirt"
  | "road_asphalt"
  | "water_ditch"
  | "paddy"
  | "foundation"
  | "semen_plester"
  | "keramik_polos"
  | "neighbor_floor";

export type WallType =
  | "none"
  | "bilik_bambu"
  | "batako"
  | "bata_merah"
  | "door"
  | "window"
  | "fence_bambu"
  | "neighbor_wall";

export type BuildCategory =
  | "structure"
  | "electrical"
  | "plumbing"
  | "furniture"
  | "deeds";

export type OverlayMode = "normal" | "electrical" | "plumbing";

export type ItemId =
  // Electrical
  | "pln_meter"
  | "mcb_450"
  | "mcb_900"
  | "mcb_1300"
  | "wire_copper"
  | "wall_switch"
  | "light_bulb"
  | "power_outlet"
  // Plumbing
  | "water_well"
  | "water_pump"
  | "toren_air"
  | "pipe_clean"
  | "pipe_waste"
  | "septic_tank"
  // Furniture & Appliances
  | "bed_single"
  | "bak_mandi"
  | "toilet_jongkok"
  | "stove_kompor"
  | "crt_tv"
  | "radio_portable"
  | "mini_fridge"
  | "dining_set"
  // Decor / Fixed props
  | "for_sale_sign"
  | "neighbor_prop";

export type ToolId =
  | "select"
  | "demolish"
  | "floor_foundation"
  | "floor_semen"
  | "floor_keramik"
  | "wall_bilik"
  | "wall_batako"
  | "wall_bata"
  | "wall_door"
  | "wall_window"
  | "elec_pln_meter"
  | "elec_mcb_450"
  | "elec_mcb_900"
  | "elec_mcb_1300"
  | "elec_wire"
  | "elec_switch"
  | "elec_bulb"
  | "elec_outlet"
  | "plumb_well"
  | "plumb_pump"
  | "plumb_toren"
  | "plumb_pipe_clean"
  | "plumb_pipe_waste"
  | "plumb_septic"
  | "furn_bed"
  | "furn_bak_mandi"
  | "furn_toilet"
  | "furn_stove"
  | "furn_tv"
  | "furn_radio"
  | "furn_fridge"
  | "furn_dining"
  | "deed_east_plot";

export interface CatalogItem {
  id: ToolId;
  name: string;
  shortDesc: string;
  category: BuildCategory;
  cost: number;
  wattage?: number;
  mcbCapacity?: number;
  requiresPower?: boolean;
  requiresCleanWater?: boolean;
  requiresDrain?: boolean;
  isWire?: boolean;
  isCleanPipe?: boolean;
  isWastePipe?: boolean;
  unlockTaskId?: string;
}

export interface Tile {
  x: number;
  y: number;
  zone: ZoneType;
  floor: FloorType;
  wall: WallType;
  hasRoof: boolean;
  hasWire: boolean;
  hasCleanPipe: boolean;
  hasWastePipe: boolean;
  item: ItemId | null;
  // Computed utility states
  powered: boolean;
  hasWater: boolean;
  waterPressure: "ok" | "low" | "none";
  hasDrainage: boolean;
  drainToDitch: boolean;
  switchOn: boolean;
  neighborRoofColor?: string;
}

export interface DotNeeds {
  hunger: number; // 0..100
  energy: number;
  hygiene: number;
  bladder: number;
  mood: number;
}

export type DotActivity =
  | "idle"
  | "walking"
  | "sleeping"
  | "eating"
  | "cooking"
  | "bathing"
  | "toilet"
  | "watching_tv"
  | "listening_radio"
  | "commuting_to_work"
  | "working"
  | "commuting_home";

export interface DotState {
  x: number;
  y: number;
  targetX: number | null;
  targetY: number | null;
  path: Array<{ x: number; y: number }>;
  activity: DotActivity;
  activityLabel: string;
  activityTimer: number; // game minutes remaining
  targetItem: ItemId | null;
  needs: DotNeeds;
  thought: string;
  thoughtType: "ok" | "warn" | "danger";
  atWork: boolean;
  workedToday: boolean;
  // Motorbike commute visual
  bikeVisible: boolean;
  bikeX: number;
  bikeY: number;
  bikeDir: 1 | -1;
}

export interface ElectricalStats {
  hasMeter: boolean;
  hasMcb: boolean;
  mcbCapacity: number;
  mcbTripped: boolean;
  loadWatt: number;
  poweredDevices: number;
  totalDevices: number;
}

export interface PlumbingStats {
  hasWell: boolean;
  hasPump: boolean;
  pumpPowered: boolean;
  hasToren: boolean;
  hasSeptic: boolean;
  status: "OK" | "Tekanan Rendah" | "Mati";
  connectedFixtures: number;
  drainedFixtures: number;
  dischargesToDitch: boolean;
}

export interface GameTask {
  id: string;
  title: string;
  description: string;
  reward: number;
  completed: boolean;
  claimed: boolean;
  order: number;
  category: "renovasi" | "utilitas" | "kerja" | "properti";
  progressText?: string;
}

export interface InboxMessage {
  id: string;
  dateLabel: string;
  sender: string;
  subject: string;
  body: string;
  type: "note" | "bill" | "task" | "work" | "system";
  read: boolean;
}

export type BoxSize = "Kecil" | "Sedang" | "Besar";
export type PaddingType = "Tidak Perlu" | "Koran Bekas" | "Kardus Lipat";

export interface ParcelOrder {
  id: string;
  resiCode: string;
  itemName: string;
  fragile: boolean;
  weightKg: number;
  destCode: string;
  destCity: string;
  requiredBox: BoxSize;
  requiredPadding: PaddingType;
  stampCost: number;
  wageBonus: number;
}

export interface ShiftPromptState {
  open: boolean;
  mode: "choice" | "minigame" | "summary";
  ordersCompleted: number;
  ordersFailed: number;
  earnedManualBonus: number;
  baseWage: number;
}

export interface GameState {
  version: number;
  mapWidth: number;
  mapHeight: number;
  tiles: Tile[][];
  dot: DotState;
  money: number;
  dayCount: number; // 1 = Senin, 14 Maret 2005
  minuteOfDay: number; // 0..1439
  speed: 0 | 1 | 2 | 3;
  dailyIncome: number;
  dailyExpense: number;
  landEastOwned: boolean;
  overlay: OverlayMode;
  showRoofs: boolean;
  selectedTool: ToolId;
  activeCategory: BuildCategory;
  electrical: ElectricalStats;
  plumbing: PlumbingStats;
  tasks: GameTask[];
  inbox: InboxMessage[];
  shiftPrompt: ShiftPromptState;
  lastBillDay: number;
  pendingBill: number;
  saveStatus: string;
  tickCount: number;
}
