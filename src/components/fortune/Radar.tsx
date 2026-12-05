import fortuneZh from "../../i18n/locales/zh/fortune";
import { useFortuneLocale } from "../../utils/fortuneLocale";
import type { FortuneChart } from "../../utils/fortune";
const axes = [
  { label: fortuneZh.ui.career, palace: fortuneZh.ui.careerPalace },
  { label: fortuneZh.ui.wealth, palace: fortuneZh.ui.wealthPalace },
  { label: fortuneZh.ui.relationships, palace: fortuneZh.ui.partnership },
  { label: fortuneZh.ui.personality, palace: fortuneZh.ui.self },
  { label: fortuneZh.ui.wellbeing, palace: fortuneZh.ui.wellbeingPalace },
  { label: fortuneZh.ui.overall, palace: fortuneZh.ui.innerLife },
];
export default function Radar({
  chart,
  onSelect,
}: {
  chart: FortuneChart;
  onSelect: (label: string) => void;
}) {
  const { localize } = useFortuneLocale();
  const counts = axes.map(
    (a) => chart.palaces.find((p) => p.name === a.palace)?.stars.length || 0,
  );
  const max = Math.max(1, ...counts);
  const point = (i: number, r: number) => [
    180 + Math.sin((i * Math.PI) / 3) * r,
    170 - Math.cos((i * Math.PI) / 3) * r,
  ];
  const polygon = (r: number) =>
    axes.map((_, i) => point(i, r).join(",")).join(" ");
  return localize(
    <div className="radar">
      <svg
        viewBox="0 0 360 350"
        role="img"
        aria-label={fortuneZh.ui.distributionOfMajorAndSupportingStarsAcross}
      >
        {[0.25, 0.5, 0.75, 1].map((r) => (
          <polygon
            key={r}
            points={polygon(110 * r)}
            fill="none"
            stroke="#e5e8e2"
          />
        ))}
        {axes.map((a, i) => {
          const [x, y] = point(i, 146);
          return (
            <g key={a.label}>
              <line
                x1="180"
                y1="170"
                x2={point(i, 110)[0]}
                y2={point(i, 110)[1]}
                stroke="#e5e8e2"
              />
              <text x={x} y={y} textAnchor="middle" dominantBaseline="middle">
                {a.label}
              </text>
            </g>
          );
        })}
        <polygon
          points={counts
            .map((n, i) => point(i, 110 * (0.15 + (0.85 * n) / max)).join(","))
            .join(" ")}
          fill="#377cc42a"
          stroke="#377cc4"
          strokeWidth="2"
        />
        {counts.map((n, i) => {
          const [x, y] = point(i, 110 * (0.15 + (0.85 * n) / max));
          return <circle key={i} cx={x} cy={y} r="4" fill="#377cc4" />;
        })}
      </svg>
      <div className="actions">
        {axes.map((a) => (
          <button key={a.label} onClick={() => onSelect(a.label)}>
            {a.label}
          </button>
        ))}
      </div>
      <p className="hint">
        {fortuneZh.ui.theShapeShowsNormalizedStarCountsAcross}
      </p>
    </div>,
  );
}
