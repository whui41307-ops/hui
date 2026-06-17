export default function HomePage() {
  return (
    <div className="flex flex-col gap-12">
      <Hero />
      <ToolGrid />
      <StatusStrip />
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden rounded-lg border border-base-700 bg-base-900/60 p-6 sm:p-10">
      <div className="absolute inset-0 opacity-[0.08]">
        <div
          className="h-full w-full"
          style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px",
          backgroundSize: "32px 32px",
        }}
        />
      </div>
      <div className="relative flex flex-col gap-6">
        <div className="section-title">Tactical Briefing</div>
        <h1 className="max-w-3xl text-3xl font-semibold leading-tight text-white sm:text-4xl">
          从武器参数到配装演算，
          <span className="text-accent">一套工具</span>覆盖你的战场决策
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
          纯前端中文战术工具站，数据全部内置，无需登录，随时打开即可查询武器、模拟配件组合、换算鼠标灵敏度。
        </p>
        <div className="flex flex-wrap gap-3">
          <a href="/arsenal" className="btn-primary">
            进入武器库
            <Arrow />
          </a>
          <a href="/loadout" className="btn">
            打开配装器
          </a>
        </div>
      </div>
    </section>
  );
}

function ToolGrid() {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-end justify-between">
      <div className="section-title">Operational Tools</div>
        <span className="text-xs text-ink-faint">共 3 项</span>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <ToolCard
          href="/arsenal"
          tag="ARSENAL / 01"
          title="武器库"
          desc="全部武器基础参数、伤害、射速、弹匣与后坐力一览，按类型与口径筛选，支持多武器横向对比。"
          bullets={["分类筛选", "属性对比", "伤害射速弹匣", "后坐力曲线"]}
          accent="tactical"
        />
        <ToolCard
          href="/loadout"
          tag="LOADOUT / 02"
          title="配装器"
          desc="选择武器与配件，实时计算最终属性变化：伤害、射程、稳定性与操控速度一目了然。"
          bullets={["配件组合", "实时演算", "推荐配置", "属性变化差值"]}
          accent="accent"
        />
        <ToolCard
          href="/sensitivity"
          tag="SENS / 03"
          title="灵敏度计算器"
          desc="输入鼠标 DPI 与游戏内灵敏度，换算 1x / 2.5x / 3.5x 等倍镜下实际 cm/360。"
          bullets={["cm/360°", "多倍镜换算", "ADS 等效", "跨镜对比"]}
          accent="tactical"
        />
      </div>
    </section>
  );
}

function ToolCard({
  href, tag, title, desc, bullets, accent }: {
    href: string;
    tag: string;
    title: string;
    desc: string;
    bullets: string[];
    accent: "tactical" | "accent";
}) {
  const accentCls =
    accent === "accent"
      ? "from-accent/30 via-accent/10 to-transparent"
      : "from-tactical-500/30 via-tactical-500/10 to-transparent";
  const tagCls =
    accent === "accent" ? "text-accent" : "text-tactical-300";
  const badgeCls =
    accent === "accent" ? "chip-accent" : "chip";

  return (
    <a
      href={href}
      className="group relative flex flex-col gap-4 rounded-lg border border-base-700 bg-base-900/80 p-5 transition hover:-translate-y-0.5 hover:border-tactical-500/60 hover:shadow-panel"
    >
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r ${accentCls}`}
      />
      <div className="flex items-center justify-between">
        <span className={`font-mono text-[11px] tracking-[0.3em ${tagCls}`}>
          {tag}
        </span>
        <span className="text-ink-faint text-xs opacity-0 transition group-hover:opacity-100">
          →
        </span>
      </div>
      <h2 className="text-xl font-semibold text-white">{title}</h2>
      <p className="text-sm leading-relaxed text-ink-muted">{desc}</p>
      <div className="mt-auto flex flex-wrap gap-2 pt-2">
        {bullets.map((b) => (
          <span key={b} className={badgeCls}>
            {b}
          </span>
        ))}
      </div>
    </a>
  );
}

function StatusStrip() {
  const items = [
    { k: "武器数据", v: "规划中", note: "持续补充中" },
    { k: "配件数据", v: "规划中", note: "按武器分类" },
    { k: "数据来源", v: "游戏内采集", note: "以实际数值为准" },
  ];
  return (
    <section className="flex flex-col gap-3">
      <div className="section-title">Station Status</div>
      <div className="grid gap-3 rounded-lg border border-base-700 bg-base-900/70 p-4 sm:grid-cols-3">
        {items.map((it) => (
        <div key={it.k} className="flex items-center justify-between border-b border-base-700/60 py-2 last:border-0 sm:border-b-0">
          <div className="text-sm text-ink-muted">{it.k}</div>
          <div className="text-right">
            <div className="text-sm font-medium text-white">{it.v}</div>
            <div className="text-[11px] text-ink-faint">{it.note}</div>
          </div>
        </div>
      ))}
      </div>
    </section>
  );
}

function Arrow() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h14" />
      <path d="M13 5l7 7-7 7" />
    </svg>
  );
}
