"use client";

import { useMemo, useState, useEffect } from "react";
import type { Weapon, WeaponCategory, StatKey } from "@/lib/types";
import { WEAPON_CATEGORIES, STATS_META, EXTENDED_STATS_META, SCORE_WEIGHTS } from "@/lib/meta";

type CategoryFilter = "all" | WeaponCategory;
type SortKey = "name" | "score" | "damage" | "fireRate";
type SortOrder = "asc" | "desc";

interface RangeFilter {
  min: number | null;
  max: number | null;
}

type StatRangeFilters = Partial<Record<StatKey, RangeFilter>>;

const MAX_COMPARE = 2;

// ─── 评分算法 ───────────────────────────────────────────────
// 1. 在同类武器中归一化每项属性（0–100）
// 2. 换弹/后坐力取反（数值越低越好 → 归一化时也越高越好）
// 3. 按类型权重加权求和
function computeScore(weapon: Weapon, categoryWeapons: Weapon[]): number {
  const weights = SCORE_WEIGHTS[weapon.type] ?? {};
  const statKeys = Object.keys(weights) as StatKey[];
  if (statKeys.length === 0) return 0;

  // 计算每项的 min/max（仅同类武器，非 null）
  const mins: Record<string, number> = {};
  const maxs: Record<string, number> = {};
  for (const key of statKeys) {
    const vals = categoryWeapons
      .map((w) => w[key])
      .filter((v): v is number => typeof v === "number");
    mins[key] = Math.min(...vals);
    maxs[key] = Math.max(...vals);
  }

  let total = 0;
  let weightSum = 0;
  for (const key of statKeys) {
    const raw = weapon[key];
    if (typeof raw !== "number") continue;
    const min = mins[key];
    const max = maxs[key];
    const weight = weights[key] ?? 0;
    if (weight === 0) continue;

    let normalized = 0;
    if (max !== min) {
      normalized = (raw - min) / (max - min);
    }
    // 换弹/后坐力数值越低越好 → 反转归一化值
    const meta = STATS_META.find((s) => s.key === key);
    if (meta && !meta.higherIsBetter) normalized = 1 - normalized;

    total += normalized * weight;
    weightSum += weight;
  }

  return weightSum > 0 ? Math.round((total / weightSum) * 100) : 0;
}

// ─── 雷达图 ────────────────────────────────────────────────
function RadarChart({ weapons, scores, stats }: { weapons: Weapon[]; scores: number[]; stats?: typeof STATS_META }) {
  const axes = stats ?? STATS_META;
  const SIZE = 240;
  const CX = SIZE / 2;
  const CY = SIZE / 2;
  const R = 90;
  const N = axes.length;
  const DEG = (360 / N) * (Math.PI / 180);

  function point(i: number, scale = 1): [number, number] {
    const angle = i * DEG - Math.PI / 2;
    return [CX + R * scale * Math.cos(angle), CY + R * scale * Math.sin(angle)];
  }

  function polygon(weaponIdx: number): string {
    return axes
      .map((_, i) => {
        const raw = weapons[weaponIdx][axes[i].key as keyof Weapon];
        const maxVal = Math.max(...weapons.map((w) => w[axes[i].key as keyof Weapon] as number).filter((v) => typeof v === "number"), 1);
        const minVal = Math.min(...weapons.map((w) => w[axes[i].key as keyof Weapon] as number).filter((v) => typeof v === "number"), 0);
        const range = maxVal - minVal || 1;
        let norm = typeof raw === "number" ? (raw - minVal) / range : 0.5;
        if (!axes[i].higherIsBetter) norm = 1 - norm;
        return point(i, norm).join(",");
      })
      .join(" ");
  }

  const COLORS = ["#ff7a1a", "#4b9eff", "#4bff9a", "#ff4b9a"];
  const gridLevels = [0.25, 0.5, 0.75, 1];

  return (
    <div className="mt-4 flex flex-col items-center">
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} className="overflow-visible">
        {/* 网格圆 */}
        {gridLevels.map((l) => (
          <polygon
            key={l}
            points={axes.map((_, i) => point(i, l).join(",")).join(" ")}
            fill="none"
            stroke="#1e2e1e"
            strokeWidth={1}
          />
        ))}
        {/* 轴线 */}
        {axes.map((_, i) => {
          const [ex, ey] = point(i, 1);
          return <line key={i} x1={CX} y1={CY} x2={ex} y2={ey} stroke="#1e2e1e" strokeWidth={1} />;
        })}
        {/* 轴标签 */}
        {axes.map((s, i) => {
          const [lx, ly] = point(i, 1.25);
          return (
            <text
              key={s.key}
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#7ea07f"
              fontSize={10}
              fontFamily="monospace"
            >
              {s.label}
            </text>
          );
        })}
        {/* 武器多边形 */}
        {weapons.map((w, wi) => (
          <polygon
            key={w.id}
            points={polygon(wi)}
            fill={COLORS[wi % COLORS.length]}
            fillOpacity={0.15}
            stroke={COLORS[wi % COLORS.length]}
            strokeWidth={2}
          />
        ))}
      </svg>
      {/* 图例 */}
      <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1">
        {weapons.map((w, wi) => (
          <div key={w.id} className="flex items-center gap-1.5 text-xs">
            <div className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[wi % COLORS.length] }} />
            <span className="text-ink-muted">{w.name}</span>
            <span className="font-mono text-white">{scores[wi]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── 主组件 ────────────────────────────────────────────────
export default function ArsenalView({ weapons }: { weapons: Weapon[] }) {
  const [filter, setFilter] = useState<CategoryFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [rangeFilters, setRangeFilters] = useState<StatRangeFilters>({});
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  // 从 localStorage 加载收藏
  useEffect(() => {
    try {
      const raw = localStorage.getItem("delta-arsenal-favorites");
      if (raw) setFavorites(new Set(JSON.parse(raw)));
    } catch {}
  }, []);

  function toggleFavorite(id: string) {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      localStorage.setItem("delta-arsenal-favorites", JSON.stringify([...next]));
      return next;
    });
  }

  // 评分（同类武器内归一化）
  const weaponScores = useMemo(() => {
    const map = new Map<string, number>();
    for (const w of weapons) {
      const cat = weapons.filter((c) => c.type === w.type);
      map.set(w.id, computeScore(w, cat));
    }
    return map;
  }, [weapons]);

  const filtered = useMemo(() => {
    let result = filter === "all" ? weapons : weapons.filter((w) => w.type === filter);

    if (showFavoritesOnly) {
      result = result.filter((w) => favorites.has(w.id));
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter((w) =>
        w.name.toLowerCase().includes(query) ||
        w.caliber?.toLowerCase().includes(query) ||
        w.typeLabel.toLowerCase().includes(query)
      );
    }

    for (const key of Object.keys(rangeFilters) as StatKey[]) {
      const range = rangeFilters[key];
      if (!range) continue;
      result = result.filter((w) => {
        const value = w[key];
        if (value === null || value === undefined) return true;
        if (range.min !== null && value < range.min) return false;
        if (range.max !== null && value > range.max) return false;
        return true;
      });
    }

    // 排序
    result = [...result].sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case "name":
          cmp = a.name.localeCompare(b.name, "zh");
          break;
        case "score":
          cmp = (weaponScores.get(a.id) ?? 0) - (weaponScores.get(b.id) ?? 0);
          break;
        case "damage":
          cmp = (a.damage ?? 0) - (b.damage ?? 0);
          break;
        case "fireRate":
          cmp = (a.fireRate ?? 0) - (b.fireRate ?? 0);
          break;
      }
      return sortOrder === "asc" ? cmp : -cmp;
    });

    return result;
  }, [weapons, filter, searchQuery, rangeFilters, sortKey, sortOrder, weaponScores, showFavoritesOnly, favorites]);

  const filteredCount = filtered.length;

  function setRangeFilter(statKey: StatKey, min: number | null, max: number | null) {
    setRangeFilters((prev) => ({ ...prev, [statKey]: { min, max } }));
  }

  function clearRangeFilters() {
    setRangeFilters({});
  }

  const compareWeapons = useMemo(
    () =>
      compareIds
        .map((id) => weapons.find((w) => w.id === id))
        .filter((w): w is Weapon => Boolean(w)),
    [compareIds, weapons],
  );

  function toggleCompare(id: string) {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= MAX_COMPARE) return prev;
      return [...prev, id];
    });
  }

  function clearCompare() {
    setCompareIds([]);
  }

  const filters: { id: CategoryFilter; label: string }[] = [
    { id: "all", label: "全部" },
    ...WEAPON_CATEGORIES.map((c) => ({ id: c.id, label: c.label })),
  ];

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="section-title">ARSENAL / 01</div>
          <h1 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
            武器库
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-muted">
            共 {weapons.length} 把武器，点击卡片查看详细数据。选中最多 {MAX_COMPARE} 把进行横向对比。
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="搜索武器、口径..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-sm border border-base-700 bg-base-950 pl-9 pr-4 py-2 text-sm text-white placeholder:text-ink-faint outline-none focus:border-accent/60 sm:w-64"
            />
          </div>
          <div className="flex items-center gap-2">
            <div className="text-xs text-ink-faint">
              当前显示 <span className="text-white">{filteredCount}</span> 把
            </div>
            <button
              type="button"
              onClick={() => setShowFavoritesOnly((v) => !v)}
              title={showFavoritesOnly ? "显示全部" : "只看收藏"}
              className={
                "flex items-center gap-1 rounded-sm border px-2 py-1.5 text-xs transition " +
                (showFavoritesOnly
                  ? "border-yellow-500/60 bg-yellow-500/10 text-yellow-400"
                  : "border-base-700 text-ink-muted hover:border-yellow-500/40 hover:text-yellow-400")
              }
            >
              <svg className="h-3.5 w-3.5" fill={showFavoritesOnly ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
              <span>收藏</span>
              <span className="font-mono text-[10px]">({favorites.size})</span>
            </button>
            <select
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as SortKey)}
              className="rounded-sm border border-base-700 bg-base-950 px-2 py-1.5 text-xs text-white outline-none focus:border-accent/60"
            >
              <option value="name">按名称</option>
              <option value="score">按评分</option>
              <option value="damage">按伤害</option>
              <option value="fireRate">按射速</option>
            </select>
            <button
              type="button"
              onClick={() => setSortOrder((o) => (o === "asc" ? "desc" : "asc"))}
              title={sortOrder === "asc" ? "升序" : "降序"}
              className="rounded-sm border border-base-700 bg-base-950 p-1.5 text-xs text-ink-muted hover:text-white"
            >
              {sortOrder === "asc" ? "↑升" : "↓降"}
            </button>
          </div>
        </div>
      </section>

      <CategoryTabs
        filter={filter}
        onChange={setFilter}
        options={filters}
        countsByCategory={getCounts(weapons)}
      />

      <button
        type="button"
        onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
        className="flex items-center justify-center gap-2 rounded-sm border border-base-700 bg-base-900/60 py-2 text-sm text-ink-muted hover:text-white"
      >
        <svg className={`h-4 w-4 transition-transform ${showAdvancedFilters ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
        高级筛选 {showAdvancedFilters ? "(收起)" : "(展开)"}
      </button>

      {showAdvancedFilters && (
        <div className="rounded-lg border border-base-700 bg-base-900/60 p-4">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs uppercase tracking-[0.2em] text-tactical-300">属性范围筛选</span>
            <button
              type="button"
              onClick={clearRangeFilters}
              className="text-xs text-ink-muted hover:text-white"
            >
              清除所有筛选
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {STATS_META.map((stat) => (
              <RangeFilterInput
                key={stat.key}
                statKey={stat.key}
                label={stat.label}
                unit={stat.unit}
                filter={rangeFilters[stat.key]}
                onChange={(min, max) => setRangeFilter(stat.key, min, max)}
              />
            ))}
          </div>
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((w) => {
          const expanded = expandedId === w.id;
          const compared = compareIds.includes(w.id);
          return (
            <WeaponCard
              key={w.id}
              weapon={w}
              score={weaponScores.get(w.id) ?? 0}
              expanded={expanded}
              compared={compared}
              compareDisabled={!compared && compareIds.length >= MAX_COMPARE}
              isFavorite={favorites.has(w.id)}
              onToggleExpand={() =>
                setExpandedId((prev) => (prev === w.id ? null : w.id))
              }
              onToggleCompare={() => toggleCompare(w.id)}
              onToggleFavorite={() => toggleFavorite(w.id)}
            />
          );
        })}
        {filtered.length === 0 && (
          <div className="col-span-full panel flex h-40 items-center justify-center text-sm text-ink-muted">
            当前筛选条件下没有武器
          </div>
        )}
      </section>

      <CompareBar
        weapons={compareWeapons}
        weaponScores={weaponScores}
        maxSlots={MAX_COMPARE}
        onRemove={toggleCompare}
        onClear={clearCompare}
      />
    </div>
  );
}

function getCounts(weapons: Weapon[]): Record<string, number> {
  const map: Record<string, number> = { all: weapons.length };
  for (const c of WEAPON_CATEGORIES) map[c.id] = 0;
  for (const w of weapons) map[w.type] = (map[w.type] ?? 0) + 1;
  return map;
}

function CategoryTabs({
  filter,
  onChange,
  options,
  countsByCategory,
}: {
  filter: CategoryFilter;
  onChange: (f: CategoryFilter) => void;
  options: { id: CategoryFilter; label: string }[];
  countsByCategory: Record<string, number>;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-base-700 bg-base-900/60 p-2">
      {options.map((o) => {
        const active = filter === o.id;
        const count = countsByCategory[o.id] ?? 0;
        return (
          <button
            key={o.id}
            onClick={() => onChange(o.id)}
            className={
              "flex items-center gap-2 rounded-sm border px-3 py-1.5 text-sm transition " +
              (active
                ? "border-accent/60 bg-accent/15 text-white shadow-glow"
                : "border-transparent text-ink-muted hover:border-base-600 hover:text-white")
            }
          >
            <span>{o.label}</span>
            <span
              className={
                "rounded-sm px-1.5 py-0.5 text-[10px] " +
                (active ? "bg-accent/20 text-accent" : "bg-base-800 text-ink-faint")
              }
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function WeaponCard({
  weapon,
  score,
  expanded,
  compared,
  compareDisabled,
  isFavorite,
  onToggleExpand,
  onToggleCompare,
  onToggleFavorite,
}: {
  weapon: Weapon;
  score: number;
  expanded: boolean;
  compared: boolean;
  compareDisabled: boolean;
  isFavorite: boolean;
  onToggleExpand: () => void;
  onToggleCompare: () => void;
  onToggleFavorite: () => void;
}) {
  return (
    <div
      className={
        "relative flex flex-col rounded-lg border bg-base-900/80 transition " +
        (compared
          ? "border-accent/70 shadow-glow"
          : "border-base-700 hover:border-tactical-500/50")
      }
    >
      <button
        type="button"
        onClick={onToggleExpand}
        className="flex flex-1 flex-col items-start gap-3 p-4 text-left"
      >
        <div className="flex w-full items-start justify-between gap-3">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-tactical-300">
              {weapon.typeLabel}
              {weapon.caliber ? ` · ${weapon.caliber}` : ""}
            </div>
            <h3 className="mt-1 text-lg font-semibold text-white">
              {weapon.name}
            </h3>
          </div>
          <div
            className="flex h-8 w-8 flex-shrink-0 flex-col items-center justify-center rounded-sm border border-accent/40 bg-accent/10"
            title={`综合评分（同类武器归一化）`}
          >
            <span className="font-mono text-sm font-bold leading-none text-accent">{score}</span>
            <span className="font-mono text-[8px] text-ink-faint">分</span>
          </div>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onToggleFavorite(); }}
            title={isFavorite ? "取消收藏" : "添加收藏"}
            className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-sm border border-base-700 text-ink-muted transition hover:border-yellow-500/50 hover:text-yellow-400"
          >
            <svg
              className="h-4 w-4"
              fill={isFavorite ? "currentColor" : "none"}
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
            </svg>
          </button>
          <span
            className={
              "flex h-7 w-7 items-center justify-center rounded-sm border text-xs " +
              (expanded
                ? "border-tactical-500 bg-tactical-900 text-white"
                : "border-base-600 text-ink-muted")
            }
            aria-hidden
          >
            {expanded ? "−" : "+"}
          </span>
        </div>

        <div className="grid w-full grid-cols-3 gap-2 text-xs">
          <StatMini label="伤害" value={weapon.damage} />
          <StatMini label="射速" value={weapon.fireRate} suffix="RPM" />
          <StatMini label="弹匣" value={weapon.magSize} suffix="发" />
          <StatMini label="换弹" value={weapon.reloadTime} suffix="s" />
          <StatMini label="后坐力" value={weapon.recoil} invert />
          <StatMini label="射程" value={weapon.range} suffix="m" />
        </div>

        {expanded && weapon.description && (
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            {weapon.description}
          </p>
        )}

        {expanded && (
          <div className="mt-2 w-full space-y-2">
            <div className="h-px w-full bg-base-700" />
            {STATS_META.map((s) => (
              <StatBar
                key={s.key}
                label={s.label}
                value={weapon[s.key as keyof Weapon] as number | null}
                unit={s.unit}
                higherIsBetter={s.higherIsBetter}
              />
            ))}
            <div className="h-px w-full bg-base-700" />
            <div className="grid grid-cols-2 gap-2">
              {(["armorDamage", "accuracy", "stability", "handling"] as const).map((k) => {
                const meta = EXTENDED_STATS_META.find((m) => m.key === k)!;
                return (
                  <StatBar
                    key={k}
                    label={meta.label}
                    value={weapon[k] as number | null}
                    unit={meta.unit}
                    higherIsBetter={meta.higherIsBetter}
                  />
                );
              })}
            </div>
          </div>
        )}
      </button>

      <div className="flex items-center justify-between border-t border-base-700 px-4 py-2">
        <span className="text-[10px] uppercase tracking-[0.25em] text-ink-faint">
          {expanded ? "DETAIL VIEW" : "COMPACT"}
        </span>
        <button
          type="button"
          onClick={onToggleCompare}
          disabled={compareDisabled}
          className={
            "flex items-center gap-1 rounded-sm border px-2 py-1 text-xs transition " +
            (compared
              ? "border-accent/60 bg-accent/15 text-accent"
              : compareDisabled
                ? "cursor-not-allowed border-base-700 bg-base-800 text-ink-faint"
                : "border-base-600 text-ink-muted hover:border-accent/50 hover:text-white")
          }
        >
          <span>{compared ? "已选中" : "加入对比"}</span>
        </button>
      </div>
    </div>
  );
}

function StatMini({
  label,
  value,
  suffix,
  invert,
}: {
  label: string;
  value: number | null;
  suffix?: string;
  invert?: boolean;
}) {
  return (
    <div className="flex flex-col rounded-sm border border-base-700 bg-base-950/60 p-2">
      <span className="text-[10px] uppercase tracking-wider text-ink-faint">
        {label}
      </span>
      <span className={"font-mono text-sm " + (invert ? "text-ink-muted" : "text-white")}>
        {formatValue(value)}
        {value !== null && suffix ? <span className="ml-0.5 text-[10px] text-ink-faint">{suffix}</span> : null}
      </span>
    </div>
  );
}

function StatBar({
  label,
  value,
  unit,
  higherIsBetter,
  max,
}: {
  label: string;
  value: number | null;
  unit?: string;
  higherIsBetter: boolean;
  max?: number;
}) {
  if (value === null) {
    return (
      <div>
        <div className="flex items-center justify-between text-[11px] text-ink-muted">
          <span>{label}</span>
          <span className="font-mono text-ink-faint">—</span>
        </div>
        <div className="mt-1 h-1.5 overflow-hidden rounded-sm bg-base-800" />
      </div>
    );
  }
  const ceiling = max ?? 100;
  const clamped = Math.max(0, Math.min(ceiling, value));
  const pct = (clamped / ceiling) * 100;
  const color = higherIsBetter
    ? "bg-tactical-500"
    : "bg-accent/80";
  return (
    <div>
      <div className="flex items-center justify-between text-[11px] text-ink-muted">
        <span>{label}</span>
        <span className="font-mono text-white">
          {formatValue(value)}
          {unit ? <span className="ml-1 text-ink-faint">{unit}</span> : null}
        </span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-sm bg-base-800">
        <div className={"h-full " + color} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function CompareBar({
  weapons,
  weaponScores,
  maxSlots,
  onRemove,
  onClear,
}: {
  weapons: Weapon[];
  weaponScores: Map<string, number>;
  maxSlots: number;
  onRemove: (id: string) => void;
  onClear: () => void;
}) {
  const [radarExtended, setRadarExtended] = useState(false);
  if (weapons.length === 0) return null;

  const radarScores = weapons.map((w) => weaponScores.get(w.id) ?? 0);

  return (
    <section className="sticky bottom-4 z-30 rounded-lg border border-base-700 bg-base-900/95 shadow-panel backdrop-blur">
      <div className="flex items-center justify-between gap-2 border-b border-base-700 px-4 py-2">
        <div className="flex items-center gap-2 text-sm">
          <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-accent">
            COMPARE
          </span>
          <span className="text-white">
            已选 {weapons.length}/{maxSlots}
          </span>
        </div>
        <button
          type="button"
          onClick={onClear}
          className="text-xs text-ink-muted hover:text-white"
        >
          清空
        </button>
      </div>

      <div className="p-3 sm:p-4">
        {weapons.length >= 1 && (
          <div className="mb-3 flex flex-col items-center gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRadarExtended(false)}
                className={"rounded-sm border px-2 py-1 text-[10px] transition " + (radarExtended ? "border-base-700 text-ink-faint" : "border-accent/50 text-white")}
              >
                核心
              </button>
              <button
                type="button"
                onClick={() => setRadarExtended(true)}
                className={"rounded-sm border px-2 py-1 text-[10px] transition " + (radarExtended ? "border-accent/50 text-white" : "border-base-700 text-ink-faint")}
              >
                完整
              </button>
            </div>
            <RadarChart weapons={weapons} scores={radarScores} stats={radarExtended ? EXTENDED_STATS_META : STATS_META} />
          </div>
        )}

        <div className="grid gap-2 sm:grid-cols-[160px_1fr_1fr]">
          <div className="hidden sm:flex sm:flex-col sm:justify-center text-xs text-ink-muted">
            属性
          </div>
          {weapons.map((w) => (
            <div
              key={w.id}
              className="flex items-center justify-between rounded-sm border border-base-700 bg-base-950/60 px-3 py-2"
            >
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-tactical-300">
                  {w.typeLabel}
                </div>
                <div className="text-sm font-semibold text-white">{w.name}</div>
              </div>
              <button
                type="button"
                onClick={() => onRemove(w.id)}
                className="text-xs text-ink-muted hover:text-white"
              >
                移除
              </button>
            </div>
          ))}
          {Array.from({ length: maxSlots - weapons.length }).map((_, i) => (
            <div
              key={"slot-" + i}
              className="flex items-center justify-center rounded-sm border border-dashed border-base-700 bg-base-950/40 px-3 py-4 text-xs text-ink-faint"
            >
              空位
            </div>
          ))}
        </div>

        <div className="mt-3 space-y-2">
          {(radarExtended ? EXTENDED_STATS_META : STATS_META).map((s) => (
            <CompareRow
              key={s.key}
              statKey={s.key}
              label={s.label}
              unit={s.unit}
              higherIsBetter={s.higherIsBetter}
              weapons={weapons}
              maxSlots={maxSlots}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function CompareRow({
  statKey,
  label,
  unit,
  higherIsBetter,
  weapons,
  maxSlots,
}: {
  statKey: StatKey;
  label: string;
  unit?: string;
  higherIsBetter: boolean;
  weapons: Weapon[];
  maxSlots: number;
}) {
  const values = weapons
    .map((w) => w[statKey as keyof Weapon] as number | null | undefined)
    .filter((v): v is number => typeof v === "number");
  const hasComparableValues = values.length > 0;
  const best = higherIsBetter ? Math.max(...values) : Math.min(...values);
  const worst = higherIsBetter ? Math.min(...values) : Math.max(...values);
  const globalMax = Math.max(...values.map((v) => Math.abs(v))) || 1;

  // 显示差值：两把武器对比时显示差值
  const diffLabel =
    weapons.length === 2 && values.length === 2
      ? (() => {
          const diff = values[0] - values[1];
          if (diff === 0) return null;
          const sign = diff > 0 ? "+" : "";
          return { diff, label: `${sign}${diff}${unit ?? ""}` };
        })()
      : null;

  return (
    <div className="grid items-center gap-2 rounded-sm border border-base-700 bg-base-950/40 px-3 py-2 sm:grid-cols-[160px_1fr_1fr]">
      <div className="flex items-center gap-1.5 text-xs text-ink-muted">
        <span>{label}</span>
        {diffLabel && (
          <span
            className={
              "ml-1 rounded-xs px-1 py-0.5 font-mono text-[10px] " +
              (diffLabel.diff > 0
                ? "bg-green-500/10 text-green-400"
                : "bg-red-500/10 text-red-400")
            }
            title={`${weapons[0].name} vs ${weapons[1].name}`}
          >
            {diffLabel.diff > 0 ? "+" : ""}
            {diffLabel.diff}
            {unit ?? ""}
          </span>
        )}
      </div>
      {weapons.map((w, idx) => {
        const v = w[statKey as keyof Weapon] as number | null | undefined;
        const isBest =
          typeof v === "number" && values.length > 1 && v === best && best !== worst;
        const pct = typeof v === "number" ? (Math.abs(v) / globalMax) * 100 : 0;
        return (
          <div key={w.id} className="flex items-center gap-2">
            <div className="relative h-1.5 flex-1 overflow-hidden rounded-sm bg-base-800">
              <div
                className={
                  "h-full " + (isBest ? "bg-accent" : "bg-tactical-500")
                }
                style={{ width: `${pct}%` }}
              />
            </div>
            <span
              className={
                "w-16 text-right font-mono text-xs " +
                (isBest ? "text-accent" : "text-white")
              }
              title={statKey}
            >
              {formatValue(v ?? null)}
              {typeof v === "number" && unit ? (
                <span className="ml-0.5 text-[10px] text-ink-faint">{unit}</span>
              ) : null}
            </span>
          </div>
        );
      })}
      {Array.from({ length: maxSlots - weapons.length }).map((_, i) => (
        <div key={"empty-" + i} className="text-xs text-ink-faint">
          —
        </div>
      ))}
    </div>
  );
}

function formatValue(v: number | null) {
  if (v === null) return "—";
  if (Number.isInteger(v)) return v.toString();
  return v.toFixed(1);
}

function RangeFilterInput({
  statKey,
  label,
  unit,
  filter,
  onChange,
}: {
  statKey: StatKey;
  label: string;
  unit?: string;
  filter: RangeFilter | undefined;
  onChange: (min: number | null, max: number | null) => void;
}) {
  const minValue = filter?.min ?? null;
  const maxValue = filter?.max ?? null;

  const handleMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value === "" ? null : parseFloat(e.target.value);
    onChange(value, maxValue);
  };

  const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value === "" ? null : parseFloat(e.target.value);
    onChange(minValue, value);
  };

  return (
    <div className="flex flex-col gap-2">
      <label className="text-xs text-ink-muted">{label}</label>
      <div className="flex items-center gap-1">
        <input
          type="number"
          placeholder="最小"
          value={minValue ?? ""}
          onChange={handleMinChange}
          className="flex-1 rounded-sm border border-base-700 bg-base-950 px-2 py-1.5 text-xs text-white placeholder:text-ink-faint outline-none focus:border-accent/60"
        />
        <span className="text-xs text-ink-faint">~</span>
        <input
          type="number"
          placeholder="最大"
          value={maxValue ?? ""}
          onChange={handleMaxChange}
          className="flex-1 rounded-sm border border-base-700 bg-base-950 px-2 py-1.5 text-xs text-white placeholder:text-ink-faint outline-none focus:border-accent/60"
        />
        {unit && <span className="text-[10px] text-ink-faint">{unit}</span>}
      </div>
    </div>
  );
}
