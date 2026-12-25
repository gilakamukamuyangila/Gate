# Kampung 2005: Rumah & Resi

A 2D grid-based life-sim, home-engineering sandbox, and text/task-driven web game set in rural Indonesia in the year **2005**.

## Features (Phases 1 – 3)
- **Autonomous DOT Protagonist**: Needs-driven AI (Hunger, Energy, Hygiene, Bladder, Mood) with grid A* pathfinding, *motor bebek* commute to work (`08:00 – 16:00`), autonomous crop watering/harvesting, material hauling, timed construction, and free cooking of harvested produce at the stove.
- **2D House & Utility Engineering Sandbox**: Expand your starter *rumah kampung sederhana* leaving open front and left side yards. Wire **PLN Meter → MCB Breaker → Copper Wires → Switches/Lights/Appliances** (with *jeglek* overload trips) and plumb **Well / Electric Pump / Toren Tank → PVC Clean Pipes → Waste Pipes → Septic Tank / Rear Selokan**.
- **Yard Gardening & Irrigation (`Kebun & Irigasi`)**: Place tilled soil plots, connect `Keran Kebun` to clean water pipes for 2-tile automatic irrigation, and grow **Kangkung**, **Cabai Rawit**, **Tomat**, and **Singkong**. Sell harvests to recurring `Pesanan Tengkulak Desa`.
- **Day/Night Cycle, Dynamic Weather & Monthly PLN Bills**: Smooth dawn/day/dusk/night ambient lighting with warm radial light pools around powered bulbs. Dynamic weather (`Cerah`, `Mendung`, `Hujan Kampung`) hydrates outdoor crops and refills *Toren Air* tanks. Itemized monthly **Tagihan Listrik PLN 2005** bills include overdue disconnection.
- **Physical Logistics, Blueprints & Village Builder (Phase 3)**: Order bulk materials (`Semen`, `Pasir`, `Bata Merah`, `Gulungan Kabel`) via **Toko Bangunan 2005** delivered by an animated 2005 open-bed **Mobil Pikap**. Store cement inside a roofed `Gudang Material Luar` to avoid rain damage (`Semen Membatu`). Heavy structures create CoC-style timed blueprints built by DOT or an optional hired daily NPC builder (`Sewa Tukang Harian`, `08:00–16:00`).
- **DIY Solar Power Plant (`PLTS Rakitan Mandiri`) & Switch Box (Phase 3)**: Place `Panel Surya`, `Bank Aki`, and `Kotak Sakelar & Inverter PLTS`. Click the switch box (or HUD `PLTS` button) to monitor solar output (W), active load (W), battery charge (%), net flow, switch between `PLN`, `PLTS Surya`, and `Hybrid Auto`, control 3 circuit zones, and configure low-battery auto-cutoff (%).
- **Room Thermodynamics, AC & Cold Storage (Phase 3)**: Enclosed rooms compute dynamic temperatures (`°C`, visible in the **Suhu** overlay) based on wall insulation (`Bilik Bambu`, `Batako`, `Bata Merah`), stove heat, and `Unit AC Split`. Opening doors to AC-cooled rooms triggers frost/mist puffs and compressor Watt spikes. Placing `Rak Penyimpanan Dingin` in a cooled room slows pantry crop freshness spoilage.
- **Pos Paket 2005 & Procedural Web Audio**: Standard and **Paket Kilat (Express)** packing tickets with zero-dependency Web Audio cues (clicks, hammer, truck horn, thermal hiss, MCB *jeglek*, *motor bebek*, rain/crickets, tape tear, stamp thud) and persistent HUD mute toggle.
- **Backward-Compatible Saves**: Safe `localStorage` auto/manual saves and JSON export/import that migrate Phase 1 & Phase 2 saves seamlessly to Phase 3.

## Local Development & Vercel Deployment
```bash
npm install
npx tsc --noEmit
npm run build
```
Ready for zero-config deployment on Vercel.