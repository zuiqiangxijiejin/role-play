"use client";

import { useEffect, useMemo, useState } from "react";

type HexTile = {
  id: string;
  q: number;
  r: number;
  name: string;
  color: string;
  fontSize: number;
};

type HexMapEditorProps = {
  title: string;
  description: string;
  tiles: HexTile[];
  onChange: (tiles: HexTile[]) => void;
  layoutEditable?: boolean;
  className?: string;
};

const HEX_SIZE = 34;
const SQRT3 = Math.sqrt(3);
const DIRECTIONS = [
  { q: 1, r: 0, label: "右" },
  { q: 1, r: -1, label: "右上" },
  { q: 0, r: -1, label: "左上" },
  { q: -1, r: 0, label: "左" },
  { q: -1, r: 1, label: "左下" },
  { q: 0, r: 1, label: "右下" },
] as const;

function sanitizeColor(color: string) {
  return /^#[0-9a-fA-F]{6}$/.test(color.trim()) ? color.trim() : "#7c9d96";
}

function sanitizeFontSize(fontSize: number) {
  if (!Number.isFinite(fontSize)) {
    return 11;
  }
  return Math.min(24, Math.max(8, Math.round(fontSize)));
}

function createTile(partial?: Partial<HexTile>): HexTile {
  return {
    id: partial?.id || `tile_${Math.random().toString(36).slice(2, 10)}`,
    q: partial?.q ?? 0,
    r: partial?.r ?? 0,
    name: partial?.name || "新地块",
    color: partial?.color || "#7c9d96",
    fontSize: sanitizeFontSize(partial?.fontSize ?? 11),
  };
}

function axialToPixel(q: number, r: number) {
  return {
    x: HEX_SIZE * SQRT3 * (q + r / 2),
    y: HEX_SIZE * 1.5 * r,
  };
}

function hexPoints(size: number) {
  return Array.from({ length: 6 }, (_, index) => {
    const angle = (Math.PI / 180) * (60 * index);
    const x = size * Math.cos(angle);
    const y = size * Math.sin(angle);
    return `${x},${y}`;
  }).join(" ");
}

const HEX_POINTS = hexPoints(HEX_SIZE);

function findTile(tiles: HexTile[], q: number, r: number) {
  return tiles.find((tile) => tile.q === q && tile.r === r);
}

export function HexMapEditor({
  title,
  description,
  tiles,
  onChange,
  layoutEditable = true,
  className = "",
}: HexMapEditorProps) {
  const [selectedTileId, setSelectedTileId] = useState<string | null>(null);

  const selectedTile = useMemo(
    () => tiles.find((tile) => tile.id === selectedTileId) || null,
    [selectedTileId, tiles],
  );

  useEffect(() => {
    if (tiles.length === 0) {
      setSelectedTileId(null);
      return;
    }

    if (!selectedTileId || !tiles.some((tile) => tile.id === selectedTileId)) {
      setSelectedTileId(tiles[0].id);
    }
  }, [selectedTileId, tiles]);

  function ensureOrigin() {
    if (tiles.length === 0) {
      const tile = createTile({ name: "起始地块" });
      onChange([tile]);
      setSelectedTileId(tile.id);
    }
  }

  function patchTile(id: string, patch: Partial<HexTile>) {
    onChange(
      tiles.map((tile) =>
        tile.id === id
          ? {
              ...tile,
              ...patch,
              color: patch.color === undefined ? tile.color : sanitizeColor(patch.color),
              fontSize: patch.fontSize === undefined ? tile.fontSize : sanitizeFontSize(patch.fontSize),
            }
          : tile,
      ),
    );
  }

  function addNeighbor(sourceId: string, dq: number, dr: number) {
    const source = tiles.find((tile) => tile.id === sourceId);
    if (!source) {
      return;
    }

    const q = source.q + dq;
    const r = source.r + dr;
    if (findTile(tiles, q, r)) {
      return;
    }

    const newTile = createTile({
      q,
      r,
      name: `${source.name || "地块"}相邻区域`,
      color: source.color,
      fontSize: source.fontSize,
    });

    onChange([...tiles, newTile]);
    setSelectedTileId(newTile.id);
  }

  function removeTile(id: string) {
    if (!layoutEditable || tiles.length <= 1) {
      return;
    }

    const nextTiles = tiles.filter((tile) => tile.id !== id);
    onChange(nextTiles);
    setSelectedTileId(nextTiles[0]?.id || null);
  }

  if (tiles.length === 0) {
    return (
      <section className={`space-y-4 rounded-[28px] border border-line bg-white/[0.03] p-5 ${className}`}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-medium text-ink">{title}</h2>
            <p className="mt-1 text-sm leading-7 text-mist">{description}</p>
          </div>
          {layoutEditable ? (
            <button
              type="button"
              onClick={ensureOrigin}
              className="rounded-2xl border border-line px-4 py-2 text-sm text-mist transition hover:border-white/20 hover:text-ink"
            >
              创建第一个地块
            </button>
          ) : null}
        </div>

        <div className="rounded-3xl border border-dashed border-line bg-dusk/40 p-5 text-sm leading-7 text-mist">
          {layoutEditable ? "地图还没有地块，先创建一个起始地块吧。" : "这张剧情卡当前还没有配置地图。"}
        </div>
      </section>
    );
  }

  const positions = tiles.map((tile) => {
    const point = axialToPixel(tile.q, tile.r);
    return { tile, ...point };
  });
  const minX = Math.min(...positions.map((item) => item.x)) - HEX_SIZE - 24;
  const maxX = Math.max(...positions.map((item) => item.x)) + HEX_SIZE + 24;
  const minY = Math.min(...positions.map((item) => item.y)) - HEX_SIZE - 24;
  const maxY = Math.max(...positions.map((item) => item.y)) + HEX_SIZE + 24;
  const width = maxX - minX;
  const height = maxY - minY;

  return (
    <section className={`space-y-4 rounded-[28px] border border-line bg-white/[0.03] p-5 ${className}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-medium text-ink">{title}</h2>
          <p className="mt-1 text-sm leading-7 text-mist">{description}</p>
        </div>
        {layoutEditable ? (
          <button
            type="button"
            onClick={ensureOrigin}
            className="rounded-2xl border border-line px-4 py-2 text-sm text-mist transition hover:border-white/20 hover:text-ink"
          >
            添加起始地块
          </button>
        ) : null}
      </div>

      <div className="rounded-3xl border border-line bg-dusk/40 p-4">
        <div className="overflow-x-auto">
          <svg viewBox={`${minX} ${minY} ${width} ${height}`} className="h-[360px] min-w-[420px] w-full" shapeRendering="geometricPrecision">
            {positions.map(({ tile, x, y }) => {
              const active = tile.id === selectedTileId;
              return (
                <g key={tile.id} transform={`translate(${x}, ${y})`} className="cursor-pointer" onClick={() => setSelectedTileId(tile.id)}>
                  <polygon points={HEX_POINTS} fill={sanitizeColor(tile.color)} stroke="none" />
                  {active ? <polygon points={HEX_POINTS} fill="none" stroke="#f6bd60" strokeWidth="4" strokeLinejoin="round" pointerEvents="none" /> : null}
                  <text textAnchor="middle" dominantBaseline="middle" fill="#111827" fontSize={sanitizeFontSize(tile.fontSize)} fontWeight="700">
                    {(tile.name || "地块").slice(0, 8)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
        <p className="mt-3 text-xs text-mist">点击任意六边形即可编辑该地块。</p>
      </div>

      {selectedTile ? (
        <div className="rounded-3xl border border-line bg-dusk/50 p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-medium text-ink">{selectedTile.name || "未命名地块"}</h3>
              <p className="mt-1 text-xs text-mist">{`坐标：q ${selectedTile.q} / r ${selectedTile.r}`}</p>
            </div>
            {layoutEditable ? (
              <button type="button" onClick={() => removeTile(selectedTile.id)} disabled={tiles.length <= 1} className="rounded-2xl border border-rose-500/40 px-3 py-2 text-sm text-rose-200 transition hover:bg-rose-500/10 disabled:cursor-not-allowed disabled:opacity-60">
                删除地块
              </button>
            ) : null}
          </div>

          <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_180px]">
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm text-mist">地块名称</label>
                <input value={selectedTile.name} onChange={(event) => patchTile(selectedTile.id, { name: event.target.value })} className="w-full rounded-2xl border border-line bg-white/5 px-4 py-3 text-sm text-ink outline-none transition focus:border-accent" placeholder="例如：王都北门" />
              </div>

              <div className="space-y-2">
                <label className="text-sm text-mist">地块颜色</label>
                <div className="flex gap-3">
                  <input type="color" value={sanitizeColor(selectedTile.color)} onChange={(event) => patchTile(selectedTile.id, { color: event.target.value })} className="h-12 w-16 rounded-xl border border-line bg-transparent p-1" />
                  <input value={selectedTile.color} onChange={(event) => patchTile(selectedTile.id, { color: event.target.value })} className="flex-1 rounded-2xl border border-line bg-white/5 px-4 py-3 text-sm text-ink outline-none transition focus:border-accent" placeholder="#7c9d96" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm text-mist">名称字号</label>
                <div className="flex items-center gap-3">
                  <input type="range" min={8} max={24} step={1} value={sanitizeFontSize(selectedTile.fontSize)} onChange={(event) => patchTile(selectedTile.id, { fontSize: Number(event.target.value) })} className="flex-1" />
                  <input type="number" min={8} max={24} value={sanitizeFontSize(selectedTile.fontSize)} onChange={(event) => patchTile(selectedTile.id, { fontSize: Number(event.target.value) })} className="w-20 rounded-2xl border border-line bg-white/5 px-3 py-2 text-sm text-ink outline-none transition focus:border-accent" />
                </div>
              </div>
            </div>

            {layoutEditable ? (
              <div className="space-y-2">
                <p className="text-sm text-mist">从这个地块继续扩展</p>
                <div className="grid grid-cols-2 gap-2">
                  {DIRECTIONS.map((direction) => {
                    const occupied = Boolean(findTile(tiles, selectedTile.q + direction.q, selectedTile.r + direction.r));
                    return (
                      <button
                        key={`${selectedTile.id}-${direction.label}`}
                        type="button"
                        onClick={() => addNeighbor(selectedTile.id, direction.q, direction.r)}
                        disabled={occupied}
                        className="rounded-2xl border border-line px-3 py-2 text-sm text-ink transition hover:border-white/20 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {occupied ? `${direction.label}已占用` : `添加${direction.label}`}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}
