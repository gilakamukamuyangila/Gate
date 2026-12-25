import { GameState, Tile } from "../types";

export function isWalkable(tile: Tile): boolean {
  if (tile.zone === "selokan" || tile.zone === "sawah") return false;
  if (
    tile.wall === "bilik_bambu" ||
    tile.wall === "batako" ||
    tile.wall === "bata_merah" ||
    tile.wall === "window" ||
    tile.wall === "fence_bambu" ||
    tile.wall === "neighbor_wall"
  ) {
    return false;
  }
  return true;
}

export function findPath(
  state: GameState,
  startX: number,
  startY: number,
  goalX: number,
  goalY: number
): Array<{ x: number; y: number }> {
  const sx = Math.round(startX);
  const sy = Math.round(startY);
  const gx = Math.round(goalX);
  const gy = Math.round(goalY);

  if (sx === gx && sy === gy) return [];
  if (
    gx < 0 ||
    gy < 0 ||
    gx >= state.mapWidth ||
    gy >= state.mapHeight
  ) {
    return [];
  }

  const key = (x: number, y: number) => `${x},${y}`;
  const open: Array<{ x: number; y: number; g: number; f: number }> = [
    { x: sx, y: sy, g: 0, f: Math.abs(gx - sx) + Math.abs(gy - sy) },
  ];
  const cameFrom = new Map<string, { x: number; y: number }>();
  const gScore = new Map<string, number>([[key(sx, sy), 0]]);
  const closed = new Set<string>();

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  let iterations = 0;
  while (open.length > 0 && iterations < 1200) {
    iterations++;
    open.sort((a, b) => a.f - b.f);
    const current = open.shift()!;
    const ck = key(current.x, current.y);

    if (current.x === gx && current.y === gy) {
      const path: Array<{ x: number; y: number }> = [];
      let cur: { x: number; y: number } | undefined = { x: gx, y: gy };
      while (cur && !(cur.x === sx && cur.y === sy)) {
        path.unshift(cur);
        cur = cameFrom.get(key(cur.x, cur.y));
      }
      return path;
    }

    closed.add(ck);

    for (const [dx, dy] of dirs) {
      const nx = current.x + dx;
      const ny = current.y + dy;
      if (nx < 0 || ny < 0 || nx >= state.mapWidth || ny >= state.mapHeight) {
        continue;
      }
      const nk = key(nx, ny);
      if (closed.has(nk)) continue;
      const tile = state.tiles[ny][nx];
      if (!isWalkable(tile) && !(nx === gx && ny === gy)) continue;

      const tentativeG = current.g + 1;
      const prevG = gScore.get(nk);
      if (prevG === undefined || tentativeG < prevG) {
        cameFrom.set(nk, { x: current.x, y: current.y });
        gScore.set(nk, tentativeG);
        const h = Math.abs(gx - nx) + Math.abs(gy - ny);
        open.push({ x: nx, y: ny, g: tentativeG, f: tentativeG + h });
      }
    }
  }

  return [];
}
