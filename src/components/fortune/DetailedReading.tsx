import fortuneZh from "../../i18n/locales/zh/fortune";
import { useFortuneLocale } from "../../utils/fortuneLocale";
import { buildFortuneReading } from "../../utils/fortuneReading";
import type { FortuneChart } from "../../utils/fortune";
export default function DetailedReading({
  chart,
  topic,
  view,
  unknownTime,
}: {
  chart: FortuneChart;
  topic: string;
  view: string;
  unknownTime: boolean;
}) {
  const { localize, language } = useFortuneLocale();
  const reading = buildFortuneReading(chart, topic, view, language);
  return localize(
    <article
      className="detailed-reading"
      aria-label={"" + topic + fortuneZh.ui.detailedReading}
    >
      <div className="reading-context">
        <strong>
          {reading.palace} ·{" "}
          {reading.majors.join("、") ||
            fortuneZh.ui.readTheFourRelatedPalacesTogether}
          {reading.borrowed ? fortuneZh.ui.borrowedFromOppositePalace : ""}
        </strong>
        <span>{fortuneZh.ui.chartDataAndTraditionalSymbolismArePresented}</span>
      </div>
      {unknownTime && (
        <p className="uncertainty">
          {fortuneZh.ui.birthTimeIsUnknownSoThisChart}
        </p>
      )}
      <nav className="reading-index" aria-label={fortuneZh.ui.readingContents}>
        {reading.sections.map((s, i) => (
          <a key={s.title} href={"#fortune-reading-" + i + ""}>
            {String(i + 1).padStart(2, "0")} {s.title}
          </a>
        ))}
      </nav>
      {reading.sections.map((s, i) => (
        <section id={"fortune-reading-" + i + ""} key={s.title}>
          <h3>
            <span>{String(i + 1).padStart(2, "0")}</span>
            {s.title}
          </h3>
          {s.paragraphs.length ? (
            s.paragraphs.map((p, j) => <p key={j}>{p}</p>)
          ) : (
            <p>{fortuneZh.ui.readThisPalaceWithItsOppositeAnd}</p>
          )}
        </section>
      ))}
    </article>,
  );
}
