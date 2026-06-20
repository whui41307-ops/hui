"use client";

import { useState } from "react";

type MapId = "industrial" | "bunker" | "town";

type MapPoi = {
  id: string;
  label: string;
  type: "spawn" | "vehicle" | "sniping" | "breach" | "loot";
  description: string;
};

type MapData = {
  id: MapId;
  name: string;
  description: string;
  zones: { id: string; label: string; color: string }[];
  pois: MapPoi[];
  svgViewBox: string;
  // SVG overlay elements (as JSX-like objects rendered as HTML)
  areas: { id: string; label: string; path: string; fill: string; labelX: number; labelY: number }[];
};

const MAPS: MapData[] = [
  {
    id: "industrial",
    name: "工业遗址",
    description: "S10新地图。高塔是必争之地，控制高塔等于控制半个地图视野。室内结构复杂，适合中近距离交火。",
    zones: [
      { id: "tower", label: "高塔区", color: "#ff7a1a" },
      { id: "warehouse", label: "仓库区", color: "#4b9eff" },
      { id: "underground", label: "地下通道", color: "#4bff9a" },
      { id: "outdoor", label: "户外区", color: "#9e9e9e" },
    ],
    pois: [
      { id: "p1", label: "高塔顶部", type: "sniping", description: "最佳狙击位，俯瞰全图，但目标明显" },
      { id: "p2", label: "桥头刷车点", type: "vehicle", description: "必刷一辆载具，是攻防双方必争之地" },
      { id: "p3", label: "仓库A门", type: "breach", description: "室内攻坚主要入口，攻楼方需烟雾掩护" },
      { id: "p4", label: "地下通道西", type: "spawn", description: "常见绕后路线，适合渗透作战" },
      { id: "p5", label: "高塔一层", type: "loot", description: "物资丰富但也是高频交火区" },
      { id: "p6", label: "仓库后门", type: "breach", description: "绕后攻楼常用路线" },
    ],
    svgViewBox: "0 0 400 300",
    areas: [
      { id: "tower-zone", label: "高塔", path: "M160,60 L180,30 L220,30 L240,60 L240,120 L160,120 Z", fill: "rgba(255,122,26,0.15)", labelX: 200, labelY: 80 },
      { id: "warehouse-zone", label: "仓库", path: "M40,140 L120,140 L120,220 L40,220 Z", fill: "rgba(75,158,255,0.12)", labelX: 80, labelY: 180 },
      { id: "underground-zone", label: "地下", path: "M240,160 L360,160 L360,240 L240,240 Z", fill: "rgba(75,255,154,0.1)", labelX: 300, labelY: 200 },
      { id: "outdoor-zone", label: "户外", path: "M0,0 L400,0 L400,300 L0,300 Z", fill: "rgba(158,158,158,0.05)", labelX: 200, labelY: 260 },
    ],
  },
  {
    id: "bunker",
    name: "机密 bunker",
    description: "室内结构密集，分为上下三层。走廊狭窄，适合霰弹枪和冲锋枪。架枪位多，需要注意切角。",
    zones: [
      { id: "upper", label: "上层", color: "#ff7a1a" },
      { id: "middle", label: "中层", color: "#4b9eff" },
      { id: "lower", label: "下层", color: "#4bff9a" },
    ],
    pois: [
      { id: "b1", label: "主入口", type: "spawn", description: "最常用入口，防守方通常架枪" },
      { id: "b2", label: "楼梯间", type: "breach", description: "上下层唯一通道，经常有架枪" },
      { id: "b3", label: "下层物资室", type: "loot", description: "高价值物资但位置偏僻，容易被蹲" },
      { id: "b4", label: "中层走廊", type: "sniping", description: "中层横向走廊，架枪位多" },
      { id: "b5", label: "通风管道", type: "breach", description: "绕后渗透的秘密路线，高端局常见" },
    ],
    svgViewBox: "0 0 400 300",
    areas: [
      { id: "upper-floor", label: "上层", path: "M80,20 L320,20 L320,90 L80,90 Z", fill: "rgba(255,122,26,0.15)", labelX: 200, labelY: 55 },
      { id: "middle-floor", label: "中层", path: "M60,100 L340,100 L340,180 L60,180 Z", fill: "rgba(75,158,255,0.12)", labelX: 200, labelY: 140 },
      { id: "lower-floor", label: "下层", path: "M100,190 L300,190 L300,280 L100,280 Z", fill: "rgba(75,255,154,0.1)", labelX: 200, labelY: 235 },
    ],
  },
  {
    id: "town",
    name: "废弃小镇",
    description: "中型地图，建筑密集但有开阔区域。刷车点在四角，适合中距离作战。霰弹枪在室内表现优秀。",
    zones: [
      { id: "north", label: "北区", color: "#ff7a1a" },
      { id: "center", label: "中心区", color: "#4b9eff" },
      { id: "south", label: "南区", color: "#4bff9a" },
    ],
    pois: [
      { id: "t1", label: "北刷车点", type: "vehicle", description: "必刷一辆载具，进攻北大门的关键" },
      { id: "t2", label: "中心广场", type: "sniping", description: "开阔区域，中距离架枪的好位置" },
      { id: "t3", label: "南侧小路", type: "spawn", description: "常见绕后路线，渗透作战首选" },
      { id: "t4", label: "二层小楼", type: "loot", description: "物资尚可，二楼视野好但入口窄" },
      { id: "t5", label: "南刷车点", type: "vehicle", description: "第二刷车点，常被忽略" },
      { id: "t6", label: "超市", type: "breach", description: "大型室内空间，物资丰富，攻守皆宜" },
    ],
    svgViewBox: "0 0 400 300",
    areas: [
      { id: "north-area", label: "北区", path: "M0,0 L400,0 L400,100 L0,100 Z", fill: "rgba(255,122,26,0.15)", labelX: 200, labelY: 50 },
      { id: "center-area", label: "中心", path: "M80,110 L320,110 L320,200 L80,200 Z", fill: "rgba(75,158,255,0.12)", labelX: 200, labelY: 155 },
      { id: "south-area", label: "南区", path: "M0,210 L400,210 L400,300 L0,300 Z", fill: "rgba(75,255,154,0.1)", labelX: 200, labelY: 255 },
    ],
  },
];

const POI_ICON: Record<string, string> = {
  spawn: "◎",
  vehicle: "◈",
  sniping: "◉",
  breach: "◈",
  loot: "◆",
};

const POI_COLOR: Record<string, string> = {
  spawn: "text-cyan-400",
  vehicle: "text-orange-400",
  sniping: "text-red-400",
  breach: "text-purple-400",
  loot: "text-yellow-400",
};

const POI_LABEL: Record<string, string> = {
  spawn: "出生点",
  vehicle: "刷车点",
  sniping: "架枪位",
  breach: "突破点",
  loot: "物资点",
};

const POI_BG: Record<string, string> = {
  spawn: "bg-cyan-400/10 border-cyan-400/30",
  vehicle: "bg-orange-400/10 border-orange-400/30",
  sniping: "bg-red-400/10 border-red-400/30",
  breach: "bg-purple-400/10 border-purple-400/30",
  loot: "bg-yellow-400/10 border-yellow-400/30",
};

export default function MapsView() {
  const [activeMap, setActiveMap] = useState<MapId>("industrial");
  const [selectedPoi, setSelectedPoi] = useState<MapPoi | null>(null);

  const map = MAPS.find((m) => m.id === activeMap)!;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="section-title">MAPS / 05</div>
        <h1 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
          战术地图
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-muted">
          核心地图结构、架枪位、刷车点、突破路线分析。
        </p>
      </div>

      {/* 地图选择 */}
      <div className="flex gap-2">
        {MAPS.map((m) => (
          <button
            key={m.id}
            onClick={() => { setActiveMap(m.id); setSelectedPoi(null); }}
            className={
              "rounded-sm border px-4 py-2 text-sm transition " +
              (activeMap === m.id
                ? "border-accent/60 bg-accent/15 text-white"
                : "border-base-700 text-ink-muted hover:border-tactical-500/50 hover:text-white")
            }
          >
            {m.name}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        {/* 地图 SVG */}
        <div className="panel overflow-hidden p-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="text-sm font-semibold text-white">{map.name}</div>
            <div className="flex flex-wrap gap-2">
              {map.zones.map((z) => (
                <div key={z.id} className="flex items-center gap-1.5">
                  <div className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: z.color }} />
                  <span className="text-xs text-ink-muted">{z.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* SVG 地图 */}
          <svg
            viewBox={map.svgViewBox}
            className="w-full max-w-lg rounded-sm border border-base-700 bg-base-950"
            style={{ aspectRatio: "4/3" }}
          >
            {/* 背景网格 */}
            <defs>
              <pattern id={`grid-${map.id}`} width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="400" height="300" fill={`url(#grid-${map.id})`} />

            {/* 区域 */}
            {map.areas.map((area) => (
              <g key={area.id}>
                <path d={area.path} fill={area.fill} stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
                <text
                  x={area.labelX}
                  y={area.labelY}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="rgba(255,255,255,0.5)"
                  fontSize="11"
                  fontFamily="monospace"
                  className="pointer-events-none select-none"
                >
                  {area.label}
                </text>
              </g>
            ))}

            {/* POI 点 */}
            {map.pois.map((poi, i) => {
              const col = i % 3;
              const row = Math.floor(i / 3);
              const cx = 60 + col * 120;
              const cy = 60 + row * 80;
              const isSelected = selectedPoi?.id === poi.id;
              const color = {
                spawn: "#22d3ee",
                vehicle: "#fb923c",
                sniping: "#f87171",
                breach: "#c084fc",
                loot: "#facc15",
              }[poi.type];

              return (
                <g
                  key={poi.id}
                  onClick={() => setSelectedPoi(isSelected ? null : poi)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isSelected ? 10 : 7}
                    fill={isSelected ? color : "rgba(0,0,0,0.6)"}
                    stroke={color}
                    strokeWidth={isSelected ? 2.5 : 1.5}
                  />
                  <text
                    x={cx}
                    y={cy}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize="9"
                    fill={isSelected ? "#fff" : color}
                    fontFamily="monospace"
                    className="pointer-events-none select-none"
                  >
                    {POI_ICON[poi.type]}
                  </text>
                </g>
              );
            })}
          </svg>

          <p className="mt-3 text-xs leading-relaxed text-ink-muted">{map.description}</p>

          {/* POI 图例 */}
          <div className="mt-4 flex flex-wrap gap-3">
            {Object.entries(POI_LABEL).map(([type, label]) => (
              <div key={type} className="flex items-center gap-1.5">
                <div
                  className="h-3 w-3 rounded-full"
                  style={{
                    backgroundColor:
                      type === "spawn" ? "#22d3ee" :
                      type === "vehicle" ? "#fb923c" :
                      type === "sniping" ? "#f87171" :
                      type === "breach" ? "#c084fc" : "#facc15",
                  }}
                />
                <span className="text-[11px] text-ink-faint">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 右侧：POI 详情 */}
        <div className="flex flex-col gap-3">
          <div className="panel p-4">
            <div className="section-title">战术要点</div>
            {map.pois.length === 0 ? (
              <div className="text-xs text-ink-faint mt-2">点击地图上的标记查看详情</div>
            ) : (
              <div className="mt-3 space-y-2">
                {map.pois.map((poi) => (
                  <button
                    key={poi.id}
                    onClick={() => setSelectedPoi(selectedPoi?.id === poi.id ? null : poi)}
                    className={
                      "flex w-full items-start gap-3 rounded-sm border p-3 text-left transition " +
                      (selectedPoi?.id === poi.id
                        ? `${POI_BG[poi.type]} border`
                        : "border-base-700 bg-base-950/40 hover:border-base-600")
                    }
                  >
                    <span className={"mt-0.5 text-lg " + POI_COLOR[poi.type]}>
                      {POI_ICON[poi.type]}
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-white">{poi.label}</div>
                      <div className={"text-[10px] uppercase tracking-wider " + POI_COLOR[poi.type]}>
                        {POI_LABEL[poi.type]}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* POI 详情 */}
          {selectedPoi && (
            <div className="panel p-4">
              <div className="section-title">详解</div>
              <div className="mt-3">
                <div className="flex items-center gap-2 mb-2">
                  <span className={"text-lg " + POI_COLOR[selectedPoi.type]}>
                    {POI_ICON[selectedPoi.type]}
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-white">{selectedPoi.label}</div>
                    <div className={"text-[10px] uppercase tracking-wider " + POI_COLOR[selectedPoi.type]}>
                      {POI_LABEL[selectedPoi.type]}
                    </div>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-ink-muted">
                  {selectedPoi.description}
                </p>
              </div>
            </div>
          )}

          {/* 推荐武器 */}
          <div className="panel p-4">
            <div className="section-title">推荐武器类型</div>
            <div className="mt-3 space-y-2">
              {activeMap === "industrial" && (
                <>
                  <WeaponRec type="AR" reason="中距离全能，高塔架枪首选" />
                  <WeaponRec type="SMG" reason="仓库室内近战统治" />
                  <WeaponRec type="SR" reason="高塔狙击，压制全场" />
                </>
              )}
              {activeMap === "bunker" && (
                <>
                  <WeaponRec type="霰弹枪" reason="狭窄走廊秒杀，距离内无敌" />
                  <WeaponRec type="SMG" reason="冲锋近战，楼梯争夺" />
                  <WeaponRec type="AR" reason="中层走廊中距离压制" />
                </>
              )}
              {activeMap === "town" && (
                <>
                  <WeaponRec type="AR" reason="中距离全能，广场架枪" />
                  <WeaponRec type="DMR" reason="中心区域精准射击" />
                  <WeaponRec type="霰弹枪" reason="建筑室内近战" />
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function WeaponRec({ type, reason }: { type: string; reason: string }) {
  return (
    <div className="flex items-start gap-2 rounded-sm border border-base-700 bg-base-950/40 p-2">
      <span className="text-xs font-semibold text-accent">{type}</span>
      <span className="text-[11px] text-ink-muted">{reason}</span>
    </div>
  );
}
