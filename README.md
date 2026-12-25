# Kampung 2005: Rumah & Resi

A 2D grid-based life-sim, home-engineering sandbox, and text/task-driven web game set in rural Indonesia in the year **2005**.

## Features
- **Autonomous DOT Protagonist**: Needs-driven AI (Hunger, Energy, Hygiene, Bladder, Mood) with grid A* pathfinding and daily routines, including commuting on a 2005 underbone motorbike (*motor bebek*) to work (`08:00 – 16:00`).
- **2D House & Utility Engineering Sandbox**: Expand your starter *rumah kampung sederhana* placed in the bottom-right corner of the plot (leaving open front and left side yards). Wire **PLN Meter → MCB Breaker → Copper Wires → Switches/Lights/Appliances** (with *jeglek* breaker trips when overloaded) and plumb **Well / Electric Pump / Toren Tank → PVC Clean Pipes → Waste Pipes → Septic Tank / Rear Selokan**.
- **2005 Village Spatial Layout**: North rice paddies (*Sawah*) with wind ripples, wide animated irrigation ditch (*Selokan Besar*), West neighbor houses (*Rumah Tetangga*), expandable East plot (*Tanah Dijual*), and wide South village road (*Jalan Desa*).
- **Pos Paket 2005 Minigame**: Choose between manual parcel packing for bonus Rupiah wages or automatic shift simulation. Match box sizes, padding (*Koran Bekas* / *Kardus Lipat*), tape (*Lakban*), carbon-copy `Resi` destination codes, and stamps (*Prangko*).
- **Persistence**: Automatic/manual `localStorage` saves plus JSON export/import.

## Tech Stack
- Next.js (App Router, TypeScript)
- Tailwind CSS
- Lucide React Icons
- HTML5 Canvas (2D Grid Simulation)

## Local Development
```bash
npm install
npm run dev
```

## Production Build & Vercel Deployment
```bash
npx tsc --noEmit
npm run build
```
Ready for zero-config deployment on Vercel.