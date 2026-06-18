"use client";

import { useMemo, useState } from "react";
import type { Weapon, WeaponCategory, StatKey } from "@/lib/types";
import { WEAPON_CATEGORIES, STATS_META } from "@/lib/meta";

type CategoryFilter = "all" | WeaponCategory;

const MAX_COMPARE = 2;

export default function ArsenalView({ weapons }: { weapons: Weapon[] }) {
  const [filter, setFilter] = useState<CategoryFilter>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const filtered = useMemo(
    () =>
      filter === "all"
        ? weapons
        : weapons.filter((w) => w.type === filter),
    [weapons, filter],
  );

  const filteredCount = filtered.length;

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
        <div className="text-xs text-ink-faint">
          当前显示 <span className="text-white">{filteredCount}</span> 把
        </div>
      </section>

      <CategoryTabs
        filter={filter}
        onChange={setFilter}
        options={filters}
        countsByCategory={getCounts(weapons)}
      />

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((w) => {
          const expanded = expandedId === w.id;
          const compared = compareIds.includes(w.id);
          return (
            <WeaponCard
              key={w.id}
              weapon={w}
              expanded={expanded}
              compared={compared}
              compareDisabled={!compared && compareIds.length >= MAX_COMPARE}
              onToggleExpand={() =>
                setExpandedId((prev) => (prev === w.id ? null : w.id))
              }
              onToggleCompare={() => toggleCompare(w.id)}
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
  expanded,
  compared,
  compareDisabled,
  onToggleExpand,
  onToggleCompare,
}: {
  weapon: Weapon;
  expanded: boolean;
  compared: boolean;
  compareDisabled: boolean;
  onToggleExpand: () => void;
  onToggleCompare: () => void;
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
                value={weapon[s.key]}
                unit={s.unit}
                higherIsBetter={s.higherIsBetter}
              />
            ))}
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
  maxSlots,
  onRemove,
  onClear,
}: {
  weapons: Weapon[];
  maxSlots: number;
  onRemove: (id: string) => void;
  onClear: () => void;
}) {
  if (weapons.length === 0) return null;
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
          {STATS_META.map((s) => (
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
    .map((w) => w[statKey])
    .filter((v): v is number => typeof v === "number");
  const hasComparableValues = values.length > 0;
  const best = higherIsBetter ? Math.max(...values) : Math.min(...values);
  const worst = higherIsBetter ? Math.min(...values) : Math.max(...values);
  const globalMax = Math.max(...values.map((v) => Math.abs(v))) || 1;

  return (
    <div className="grid items-center gap-2 rounded-sm border border-base-700 bg-base-950/40 px-3 py-2 sm:grid-cols-[160px_1fr_1fr]">
      <div className="text-xs text-ink-muted">{label}</div>
      {weapons.map((w, idx) => {
        const v = w[statKey];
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
              {formatValue(v)}
              {typeof v === "number" && unit ? <span className="ml-0.5 text-[10px] text-ink-faint">{unit}</span> : null}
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
