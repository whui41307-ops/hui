import LoadoutView from "@/components/LoadoutView";
import weapons from "@/data/weapons.json";
import attachments from "@/data/attachments.json";
import type { Weapon, Attachment } from "@/lib/types";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "配装器 | 三角洲行动",
  description: "三角洲行动配装器：选择武器+配件，实时计算属性变化。支持4套S10赛季预设方案、自定义保存、导出分享。含90个配件价格参考。",
  keywords: ["三角洲行动配装", "武器配件", "配装器", "配件推荐", "哈夫币"],
};

export default function LoadoutPage() {
  return (
    <Suspense fallback={<div className="panel h-64 animate-pulse" />}>
      <LoadoutView
        weapons={weapons as Weapon[]}
        attachments={attachments as Attachment[]}
      />
    </Suspense>
  );
}
