import type { FortuneChart } from "../../../utils/fortune";
import { readingTopics, readingPalaces } from "../zh/fortuneReading";
import { fortuneLabel } from "../../../utils/fortuneLocale";
const stars: Record<string, [string, string, string, string]> = {
  紫微: [
    "coordination, order and responsibility",
    "Organize scattered resources around a clear goal.",
    "Taking on every responsibility can leave little room for support.",
    "Agree on responsibilities and delegate tasks with clear feedback.",
  ],
  天机: [
    "thinking, adaptation and planning",
    "Compare options and improve your approach as you learn.",
    "Frequent reconsideration can make it difficult to commit.",
    "Test one small idea before revising the entire plan.",
  ],
  太阳: [
    "expression, contribution and public roles",
    "Build connections by sharing knowledge and communicating openly.",
    "Giving too much can crowd out your own needs.",
    "State what support you can offer and protect time for rest.",
  ],
  武曲: [
    "execution, structure and resource management",
    "Turn goals into measurable steps and practical routines.",
    "An exclusive focus on results can overlook emotions and collaboration.",
    "Track the cost in time and energy alongside the outcome.",
  ],
  天同: [
    "comfort, cooperation and experience",
    "Create an approachable atmosphere and notice everyday needs.",
    "Keeping the peace can delay necessary conversations.",
    "Express one concrete need and address disagreements in small steps.",
  ],
  廉贞: [
    "principles, boundaries and commitment",
    "Invest consistently in work and relationships that matter.",
    "Strong convictions can become rigid interpretations.",
    "Separate observations, feelings and assumptions before responding.",
  ],
  天府: [
    "stability, accumulation and stewardship",
    "Maintain resources and support steady progress.",
    "A strong need for security can delay useful experiments.",
    "Set aside a limited space for trying something new.",
  ],
  太阴: [
    "detail, reflection and care",
    "Observe subtle changes and work patiently with complex details.",
    "Unspoken expectations can lead to repeated speculation.",
    "Turn an expectation into a direct and specific request.",
  ],
  贪狼: [
    "exploration, social connection and varied interests",
    "Connect ideas across experiences and disciplines.",
    "Too many options can divide your attention.",
    "Keep one main priority and one exploration for each period.",
  ],
  巨门: [
    "analysis, language and inquiry",
    "Clarify complex questions through research and discussion.",
    "Seeking complete clarity can turn a conversation into a debate.",
    "Summarize the other perspective before offering your judgment.",
  ],
  天相: [
    "cooperation, balance and service",
    "Notice shared rules and the needs of different participants.",
    "Accommodating everyone can obscure your own position.",
    "Identify your boundaries and negotiable preferences in advance.",
  ],
  天梁: [
    "support, experience and standards",
    "Use experience to provide thoughtful support.",
    "Offering advice too quickly can miss a need to be heard.",
    "Ask what kind of support is wanted before suggesting a solution.",
  ],
  七杀: [
    "decisiveness, independence and initiative",
    "Take responsibility and act on a well-defined task.",
    "Moving quickly can reduce preparation and consultation.",
    "Review resources, boundaries and exit conditions before acting.",
  ],
  破军: [
    "renewal, deconstruction and rebuilding",
    "Identify established methods that need improvement.",
    "Changing too much at once can obscure transition costs.",
    "Retain what works and introduce changes in reviewable stages.",
  ],
};
const focus = [
  "Read identity, work, resources and external circumstances together. Different tendencies can coexist; choices and context determine how they appear in daily life.",
  "The Wealth palace offers a symbolic lens on acquiring and using resources. It does not predict income or investment returns. Focus on habits that are within your control.",
  "The Career palace invites reflection on work style and learning. Choose roles using demonstrated skills, opportunities and feedback rather than a chart alone.",
  "The Partnership palace concerns expectations, communication and boundaries. It cannot establish another person’s loyalty or determine a relationship’s outcome.",
  "Personality is not a fixed label assigned by a star. Compare these symbolic associations with your actual behavior in different settings.",
  "The Wellbeing palace is a cultural symbol, not a way to diagnose illness or assess lifespan. Use this section only to reflect on routines and self-care.",
  "The Siblings palace can frame reflection on support and collaboration among peers. Assess real cooperation through agreements and follow-through.",
  "The Children palace can prompt reflection on care, education and creativity. It does not predict fertility, a child’s gender or their future.",
  "The Travel palace concerns adapting to external environments. Practical preparation and circumstances determine how a change unfolds.",
  "The Friends palace concerns support networks and mutual boundaries. Judge reliability through sustained behavior rather than symbolic labels.",
  "The Home palace concerns living space, belonging and shared arrangements. It does not predict property values or ownership outcomes.",
  "The Inner Life palace concerns rest, meaning and satisfaction. It is not a score of happiness; use it to notice which rhythms support you.",
  "The Parents palace concerns communication and boundaries with elders and supporters. It does not predict a relative’s health or life events.",
];
const questions = [
  [
    "When do you feel most motivated?",
    "What evidence helps you adapt to change?",
  ],
  [
    "Does spending meet a real need or soothe an immediate feeling?",
    "Would clearer rules or greater flexibility improve your resource management?",
  ],
  [
    "Which examples demonstrate your strongest skills?",
    "What feedback and learning opportunities does your environment offer?",
  ],
  [
    "Can you describe the support you need?",
    "Do both people share an understanding of time, space and commitment?",
  ],
  [
    "What response do you repeat under pressure?",
    "How does your behavior change across settings?",
  ],
  [
    "Does a busy schedule crowd out rest?",
    "Which sources of pressure could be reduced by changing your routine?",
  ],
  [
    "Are roles and responsibilities explicit?",
    "Can disagreements be discussed without judging the person?",
  ],
  [
    "Do you leave room for independent exploration?",
    "Are expectations appropriate to the current stage?",
  ],
  [
    "What information is missing about the new setting?",
    "Which existing routines and support systems will change?",
  ],
  [
    "Are help and boundaries reciprocal?",
    "Can you express appreciation, refusal and requests clearly?",
  ],
  [
    "Does your space support rest, work and privacy?",
    "Where do household expectations differ?",
  ],
  [
    "What activities actually restore your energy?",
    "Does free time bring rest or more stimulation?",
  ],
  [
    "Do support and independence mean the same thing to both sides?",
    "Which topics require explanation and which require a boundary?",
  ],
];
const actions = [
  [
    "Review a recent success and identify a repeatable method.",
    "Run a two-week experiment on one uncertain goal.",
  ],
  [
    "Separate fixed expenses, flexible spending and long-term goals.",
    "Compare total costs and alternatives before a major purchase.",
  ],
  [
    "Document one skill through a project or work sample.",
    "Practice one specific skill with a deadline and feedback.",
  ],
  [
    "Discuss one concrete issue at a calm moment.",
    "Agree on one practical way to meet each person’s needs.",
  ],
  [
    "Record a trigger, your interpretation and your response.",
    "Ask a trusted person for a specific example rather than a broad label.",
  ],
  [
    "Notice energy patterns for a week and protect time for rest.",
    "Seek qualified care for symptoms; do not use a chart for health decisions.",
  ],
  [
    "Agree on goals, roles, deliverables and exit conditions.",
    "Review progress and workload at regular intervals.",
  ],
  [
    "Turn expectations into small, discussable goals.",
    "Make time for shared activities without judging a single outcome.",
  ],
  [
    "Check timing, transport, contacts and backup arrangements.",
    "Try a short visit before making a major environmental change.",
  ],
  [
    "Ask the right person for a specific type of help.",
    "Assess collaboration through consistent actions over time.",
  ],
  [
    "Improve one frequently used part of your living space.",
    "Clarify shared rules and maintenance responsibilities.",
  ],
  [
    "Make time for an activity without a productivity goal.",
    "Keep one sustainable interest and reduce unintentional time use.",
  ],
  [
    "Describe your present needs with concrete examples.",
    "Offer options where negotiation is possible and maintain personal boundaries.",
  ],
];
export function buildFortuneReading(
  chart: FortuneChart,
  topic: string,
  view = "natal",
) {
  const tr = (s: string) => fortuneLabel(s, "en"),
    i = Math.max(0, readingTopics.indexOf(topic));
  const palace = chart.palaces.find((p) => p.name === readingPalaces[i])!,
    pi = chart.palaces.indexOf(palace),
    opposite = chart.palaces[(pi + 6) % 12];
  const borrowed = !palace.major.length,
    majors = borrowed ? opposite.major : palace.major,
    related = [0, 4, 6, 8].map((n) => chart.palaces[(pi + n) % 12]);
  const dx = chart.palaces[chart.layers.decadal.index];
  return {
    palace: palace.name,
    majors,
    borrowed,
    sections: [
      {
        title: "Chart evidence and scope",
        paragraphs: [
          `${tr(topic)} is read primarily through ${tr(palace.name)}. ${borrowed ? `This palace has no major stars, so consult ${tr(opposite.name)} and its stars (${tr(majors.join(", "))}). Borrowing does not make the two palaces identical.` : `Its major stars are ${tr(majors.join(", "))}. Read them alongside supporting stars and related palaces.`}`,
          focus[i],
          ...related.map(
            (p) =>
              `${tr(p.name)} (${tr(p.heavenlyStem + p.earthlyBranch)}): ${tr(p.major.join(", ")) || "no major stars"}.`,
          ),
        ],
      },
      {
        title: "Star combinations and tendencies",
        paragraphs: majors.map(
          (s) =>
            `${tr(s)} traditionally symbolizes ${stars[s]?.[0] || "a context-dependent theme"}. This is a reflection prompt to compare with experience, not a fixed assessment of a person.`,
        ),
      },
      {
        title: "Strengths to develop",
        paragraphs: majors.map(
          (s) =>
            `${tr(s)}: ${stars[s]?.[1] || "Consider the complete combination."} Identify a real example and the conditions that made the approach useful.`,
        ),
      },
      {
        title: "Growth challenges",
        paragraphs: majors.map(
          (s) =>
            `${tr(s)}: ${stars[s]?.[2] || "Avoid drawing conclusions from one star alone."} Notice whether this pattern appears in a recent situation before adopting the description.`,
        ),
      },
      {
        title: "Transformations and related palaces",
        paragraphs: [
          ...related.flatMap((p) =>
            p.stars
              .filter((s) => s.mutagen)
              .map(
                (s) =>
                  `${tr(p.name)}: ${tr(s.name)} carries ${tr(s.mutagen!)}. Traditionally this marks a theme to examine, not a guaranteed positive or negative outcome.`,
              ),
          ),
          `Read the four related palaces together: ${tr(related.map((p) => p.name).join(", "))}. Their themes may complement one another or require practical balance.`,
        ],
      },
      {
        title: "Timing context and limits",
        paragraphs: [
          `Reference date: ${chart.transitDate}. Nominal age: ${chart.nominalAge}. The current decade occupies ${tr(dx.name)}, ages ${dx.decadal.join("–")}.`,
          view === "natal"
            ? "This reading emphasizes the natal structure. Timing layers add context rather than predict events."
            : `The selected ${tr(view)} layer changes the overlaid palace names and transformations, not the natal star positions.`,
          "Timing layers are traditional analytical conventions; they do not establish a certain date for an event.",
        ],
      },
      {
        title: "Practical next steps",
        paragraphs: [
          ...actions[i],
          ...majors
            .filter((s) => stars[s])
            .map((s) => `${tr(s)} exercise: ${stars[s][3]}`),
        ],
      },
      {
        title: "Reflection and review",
        paragraphs: [
          ...questions[i],
          "Separate descriptions that fit your experience from those that do not. Review the effect of your actions after two weeks and adjust your approach.",
        ],
      },
    ],
  };
}
