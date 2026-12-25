import { CatalogItem, CropType, ItemId, ToolId } from "../types";

export const CROP_INFO: Record<
  CropType,
  {
    name: string;
    seedCost: number;
    sellPrice: number;
    growthPerHour: number;
    waterDrainPerHour: number;
    hungerRestore: number;
    color: string;
  }
> = {
  kangkung: {
    name: "Kangkung",
    seedCost: 8000,
    sellPrice: 22000,
    growthPerHour: 7.5,
    waterDrainPerHour: 4.5,
    hungerRestore: 28,
    color: "#22c55e",
  },
  cabai_rawit: {
    name: "Cabai Rawit",
    seedCost: 18000,
    sellPrice: 52000,
    growthPerHour: 4.2,
    waterDrainPerHour: 4.0,
    hungerRestore: 18,
    color: "#ef4444",
  },
  tomat: {
    name: "Tomat",
    seedCost: 12000,
    sellPrice: 36000,
    growthPerHour: 5.4,
    waterDrainPerHour: 4.2,
    hungerRestore: 32,
    color: "#f97316",
  },
  singkong: {
    name: "Singkong",
    seedCost: 10000,
    sellPrice: 30000,
    growthPerHour: 4.8,
    waterDrainPerHour: 2.0,
    hungerRestore: 45,
    color: "#a16207",
  },
};

export const CATALOG: CatalogItem[] = [
  // Structure
  {
    id: "floor_foundation",
    name: "Pondasi Batu Kali",
    shortDesc: "Dasar bangunan kuat di tanah kosong",
    category: "structure",
    cost: 45000,
  },
  {
    id: "floor_semen",
    name: "Semen Plester",
    shortDesc: "Lantai rumah kampung ekonomis",
    category: "structure",
    cost: 28000,
  },
  {
    id: "floor_keramik",
    name: "Keramik Polos 30×30",
    shortDesc: "Lantai bersih & sejuk (kualitas 2005)",
    category: "structure",
    cost: 65000,
  },
  {
    id: "wall_bilik",
    name: "Dinding Bilik Bambu",
    shortDesc: "Anyaman bambu murah untuk sekat",
    category: "structure",
    cost: 25000,
  },
  {
    id: "wall_batako",
    name: "Dinding Batako",
    shortDesc: "Tembok abu-abu kokoh standar desa",
    category: "structure",
    cost: 55000,
  },
  {
    id: "wall_bata",
    name: "Dinding Bata Merah",
    shortDesc: "Bata merah plester rapi & awet",
    category: "structure",
    cost: 85000,
  },
  {
    id: "wall_door",
    name: "Pintu Kayu Meranti",
    shortDesc: "Akses keluar-masuk untuk DOT",
    category: "structure",
    cost: 90000,
  },
  {
    id: "wall_window",
    name: "Jendela Kaca Nako",
    shortDesc: "Ventilasi udara khas tahun 2005",
    category: "structure",
    cost: 70000,
  },

  // Electrical
  {
    id: "elec_pln_meter",
    name: "Meteran PLN",
    shortDesc: "Sumber utama listrik dari tiang jalan",
    category: "electrical",
    cost: 250000,
  },
  {
    id: "elec_mcb_450",
    name: "MCB 450 VA",
    shortDesc: "Pembatas daya hemat (maks 450 W)",
    category: "electrical",
    cost: 75000,
    mcbCapacity: 450,
  },
  {
    id: "elec_mcb_900",
    name: "MCB 900 VA",
    shortDesc: "Upgrade daya rumah menengah (900 W)",
    category: "electrical",
    cost: 195000,
    mcbCapacity: 900,
  },
  {
    id: "elec_mcb_1300",
    name: "MCB 1300 VA",
    shortDesc: "Daya besar untuk banyak elektronik",
    category: "electrical",
    cost: 360000,
    mcbCapacity: 1300,
  },
  {
    id: "elec_wire",
    name: "Kabel Tembaga NYM",
    shortDesc: "Jalur listrik dari meteran ke alat",
    category: "electrical",
    cost: 12000,
    isWire: true,
  },
  {
    id: "elec_switch",
    name: "Saklar Dinding",
    shortDesc: "Kontrol on/off jalur lampu terdekat",
    category: "electrical",
    cost: 18000,
    requiresPower: true,
  },
  {
    id: "elec_bulb",
    name: "Lampu Pijar / Neon",
    shortDesc: "Penerangan ruang & malam (20 W)",
    category: "electrical",
    cost: 22000,
    wattage: 20,
    requiresPower: true,
  },
  {
    id: "elec_outlet",
    name: "Stop Kontak",
    shortDesc: "Terminal daya alat rumah tangga",
    category: "electrical",
    cost: 20000,
    requiresPower: true,
  },

  // Plumbing
  {
    id: "plumb_well",
    name: "Sumur Gali",
    shortDesc: "Sumber air tanah utama di halaman",
    category: "plumbing",
    cost: 220000,
  },
  {
    id: "plumb_pump",
    name: "Pompa Air Listrik",
    shortDesc: "Menyedot air sumur (125 W)",
    category: "plumbing",
    cost: 210000,
    wattage: 125,
    requiresPower: true,
  },
  {
    id: "plumb_toren",
    name: "Toren Air 500L",
    shortDesc: "Menjaga tekanan & diisi ulang hujan",
    category: "plumbing",
    cost: 280000,
  },
  {
    id: "plumb_pipe_clean",
    name: "Pipa PVC Air Bersih",
    shortDesc: "Saluran air bersih biru Ø3/4\"",
    category: "plumbing",
    cost: 15000,
    isCleanPipe: true,
  },
  {
    id: "plumb_pipe_waste",
    name: "Pipa Air Limbah",
    shortDesc: "Drainase kotor ke septic / selokan",
    category: "plumbing",
    cost: 15000,
    isWastePipe: true,
  },
  {
    id: "plumb_septic",
    name: "Septic Tank",
    shortDesc: "Penampungan limbah higienis",
    category: "plumbing",
    cost: 240000,
  },

  // Gardening & Irrigation (Phase 2)
  {
    id: "garden_soil",
    name: "Petak Tanah Garapan",
    shortDesc: "Lahan gembur untuk tanam sayur",
    category: "gardening",
    cost: 10000,
  },
  {
    id: "garden_tap",
    name: "Keran Kebun / Irigasi",
    shortDesc: "Smb. pipa bersih: irigasi radius 2 ubin",
    category: "gardening",
    cost: 48000,
    requiresCleanWater: true,
  },
  {
    id: "crop_kangkung",
    name: "Bibit Kangkung",
    shortDesc: "Panen cepat, cocok untuk tumis",
    category: "gardening",
    cost: CROP_INFO.kangkung.seedCost,
  },
  {
    id: "crop_cabai",
    name: "Bibit Cabai Rawit",
    shortDesc: "Harga jual tinggi di tengkulak",
    category: "gardening",
    cost: CROP_INFO.cabai_rawit.seedCost,
  },
  {
    id: "crop_tomat",
    name: "Bibit Tomat",
    shortDesc: "Seimbang untuk masak & dijual",
    category: "gardening",
    cost: CROP_INFO.tomat.seedCost,
  },
  {
    id: "crop_singkong",
    name: "Bibit Singkong",
    shortDesc: "Tahan kering, hemat air & kenyang",
    category: "gardening",
    cost: CROP_INFO.singkong.seedCost,
  },

  // Logistics & Construction Storage (Phase 3)
  {
    id: "log_gudang",
    name: "Gudang Material Luar",
    shortDesc: "Gudang beratap pelindung semen dari hujan",
    category: "logistics",
    cost: 160000,
  },
  {
    id: "log_tarp",
    name: "Terpal Penyimpanan",
    shortDesc: "Area bongkar sementara (rawan hujan)",
    category: "logistics",
    cost: 25000,
  },

  // DIY Solar & Cold Storage (Phase 3)
  {
    id: "solar_panel",
    name: "Panel Surya 380 Wp",
    shortDesc: "Menghasilkan listrik siang hari (PLTS)",
    category: "solar",
    cost: 420000,
  },
  {
    id: "solar_battery",
    name: "Bank Aki / Baterai",
    shortDesc: "Menyimpan surplus daya 1.200 Wh untuk malam",
    category: "solar",
    cost: 180000,
  },
  {
    id: "solar_inverter",
    name: "Kotak Sakelar & Inverter",
    shortDesc: "Klik untuk kontrol PLN/PLTS & 3 jalur",
    category: "solar",
    cost: 240000,
  },
  {
    id: "therm_ac",
    name: "Unit AC Split 2005",
    shortDesc: "Mendinginkan ruangan (165 W aktif / 25 W idle)",
    category: "solar",
    cost: 680000,
    wattage: 165,
    requiresPower: true,
  },
  {
    id: "therm_rack",
    name: "Rak Penyimpanan Dingin",
    shortDesc: "Jaga kesegaran sayur di ruang ber-AC",
    category: "solar",
    cost: 110000,
  },

  // Furniture & Appliances
  {
    id: "furn_bed",
    name: "Kasur Kayu",
    shortDesc: "Tempat tidur untuk pulihkan Energi",
    category: "furniture",
    cost: 165000,
  },
  {
    id: "furn_bak_mandi",
    name: "Bak Mandi / Gayung",
    shortDesc: "Butuh air bersih & drainase limbah",
    category: "furniture",
    cost: 135000,
    requiresCleanWater: true,
    requiresDrain: true,
  },
  {
    id: "furn_toilet",
    name: "WC Jongkok",
    shortDesc: "Butuh air bersih & pipa limbah",
    category: "furniture",
    cost: 115000,
    requiresCleanWater: true,
    requiresDrain: true,
  },
  {
    id: "furn_stove",
    name: "Kompor Minyak / Gas",
    shortDesc: "Masak hasil kebun gratis di rumah",
    category: "furniture",
    cost: 140000,
  },
  {
    id: "furn_tv",
    name: "TV Tabung 21\" (2005)",
    shortDesc: "Hiburan malam (90 W, butuh listrik)",
    category: "furniture",
    cost: 420000,
    wattage: 90,
    requiresPower: true,
  },
  {
    id: "furn_radio",
    name: "Radio Kaset Portable",
    shortDesc: "Hiburan hemat daya (15 W)",
    category: "furniture",
    cost: 95000,
    wattage: 15,
    requiresPower: true,
  },
  {
    id: "furn_fridge",
    name: "Kulkas Mini 1 Pintu",
    shortDesc: "Simpan bahan segar (110 W)",
    category: "furniture",
    cost: 520000,
    wattage: 110,
    requiresPower: true,
  },
  {
    id: "furn_dining",
    name: "Meja & Kursi Makan",
    shortDesc: "Makan lebih nyaman & naikkan Mood",
    category: "furniture",
    cost: 150000,
  },

  // Land Deeds
  {
    id: "deed_east_plot",
    name: "Sertifikat Tanah Timur",
    shortDesc: "Beli kapling sebelah kanan (Tanah Dijual)",
    category: "deeds",
    cost: 1850000,
  },
];

export const CATALOG_MAP: Record<string, CatalogItem> = Object.fromEntries(
  CATALOG.map((c) => [c.id, c])
);

export const ITEM_WATTAGE: Partial<Record<ItemId, number>> = {
  light_bulb: 20,
  water_pump: 125,
  crt_tv: 90,
  radio_portable: 15,
  mini_fridge: 110,
  ac_unit: 165,
};

export const ITEM_LABELS: Record<ItemId, string> = {
  pln_meter: "Meteran PLN",
  mcb_450: "MCB 450 VA",
  mcb_900: "MCB 900 VA",
  mcb_1300: "MCB 1300 VA",
  wire_copper: "Kabel Tembaga",
  wall_switch: "Saklar",
  light_bulb: "Lampu",
  power_outlet: "Stop Kontak",
  panel_surya: "Panel Surya 380Wp",
  bank_aki: "Bank Aki 1200Wh",
  inverter_box: "Kotak Sakelar PLTS",
  ac_unit: "Unit AC Split",
  rak_simpan: "Rak Penyimpanan",
  gudang_material: "Gudang Material",
  tarp_storage: "Terpal Material",
  water_well: "Sumur Gali",
  water_pump: "Pompa Air",
  toren_air: "Toren Air",
  pipe_clean: "Pipa Bersih",
  pipe_waste: "Pipa Limbah",
  septic_tank: "Septic Tank",
  garden_tap: "Keran Kebun",
  bed_single: "Kasur Kayu",
  bak_mandi: "Bak Mandi",
  toilet_jongkok: "WC Jongkok",
  stove_kompor: "Kompor",
  crt_tv: "TV Tabung 2005",
  radio_portable: "Radio Portable",
  mini_fridge: "Kulkas Mini",
  dining_set: "Meja Makan",
  for_sale_sign: "Papan Tanah Dijual",
  neighbor_prop: "Rumah Tetangga",
};

export function getItemCost(itemId: ItemId): number {
  if (itemId === "for_sale_sign" || itemId === "neighbor_prop") return 0;
  const entry = CATALOG.find((c) => toolToItemId(c.id) === itemId);
  return entry?.cost ?? 0;
}

export function getFloorCost(floor: string): number {
  switch (floor) {
    case "foundation": return CATALOG_MAP["floor_foundation"]?.cost ?? 0;
    case "semen_plester": return CATALOG_MAP["floor_semen"]?.cost ?? 0;
    case "keramik_polos": return CATALOG_MAP["floor_keramik"]?.cost ?? 0;
    case "tilled_soil": return CATALOG_MAP["garden_soil"]?.cost ?? 0;
    default: return 0;
  }
}

export function getWallCost(wall: string): number {
  switch (wall) {
    case "bilik_bambu": return CATALOG_MAP["wall_bilik"]?.cost ?? 0;
    case "batako": return CATALOG_MAP["wall_batako"]?.cost ?? 0;
    case "bata_merah": return CATALOG_MAP["wall_bata"]?.cost ?? 0;
    case "door": return CATALOG_MAP["wall_door"]?.cost ?? 0;
    case "window": return CATALOG_MAP["wall_window"]?.cost ?? 0;
    default: return 0;
  }
}

export function toolToItemId(tool: ToolId): ItemId | null {
  switch (tool) {
    case "elec_pln_meter": return "pln_meter";
    case "elec_mcb_450": return "mcb_450";
    case "elec_mcb_900": return "mcb_900";
    case "elec_mcb_1300": return "mcb_1300";
    case "elec_switch": return "wall_switch";
    case "elec_bulb": return "light_bulb";
    case "elec_outlet": return "power_outlet";
    case "log_gudang": return "gudang_material";
    case "log_tarp": return "tarp_storage";
    case "solar_panel": return "panel_surya";
    case "solar_battery": return "bank_aki";
    case "solar_inverter": return "inverter_box";
    case "therm_ac": return "ac_unit";
    case "therm_rack": return "rak_simpan";
    case "plumb_well": return "water_well";
    case "plumb_pump": return "water_pump";
    case "plumb_toren": return "toren_air";
    case "plumb_septic": return "septic_tank";
    case "garden_tap": return "garden_tap";
    case "furn_bed": return "bed_single";
    case "furn_bak_mandi": return "bak_mandi";
    case "furn_toilet": return "toilet_jongkok";
    case "furn_stove": return "stove_kompor";
    case "furn_tv": return "crt_tv";
    case "furn_radio": return "radio_portable";
    case "furn_fridge": return "mini_fridge";
    case "furn_dining": return "dining_set";
    default: return null;
  }
}

export function toolToCropType(tool: ToolId): CropType | null {
  switch (tool) {
    case "crop_kangkung": return "kangkung";
    case "crop_cabai": return "cabai_rawit";
    case "crop_tomat": return "tomat";
    case "crop_singkong": return "singkong";
    default: return null;
  }
}

export function formatRp(amount: number): string {
  const sign = amount < 0 ? "-" : "";
  const abs = Math.abs(Math.round(amount));
  return `${sign}Rp ${abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}
