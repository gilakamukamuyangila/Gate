import { BoxSize, PaddingType, ParcelOrder } from "../types";

const PARCEL_TEMPLATES: Array<{
  itemName: string;
  fragile: boolean;
  isExpress?: boolean;
  weightKg: number;
  requiredBox: BoxSize;
  requiredPadding: PaddingType;
  stampCost: number;
  wageBonus: number;
}> = [
  {
    itemName: "Kaset Pita Pop 2005 (2 buah)",
    fragile: false,
    weightKg: 0.4,
    requiredBox: "Kecil",
    requiredPadding: "Tidak Perlu",
    stampCost: 3000,
    wageBonus: 18000,
  },
  {
    itemName: "Radio Mini Transistor",
    fragile: true,
    weightKg: 0.9,
    requiredBox: "Kecil",
    requiredPadding: "Koran Bekas",
    stampCost: 4500,
    wageBonus: 24000,
  },
  {
    itemName: "Baju Batik Pekalongan",
    fragile: false,
    weightKg: 1.2,
    requiredBox: "Sedang",
    requiredPadding: "Tidak Perlu",
    stampCost: 6000,
    wageBonus: 22000,
  },
  {
    itemName: "Keramik Teh Set (Pecah Belah)",
    fragile: true,
    weightKg: 2.5,
    requiredBox: "Sedang",
    requiredPadding: "Kardus Lipat",
    stampCost: 9000,
    wageBonus: 32000,
  },
  {
    itemName: "Sparepart Motor Bebek",
    fragile: false,
    weightKg: 3.8,
    requiredBox: "Besar",
    requiredPadding: "Tidak Perlu",
    stampCost: 12000,
    wageBonus: 30000,
  },
  {
    itemName: "Lampu Neon & Bohlam Kaca (KILAT)",
    fragile: true,
    isExpress: true,
    weightKg: 1.6,
    requiredBox: "Besar",
    requiredPadding: "Ganda (Koran + Kardus)",
    stampCost: 14500,
    wageBonus: 52000,
  },
  {
    itemName: "Dokumen Akta Tanah & Foto Kaca (KILAT)",
    fragile: true,
    isExpress: true,
    weightKg: 0.8,
    requiredBox: "Sedang",
    requiredPadding: "Ganda (Koran + Kardus)",
    stampCost: 12500,
    wageBonus: 48000,
  },
  {
    itemName: "Botol Sirup Kaca & Madu",
    fragile: true,
    weightKg: 2.1,
    requiredBox: "Kecil",
    requiredPadding: "Koran Bekas",
    stampCost: 7500,
    wageBonus: 28000,
  },
];

const DESTINATIONS = [
  { code: "BDG-01", city: "Bandung" },
  { code: "JKT-04", city: "Jakarta Pusat" },
  { code: "SBY-02", city: "Surabaya" },
  { code: "SMG-03", city: "Semarang" },
  { code: "YGY-01", city: "Yogyakarta" },
  { code: "MDN-05", city: "Medan" },
];

export function generateParcelOrder(seedIndex: number): ParcelOrder {
  const tpl = PARCEL_TEMPLATES[Math.floor(Math.random() * PARCEL_TEMPLATES.length)];
  const dest = DESTINATIONS[Math.floor(Math.random() * DESTINATIONS.length)];
  const serial = String(1040 + seedIndex * 17 + Math.floor(Math.random() * 80));
  const isExpress = Boolean(tpl.isExpress);
  return {
    id: `parcel_${Date.now()}_${seedIndex}`,
    resiCode: `${isExpress ? "KLT05" : "POS05"}-${dest.code}-${serial}`,
    itemName: tpl.itemName,
    fragile: tpl.fragile,
    isExpress,
    weightKg: tpl.weightKg,
    destCode: dest.code,
    destCity: dest.city,
    requiredBox: tpl.requiredBox,
    requiredPadding: tpl.requiredPadding,
    stampCost: tpl.stampCost,
    wageBonus: tpl.wageBonus,
    timeLimitSec: isExpress ? 18 : 30,
  };
}

export const DEST_CODES = DESTINATIONS;
