# Kampung 2005: Rumah & Resi

A 2D grid-based life-sim, home-engineering sandbox, and text/task-driven web game set in rural Indonesia in the year **2005**.

## Phase 1 & Phase 2 Features
- **Autonomous DOT Protagonist**: Needs-driven AI (Hunger, Energy, Hygiene, Bladder, Mood) with grid A* pathfinding, *motor bebek* commute to work (`08:00 – 16:00`), autonomous crop watering/harvesting, and cooking harvested produce for free at the stove.
- **2D House & Utility Engineering Sandbox**: Expand your starter *rumah kampung sederhana* leaving open front and left side yards. Wire **PLN Meter → MCB Breaker → Copper Wires → Switches/Lights/Appliances** (with *jeglek* overload trips) and plumb **Well / Electric Pump / Toren Tank → PVC Clean Pipes → Waste Pipes → Septic Tank / Rear Selokan**.
- **Yard Gardening & Irrigation (`Kebun & Irigasi`)**: Place tilled soil plots (`Petak Tanah Garapan`), connect garden taps (`Keran Kebun`) to clean water pipes for 2-tile automatic irrigation, and grow **Kangkung**, **Cabai Rawit**, **Tomat**, and **Singkong** through visual lifecycle stages (`Benih` → `Tumbuh` → `Siap Panen`). Sell harvests to recurring `Pesanan Tengkulak Desa` or consume them in the kitchen.
- **Day/Night Cycle, Dynamic Weather & Monthly PLN Bills**: Smooth dawn/day/dusk/night ambient lighting with warm radial light pools around powered bulbs at night. Dynamic weather (`Cerah`, `Mendung`, `Hujan Kampung`) hydrates outdoor crops and refills *Toren Air* tanks. Cumulative Watt-hour usage generates itemized monthly **Tagihan Listrik PLN 2005** bills in the Inbox with temporary disconnection for overdue bills.
- **Pos Paket 2005 Minigame (with Paket Kilat)**: Pack standard and **Paket Kilat (Express)** parcels requiring double padding (`Ganda (Koran + Kardus)`), tape, carbon-copy `Resi` destination matching, and stamps for higher bonus Rupiah wages.
- **Procedural Web Audio Soundscape**: Zero-dependency Web Audio API cues (UI clicks, tile placement, MCB *jeglek* snap, *motor bebek* hum, rain patter/night crickets, packing tape tear, stamp thud) with persistent HUD mute toggle.
- **Backward-Compatible Persistence**: Safe `localStorage` auto/manual saves and JSON export/import that automatically migrate Phase 1 saves to Phase 2.

## Tech Stack
- Next.js (App Router, TypeScript)
- Tailwind CSS
- Lucide React Icons
- HTML5 Canvas (2D Grid Simulation) & Web Audio API

## Local Development & Vercel Deployment
```bash
npm install
npx tsc --noEmit
npm run build
```
Ready for zero-config deployment on Vercel.