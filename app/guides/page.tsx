import GuidesView from "@/components/GuidesView";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "游戏攻略 | 三角洲行动",
  description: "三角洲行动游戏攻略：新手指南、武器推荐、战术技巧、赛季上分攻略。持续更新S10赛季最新攻略内容。",
  keywords: ["三角洲行动攻略", "游戏指南", "武器推荐", "战术技巧", "S10赛季攻略"],
};

export default function GuidesPage() {
  return <GuidesView />;
}
