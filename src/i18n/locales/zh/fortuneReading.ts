import type { FortuneChart } from "../../../utils/fortune";

// Traditional symbolic associations, expressed as reflection prompts rather than predictions.
const symbols: Record<
  string,
  { meaning: string; strength: string; challenge: string; action: string }
> = {
  紫微: {
    meaning: "统筹、秩序与责任",
    strength: "适合把零散资源组织成清晰目标，在协作中承担协调角色",
    challenge: "容易把责任都揽到自己身上，或过分在意是否被认可",
    action: "明确哪些事必须自己负责，哪些可以授权，并提前约定反馈方式",
  },
  天机: {
    meaning: "思考、变化与策划",
    strength: "善于比较方案、发现问题并调整路径，适合需要持续学习的场景",
    challenge: "想法更新快，也可能反复权衡而难以落地",
    action: "为每个方案设定小规模试验，用实际反馈决定下一步，而不是无限推演",
  },
  太阳: {
    meaning: "表达、付出与公共角色",
    strength: "容易通过分享经验、主动沟通与帮助他人建立连接",
    challenge: "付出过多时可能忽视自己的节奏，也可能期待即时回应",
    action: "把可以提供的帮助说清楚，同时给自己保留休息与拒绝的空间",
  },
  武曲: {
    meaning: "执行、规则与资源管理",
    strength: "倾向于看重可验证的结果，适合把目标拆成步骤和指标",
    challenge: "效率优先时可能忽略情绪、关系与过程中的弹性",
    action: "除了结果指标，也记录协作体验与精力成本，让计划既可执行又可持续",
  },
  天同: {
    meaning: "舒适、协调与体验",
    strength: "善于营造轻松的合作气氛，关注日常生活中的感受",
    challenge: "面对冲突或困难时，可能更希望先维持安稳",
    action: "把不舒服的事拆成最小的一步，先表达一个真实需求，再逐步解决分歧",
  },
  廉贞: {
    meaning: "原则、边界与投入",
    strength: "重视认同与规则，愿意对在意的事持续投入",
    challenge: "立场鲜明时可能陷入非黑即白的判断",
    action: "把事实、感受和推测分开记录，在坚持原则前先确认双方对规则的理解",
  },
  天府: {
    meaning: "积累、稳定与安排",
    strength: "倾向于珍惜已有资源，通过长期经营维持生活秩序",
    challenge: "过于强调安全感时，可能延迟必要的尝试",
    action: "划出可以承担的试错范围，把保留余地与适度探索同时写进计划",
  },
  太阴: {
    meaning: "细节、内省与照顾",
    strength: "容易注意到细微变化，适合需要耐心、观察和整理的工作",
    challenge: "有时会把未说出口的期待留在心里，反复揣测他人的反应",
    action: "将模糊期待转化为具体请求，区分自己已确认的事实与尚未验证的猜测",
  },
  贪狼: {
    meaning: "探索、社交与多元兴趣",
    strength: "愿意接触新体验，也容易在不同领域之间发现联系",
    challenge: "选择太多时可能分散精力，难以持续深入",
    action: "每个阶段只保留一项主线与一项探索，给兴趣设置时间预算",
  },
  巨门: {
    meaning: "辨析、语言与追问",
    strength: "适合通过讨论、研究和表达澄清复杂问题",
    challenge: "追求把话说透时，可能让交流变成辩论",
    action: "先复述对方的重点，再表达自己的判断，并为不确定的部分保留余地",
  },
  天相: {
    meaning: "协作、平衡与服务",
    strength: "重视相互配合，能留意规则与各方需求之间的平衡",
    challenge: "过度顾全他人时，可能让自己的立场变得模糊",
    action: "先列出自己的底线和可协商范围，再讨论如何兼顾双方",
  },
  天梁: {
    meaning: "照应、经验与规范",
    strength: "愿意借助经验帮助他人，关注事情是否符合长期原则",
    challenge: "建议给得太快时，可能忽略对方真正想要的是倾听",
    action: "在提供经验前先询问需求，让支持的方式由双方共同确认",
  },
  七杀: {
    meaning: "决断、独立与突破",
    strength: "面对明确任务时，愿意承担压力并迅速推动事情",
    challenge: "节奏过快时可能压缩沟通与准备的时间",
    action: "在行动前检查资源、边界和退出条件，重要决定留出一次复核",
  },
  破军: {
    meaning: "更新、拆解与重建",
    strength: "愿意质疑旧办法，适合发现流程中需要改变的部分",
    challenge: "急于改变时，可能低估交接与重建的成本",
    action: "先保留可用的基础，再逐步替换问题环节，为改变设置阶段性验收",
  },
};
export const readingTopics = [
  "命格总览",
  "财运",
  "事业",
  "感情",
  "性格",
  "健康",
  "兄弟合作",
  "子女",
  "迁移外出",
  "人际贵人",
  "田宅",
  "福德",
  "父母长辈",
];
export const readingPalaces = [
  "命宫",
  "财帛",
  "官禄",
  "夫妻",
  "命宫",
  "疾厄",
  "兄弟",
  "子女",
  "迁移",
  "仆役",
  "田宅",
  "福德",
  "父母",
];
const contexts: Record<
  string,
  { focus: string; questions: string[]; actions: string[] }
> = {
  命格总览: {
    focus:
      "把命宫、事业、资源与外部环境放在一起，观察自己的行动方式。命盘中的不同倾向可能同时存在，重点是你在现实中如何使用它们。",
    questions: [
      "自己在什么情境下最有动力？",
      "遇到变化时更依赖计划、经验，还是他人的反馈？",
    ],
    actions: [
      "记录最近一次顺利完成的事，找出可以重复的方法。",
      "为一项正在犹豫的目标安排两周试验，并约定复盘时间。",
    ],
  },
  财运: {
    focus:
      "财帛宫讨论的是资源取得、分配与使用方式，不能据此判断实际收入或投资回报。把注意力放在可控制的习惯，比寻找确定的发财时机更有意义。",
    questions: [
      "花钱是在解决真实需要，还是缓解即时情绪？",
      "资源管理更需要清晰规则，还是更灵活的安排？",
    ],
    actions: [
      "整理固定支出、弹性支出和长期目标，观察是否相互挤占。",
      "重大开销先比较总成本与替代方案，避免只看眼前价格。",
    ],
  },
  事业: {
    focus:
      "官禄宫可作为思考工作方式与能力发展的入口。行业、岗位和具体成果仍需依据技能、机会与现实反馈判断，星曜不替你选择职业。",
    questions: [
      "最能体现能力的是分析、执行、组织，还是沟通？",
      "当前的工作环境给了你怎样的反馈与成长空间？",
    ],
    actions: [
      "列出一项可展示的能力证据，例如作品、项目成果或协作记录。",
      "选择一个具体短板，安排有期限、有反馈的练习。",
    ],
  },
  感情: {
    focus:
      "夫妻宫用于讨论亲密关系中的期待、沟通与边界。它不是对某个伴侣性格或忠诚的鉴定，也不决定关系一定如何发展。",
    questions: [
      "需要被支持时，能否清楚地说出具体需求？",
      "双方对于空间、时间和承诺是否有共同理解？",
    ],
    actions: [
      "找一个平静的时刻讨论一件具体小事，避免用总是、从不概括对方。",
      "分别写下最看重的三项相处需求，再商量能落实的做法。",
    ],
  },
  性格: {
    focus:
      "性格并非单一星曜的固定标签。命宫体现的传统象征，可以与自己在不同环境中的真实表现对照，保留符合经验的部分，放下不适用的部分。",
    questions: [
      "压力下会重复什么反应？",
      "他人认识的自己与独处时的自己有什么差别？",
    ],
    actions: [
      "记录一次情绪反应的触发点、想法与行为，寻找可调整的环节。",
      "请一位可信的人给出一个具体例子，而不是笼统评价。",
    ],
  },
  健康: {
    focus:
      "疾厄宫仅是传统文化中的身心象征，不能用来推断疾病、身体部位风险或寿命。本分类只提供生活节奏与自我照顾的反思线索。",
    questions: [
      "忙碌时是否会忽略休息与身体感受？",
      "哪些压力源可以通过调整安排减轻？",
    ],
    actions: [
      "观察一周的精力变化，为休息和日常活动保留稳定时间。",
      "身体不适时依据实际症状寻求专业帮助，不用命盘作健康判断。",
    ],
  },
  兄弟合作: {
    focus:
      "兄弟宫可用于讨论与同辈、手足之间的支持和合作方式。实际合作应以双方的能力、约定与履行情况为依据。",
    questions: [
      "分工与责任是否明确？",
      "遇到不同意见时能否讨论规则而非评价个人？",
    ],
    actions: [
      "合作前明确目标、分工、交付与退出机制。",
      "定期核对进度与负担，不让未表达的期待长期累积。",
    ],
  },
  子女: {
    focus:
      "子女宫可用来思考照顾、教育与创造的方式，不用于判断生育、子女性别或孩子未来。关注现实中的需要与互动，比套用结论更有帮助。",
    questions: [
      "给予帮助时，是否保留对方自主尝试的空间？",
      "对于成长的期待是否符合当前阶段？",
    ],
    actions: [
      "把期待转化为可以讨论的小目标，先听取对方的感受。",
      "为共同活动安排稳定时间，重视参与过程而非单次表现。",
    ],
  },
  迁移外出: {
    focus:
      "迁移宫讨论外部环境、移动与适应方式。外出是否顺利仍取决于准备、条件和现场情况，不能依据命盘判断安全或确定方向。",
    questions: [
      "新环境中最需要补充的信息是什么？",
      "变化会影响哪些现有支持与生活安排？",
    ],
    actions: [
      "提前核对时间、交通、联系与备用安排。",
      "面对重大环境变化，先以短期体验检验设想。",
    ],
  },
  人际贵人: {
    focus:
      "交友宫讨论社交、协作与支持网络。贵人可以理解为有建设性的支持关系，不应凭星曜判断某个人是否可靠。",
    questions: [
      "关系中是否有清楚的互惠和边界？",
      "自己是否能及时表达感谢、拒绝与求助？",
    ],
    actions: [
      "区分情感支持、信息支持和实际协助，向合适的人提出具体请求。",
      "用长期行动观察合作质量，而非只依赖一次印象。",
    ],
  },
  田宅: {
    focus:
      "田宅宫可以用于思考生活空间、归属感与家庭安排，不能据此预测房产收益或置业结果。现实选择应考虑需求、预算与长期使用。",
    questions: [
      "当前空间是否支持休息、工作和个人边界？",
      "家庭成员对空间和责任有怎样的不同期待？",
    ],
    actions: [
      "优先改善一个高频使用、影响体验的生活区域。",
      "涉及共同安排时，把使用规则和维护责任说清楚。",
    ],
  },
  福德: {
    focus:
      "福德宫用于观察内在满足、精神生活与休息方式。它不是幸福程度的评分，而是帮助你识别什么样的节奏更适合自己。",
    questions: [
      "真正让自己恢复精力的是什么？",
      "空闲时是在休息，还是继续接受过多刺激？",
    ],
    actions: [
      "安排一段不以产出为目标的时间，观察体验而非评价效率。",
      "保留一项能持续进行的小兴趣，并减少无意识的时间消耗。",
    ],
  },
  父母长辈: {
    focus:
      "父母宫用于讨论与长辈、支持者的沟通与边界，不用于推断亲属寿命、疾病或遭遇。实际关系需要结合共同经历理解。",
    questions: [
      "双方对于支持和独立的理解是否相同？",
      "哪些话题适合解释，哪些需要保留边界？",
    ],
    actions: [
      "用具体近况表达需要，避免让对方猜测。",
      "对可协商的事提出选项，对个人边界保持一致表达。",
    ],
  },
};
export interface ReadingSection {
  title: string;
  paragraphs: string[];
}
export function buildFortuneReading(
  chart: FortuneChart,
  topic: string,
  view = "natal",
) {
  const index = readingTopics.indexOf(topic),
    name = readingPalaces[index] || "命宫";
  const palace = chart.palaces.find((p) => p.name === name)!;
  const pi = chart.palaces.indexOf(palace),
    opposite = chart.palaces[(pi + 6) % 12];
  const borrowed = !palace.major.length;
  const majors = borrowed ? opposite.major : palace.major;
  const context = contexts[topic] || contexts.命格总览;
  const related = [0, 4, 6, 8].map((n) => chart.palaces[(pi + n) % 12]);
  const facts = related.map(
    (p) =>
      `${p.name}（${p.heavenlyStem}${p.earthlyBranch}）：${p.major.join("、") || "无主星"}${
        p.stars.some((s) => s.mutagen)
          ? `；${p.stars
              .filter((s) => s.mutagen)
              .map((s) => `${s.name}化${s.mutagen}`)
              .join("、")}`
          : ""
      }。`,
  );
  const sections: ReadingSection[] = [
    {
      title: "盘面依据与阅读范围",
      paragraphs: [
        `${topic}以${palace.name}为主要观察入口。${borrowed ? `本宫无主星，参照对宫${opposite.name}的${majors.join("、") || "星曜"}，同时保留本宫辅星与四化差异，不能直接将两个宫位等同。` : `本宫主星为${majors.join("、")}，应与辅星和相关宫位一起阅读。`}`,
        context.focus,
        ...facts,
      ],
    },
    {
      title: "星曜组合与核心倾向",
      paragraphs: majors.map((s) =>
        symbols[s]
          ? `${s}的传统象征是${symbols[s].meaning}。放在${palace.name}的主题中，可用来观察自己是否${symbols[s].strength}。这是一条待现实经验验证的线索，而不是对个人的确定评价。`
          : `${s}应结合本宫与对宫的完整组合阅读，不作单星定论。`,
      ),
    },
    {
      title: "可发挥的优势",
      paragraphs: majors
        .filter((s) => symbols[s])
        .map(
          (s) =>
            `${s}：${symbols[s].strength}。如果这与你的经历相符，可以寻找一个具体案例，分辨有效的是哪项能力、哪种条件，而不是将结果全部归因于命盘。`,
        ),
    },
    {
      title: "需要留意的成长课题",
      paragraphs: majors
        .filter((s) => symbols[s])
        .map(
          (s) =>
            `${s}：${symbols[s].challenge}。这种倾向是否出现，会受到情境、经验和个人选择影响。可观察最近一次类似情境中，自己的判断是否有充分事实支持。`,
        ),
    },
    {
      title: "四化与相关宫位",
      paragraphs: [
        ...related.flatMap((p) =>
          p.stars
            .filter((s) => s.mutagen)
            .map(
              (s) =>
                `${p.name}的${s.name}化${s.mutagen}：传统上以${({ 禄: "资源、投入与连接", 权: "主动性、责任与推动", 科: "整理、表达与认可", 忌: "牵挂、反复与待梳理的阻力" } as Record<string, string>)[s.mutagen!] || "变化"}理解。这里提示的是值得关注的主题，不等同于吉凶结果。`,
            ),
        ),
        `三方四正需要综合比较：${related.map((p) => p.name).join("、")}。不同宫位出现的倾向可以互补，也可能需要在现实安排中取得平衡。`,
      ],
    },
    {
      title: "运限背景与时间边界",
      paragraphs: [
        `当前查看日期为${chart.transitDate}，按引擎口径为虚岁${chart.nominalAge}。当前大限落在${chart.palaces[chart.layers.decadal.index].name}，年龄区间为${chart.palaces[chart.layers.decadal.index].decadal.join("–")}岁。`,
        view === "natal"
          ? "本页正文以本命结构为主；大限与流年只作为观察阶段主题的补充，不据此推断具体事件。"
          : `已选择${({ decadal: "大限", yearly: "流年", age: "小限", monthly: "流月", daily: "流日" } as Record<string, string>)[view] || "运限"}视图。蓝色四化与宫名属于所选运限叠加，本命星曜位置不因此改变。`,
        "运限反映传统体系中的时间层级，不能给出确定的发生日期。重要安排仍应依据现实条件与反馈调整。",
      ],
    },
    {
      title: "可执行的行动建议",
      paragraphs: [
        ...context.actions,
        ...majors
          .filter((s) => symbols[s])
          .map((s) => `${s}的练习：${symbols[s].action}。`),
      ],
    },
    {
      title: "自我核对与复盘",
      paragraphs: [
        ...context.questions,
        "把符合自己经历的描述与暂时不符合的描述分开记录。两周后回看行动带来的变化，再决定保留或调整哪些方法。",
      ],
    },
  ];
  return { palace: palace.name, majors, borrowed, sections };
}
