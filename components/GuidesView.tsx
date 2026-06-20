"use client";

import { useState } from "react";

type GuideCategory = "all" | "beginner" | "weapon" | "tactical" | "season";

type Guide = {
  id: string;
  title: string;
  category: Exclude<GuideCategory, "all">;
  difficulty: "入门" | "进阶" | "高级";
  readTime: string;
  summary: string;
  content: string[];
};

const GUIDES: Guide[] = [
  {
    id: "beginner-01",
    title: "三角洲行动入门：必读的10条生存法则",
    category: "beginner",
    difficulty: "入门",
    readTime: "5分钟",
    summary: "新玩家必须掌握的基础知识，涵盖游戏机制、角色定位和生存技巧。",
    content: [
      "【了解兵种】三角州行动有突击、支援、侦察三大职业，各有独特技能。新手建议从突击兵开始熟悉游戏节奏。",
      "【熟悉节奏】相比传统射击游戏，三角洲行动节奏更快。室内战讲究预瞄和身法，中远距离注重架枪和走位。",
      "【武器选择】新手推荐使用腾龙（AR）或MP5（SMG），属性均衡容易上手。不要一上来就玩狙击，除非你对手瞄很有信心。",
      "【配件改装】配件对武器性能影响巨大。至少做到「半改」（3-4个关键配件），才能发挥武器真实实力。",
      "【注意听声】脚步声、枪声、载具声是判断敌人位置的关键。戴耳机，开声音，是基础中的基础。",
      "【地图熟悉】每张地图的结构、刷车点、架枪位都需要长期积累。建议先打团队竞技熟悉地图。",
      "【别贪击杀】活着才有输出。看到敌人先判断打不打，不要为了一个击杀暴露位置送掉自己。",
      "【物资管理】背包空间有限，医疗包、弹药、投掷物要合理搭配。带太多步枪子弹而没有医疗包是大忌。",
      "【赛季任务】每个赛季都有任务线，完成任务可以获得哈夫币和专属皮肤。日常任务性价比最高。",
      "【心态管理】落地成盒是常态，不要因为一两把打得差心态崩盘。三角洲行动是个长期积累的游戏。",
    ],
  },
  {
    id: "weapon-01",
    title: "武器排行榜：S10赛季各类武器强度解析",
    category: "weapon",
    difficulty: "进阶",
    readTime: "6分钟",
    summary: "基于实际数据和高端局表现，客观评估S10各类型武器的综合强度。",
    content: [
      "【AR类】腾龙依旧是全能之王，SCAR-H高伤害适合架点，AK12高爆发但后坐力大。S10 AR整体出场率最高，是中距离之王。",
      "【SMG类】MP7射速极快适合贴脸，SR-3M全能型可腰射，UMP45改后稳定性极佳。冲锋枪在室内图是绝对统治级。",
      "【DMR类】SVD精准度优秀，SVCH爆发力强适合室内。射手步枪需要一定架枪功底，新手慎选。",
      "【SR类】AWM依旧是一击毙命的王者，MSG10稳定性好，M700适合精准狙击。狙击手需要耐心和好的观测位。",
      "【霰弹类】霰弹枪在特定地图是BUG级存在，但容错率极低。适合老六打法，一击不中马上换位。",
      "【LMG类】M249改后续航极强，架枪压制能力出色。适合据点争夺和守桥。",
      "【手枪类】G18全自动形态意外好用，沙漠之鹰高伤害高后坐。新手容易忽略手枪近身的救命作用。",
      "【数据说明】武器评分基于同类武器内归一化计算，考虑伤害、射速、后坐力、射程、弹匣、换弹六大维度。",
      "【实战建议】没有绝对的最强武器，只有最适合你打法的武器。找到1-2把你顺手的武器深练，比全都会更有用。",
      "【版本趋势】S10射手步枪有轻微加强，中距离作战更激烈。AR依旧是最卷的类型。",
    ],
  },
  {
    id: "tactical-01",
    title: "身法与走位：提升存活率的核心技巧",
    category: "tactical",
    difficulty: "进阶",
    readTime: "7分钟",
    summary: "进阶玩家必须掌握的身法系统教学，包含常用战术动作和实战应用场景。",
    content: [
      "【基础身法】急停（shift+方向键）是所有身法的基础。移动中开枪会大幅降低精度，任何时候开枪前都要先急停。",
      "【预瞄】进门前把准心放在敌人最可能出现的位置。进门再找敌人，你会慢0.5秒以上，而高手的TTK只需要0.3秒。",
      "【切角】墙角、门框、掩体边缘都是切角点位。绕角时要贴着掩体边缘移动，减少暴露面积。",
      "【鬼跳】在掩体后下蹲再站起来，准心会上移。利用这个机制可以躲避对手的预瞄。",
      "【腰射vs开镜】近距离（3米内）腰射比开镜快很多，但精度差。中距离必须开镜。SMG近距离可以全程腰射。",
      "【贴脸拉扯】面对霰弹枪或高射速武器时，不要站着不动。左右小幅横移可以有效降低被命中率。",
      "【架枪】在确定有敌人会经过的位置提前架枪。准心放在敌人头部位置，敌人露头的一瞬间你已经在他头上了。",
      "【静步】需要无声移动时，走比跑声音小，蹲着走比站着走声音更小。在敌人附近必须静步。",
      "【声音管理】自己发出的声音会暴露位置。没有确认敌人位置前，不要跑动。",
      "【换位】打完一个位置必须换位。同一个位置最多开两枪，否则对面一定有人在架你。",
    ],
  },
  {
    id: "season-01",
    title: "S10赛季完全攻略：从青铜到钻石的路线图",
    category: "season",
    difficulty: "进阶",
    readTime: "8分钟",
    summary: "详细解读S10赛季上分路径，包含任务攻略、地图分析和高效上分技巧。",
    content: [
      "【赛季目标】S10的核心目标是让所有玩家都有事可做——日常任务、赛季任务、排位赛三线并行。日常任务每天做，性价比最高。",
      "【排位机制】排位赛分为青铜、白银、黄金、铂金、钻石五段。组排上分比单排更稳定，但铂金以上建议有固定队友。",
      "【地图攻略】S10新地图工业遗址中高塔是必争之地。控制了高塔就控制了半个地图的视野。",
      "【配装建议】赛季初物资紧张，优先保障武器性能。医疗包至少带2个，绷带可以带多一些。",
      "【高效任务】每天登录第一件事做完日常（30分钟），然后打1-2把排位。不要为了任务刷低级人机图。",
      "【组排配合】有语音的队伍和没语音的队伍完全是两个游戏。至少要学会报点——「A点有一个人」「我在架枪你绕后」。",
      "【架枪位】每个地图都有固定的高效架枪位。熟练掌握2-3个架枪位，比什么都会一点更有用。",
      "【心态上分】连跪时停下来休息，不要上头。排位赛建议每打3-4把休息10分钟。",
      "【赛季商店】赛季商店每月刷新，特种皮肤需要赛季币购买。攒够赛季币可以换限定皮肤。",
      "【版本节奏】S10整体节奏偏快，中距离交火频繁。跑刀流（只带近战武器）在本赛季变得更难了。",
    ],
  },
  {
    id: "beginner-02",
    title: "医疗与物资系统详解：如何科学打包",
    category: "beginner",
    difficulty: "入门",
    readTime: "4分钟",
    summary: "详细讲解游戏内医疗物品的使用方法和背包空间管理策略。",
    content: [
      "【医疗包】大医疗包，俗称「大药」，恢复50%血量，使用时间3秒。室内战必备。",
      "【急救包】小医疗包，恢复25%血量，使用时间1.5秒。适合野外拉扯。",
      "【绷带】恢复10%血量，使用时间0.5秒。可叠加10个，野外续航必备。",
      "【组合】最常见的搭配是2大药+5绷带，根据打法调整。激进打法可以多带大药。",
      "【扎针】恢复30%血量并增加移速，持续5秒。跑刀玩家必备，高端局也常用来拉扯。",
      "【背包容量】背包容量决定了你能带多少物资。升级背包可以增加容量上限。",
      "【投掷物优先级】手雷>烟雾>闪光。手雷伤害可以穿墙，室内战必备。烟雾用于掩护撤退或攻点。",
      "【弹药携带】根据你的武器和打法调整。AR建议带120-150发备弹，狙击手可以少带。",
      "【不要贪婪】背包满了必须丢东西。永远不要为了多带一发子弹而没有足够的医疗包。",
      "【赛前检查】每次复活前检查自己的装备是否齐全。缺医疗包是最常见的低级错误。",
    ],
  },
  {
    id: "weapon-02",
    title: "配件改装指南：如何让你的武器发挥全部潜力",
    category: "weapon",
    difficulty: "进阶",
    readTime: "6分钟",
    summary: "配件系统深度解析，教你如何根据不同武器特性选择最优改装方案。",
    content: [
      "【改装原则】配件改装不是越多越好，而是越对越好。找到武器的短板，用配件补足。",
      "【枪口】制退器降低后坐力，消音器增加隐蔽但可能降低伤害。架枪打法优先制退器，绕后打法优先消音。",
      "【枪管】长枪管增加射程但降低操控速度。AR中距离作战推荐加长枪管，冲锋近战推荐短枪管。",
      "【握把】垂直握把降低垂直后坐力，角握把提升操控速度。根据你的压枪习惯选择。",
      "【弹匣】扩容弹匣增加载弹量但可能增加换弹时间。室内战推荐扩容，野外遭遇战不需要太多子弹。",
      "【瞄具】近距离（室内）推荐红点或全息，中距离推荐2-4倍镜，远距离推荐6-8倍。瞄准镜不是倍数越高越好。",
      "【半改vs满改】半改（3-4个配件）性价比最高，满改需要大量资源但提升有限。新手优先半改。",
      "【稀有度】紫色配件性价比最高，蓝色次之。金色配件提升最大但极其稀有，不必强求。",
      "【省钱技巧】重复的配件可以分解成材料，材料可以合成其他配件。不要直接卖掉。",
      "【预设方案】本工具提供了多套S10赛季预设方案，新手可以直接套用，再根据自己的习惯微调。",
    ],
  },
];

const CATEGORIES: { id: GuideCategory; label: string }[] = [
  { id: "all", label: "全部" },
  { id: "beginner", label: "新手入门" },
  { id: "weapon", label: "武器指南" },
  { id: "tactical", label: "战术技巧" },
  { id: "season", label: "赛季攻略" },
];

const DIFFICULTY_COLOR: Record<string, string> = {
  "入门": "bg-green-500/20 text-green-400 border-green-500/40",
  "进阶": "bg-yellow-500/20 text-yellow-400 border-yellow-500/40",
  "高级": "bg-red-500/20 text-red-400 border-red-500/40",
};

export default function GuidesView() {
  const [activeCategory, setActiveCategory] = useState<GuideCategory>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered =
    activeCategory === "all"
      ? GUIDES
      : GUIDES.filter((g) => g.category === activeCategory);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="section-title">GUIDES / 04</div>
        <h1 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
          游戏攻略
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-muted">
          新手入门、武器指南、战术技巧、赛季攻略——持续更新。
        </p>
      </div>

      {/* 分类筛选 */}
      <div className="flex flex-wrap items-center gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setActiveCategory(c.id)}
            className={
              "rounded-sm border px-4 py-2 text-sm transition " +
              (activeCategory === c.id
                ? "border-accent/60 bg-accent/15 text-white"
                : "border-base-700 text-ink-muted hover:border-tactical-500/50 hover:text-white")
            }
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* 攻略列表 */}
      <div className="space-y-3">
        {filtered.map((guide) => {
          const expanded = expandedId === guide.id;
          return (
            <div
              key={guide.id}
              className="panel overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setExpandedId(expanded ? null : guide.id)}
                className="flex w-full items-start justify-between gap-4 p-4 text-left"
              >
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={"rounded-sm border px-2 py-0.5 text-[10px] " + DIFFICULTY_COLOR[guide.difficulty]}>
                      {guide.difficulty}
                    </span>
                    <span className="text-[10px] text-ink-faint">{guide.readTime}阅读</span>
                    <span className="text-[10px] uppercase tracking-widest text-tactical-400">
                      {CATEGORIES.find((c) => c.id === guide.category)?.label}
                    </span>
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-white">
                    {guide.title}
                  </h3>
                  <p className="mt-1 text-sm text-ink-muted">{guide.summary}</p>
                </div>
                <span className={"flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-sm border text-xs transition " + (expanded ? "border-tactical-500 bg-tactical-900 text-white" : "border-base-600 text-ink-muted")}>
                  {expanded ? "−" : "+"}
                </span>
              </button>

              {expanded && (
                <div className="border-t border-base-700 p-4">
                  <div className="space-y-3">
                    {guide.content.map((line, i) => (
                      <p key={i} className="text-sm leading-relaxed text-ink-muted">
                        {line}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="panel flex h-32 items-center justify-center text-sm text-ink-muted">
            该分类暂无攻略
          </div>
        )}
      </div>
    </div>
  );
}
