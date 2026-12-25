import assert from "node:assert/strict";
import test from "node:test";
import { createInitialGameState } from "../src/game/data/worldInit";
import {
  applyToolAtTile,
  getTilePowerOffReason,
  stepSimulation,
} from "../src/game/engine/simulation";
import { stepPickupTruck } from "../src/game/systems/logistics";
import { migrateGameState } from "../src/game/systems/save";
import {
  stepFoodFreshness,
  stepRoomThermodynamics,
  stepSolarGrid,
} from "../src/game/systems/solarAndThermal";
import { recomputeUtilities } from "../src/game/systems/utilities";

test("3-zone circuit toggle disconnects tile.powered on assigned appliances", () => {
  const state = createInitialGameState();
  state.tiles[14][21].item = "ac_unit";
  state.tiles[14][21].hasWire = true;
  state.tiles[15][21].hasWire = true;
  recomputeUtilities(state, false);
  assert.equal(state.tiles[14][21].powered, true);
  assert.equal(state.tiles[16][21].powered, true);

  state.solar.circuits.pendingin = false;
  recomputeUtilities(state, true);
  assert.equal(state.tiles[14][21].powered, false);
  assert.equal(state.tiles[16][21].powered, true);
  assert.equal(getTilePowerOffReason(state, state.tiles[14][21]), "Jalur Dimatikan");

  state.solar.circuits.rumah = false;
  recomputeUtilities(state, true);
  assert.equal(state.tiles[16][21].powered, false);
});

test("PLTS mode triggers real blackout when solar+battery cannot cover load", () => {
  const state = createInitialGameState();
  state.tiles[11][9].item = "panel_surya";
  state.tiles[22][17].item = "inverter_box";
  state.solar.mode = "plts";
  state.minuteOfDay = 23 * 60; // Night -> 0W solar
  state.solar.batteryWh = 0;
  recomputeUtilities(state, false);

  const { plnDrawWh } = stepSolarGrid(state, 0.5);
  assert.equal(plnDrawWh, 0);
  assert.equal(state.solar.pltsBlackout, true);
  assert.equal(state.tiles[16][21].powered, false);
  assert.equal(getTilePowerOffReason(state, state.tiles[16][21]), "Baterai PLTS Habis");
});

test("Hybrid mode covers battery deficit from PLN without auto-shed lockout", () => {
  const state = createInitialGameState();
  state.tiles[11][9].item = "panel_surya";
  state.tiles[11][10].item = "bank_aki";
  state.tiles[22][17].item = "inverter_box";
  state.solar.mode = "hybrid";
  state.minuteOfDay = 23 * 60;
  state.solar.batteryWh = 0;
  recomputeUtilities(state, false);

  const { plnDrawWh } = stepSolarGrid(state, 1);
  assert.ok(plnDrawWh > 0, "Expected PLN to supply night deficit in hybrid mode");
  assert.equal(state.solar.autoShedActive, false);
  assert.equal(state.solar.pltsBlackout, false);
  assert.equal(state.tiles[16][21].powered, true);
});

test("Day-31 monthly PLN bill is labeled Bulan ke-1 and charges tariffBase with meter", () => {
  const state = createInitialGameState();
  state.dayCount = 30;
  state.lastBillDay = 1;
  state.minuteOfDay = 1439;
  state.whAccumulated = 50000;
  state.solar.mode = "plts";
  state.tiles[11][9].item = "panel_surya";
  state.tiles[22][17].item = "inverter_box";
  state.speed = 3;
  recomputeUtilities(state, false);

  stepSimulation(state, 0.1);
  assert.equal(state.dayCount, 31);
  assert.equal(state.plnBills.length, 1);
  assert.equal(state.plnBills[0].periodLabel, "Bulan ke-1");
  assert.equal(state.plnBills[0].tariffBase, 12000);
});

test("Blueprint demolition cancels and refunds cost + materials; placed items refund 50%", () => {
  const state = createInitialGameState();
  state.money = 500000;
  state.materialsWarehouse = { semen: 4, pasir: 4, bata_merah: 6, kabel: 4 };
  const placeRes = applyToolAtTile(state, 14, 14, "wall_bata");
  assert.equal(placeRes.ok, true);
  assert.equal(state.blueprints.length, 1);
  assert.equal(state.materialsWarehouse.bata_merah, 4);

  const cancelRes = applyToolAtTile(state, 14, 14, "demolish");
  assert.equal(cancelRes.ok, true);
  assert.equal(state.blueprints.length, 0);
  assert.equal(state.materialsWarehouse.bata_merah, 6);
  assert.equal(state.money, 500000);

  // Placed item proportional 50% refund
  state.tiles[14][14].item = "ac_unit";
  const moneyBefore = state.money;
  applyToolAtTile(state, 14, 14, "demolish");
  assert.equal(state.money - moneyBefore, 340000);
});

test("Pickup truck unloads to outdoor without warehouse and to warehouse with gudang_material", () => {
  const state = createInitialGameState();
  state.materialsWarehouse = { semen: 0, pasir: 0, bata_merah: 0, kabel: 0 };
  state.materialsOutdoor = { semen: 0, pasir: 0, bata_merah: 0, kabel: 0 };
  state.deliveryTruck = {
    active: true,
    phase: "unloading",
    x: 15.5,
    y: 21.6,
    cargo: { semen: 2, pasir: 1, bata_merah: 0, kabel: 0 },
    unloadTimer: 0.05,
  };
  stepPickupTruck(state, 0.2);
  assert.equal(state.materialsOutdoor.semen, 2);
  assert.equal(state.materialsWarehouse.semen, 0);

  state.tiles[13][14].item = "gudang_material";
  state.deliveryTruck = {
    active: true,
    phase: "unloading",
    x: 15.5,
    y: 21.6,
    cargo: { semen: 3, pasir: 0, bata_merah: 0, kabel: 0 },
    unloadTimer: 0.05,
  };
  stepPickupTruck(state, 0.2);
  assert.equal(state.materialsWarehouse.semen, 3);
});

test("Room thermodynamics excludes raw foundation and powered mini_fridge slows spoilage", () => {
  const state = createInitialGameState();
  state.tiles[10][12].floor = "foundation";
  state.tiles[10][12].wall = "none";
  stepRoomThermodynamics(state, 1);
  assert.equal(state.tiles[10][12].roomId, undefined);

  state.pantry.kangkung = 1;
  state.pantryFreshness.kangkung = 100;
  stepFoodFreshness(state, 1);
  const uncooledDrop = 100 - state.pantryFreshness.kangkung;

  state.tiles[16][22].item = "mini_fridge";
  state.tiles[16][22].hasWire = true;
  state.pantryFreshness.kangkung = 100;
  recomputeUtilities(state, false);
  stepFoodFreshness(state, 1);
  const fridgeDrop = 100 - state.pantryFreshness.kangkung;
  assert.ok(fridgeDrop < uncooledDrop * 0.5, "Expected mini_fridge to slow spoilage by 60%");
});

test("migrateGameState deep-merges nested state and sanitizes corrupt values", () => {
  const migrated = migrateGameState({
    money: Number.NaN,
    dayCount: -5,
    minuteOfDay: Number.POSITIVE_INFINITY,
    solar: { mode: "hybrid" } as never,
    pantry: { kangkung: -3 } as never,
    tiles: [] as never,
  });

  assert.equal(migrated.version, 3);
  assert.equal(Number.isFinite(migrated.money), true);
  assert.ok(migrated.dayCount >= 1);
  assert.ok(migrated.minuteOfDay >= 0 && migrated.minuteOfDay < 1440);
  assert.deepEqual(migrated.solar.circuits, {
    rumah: true,
    pendingin: true,
    pompa: true,
  });
  assert.equal(migrated.pantry.kangkung, 0);
  assert.equal(migrated.tiles.length, 26);
  assert.equal(migrated.tiles[0].length, 42);
});
