import SensitivityView from "@/components/SensitivityView";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "灵敏度计算器 | 三角洲行动",
  description: "三角洲行动灵敏度计算器：DPI与游戏灵敏度换算cm/360°。支持职业选手灵敏度预设、跨游戏灵敏度换算（Valorant/CS2/Apex/PUBG等）。",
  keywords: ["三角洲行动灵敏度", "cm/360", "DPI计算器", "游戏灵敏度换算", "Valorant灵敏度"],
};

export default function SensitivityPage() {
  return <SensitivityView />;
}
