import { GameTask, InboxMessage } from "../types";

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
      id: "task_upgrade_mcb",
      title: "Upgrade MCB ke 900 VA",
      description:
        "Bila menambah TV Tabung, Kulkas, atau Pompa Air, MCB 450 VA rawan jeglek. Pasang MCB 900 VA atau 1300 VA.",
      reward: 150000,
      completed: false,
      claimed: false,
      order: 4,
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
      order: 5,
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
      order: 6,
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
      order: 7,
      category: "properti",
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
      body: "Mas/Mbak, rumah warisan di pojok kapling sudah lama kosong. Dinding biliknya masih kuat tapi kabel listrik dan pipa air perlu dicek lagi. Jangan lupa buang limbah ke septic tank atau selokan besar di belakang ya.",
      type: "note",
      read: false,
    },
    {
      id: "msg_pos_paket",
      dateLabel: "Senin, 14 Mar 2005",
      sender: "Kantor Pos Paket 2005",
      subject: "Jadwal Shift Kerja (08:00 - 16:00)",
      body: "Motor bebek Anda sudah terparkir di depan pagar. Setiap pukul 08:00, Anda wajib berangkat shift. Anda bisa memilih mengepak paket manual (bonus gaji besar) atau simulasi otomatis.",
      type: "work",
      read: false,
    },
    {
      id: "msg_pln_notice",
      dateLabel: "Senin, 14 Mar 2005",
      sender: "PLN Ranting Kecamatan",
      subject: "Info Daya 450 VA & Rekening Bulanan",
      body: "Daya terpasang rumah saat ini 450 VA. Jika beban melebihi batas, MCB akan jeglek. Tagihan listrik kertas akan dikirim setiap 3 hari sekali (simulasi dipercepat).",
      type: "bill",
      read: true,
    },
  ];
}
