import { BuyerOrder, CropType, GameTask, InboxMessage } from "../types";
import { CROP_INFO } from "./catalog";

export function createInitialTasks(): GameTask[] {
  return [
    {
      id: "task_check_utilities",
      title: "Sambungkan Listrik Rumah",
      description:
        "Pastikan lampu dan saklar terhubung kabel tembaga dari Meteran PLN & MCB. Gunakan overlay Listrik untuk memeriksa jalur.",
      reward: 75000,
      completed: false,
      claimed: false,
      order: 1,
      category: "utilitas",
    },
    {
      id: "task_plumbing_clean",
      title: "Pasang Air Bersih & Limbah",
      description:
        "Hubungkan Sumur + Pompa Air ke Bak Mandi / WC dengan pipa biru, lalu arahkan pipa limbah ke Septic Tank atau Selokan belakang.",
      reward: 120000,
      completed: false,
      claimed: false,
      order: 2,
      category: "utilitas",
    },
    {
      id: "task_first_shift",
      title: "Shift Pertama di Pos Paket",
      description:
        "Tunggu pukul 08:00 saat DOT berangkat naik motor bebek ke Pos Paket 2005, lalu selesaikan satu shift kerja.",
      reward: 100000,
      completed: false,
      claimed: false,
      order: 3,
      category: "kerja",
    },
    {
      id: "task_first_harvest",
      title: "Panen Pertama di Kebun",
      description:
        "Buat Petak Tanah Garapan di halaman, tanam bibit sayur (Kangkung/Cabai/Tomat/Singkong), siram manual atau pasang Keran Kebun, lalu panen.",
      reward: 95000,
      completed: false,
      claimed: false,
      order: 4,
      category: "kebun",
    },
    {
      id: "task_upgrade_mcb",
      title: "Upgrade MCB ke 900 VA",
      description:
        "Bila menambah TV Tabung, Kulkas, atau Pompa Air, MCB 450 VA rawan jeglek. Pasang MCB 900 VA atau 1300 VA.",
      reward: 150000,
      completed: false,
      claimed: false,
      order: 5,
      category: "utilitas",
    },
    {
      id: "task_entertainment",
      title: "Pasang TV Tabung 21\"",
      description:
        "Beli dan sambungkan TV Tabung 2005 ke jaringan listrik rumah supaya Mood DOT selalu terjaga sepulang kerja.",
      reward: 125000,
      completed: false,
      claimed: false,
      order: 6,
      category: "renovasi",
    },
    {
      id: "task_expand_house",
      title: "Perluas Lantai Keramik",
      description:
        "Pasang minimal 10 ubin lantai keramik polos di halaman atau ruangan rumah lama Anda.",
      reward: 180000,
      completed: false,
      claimed: false,
      order: 7,
      category: "renovasi",
    },
    {
      id: "task_buy_east_plot",
      title: "Beli Tanah Dijual (Timur)",
      description:
        "Kumpulkan uang dari shift Pos Paket lalu beli Sertifikat Tanah Timur di tab Land Deeds.",
      reward: 300000,
      completed: false,
      claimed: false,
      order: 8,
      category: "properti",
    },
    {
      id: "task_solar_plts",
      title: "Bangun PLTS Rakitan Mandiri",
      description:
        "Pasang minimal 1 Panel Surya, 1 Bank Aki, dan 1 Kotak Sakelar & Inverter PLTS untuk menghemat tagihan PLN.",
      reward: 220000,
      completed: false,
      claimed: false,
      order: 9,
      category: "plts",
    },
    {
      id: "task_cold_storage",
      title: "Gudang Pendingin & AC",
      description:
        "Pasang Unit AC dan Rak Penyimpanan di ruangan tertutup agar kesegaran hasil panen bertahan lama.",
      reward: 250000,
      completed: false,
      claimed: false,
      order: 10,
      category: "plts",
    },
  ];
}

export function createInitialInbox(): InboxMessage[] {
  return [
    {
      id: "msg_welcome",
      dateLabel: "Senin, 14 Mar 2005",
      sender: "Pak RT 03",
      subject: "Selamat datang di Kampung Suka Maju",
      body: "Mas/Mbak, rumah warisan di pojok kapling sudah lama kosong. Dinding biliknya masih kuat tapi kabel listrik dan pipa air perlu dicek lagi. Halaman samping juga luas untuk berkebun sayur.",
      type: "note",
      read: false,
    },
    {
      id: "msg_pos_paket",
      dateLabel: "Senin, 14 Mar 2005",
      sender: "Kantor Pos Paket 2005",
      subject: "Jadwal Shift & Paket Kilat (Express)",
      body: "Motor bebek siap di depan pagar. Setiap 08:00 berangkat shift. Kini ada layanan Paket Kilat dengan bonus gaji besar untuk pengemasan ganda yang akurat.",
      type: "work",
      read: false,
    },
    {
      id: "msg_pln_notice",
      dateLabel: "Senin, 14 Mar 2005",
      sender: "PLN Ranting Kecamatan",
      subject: "Info Daya 450 VA & Rekening Bulanan",
      body: "Pemakaian Watt-jam (kWh) dicatat otomatis. Tagihan kertas bulanan akan dikirim ke Kotak Masuk setiap 30 hari. Harap lunasi sebelum jatuh tempo agar meteran tidak diputus sementara.",
      type: "bill",
      read: true,
    },
  ];
}

const BUYER_NAMES = [
  "Bu Siti (Warung Sayur)",
  "Mang Ujang (Tengkulak Pasar)",
  "Mbak Rina (Dapur RT 02)",
  "Pak Hendra (Kios Desa)",
];

export function generateBuyerOrder(seed: number): BuyerOrder {
  const crops: CropType[] = ["kangkung", "cabai_rawit", "tomat", "singkong"];
  const crop = crops[seed % crops.length];
  const qty = 2 + (seed % 3);
  const pricePerUnit = Math.round(CROP_INFO[crop].sellPrice * 1.15);
  return {
    id: `order_${Date.now()}_${seed}`,
    buyerName: BUYER_NAMES[seed % BUYER_NAMES.length],
    crop,
    quantity: qty,
    pricePerUnit,
    totalPayout: qty * pricePerUnit,
    completed: false,
  };
}
