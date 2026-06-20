import type {
  WeaponCategoryMeta,
  StatMeta,
  SlotMeta,
  AttachmentSlot,
  StatKey,
} from "./types";

export const WEAPON_CATEGORIES: WeaponCategoryMeta[] = [
  { id: "ar", label: "突击步枪" },
  { id: "smg", label: "冲锋枪" },
  { id: "sr", label: "狙击枪" },
  { id: "dmr", label: "精确射手步枪" },
  { id: "shotgun", label: "霰弹枪" },
  { id: "lmg", label: "轻机枪" },
  { id: "pistol", label: "手枪" },
];

export const STATS_META: StatMeta[] = [
  { key: "damage", label: "伤害", unit: "", higherIsBetter: true },
  { key: "fireRate", label: "射速", unit: "RPM", higherIsBetter: true },
  { key: "magSize", label: "弹匣", unit: "发", higherIsBetter: true },
  { key: "reloadTime", label: "换弹", unit: "s", higherIsBetter: false },
  { key: "recoil", label: "后坐力", unit: "", higherIsBetter: false },
  { key: "range", label: "有效射程", unit: "m", higherIsBetter: true },
];

// 扩展属性（用于详情展示和完整雷达图）
export const EXTENDED_STATS_META: StatMeta[] = [
  ...STATS_META,
  { key: "armorDamage", label: "护甲伤害", unit: "", higherIsBetter: true },
  { key: "accuracy", label: "精准度", unit: "", higherIsBetter: true },
  { key: "stability", label: "稳定性", unit: "", higherIsBetter: true },
  { key: "handling", label: "操控性", unit: "", higherIsBetter: true },
];

// 各类型武器的评分权重（归一化后 × 权重 = 加权分，满分100）
export const SCORE_WEIGHTS: Record<string, Partial<Record<StatKey, number>>> = {
  ar:      { damage: 25, fireRate: 25, recoil: 15, range: 15, magSize: 10, reloadTime: 10 },
  smg:     { damage: 15, fireRate: 30, recoil: 20, range: 5,  magSize: 15, reloadTime: 15 },
  dmr:     { damage: 30, fireRate: 15, recoil: 15, range: 25, magSize: 5,  reloadTime: 10 },
  sr:      { damage: 35, fireRate: 5,  recoil: 20, range: 30, magSize: 5,  reloadTime: 5  },
  shotgun: { damage: 30, fireRate: 10, recoil: 15, range: 5,  magSize: 20, reloadTime: 20 },
  lmg:     { damage: 20, fireRate: 25, recoil: 15, range: 20, magSize: 10, reloadTime: 10 },
  pistol:  { damage: 25, fireRate: 25, recoil: 20, range: 10, magSize: 10, reloadTime: 10 },
};

export const ATTACHMENT_SLOTS: SlotMeta[] = [
  { id: "muzzle", label: "枪口" },
  { id: "barrel", label: "枪管" },
  { id: "grip", label: "前握把" },
  { id: "rear_grip", label: "后握把" },
  { id: "stock", label: "枪托" },
  { id: "magazine", label: "弹匣" },
  { id: "optic", label: "瞄准镜" },
  { id: "laser", label: "激光/其他" },
  { id: "gas", label: "导气" },
  { id: "handguard", label: "护手" },
  { id: "side", label: "侧面" },
];

export const ATTACHMENT_SLOT_ORDER: AttachmentSlot[] = [
  "muzzle",
  "barrel",
  "grip",
  "rear_grip",
  "stock",
  "magazine",
  "optic",
  "laser",
  "gas",
  "handguard",
  "side",
];

export const MAGNIFICATIONS = [
  { value: "1x", coeff: 1.0, label: "1× 基础" },
  { value: "2x", coeff: 0.5, label: "2×" },
  { value: "3x", coeff: 0.33, label: "3×" },
  { value: "4x", coeff: 0.25, label: "4×" },
  { value: "6x", coeff: 0.17, label: "6×" },
  { value: "8x", coeff: 0.125, label: "8×" },
] as const;

export type Magnification = typeof MAGNIFICATIONS[number];
