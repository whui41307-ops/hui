import ArsenalView from "@/components/ArsenalView";
import weapons from "@/data/weapons.json";
import type { Weapon } from "@/lib/types";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "武器库 | 三角洲行动",
  description: "三角洲行动武器库数据查询：27把武器完整属性、评分、雷达图对比。支持类型筛选、属性排序、配件方案对比。S10赛季最新数据。",
  keywords: ["三角洲行动武器库", "武器数据", "武器对比", "S10武器排行", "三角洲行动配装"],
};

export default function ArsenalPage() {
  return <ArsenalView weapons={weapons as Weapon[]} />;
}
