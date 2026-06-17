type PageMeta = {
  code: string;
  title: string;
  description: string;
  features: string[];
};

const META: Record<string, PageMeta> = {
  arsenal: {
    code: "ARSENAL / 01",
    title: "武器库",
    description:
      "按照武器类型、口径与伤害等级筛选所有武器，支持最多 3 件武器并排对比属性。",
    features: [
      "类型筛选：突击步枪 / 精确射手步枪 / 狙击枪 / 霰弹枪 / 冲锋枪 / 轻机枪 / 手枪",
      "口径筛选：5.56mm / 7.62mm / 9mm / .338 / 12ga 等",
      "属性卡片：基础伤害、爆头倍率、射速 RPM、弹匣容量、换弹时间、后坐力、有效射程",
      "对比模式：最多 3 件武器并排比较",
    ],
  },
  loadout: {
    code: "LOADOUT / 02",
    title: "配装器",
    description:
      "选择武器后，在枪口、弹匣、枪托、握把、瞄具、战术挂件等槽位装配配件，实时演算最终属性。",
    features: [
      "配件槽位：枪口 / 弹匣 / 枪托 / 握把 / 瞄具 / 战术 / 侧瞄 / 弹药",
      "实时属性变化：伤害、射程、稳定性、后坐力控制、操控速度、移动速度",
      "可保存多套配装，对比差异",
      "与武器库共用数据源",
    ],
  },
  sensitivity: {
    code: "SENS / 03",
    title: "灵敏度计算器",
    description:
      "输入鼠标 DPI 与游戏内灵敏度，换算 1x / 2.5x / 3.5x / 4x / 8x 等不同倍镜下的实际 cm / 360°，以及 ADS 等效灵敏度。",
    features: [
      "cm / 360° 主灵敏度",
      "多倍镜 ADS 系数换算",
      "灵敏度转场参考（低倍 ↔ 高倍）",
      "对比表即时输出",
    ],
  },
};

export default function PlaceholderPage({ slug }: { slug: "arsenal" | "loadout" | "sensitivity" }) {
  const meta = META[slug];
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <div className="section-title">{meta.code}</div>
        <h1 className="text-2xl font-semibold text-white sm:text-3xl">
          {meta.title}
        </h1>
        <p className="max-w-2xl text-sm text-ink-muted sm:text-base">
          {meta.description}
        </p>
      </div>

      <div className="tactical-divider" />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="panel p-5 lg:col-span-2">
          <div className="text-xs uppercase tracking-[0.3em] text-tactical-300">
            Module Canvas
          </div>
          <div className="mt-4 flex min-h-[220px] flex-col items-center justify-center rounded-md border border-dashed border-base-600 bg-base-950/60 p-8 text-center">
            <div className="font-mono text-[11px] tracking-[0.25em] text-ink-faint">
              {meta.code} · UI COMING SOON
            </div>
            <div className="mt-3 text-base text-white">
              该模块交互界面开发中
            </div>
            <p className="mt-2 max-w-md text-sm text-ink-muted">
              下一阶段将在此处实现完整的筛选 / 对比 / 演算交互。数据结构与类型定义已预留，便于后续直接接入。
            </p>
          </div>
        </div>

        <aside className="panel p-5">
          <div className="text-xs uppercase tracking-[0.3em] text-tactical-300">
            Planned Features
          </div>
          <ul className="mt-3 space-y-2 text-sm text-ink-muted">
            {meta.features.map((f) => (
              <li key={f} className="flex gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-accent/80" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>

      <div className="panel flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm text-ink-muted">
          返回首页查看全部工具入口，或继续浏览其他模块。
        </div>
        <div className="flex gap-2">
          <a href="/" className="btn">
            返回首页
          </a>
          <a
            href={slug === "arsenal" ? "/loadout" : slug === "loadout" ? "/sensitivity" : "/arsenal"}
            className="btn-primary"
          >
            下一模块 →
          </a>
        </div>
      </div>
    </div>
  );
}
