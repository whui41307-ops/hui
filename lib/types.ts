export type WeaponCategory =
  | "ar"
  | "smg"
  | "sr"
  | "dmr"
  | "shotgun"
  | "lmg"
  | "pistol";

export interface Weapon {
  id: string;
  name: string;
  type: WeaponCategory;
  typeLabel: string;
  damage: number | null;
  armorDamage?: number | null;
  fireRate: number | null;
  accuracy?: number | null;
  stability?: number | null;
  magSize: number | null;
  handling?: number | null;
  reloadTime: number | null;
  recoil: number | null;
  range: number | null;
  caliber?: string | null;
  fireMode?: string | null;
  rating?: string | null;
  description?: string;
}

export interface WeaponCategoryMeta {
  id: WeaponCategory;
  label: string;
}

export type StatKey =
  | "damage"
  | "fireRate"
  | "magSize"
  | "reloadTime"
  | "recoil"
  | "range"
  | "armorDamage"
  | "accuracy"
  | "stability"
  | "handling";

export interface StatMeta {
  key: StatKey;
  label: string;
  unit?: string;
  higherIsBetter: boolean;
}

export type AttachmentSlot =
  | "muzzle"
  | "barrel"
  | "grip"
  | "rear_grip"
  | "stock"
  | "magazine"
  | "optic"
  | "laser"
  | "gas"
  | "handguard"
  | "side";

export interface SlotMeta {
  id: AttachmentSlot;
  label: string;
}

/**
 * 每个属性以百分比变化表示，正数 = 数值上升 / 负数 = 数值下降。
 * 例如：{ recoil: -15 } 表示后坐力降低 15%，数值更小（对后坐力是正向）。
 * 实际是否"正向"由 higherIsBetter 判断。
 */
export interface AttachmentDelta {
  damage?: number;
  fireRate?: number;
  magSize?: number;
  reloadTime?: number;
  recoil?: number;
  range?: number;
  armorDamage?: number;
  accuracy?: number;
  stability?: number;
  handling?: number;
}

export type Rarity = "white" | "green" | "blue" | "purple" | "gold";

export interface Attachment {
  id: string;
  name: string;
  slot: AttachmentSlot;
  typeLabel?: string;
  rarity?: Rarity;
  description?: string;
  negative?: string;
  compatible?: string;
  price?: number;
  delta: AttachmentDelta;
}
