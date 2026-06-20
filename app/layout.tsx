import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SWRegistration } from "@/components/SWRegistration";
import { SpeedInsights } from "@vercel/speed-insights/next";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0d0c",
};

export const metadata: Metadata = {
  title: {
    default: "三角洲行动 · 战术数据工具站",
    template: "%s",
  },
  description:
    "《三角洲行动》中文战术数据工具站：武器库数据查询（S10赛季27把武器）、配件配装实时演算（90个配件含价格）、鼠标灵敏度换算（cm/360°）。纯前端，数据全部内置，免费使用。",
  keywords: [
    "三角洲行动",
    "武器数据",
    "配装器",
    "灵敏度计算器",
    "cm/360",
    "战术工具",
    "S10赛季",
    "武器库",
  ],
  authors: [{ name: "Delta Toolkit" }],
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
  other: {
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "black-translucent",
  },
  robots: { index: true, follow: true },
  openGraph: {
    title: "三角洲行动 · 战术数据工具站",
    description: "武器库 · 配装器 · 灵敏度计算器 — 纯前端战术工具",
    type: "website",
    locale: "zh_CN",
    siteName: "三角洲行动战术工具站",
  },
  twitter: {
    card: "summary",
    title: "三角洲行动 · 战术数据工具站",
    description: "武器库 · 配装器 · 灵敏度计算器 — 纯前端战术工具",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="font-sans text-ink">
        <SWRegistration />
        <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-4 sm:px-6">
          <SiteHeader />
          <main className="flex-1 py-8 sm:py-12">{children}</main>
          <SiteFooter />
        </div>
        <SpeedInsights />
      </body>
    </html>
  );
}

function SiteHeader() {
  return (
    <header className="flex flex-col gap-4 border-b border-base-700 py-5 sm:flex-row sm:items-center sm:justify-between">
      <a href="/" className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-sm border border-tactical-500/60 bg-tactical-900 text-accent">
          <span className="font-mono text-lg font-bold">Δ</span>
        </div>
        <div className="leading-tight">
          <div className="text-base font-semibold tracking-wide text-white">
            三角洲行动
          </div>
          <div className="text-[11px] uppercase tracking-[0.3em] text-ink-muted">
            Tactical Toolkit
          </div>
        </div>
      </a>
      <nav className="flex flex-wrap items-center gap-1">
        <a href="/" className="nav-link">
          首页
        </a>
        <a href="/arsenal" className="nav-link">
          武器库
        </a>
        <a href="/loadout" className="nav-link">
          配装器
        </a>
        <a href="/sensitivity" className="nav-link">
          灵敏度
        </a>
        <a href="/guides" className="nav-link">
          攻略
        </a>
        <a href="/maps" className="nav-link">
          地图
        </a>
      </nav>
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="border-t border-base-700 py-6 text-xs text-ink-faint">
      <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          本站为玩家自制数据工具，与官方无关 · 数据以游戏内为准
        </div>
        <div className="font-mono">
          DELTA · v0.1 · BUILD 2026.06
        </div>
      </div>
    </footer>
  );
}
