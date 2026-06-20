"use client";

import { useState, useCallback, useMemo } from "react";

const DEFAULT_DPI = 800;
const DEFAULT_SENS = 5;

const REFERENCE_DPIS = [400, 800, 1200, 1600] as const;

function calcCm360(dpi: number, sens: number): number {
  if (dpi <= 0 || sens <= 0) return 0;
  const raw = (360 / (dpi * sens * 0.022)) * 2.54;
  return Math.round(raw * 100) / 100;
}

// ─── 职业选手预设 ─────────────────────────────────────────
type ProPreset = {
  name: string;
  team: string;
  dpi: number;
  sens: number;
  role: string;
};

const PRO_PRESETS: ProPreset[] = [
  { name: "JTeam·Dragon", team: "JTeam", dpi: 800, sens: 8.0, role: "突击手" },
  { name: "RD鹌鹑", team: "RD", dpi: 800, sens: 5.0, role: "自由人" },
  { name: "TEC黑鬼", team: "TEC", dpi: 1600, sens: 2.5, role: "狙击手" },
  { name: "WBG·Aster", team: "WBG", dpi: 800, sens: 6.0, role: "突击手" },
  { name: "LGE·猎隼", team: "LGE", dpi: 800, sens: 7.0, role: "自由人" },
  { name: "Note13", team: "个人", dpi: 400, sens: 11.0, role: "全能" },
  { name: "Ning", team: "个人", dpi: 800, sens: 9.0, role: "突击手" },
  { name: "Ming", team: "个人", dpi: 1600, sens: 3.0, role: "狙击手" },
];

// ─── 游戏间换算 ─────────────────────────────────────────
type GameId = "delta" | "valorant" | "cs2" | "apex" | "warzone" | "pubg";

const GAMES: { id: GameId; label: string; multiplier: number }[] = [
  { id: "delta", label: "三角洲行动", multiplier: 0.022 },
  { id: "valorant", label: "Valorant", multiplier: 0.07 },
  { id: "cs2", label: "CS2", multiplier: 0.022 },
  { id: "apex", label: "Apex Legends", multiplier: 1.0 },
  { id: "warzone", label: "COD Warzone", multiplier: 0.00666 },
  { id: "pubg", label: "PUBG", multiplier: 0.01 },
];

function sensFromCm360(game: GameId, cm360: number): number {
  const g = GAMES.find((x) => x.id === game)!;
  return Math.round((360 / (cm360 / 2.54)) / g.multiplier * 100) / 100;
}

function cm360FromGame(game: GameId, dpi: number, sens: number): number {
  const g = GAMES.find((x) => x.id === game)!;
  if (dpi <= 0 || sens <= 0) return 0;
  return Math.round((360 / (dpi * sens * g.multiplier)) * 2.54 * 100) / 100;
}

export default function SensitivityView() {
  const [dpi, setDpi] = useState<number>(DEFAULT_DPI);
  const [sens, setSens] = useState<number>(DEFAULT_SENS);
  const [sourceGame, setSourceGame] = useState<GameId>("delta");
  const [showProPresets, setShowProPresets] = useState(false);
  const [showConverter, setShowConverter] = useState(false);

  const cm360 = calcCm360(dpi, sens);

  const reference = useMemo(
    () =>
      REFERENCE_DPIS.map((dpiVal) => ({
        dpi: dpiVal,
        cm360: calcCm360(dpiVal, sens),
      })),
    [sens]
  );

  // 其他游戏的 cm/360 换算
  const gameConversions = useMemo(() => {
    if (cm360 <= 0) return [];
    return GAMES.filter((g) => g.id !== sourceGame).map((g) => {
      const convertedSens = sensFromCm360(g.id, cm360);
      const convertedCm360 = cm360FromGame(g.id, dpi, convertedSens);
      return { game: g, sens: convertedSens, cm360Val: convertedCm360 };
    });
  }, [cm360, sourceGame, dpi]);

  const dpiSliderPct = useCallback(
    (v: number) => ((v - 100) / (3200 - 100)) * 100,
    []
  );

  const sensSliderPct = useCallback(
    (v: number) => ((v - 0.1) / (100 - 0.1)) * 100,
    []
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="section-title">SENS / 03</div>
        <h1 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
          灵敏度计算器
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-muted">
          输入鼠标 DPI 与游戏内灵敏度，换算实际 cm/360°。
          cm/360° 越小，鼠标越灵敏。
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr] xl:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-4">
          <div className="panel p-4">
            <SectionLabel>鼠标设置</SectionLabel>

            <DualInput
              label="DPI"
              value={dpi}
              min={100}
              max={3200}
              step={100}
              decimals={0}
              unit="DPI"
              sliderPct={dpiSliderPct(dpi)}
              onValueChange={setDpi}
            />

            <div className="mt-4">
              <DualInput
                label="游戏灵敏度"
                value={sens}
                min={0.1}
                max={100}
                step={0.1}
                decimals={1}
                unit=""
                sliderPct={sensSliderPct(sens)}
                onValueChange={setSens}
              />
            </div>
          </div>

          <ReferenceTable reference={reference} currentDpi={dpi} />

          {/* 职业选手预设 */}
          <div className="panel p-4">
            <div className="flex items-center justify-between mb-3">
              <SectionLabel>职业选手预设</SectionLabel>
              <button
                type="button"
                onClick={() => setShowProPresets(!showProPresets)}
                className="text-xs text-accent hover:text-white"
              >
                {showProPresets ? "收起" : "展开"}
              </button>
            </div>
            {showProPresets && (
              <div className="grid gap-2 sm:grid-cols-2">
                {PRO_PRESETS.map((p) => {
                  const pcm = calcCm360(p.dpi, p.sens);
                  return (
                    <button
                      key={p.name}
                      type="button"
                      onClick={() => { setDpi(p.dpi); setSens(p.sens); }}
                      className="flex flex-col items-start gap-1 rounded-sm border border-base-700 bg-base-950/40 p-3 text-left transition hover:border-accent/50 hover:bg-accent/5"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-white">{p.name}</span>
                        <span className="rounded-xs bg-base-700 px-1.5 py-0.5 text-[10px] text-ink-faint">{p.team}</span>
                        <span className="text-[10px] text-ink-muted">{p.role}</span>
                      </div>
                      <div className="flex gap-3 text-[11px] text-ink-muted">
                        <span>DPI {p.dpi}</span>
                        <span>灵敏度 {p.sens}</span>
                        <span className="text-accent">cm/360° {pcm}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 游戏间换算 */}
          <div className="panel p-4">
            <div className="flex items-center justify-between mb-3">
              <SectionLabel>游戏间灵敏度换算</SectionLabel>
              <button
                type="button"
                onClick={() => setShowConverter(!showConverter)}
                className="text-xs text-accent hover:text-white"
              >
                {showConverter ? "收起" : "展开"}
              </button>
            </div>
            {showConverter && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-ink-muted">当前设置为</span>
                  <select
                    value={sourceGame}
                    onChange={(e) => setSourceGame(e.target.value as GameId)}
                    className="flex-1 rounded-sm border border-base-700 bg-base-950 px-2 py-1.5 text-xs text-white outline-none"
                  >
                    {GAMES.map((g) => (
                      <option key={g.id} value={g.id}>{g.label}</option>
                    ))}
                  </select>
                </div>
                <div className="rounded-sm border border-base-700 bg-base-950/40 p-3">
                  <div className="text-[11px] text-ink-faint mb-2">
                    换算为三角洲行动（当前 cm/360° = {cm360}）
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {GAMES.filter((g) => g.id !== "delta").map((g) => {
                      const convertedSens = sensFromCm360("delta", cm360);
                      return (
                        <div key={g.id} className="flex items-center justify-between rounded-sm border border-base-800 px-2.5 py-1.5 text-xs">
                          <span className="text-ink-muted">{g.label}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-white">灵敏度 <span className="font-mono text-accent">{convertedSens}</span></span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-4 xl:sticky xl:top-4 xl:self-start">
          <OutputPanel dpi={dpi} sens={sens} cm360={cm360} />
          <HowToReadPanel cm360={cm360} />
        </div>
      </div>
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-xs uppercase tracking-[0.3em] text-tactical-300">
      {children}
    </div>
  );
}

function DualInput({
  label,
  value,
  min,
  max,
  step,
  decimals,
  unit,
  sliderPct,
  onValueChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  decimals: number;
  unit: string;
  sliderPct: number;
  onValueChange: (v: number) => void;
}) {
  const displayVal =
    decimals === 0 ? Math.round(value).toString() : value.toFixed(decimals);

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = parseFloat(e.target.value);
    if (!isNaN(raw)) onValueChange(Math.min(max, Math.max(min, raw)));
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-sm text-white">{label}</span>
        <div className="flex items-center gap-1">
          <input
            type="number"
            min={min}
            max={max}
            step={step}
            value={displayVal}
            onChange={handleInputChange}
            className="w-20 rounded-sm border border-base-700 bg-base-950 px-2 py-1 text-right font-mono text-sm text-white outline-none focus:border-accent/60"
          />
          {unit && (
            <span className="text-xs text-ink-faint">{unit}</span>
          )}
        </div>
      </div>

      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) =>
            onValueChange(parseFloat(e.target.value))
          }
          className="range-accent h-1.5 w-full appearance-none rounded-full bg-base-700 outline-none"
          style={{
            background: `linear-gradient(to right, var(--accent-color, #ff7a1a) ${sliderPct}%, #222826 ${sliderPct}%)`,
          }}
        />
      </div>

      <div className="flex justify-between text-[10px] text-ink-faint">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}

function OutputPanel({
  dpi,
  sens,
  cm360,
}: {
  dpi: number;
  sens: number;
  cm360: number;
}) {
  const quality = cm360 < 20 ? "极快" : cm360 < 40 ? "快" : cm360 < 60 ? "中等" : cm360 < 80 ? "慢" : "极慢";

  return (
    <div className="panel flex flex-col gap-4 p-5">
      <div className="section-title">RESULT</div>

      <div className="flex flex-col items-center gap-1 py-2">
        <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-ink-faint">
          cm / 360°
        </div>
        <div className="text-5xl font-bold font-mono text-white">
          {cm360 > 0 ? cm360 : "—"}
        </div>
        <div className="text-xs text-ink-muted">厘米 / 旋转一圈</div>
      </div>

      <div className="h-px w-full bg-base-700" />

      <div className="grid grid-cols-2 gap-3 text-xs">
        <InfoCell label="鼠标 DPI" value={dpi.toString()} />
        <InfoCell label="游戏灵敏度" value={sens.toFixed(1)} />
        <InfoCell
          label="手感评估"
          value={quality}
          valueClass={
            cm360 < 20
              ? "text-red-400"
              : cm360 < 40
                ? "text-orange-400"
                : cm360 < 60
                  ? "text-tactical-300"
                  : "text-ink-muted"
          }
        />
      </div>

      <div className="rounded-sm border border-accent/30 bg-accent/8 p-3 text-xs text-ink-muted">
        <div className="font-semibold text-white">计算公式</div>
        <div className="mt-1 font-mono text-[11px] text-accent">
          cm/360 = 360 / (DPI × 灵敏度 × 0.022) × 2.54
        </div>
      </div>
    </div>
  );
}

function InfoCell({
  label,
  value,
  valueClass = "text-white",
}: {
  label: string;
  value: string;
  valueClass?: string;
}) {
  return (
    <div className="flex flex-col rounded-sm border border-base-700 bg-base-950/40 px-2.5 py-2">
      <span className="text-[10px] uppercase tracking-wider text-ink-faint">
        {label}
      </span>
      <span className={"mt-0.5 font-mono text-sm font-semibold " + valueClass}>
        {value}
      </span>
    </div>
  );
}

function ReferenceTable({
  reference,
  currentDpi,
}: {
  reference: { dpi: number; cm360: number }[];
  currentDpi: number;
}) {
  return (
    <div className="panel p-4">
      <div className="flex items-center justify-between">
        <SectionLabel>常见 DPI 参考表</SectionLabel>
        <span className="text-[10px] text-ink-faint">
          基于当前灵敏度
        </span>
      </div>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-base-700">
              <th className="pb-2 text-left font-medium text-ink-muted">
                DPI
              </th>
              <th className="pb-2 text-right font-medium text-ink-muted">
                cm/360°
              </th>
              <th className="pb-2 text-right font-medium text-ink-muted">
                手感
              </th>
            </tr>
          </thead>
          <tbody>
            {reference.map((r) => {
              const active = r.dpi === currentDpi;
              return (
                <tr
                  key={r.dpi}
                  className={
                    "border-b border-base-700/60 transition " +
                    (active ? "bg-accent/8" : "")
                  }
                >
                  <td
                    className={
                      "py-2 font-mono " + (active ? "text-accent" : "text-ink-muted")
                    }
                  >
                    {r.dpi}
                    {active && (
                      <span className="ml-1.5 rounded-xs bg-accent/20 px-1 text-[10px] text-accent">
                        当前
                      </span>
                    )}
                  </td>
                  <td className="py-2 text-right font-mono text-white">
                    {r.cm360 > 0 ? r.cm360 : "—"}
                  </td>
                  <td className="py-2 text-right">
                    <FeelBadge cm360={r.cm360} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-ink-faint">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-red-400/80" />
          <span>&lt;20cm 极快（手腕微调）</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-orange-400/80" />
          <span>20-40cm 快（手腕+手臂）</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-tactical-500/80" />
          <span>40-60cm 中等（手臂）</span>
        </div>
      </div>
    </div>
  );
}

function FeelBadge({ cm360 }: { cm360: number }) {
  const label =
    cm360 < 20 ? "极快" : cm360 < 40 ? "快" : cm360 < 60 ? "中等" : cm360 < 80 ? "慢" : "极慢";
  const color =
    cm360 < 20
      ? "text-red-400"
      : cm360 < 40
        ? "text-orange-400"
        : cm360 < 60
          ? "text-tactical-300"
          : "text-ink-muted";
  return <span className={"font-medium " + color}>{label}</span>;
}

function HowToReadPanel({ cm360 }: { cm360: number }) {
  const entries = [
    {
      threshold: [0, 20],
      label: "极快",
      desc: "适合近距离室内战 / 霰弹枪 / 冲锋枪贴身，需要手腕微调，适合低 DPI 玩家",
      color: "text-red-400",
    },
    {
      threshold: [20, 40],
      label: "快",
      desc: "适合中近距离作战 / 突击步枪标准灵敏度，手腕+小臂联合移动",
      color: "text-orange-400",
    },
    {
      threshold: [40, 60],
      label: "中等",
      desc: "适合中远距离精确射击 / 精确射手步枪，手臂为主，适合大多数玩家",
      color: "text-tactical-300",
    },
    {
      threshold: [60, 80],
      label: "慢",
      desc: "适合远距离狙击 / 栓动狙击枪，精度优先，需要大范围鼠标垫",
      color: "text-ink-muted",
    },
    {
      threshold: [80, Infinity],
      label: "极慢",
      desc: "极限远距离精确射击，仅推荐使用固定式支架或特殊场景",
      color: "text-ink-faint",
    },
  ];

  const match = entries.find(
    (e) => cm360 >= e.threshold[0] && cm360 < e.threshold[1]
  );

  return (
    <div className="panel p-4">
      <SectionLabel>手感解读</SectionLabel>
      {match ? (
        <div className="mt-3">
          <div className={"text-base font-semibold " + match.color}>
            {match.label}
          </div>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            {match.desc}
          </p>
        </div>
      ) : (
        <div className="mt-3 text-xs text-ink-faint">
          请输入有效的 DPI 与灵敏度数值
        </div>
      )}
    </div>
  );
}
