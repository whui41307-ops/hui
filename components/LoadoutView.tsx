"use client";

import { useMemo, useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import type {
  Weapon,
  Attachment,
  AttachmentSlot,
  StatKey,
} from "@/lib/types";
import { ATTACHMENT_SLOT_ORDER, ATTACHMENT_SLOTS, STATS_META } from "@/lib/meta";

type Loadout = Partial<Record<AttachmentSlot, string | null>>;
type Preset = {
  id?: string;
  name: string;
  description: string;
  weaponId: string;
  slots: Partial<Record<AttachmentSlot, string>>;
};
type SavedPreset = Preset & { id: string; createdAt: number };

const LOADOUT_PRESETS: Preset[] = [
  {
    name: "腾龙全能均衡",
    description: "18万哈夫币半改：适合全能均衡作战，强化射程与后坐控制。",
    weaponId: "tenglong",
    slots: {
      gas: "high-speed-gas",
      muzzle: "steel-bore-brake",
      barrel: "standard-extended-barrel",
      grip: "solid-vertical-grip",
      magazine: "25-round-extended-mag",
      optic: "basic-holo-15x-adjustable",
      stock: "lightweight-buffer-stock",
    },
  },
  {
    name: "SCAR-H 中距碾压",
    description: "20万哈夫币半改：中距离架点和高伤压制。",
    weaponId: "scar-h",
    slots: {
      muzzle: "steel-bore-brake",
      barrel: "beaver-long-barrel-scarh",
      grip: "precision-tactical-grip",
      rear_grip: "anti-slip-tactical-grip",
      magazine: "20-round-precision-extended-scarh",
      optic: "3x-precision-scope",
      stock: "aggressive-buffer-stock",
    },
  },
  {
    name: "SVCH 室内爆发",
    description: "16万哈夫币半改：室内攻坚和近距离爆发。",
    weaponId: "svch",
    slots: {
      muzzle: "resonance-flash-brake",
      barrel: "extended-precision-barrel",
      handguard: "lightweight-tactical-handguard",
      grip: "rapid-fire-light-grip",
      magazine: "25-round-extended-mag",
      optic: "no-magnification-holo",
    },
  },
  {
    name: "SR-3M 腰射突袭",
    description: "15万哈夫币半改：冲锋枪腰射突袭和近距离推进。",
    weaponId: "sr3m",
    slots: {
      gas: "stable-gas-device",
      muzzle: "micro-suppressor-brake",
      grip: "lightweight-hipfire-grip",
      stock: "lightning-lightweight-stock",
      magazine: "large-capacity-extended-mag",
      side: "green-laser-side",
    },
  },
];

export default function LoadoutView({
  weapons,
  attachments,
}: {
  weapons: Weapon[];
  attachments: Attachment[];
}) {
  const [weaponId, setWeaponId] = useState<string | null>(
    weapons[0]?.id ?? null
  );
  const [loadout, setLoadout] = useState<Loadout>(() => emptyLoadout());
  const [savedPresets, setSavedPresets] = useState<SavedPreset[]>([]);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [saveName, setSaveName] = useState("");
  const [saveDesc, setSaveDesc] = useState("");
  const [copySuccess, setCopySuccess] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);

  // 从 localStorage 加载已保存方案
  useEffect(() => {
    try {
      const raw = localStorage.getItem("delta-loadout-saves");
      if (raw) setSavedPresets(JSON.parse(raw));
    } catch {}
  }, []);

  function persistSaves(saves: SavedPreset[]) {
    setSavedPresets(saves);
    localStorage.setItem("delta-loadout-saves", JSON.stringify(saves));
  }

  // ─── URL 分享 ───────────────────────────────────────────────
  // 格式: ?w=weaponId&s=attachmentId1,attachmentId2,...
  function encodeLoadout(wId: string | null, lo: Loadout): string {
    if (!wId) return "";
    const slots = ATTACHMENT_SLOT_ORDER
      .map((slot) => lo[slot] ?? "")
      .filter(Boolean)
      .join(",");
    const encoded = btoa(`${wId}|${slots}`);
    return encoded;
  }

  function decodeLoadout(encoded: string): { wId: string; slots: Loadout } | null {
    try {
      const decoded = atob(encoded);
      const [wId, slotsStr] = decoded.split("|");
      if (!wId) return null;
      const slots: Loadout = emptyLoadout();
      if (slotsStr) {
        slotsStr.split(",").forEach((id) => {
          const slot = ATTACHMENT_SLOT_ORDER.find((s) => {
            const a = attachments.find((x) => x.id === id);
            return a?.slot === s;
          });
          if (slot) slots[slot] = id;
        });
      }
      return { wId, slots };
    } catch {
      return null;
    }
  }

  async function copyShareUrl() {
    const encoded = encodeLoadout(weaponId, loadout);
    if (!encoded) return;
    const url = `${window.location.origin}${window.location.pathname}?loadout=${encoded}`;
    try {
      await navigator.clipboard.writeText(url);
      setShareSuccess(true);
      setTimeout(() => setShareSuccess(false), 2000);
    } catch {}
  }

  // 从 URL 恢复配置
  const searchParams = useSearchParams();
  useEffect(() => {
    const encoded = searchParams.get("loadout");
    if (!encoded) return;
    const result = decodeLoadout(encoded);
    if (!result) return;
    const wExists = weapons.some((w) => w.id === result.wId);
    if (!wExists) return;
    setWeaponId(result.wId);
    setLoadout(result.slots);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const weapon = useMemo(
    () => weapons.find((w) => w.id === weaponId) ?? null,
    [weaponId, weapons]
  );

  const attachmentsBySlot = useMemo(() => {
    const map = emptyAttachmentMap();
    for (const a of attachments) map[a.slot].push(a);
    return map;
  }, [attachments]);

  const selectedAttachments = useMemo(() => {
    const list: Attachment[] = [];
    for (const slot of ATTACHMENT_SLOT_ORDER) {
      const aid = loadout[slot];
      if (aid) {
        const a = attachments.find((x) => x.id === aid);
        if (a) list.push(a);
      }
    }
    return list;
  }, [loadout, attachments]);

  // 总价
  const totalPrice = useMemo(
    () => selectedAttachments.reduce((sum, a) => sum + (a.price ?? 0), 0),
    [selectedAttachments]
  );

  const totals = useMemo(() => {
    if (!weapon) return null;
    const accPct: Record<StatKey, number> = {
      damage: 0,
      fireRate: 0,
      magSize: 0,
      reloadTime: 0,
      recoil: 0,
      range: 0,
      armorDamage: 0,
      accuracy: 0,
      stability: 0,
      handling: 0,
    };
    for (const a of selectedAttachments) {
      for (const k of Object.keys(a.delta) as StatKey[]) {
        accPct[k] = (accPct[k] ?? 0) + (a.delta[k] ?? 0);
      }
    }

    const result: Record<
      StatKey,
      { base: number | null; pct: number; final: number | null }
    > = {
      damage: {
        base: weapon.damage,
        pct: accPct.damage,
        final: computeFinal(weapon.damage, accPct.damage, 1),
      },
      fireRate: {
        base: weapon.fireRate,
        pct: accPct.fireRate,
        final: computeFinal(weapon.fireRate, accPct.fireRate, 0),
      },
      magSize: {
        base: weapon.magSize,
        pct: accPct.magSize,
        final: computeFinal(weapon.magSize, accPct.magSize, 0),
      },
      reloadTime: {
        base: weapon.reloadTime,
        pct: accPct.reloadTime,
        final: computeFinal(weapon.reloadTime, accPct.reloadTime, 1),
      },
      recoil: {
        base: weapon.recoil,
        pct: accPct.recoil,
        final: computeFinal(weapon.recoil, accPct.recoil, 1),
      },
      range: {
        base: weapon.range,
        pct: accPct.range,
        final: computeFinal(weapon.range, accPct.range, 0),
      },
      armorDamage: {
        base: (weapon as any).armorDamage ?? null,
        pct: accPct.armorDamage,
        final: computeFinal((weapon as any).armorDamage ?? null, accPct.armorDamage, 0),
      },
      accuracy: {
        base: (weapon as any).accuracy ?? null,
        pct: accPct.accuracy,
        final: computeFinal((weapon as any).accuracy ?? null, accPct.accuracy, 0),
      },
      stability: {
        base: (weapon as any).stability ?? null,
        pct: accPct.stability,
        final: computeFinal((weapon as any).stability ?? null, accPct.stability, 0),
      },
      handling: {
        base: (weapon as any).handling ?? null,
        pct: accPct.handling,
        final: computeFinal((weapon as any).handling ?? null, accPct.handling, 0),
      },
    };
    return result;
  }, [weapon, selectedAttachments]);

  function setSlot(slot: AttachmentSlot, attachmentId: string | null) {
    setLoadout((prev) => ({ ...prev, [slot]: attachmentId }));
  }

  function resetAll() {
    setLoadout(emptyLoadout());
  }

  function applyPreset(preset: Preset) {
    const nextWeapon =
      weapons.find((w) => w.id === preset.weaponId) ?? weapons[0] ?? null;
    const nextLoadout = emptyLoadout();

    for (const slot of ATTACHMENT_SLOT_ORDER) {
      nextLoadout[slot] = preset.slots[slot] ?? null;
    }

    setWeaponId(nextWeapon?.id ?? null);
    setLoadout(nextLoadout);
  }

  function saveCurrentAsPreset() {
    if (!saveName.trim()) return;
    const newPreset: SavedPreset = {
      id: `custom-${Date.now()}`,
      name: saveName.trim(),
      description: saveDesc.trim(),
      weaponId: weaponId ?? "",
      slots: Object.fromEntries(
        Object.entries(loadout).map(([k, v]) => [k, v ?? undefined])
      ) as Partial<Record<AttachmentSlot, string>>,
      createdAt: Date.now(),
    };
    persistSaves([newPreset, ...savedPresets]);
    setSaveDialogOpen(false);
    setSaveName("");
    setSaveDesc("");
  }

  function deletePreset(id: string) {
    persistSaves(savedPresets.filter((p) => p.id !== id));
  }

  function exportLoadoutAsText(): string {
    if (!weapon) return "";
    const lines = [
      `【三角洲行动 · 配装方案】`,
      `武器：${weapon.name}`,
      `配件总价：${formatPrice(totalPrice)} 哈夫币`,
      ``,
      ...selectedAttachments.map(
        (a) => `  ${slotLabelOf(a.slot)}：${a.name} (${formatPrice(a.price ?? 0)})`
      ),
      ``,
      `最终属性：`,
      ...STATS_META.map((m) => {
        const entry = totals?.[m.key];
        if (!entry || entry.base === null) return `  ${m.label}：—`;
        return `  ${m.label}：${entry.base} → ${entry.final}${m.unit ?? ""} (${entry.pct > 0 ? "+" : ""}${entry.pct}%)`;
      }),
    ];
    return lines.join("\n");
  }

  async function copyExportText() {
    const text = exportLoadoutAsText();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch {}
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="section-title">LOADOUT / 02</div>
        <h1 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
          配装器
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-muted">
          选择武器并为每个槽位装配配件，右侧实时查看最终属性变化。
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-4">
          <WeaponPicker
            weapons={weapons}
            currentId={weaponId}
            onPick={(id) => {
              setWeaponId(id);
              resetAll();
            }}
          />

          <PresetPanel presets={LOADOUT_PRESETS} onApply={applyPreset} />

          {weapon && (
            <div className="panel flex flex-col gap-3 p-4">
              <div className="flex items-center justify-between">
                <div className="text-sm text-white">{weapon.name}</div>
                <button
                  type="button"
                  onClick={resetAll}
                  className="text-xs text-ink-muted hover:text-white"
                >
                  重置配件
                </button>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {ATTACHMENT_SLOT_ORDER.map((slotId) => {
                  const meta = ATTACHMENT_SLOTS.find((s) => s.id === slotId)!;
                return (
                  <SlotPicker
                    key={slotId}
                    slotLabel={meta.label}
                    options={attachmentsBySlot[slotId]}
                    currentId={loadout[slotId] ?? null}
                    onPick={(id) => setSlot(slotId, id)}
                  />
                );
              })}
              </div>
            </div>
          )}
        </div>

        <StatsPanel weapon={weapon} totals={totals} selectedAttachments={selectedAttachments} totalPrice={totalPrice} />

        {/* 方案保存 / 导出 */}
        <div className="panel p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="text-xs uppercase tracking-[0.3em] text-tactical-300">
              方案管理
            </div>
            <button
              type="button"
              onClick={() => setSaveDialogOpen(!saveDialogOpen)}
              className="rounded-sm border border-accent/50 bg-accent/10 px-3 py-1.5 text-xs text-accent hover:bg-accent/20"
            >
              保存当前方案
            </button>
          </div>

          {saveDialogOpen && (
            <div className="mb-4 rounded-sm border border-base-700 bg-base-950/60 p-3">
              <div className="mb-2 text-xs text-ink-muted">方案名称</div>
              <input
                type="text"
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                placeholder="例如：我的冲锋配置"
                className="mb-2 w-full rounded-sm border border-base-700 bg-base-950 px-3 py-2 text-sm text-white placeholder:text-ink-faint outline-none focus:border-accent/60"
              />
              <div className="mb-2 text-xs text-ink-muted">描述（可选）</div>
              <input
                type="text"
                value={saveDesc}
                onChange={(e) => setSaveDesc(e.target.value)}
                placeholder="简要说明这套配置的用途..."
                className="mb-3 w-full rounded-sm border border-base-700 bg-base-950 px-3 py-2 text-sm text-white placeholder:text-ink-faint outline-none focus:border-accent/60"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={saveCurrentAsPreset}
                  disabled={!saveName.trim()}
                  className="flex-1 rounded-sm border border-accent/60 bg-accent/15 py-2 text-sm text-accent hover:bg-accent/25 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  确认保存
                </button>
                <button
                  type="button"
                  onClick={() => setSaveDialogOpen(false)}
                  className="flex-1 rounded-sm border border-base-700 py-2 text-sm text-ink-muted hover:text-white"
                >
                  取消
                </button>
              </div>
            </div>
          )}

          {savedPresets.length > 0 && (
            <div className="space-y-2">
              {savedPresets.map((p) => (
                <div key={p.id} className="flex items-start justify-between gap-2 rounded-sm border border-base-700 bg-base-950/40 p-3">
                  <div className="flex-1 text-left">
                    <div className="text-sm font-semibold text-white">{p.name}</div>
                    {p.description && (
                      <p className="mt-0.5 text-[11px] text-ink-muted">{p.description}</p>
                    )}
                    <div className="mt-1 text-[10px] text-ink-faint">
                      {new Date(p.createdAt).toLocaleDateString("zh-CN")}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => applyPreset(p)}
                      className="rounded-sm border border-base-600 px-2 py-1 text-[11px] text-ink-muted hover:border-accent/50 hover:text-white"
                    >
                      加载
                    </button>
                    <button
                      type="button"
                      onClick={() => deletePreset(p.id)}
                      className="rounded-sm border border-base-700 px-2 py-1 text-[11px] text-ink-faint hover:border-red-500/50 hover:text-red-400"
                    >
                      删除
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {savedPresets.length === 0 && !saveDialogOpen && (
            <div className="text-xs text-ink-faint">暂无已保存方案，点击上方按钮保存当前配置</div>
          )}

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={copyExportText}
              className="rounded-sm border border-base-700 bg-base-950/40 py-2 text-xs text-ink-muted hover:border-accent/50 hover:text-white"
            >
              {copySuccess ? "已复制 ✓" : "复制配装文本"}
            </button>
            <button
              type="button"
              onClick={copyShareUrl}
              className="rounded-sm border border-base-700 bg-base-950/40 py-2 text-xs text-ink-muted hover:border-accent/50 hover:text-white"
            >
              {shareSuccess ? "已复制 ✓" : "分享链接"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function PresetPanel({
  presets,
  onApply,
}: {
  presets: Preset[];
  onApply: (preset: Preset) => void;
}) {
  return (
    <div className="panel p-4">
      <div className="flex items-center justify-between">
        <div className="text-xs uppercase tracking-[0.3em] text-tactical-300">
          预设方案
        </div>
        <span className="text-[11px] text-ink-faint">一键套用武器与配件</span>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {presets.map((preset) => (
          <button
            key={preset.name}
            type="button"
            onClick={() => onApply(preset)}
            className="rounded-sm border border-base-700 bg-base-950/40 p-3 text-left transition hover:border-accent/60 hover:bg-accent/10"
          >
            <div className="text-sm font-semibold text-white">{preset.name}</div>
            <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">
              {preset.description}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}

function emptyLoadout(): Loadout {
  return Object.fromEntries(
    ATTACHMENT_SLOT_ORDER.map((slot) => [slot, null])
  ) as unknown as Loadout;
}

function emptyAttachmentMap(): Record<AttachmentSlot, Attachment[]> {
  return Object.fromEntries(
    ATTACHMENT_SLOT_ORDER.map((slot) => [slot, []])
  ) as unknown as Record<AttachmentSlot, Attachment[]>;
}

function computeFinal(base: number | null, pct: number, decimals: number) {
  if (base === null) return null;
  const raw = base * (1 + pct / 100);
  const factor = Math.pow(10, decimals);
  return Math.round(raw * factor) / factor;
}

function WeaponPicker({
  weapons,
  currentId,
  onPick,
}: {
  weapons: Weapon[];
  currentId: string | null;
  onPick: (id: string) => void;
}) {
  return (
    <div className="panel p-4">
      <div className="text-xs uppercase tracking-[0.3em] text-tactical-300">
        选择武器
      </div>
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {weapons.map((w) => {
        const active = w.id === currentId;
        return (
          <button
            key={w.id}
            type="button"
            onClick={() => onPick(w.id)}
            className={
            "flex flex-col items-start rounded-sm border p-3 text-left transition " +
            (active
              ? "border-accent/70 bg-accent/10 text-white shadow-glow"
              : "border-base-700 text-ink-muted hover:border-tactical-500/60 hover:text-white")
            }
          >
            <span className="text-[10px] uppercase tracking-[0.2em] text-ink-muted">
              {w.typeLabel}
              {w.caliber ? ` · ${w.caliber}` : ""}
            </span>
            <span className="mt-1 text-sm font-semibold">{w.name}</span>
          </button>
        );
      })}
      </div>
    </div>
  );
}

function SlotPicker({
  slotLabel,
  options,
  currentId,
  onPick,
}: {
  slotLabel: string;
  options: Attachment[];
  currentId: string | null;
  onPick: (id: string | null) => void;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-sm border border-base-700 bg-base-950/40 p-2">
      <div className="text-xs text-tactical-300">{slotLabel}</div>
      <div className="flex flex-wrap gap-1.5">
        <Option
          label="无"
          active={currentId === null}
          onClick={() => onPick(null)}
        />
        {options.map((opt) => (
          <Option
            key={opt.id}
            label={opt.name}
            active={opt.id === currentId}
            onClick={() => onPick(opt.id)}
            title={formatDelta(opt.delta)}
            rarity={opt.rarity}
          />
        ))}
      </div>
      {currentId && (() => {
        const cur = options.find((o) => o.id === currentId);
        if (!cur) return null;
        return (
          <div className="text-[11px] leading-relaxed text-ink-faint">
            {cur.description}
            <div className="mt-1 text-ink-muted">
              变化: {formatDelta(cur.delta)}
            </div>
          </div>
        );
      })()}
    </div>
  );
}

function getRarityClass(rarity?: string) {
  switch (rarity) {
    case "gold": return "border-yellow-500/60";
    case "purple": return "border-purple-500/60";
    case "blue": return "border-blue-500/60";
    case "green": return "border-green-500/60";
    case "white": return "border-gray-400/60";
    default: return "border-base-600";
  }
}

function Option({
  label,
  active,
  onClick,
  title,
  rarity,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  title?: string;
  rarity?: string;
}) {
  const rarityBorder = getRarityClass(rarity);
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={
        "rounded-sm border px-2.5 py-1.5 text-xs transition " +
        (active
          ? "border-accent/70 bg-accent/15 text-accent"
          : `${rarityBorder} text-ink-muted hover:text-white`)
      }
    >
      {label}
    </button>
  );
}

function StatsPanel({
  weapon,
  totals,
  selectedAttachments,
  totalPrice,
}: {
  weapon: Weapon | null;
  totals: Record<
    StatKey,
    { base: number | null; pct: number; final: number | null }
  > | null;
  selectedAttachments: Attachment[];
  totalPrice: number;
}) {
  if (!weapon || !totals) {
    return (
      <div className="panel flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-ink-muted">
        <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-ink-faint">
        NO WEAPON SELECTED
      </div>
      <div className="text-white">请先选择一把武器</div>
    </div>
    );
  }

  const metaLookup: Record<StatKey, { label: string; unit?: string; higherIsBetter: boolean }> =
    STATS_META.reduce((acc, m) => {
      acc[m.key] = { label: m.label, unit: m.unit, higherIsBetter: m.higherIsBetter };
      return acc;
    }, {} as Record<StatKey, { label: string; unit?: string; higherIsBetter: boolean }>);

  return (
    <div className="panel flex flex-col gap-4 p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-tactical-300">
            FINAL STATS
          </div>
          <div className="text-lg font-semibold text-white">{weapon.name}</div>
          <div className="text-xs text-ink-muted">
            {weapon.typeLabel}
            {weapon.caliber ? ` · ${weapon.caliber}` : ""}
          </div>
        </div>
        <div className="text-right text-[11px] text-ink-faint">
          <div>已装配 {selectedAttachments.length} 个配件</div>
          {totalPrice > 0 && (
            <div className="mt-0.5 text-accent">
              {formatPrice(totalPrice)} 哈夫币
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-2">
        {STATS_META.map((m) => {
        const entry = totals[m.key];
        const diff = entry.pct;
        const direction =
          entry.base === null
            ? "none"
            : directionOf(m.key, diff, metaLookup[m.key].higherIsBetter);
        return (
          <StatRow
            key={m.key}
            label={m.label}
            unit={m.unit}
            base={entry.base}
            pct={entry.pct}
            final={entry.final}
            direction={direction}
          />
        );
      })}
      </div>

      <div className="mt-1 h-px w-full bg-base-700" />

      <div className="grid gap-2">
        <div className="text-xs text-ink-muted">已选配件（价格）</div>
        {selectedAttachments.length === 0 ? (
          <div className="text-xs text-ink-faint">尚未装配任何配件</div>
        ) : (
            <ul className="space-y-1.5">
              {selectedAttachments.map((a) => (
                <li
                  key={a.id}
                  className="flex items-start justify-between gap-3 rounded-sm border border-base-700 bg-base-950/40 px-2 py-1.5 text-xs">
                  <span className="text-white">
                    <span className="text-ink-muted">{slotLabelOf(a.slot)}：</span>
                    {a.name}
                  </span>
                  <span className="flex flex-col items-end gap-0.5">
                    <span className="font-mono text-[11px] text-ink-faint">
                      {formatDelta(a.delta)}
                    </span>
                    <span className="font-mono text-[11px] text-accent/70">
                      {a.price ? formatPrice(a.price) : ""}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
      </div>

      <div className="mt-1 text-[11px] text-ink-faint">
        绿色 = 对玩家有利；红色 = 对玩家不利；灰 = 无变化
      </div>
    </div>
  );
}

function StatRow({
  label,
  unit,
  base,
  pct,
  final,
  direction,
}: {
  label: string;
  unit?: string;
  base: number | null;
  pct: number;
  final: number | null;
  direction: "up" | "down" | "none";
}) {
  const color = direction === "up" ? "text-tactical-300" : direction === "down" ? "text-red-400" : "text-ink-muted";
  const arrow = direction === "up" ? "▲" : direction === "down" ? "▼" : "—";

  return (
    <div className="flex items-center justify-between gap-3 rounded-sm border border-base-700 bg-base-950/40 px-3 py-2">
      <div className="flex flex-col">
        <span className="text-[11px] text-ink-muted">{label}</span>
        <span className="font-mono text-xs text-ink-faint">
          基础 {formatNumber(base, 1)}
        </span>
      </div>
      <div className="flex items-center gap-2">
        {base !== null && pct !== 0 ? (
          <span className={"font-mono text-xs " + color}>
          {arrow} {Math.abs(pct)}%
        </span>
        ) : null}
        <span className="font-mono text-base font-semibold text-white">
          {formatNumber(final, 1)}
          {unit ? <span className="ml-0.5 text-[11px] text-ink-faint">{unit}</span> : null}
        </span>
      </div>
    </div>
  );
}

function directionOf(
  _key: StatKey,
  pct: number,
  higherIsBetter: boolean
): "up" | "down" | "none" {
  if (pct === 0) return "none";
  // pct 表示数值上升（例如 range: +10% 意味着数值变大 10%；后坐力 +3% 意味着后坐力更差）
  if (higherIsBetter) {
    // 数值上升对玩家有利
    return pct > 0 ? "up" : "down";
  } else {
    // 数值上升对玩家不利（例如后坐力变大 = 差）
    return pct > 0 ? "down" : "up";
  }
}

function slotLabelOf(slot: AttachmentSlot): string {
  return ATTACHMENT_SLOTS.find((s) => s.id === slot)?.label ?? slot;
}

function formatDelta(delta: Partial<Record<StatKey, number>>): string {
  const labelMap: Record<StatKey, string> = {
    damage: "伤害",
    fireRate: "射速",
    magSize: "弹匣",
    reloadTime: "换弹",
    recoil: "后坐力",
    range: "射程",
    armorDamage: "护甲伤害",
    accuracy: "精准度",
    stability: "稳定性",
    handling: "操控性",
  };
  const entries = (Object.keys(delta) as StatKey[])
    .filter((k) => typeof delta[k] === "number" && delta[k] !== 0)
    .map((k) => {
      const v = delta[k] as number;
      const sign = v > 0 ? "+" : "";
      return `${labelMap[k]} ${sign}${v}%`;
    });
  if (entries.length === 0) return "无属性变化";
  return entries.join("，");
}

function formatNumber(n: number | null, decimals: number) {
  if (n === null) return "—";
  if (Number.isInteger(n) && decimals === 0) return n.toString();
  return n.toFixed(decimals);
}

function formatPrice(n: number) {
  if (n >= 10000) return `${(n / 10000).toFixed(1)}万`;
  return n.toLocaleString("zh-CN");
}
