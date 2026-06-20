import MapsView from "@/components/MapsView";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "战术地图 | 三角洲行动",
  description: "三角洲行动核心地图分析：工业遗址、机密bunker、废弃小镇的架枪位、刷车点、突破路线战术指南。",
  keywords: ["三角洲行动地图", "战术地图", "架枪位", "刷车点", "地图攻略"],
};

export default function MapsPage() {
  return <MapsView />;
}
