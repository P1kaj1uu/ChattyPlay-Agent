import fortuneZh from "../i18n/locales/zh/fortune";
import { useFortuneLocale } from "../utils/fortuneLocale";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowLeftOutlined, ShareAltOutlined } from "@ant-design/icons";
import { FortunePage as Page } from "../components/fortune/styles";
import BirthForm from "../components/fortune/BirthForm";
import Radar from "../components/fortune/Radar";
import DetailedReading from "../components/fortune/DetailedReading";
import {
  birthToday,
  createFortuneChart,
  type BirthInput,
  type FortuneChart,
} from "../utils/fortune";
import {
  emptyFortuneForm,
  formBirth,
  fortuneParams,
  readFortuneParams,
  pad2,
  type FortuneForm,
} from "../utils/fortuneForm";
const topics: string[] = [
  fortuneZh.ui.overview,
  fortuneZh.ui.wealth,
  fortuneZh.ui.career,
  fortuneZh.ui.relationships,
  fortuneZh.ui.personality,
  fortuneZh.ui.wellbeing,
  fortuneZh.ui.peersCollaboration,
  fortuneZh.ui.children,
  fortuneZh.ui.travelChange,
  fortuneZh.ui.friendsSupport,
  fortuneZh.ui.home,
  fortuneZh.ui.innerLife,
  fortuneZh.ui.parentsElders,
];
const topicPalaces = [
  fortuneZh.ui.self,
  fortuneZh.ui.wealthPalace,
  fortuneZh.ui.careerPalace,
  fortuneZh.ui.partnership,
  fortuneZh.ui.self,
  fortuneZh.ui.wellbeingPalace,
  fortuneZh.ui.siblings,
  fortuneZh.ui.children,
  fortuneZh.ui.travel,
  fortuneZh.ui.friends,
  fortuneZh.ui.home,
  fortuneZh.ui.innerLife,
  fortuneZh.ui.parents,
];
const positions = [
  [1, 4],
  [1, 3],
  [1, 2],
  [1, 1],
  [2, 1],
  [3, 1],
  [4, 1],
  [4, 2],
  [4, 3],
  [4, 4],
  [3, 4],
  [2, 4],
];
const views = [
  { key: "natal", label: fortuneZh.ui.natal },
  { key: "decadal", label: fortuneZh.ui.decade },
  { key: "yearly", label: fortuneZh.ui.year },
  { key: "age", label: fortuneZh.ui.minorPeriod },
  { key: "monthly", label: fortuneZh.ui.month },
  { key: "daily", label: fortuneZh.ui.day },
] as const;
type View = (typeof views)[number]["key"];
interface Result {
  birth: BirthInput;
  chart: FortuneChart;
  form: FortuneForm;
}
const descriptions: Record<string, string> = {
  命宫: fortuneZh.ui.theSelfPalaceOffersATraditionalPerspective,
  财帛: fortuneZh.ui.theWealthPalaceSymbolizesResourceManagementAnd,
  官禄: fortuneZh.ui.theCareerPalaceConcernsWorkStyleAnd,
  夫妻: fortuneZh.ui.thePartnershipPalaceConcernsCommunicationAndExpectations,
  疾厄: fortuneZh.ui.theWellbeingPalaceIsACulturalSymbol,
  兄弟: fortuneZh.ui.theSiblingsPalaceConcernsSupportAndCooperation,
  子女: fortuneZh.ui.theChildrenPalaceConcernsCareEducationAnd,
  迁移: fortuneZh.ui.theTravelPalaceConcernsChangesOfEnvironment,
  仆役: fortuneZh.ui.theFriendsPalaceConcernsSocialNetworksCollaboration,
  田宅: fortuneZh.ui.theHomePalaceConcernsLivingSpaceAnd,
  福德: fortuneZh.ui.theInnerLifePalaceConcernsRestAnd,
  父母: fortuneZh.ui.theParentsPalaceConcernsCommunicationAndSupport,
};
function initialResult(form: FortuneForm | null): Result | null {
  try {
    if (form) {
      const birth = formBirth(form);
      return { birth, form, chart: createFortuneChart(birth) };
    }
  } catch {
    /* Invalid shared input stays in the form. */
  }
  return null;
}
export default function AIFortune() {
  const { localize, language, lunarDate } = useFortuneLocale();
  const [params, setParams] = useSearchParams();
  const [form, setForm] = useState<FortuneForm>(
    () => readFortuneParams(params) || { ...emptyFortuneForm },
  );
  const [result, setResult] = useState<Result | null>(() =>
    initialResult(readFortuneParams(params)),
  );
  // Read shared birth details once, then remove them from this history entry so
  // returning after leaving the module starts with an empty form.
  useEffect(() => {
    const keys = ["y", "m", "d", "g", "cal", "n", "u", "h", "mi", "p", "c", "lo"];
    if (!keys.some(key => params.has(key))) return;
    setParams(previous => {
      const next = new URLSearchParams(previous);
      keys.forEach(key => next.delete(key));
      return next;
    }, { replace: true });
  }, [params, setParams]);
  const [editing, setEditing] = useState(!result);
  const [view, setView] = useState<View>("natal");
  const [transit, setTransit] = useState(birthToday());
  const [selected, setSelected] = useState(() =>
    Math.max(
      0,
      result?.chart.palaces.findIndex((p) => p.name === fortuneZh.ui.self) ?? 0,
    ),
  );
  const [topic, setTopic] = useState<string>(topics[0]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const clearReading = () => {
    setError("");
    setNotice("");
  };
  const generate = (e: React.FormEvent) => {
    e.preventDefault();
    clearReading();
    try {
      const birth = formBirth(form),
        chart = createFortuneChart(birth);
      setTransit(birthToday());
      setResult({ birth, chart, form: { ...form } });
      setSelected(
        Math.max(
          0,
          chart.palaces.findIndex((p) => p.name === fortuneZh.ui.self),
        ),
      );
      setView("natal");
      setEditing(false);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : fortuneZh.ui.unableToCreateTheChartCheckThe,
      );
    }
  };
  const selectTopic = (name: string) => {
    clearReading();
    const next = name === fortuneZh.ui.overall ? fortuneZh.ui.overview : name;
    setTopic(next);
    const index =
      result?.chart.palaces.findIndex(
        (p) => p.name === topicPalaces[topics.indexOf(next)],
      ) ?? -1;
    if (index >= 0) setSelected(index);
  };
  const changeTransit = (date: string) => {
    clearReading();
    try {
      if (result) {
        const chart = createFortuneChart(result.birth, date);
        setResult({ ...result, chart });
        setTransit(date);
      }
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : fortuneZh.ui.invalidReferenceDate,
      );
    }
  };
  const share = async () => {
    if (!result) return;
    const url = new URL(window.location.href);
    url.search = fortuneParams(result.form).toString();
    url.hash = "";
    try {
      await navigator.clipboard.writeText(url.href);
      setNotice(fortuneZh.ui.chartLinkCopiedItContainsTheBirth);
    } catch {
      setNotice(fortuneZh.ui.unableToCopyCheckYourBrowserS);
    }
  };
  const chart = result?.chart,
    palace = chart?.palaces[selected];
  const layer = view === "natal" ? null : chart?.layers[view];
  const currentDecadal = chart?.palaces[chart.layers.decadal.index];
  const ming = chart?.palaces.find((p) => p.name === fortuneZh.ui.self);
  const mingIndex =
    chart?.palaces.findIndex((p) => p.name === fortuneZh.ui.self) ?? 0;
  const mingStars = ming?.major.length
    ? ming.major
    : chart?.palaces[(mingIndex + 6) % 12].major || [];
  const sihua =
    chart?.palaces.flatMap((p, i) =>
      p.stars
        .filter((s) => s.mutagen)
        .map((s) => ({ ...s, palace: p.name, index: i })),
    ) || [];
  return localize(
    <Page
      lang={language}
      aria-label={fortuneZh.ui.aiFortune}
      $editing={editing}
    >
      <div className="fortune-scroll">
        {editing ? (
          <>
            <header className="intro-header">
              <h1>{fortuneZh.ui.aiFortune}</h1>
              <p>{fortuneZh.ui.enterYourBirthDetailsToExploreYour}</p>
            </header>
            <BirthForm
              value={form}
              onChange={(next) => {
                clearReading();
                setForm(next);
              }}
              onSubmit={generate}
            />
          </>
        ) : (
          chart &&
          result && (
            <>
              <header className="toolbar">
                <button
                  onClick={() => {
                    clearReading();
                    setEditing(true);
                  }}
                >
                  <ArrowLeftOutlined />
                  {fortuneZh.ui.editBirthDetails}
                </button>
                <h1>
                  {result.form.name ? (
                    <span translate="no">{result.form.name}</span>
                  ) : (
                    fortuneZh.ui.myChart
                  )}
                </h1>
                <div
                  className="time-tabs"
                  aria-label={fortuneZh.ui.timingLayers}
                >
                  {views.map((v) => (
                    <button
                      key={v.key}
                      aria-pressed={view === v.key}
                      onClick={() => {
                        clearReading();
                        setView(v.key);
                      }}
                    >
                      {v.label}
                      {v.key === "decadal" && currentDecadal
                        ? " " + currentDecadal.decadal.join("–") + ""
                        : ""}
                    </button>
                  ))}
                </div>
                <button className="share" onClick={() => void share()}>
                  <ShareAltOutlined />
                  {fortuneZh.ui.shareChart}
                </button>
              </header>
              <div className="toolbar">
                <label className="transit-date">
                  {fortuneZh.ui.referenceDate}
                  <input
                    type="date"
                    aria-label={fortuneZh.ui.referenceDate}
                    min={result.birth.date}
                    max="2100-12-31"
                    value={transit}
                    onChange={(e) => changeTransit(e.target.value)}
                  />
                </label>
                <span className="hint">
                  {result.form.unknownTime
                    ? fortuneZh.ui.birthTimeUnknownUsingEarlyZiHour
                    : fortuneZh.ui.beijingTime +
                      " " +
                      pad2(result.form.clockHour) +
                      ":" +
                      pad2(result.form.clockMinute) +
                      (" " + fortuneZh.ui.apparentSolarTime + " ") +
                      chart.time.clock +
                      ""}{" "}
                  · {result.form.province} {result.form.city}
                </span>
              </div>
              {notice && (
                <p className="hint" role="status">
                  {notice}
                </p>
              )}
              <div className="detail-layout">
                <div className="board-area">
                  <div className="board-scroll">
                    <div
                      className="chart"
                      aria-label={fortuneZh.ui.twelvePalaceChart}
                    >
                      <div className="center">
                        <strong>{fortuneZh.ui.ziWeiDouShu}</strong>
                        <p>
                          {result.birth.gender} · {chart.fiveElementsClass}
                        </p>
                        <div className="center-meta">
                          <p>
                            {fortuneZh.ui.fourPillars}
                            {chart.chineseDate}
                          </p>
                          <p>
                            {fortuneZh.ui.soulRuler}
                            {chart.soul}
                            {fortuneZh.ui.bodyRuler}
                            {chart.body}
                          </p>
                          <p>
                            {fortuneZh.ui.solar}
                            {result.birth.date}
                          </p>
                          <p>
                            {fortuneZh.ui.lunar}
                            {lunarDate(chart.solarDate, chart.lunarDate)}
                          </p>
                          <p>
                            {result.form.unknownTime
                              ? fortuneZh.ui.birthTimeUnknown
                              : fortuneZh.ui.apparentSolarTime63 +
                                " " +
                                chart.time.clock +
                                ""}
                          </p>
                        </div>
                        <div className="dx-tag">
                          {fortuneZh.ui.currentDecade}
                          {currentDecadal?.decadal.join("–")}
                          {fortuneZh.ui.years}
                          {currentDecadal?.name}
                        </div>
                        <p className="hint">
                          {fortuneZh.ui.luQuanKeJi}
                          <br />
                          {fortuneZh.ui.selectAPalaceToInspectItsStars}
                        </p>
                      </div>
                      {chart.palaces.map((p, i) => (
                        <button
                          type="button"
                          key={p.name}
                          className="palace"
                          aria-label={
                            "" +
                            p.name +
                            " " +
                            p.heavenlyStem +
                            "" +
                            p.earthlyBranch +
                            ""
                          }
                          aria-pressed={selected === i}
                          onClick={() => setSelected(i)}
                          style={{
                            gridColumn: positions[i][0],
                            gridRow: positions[i][1],
                          }}
                        >
                          <span className="star-columns">
                            {p.stars.map((s) => (
                              <span
                                key={s.name}
                                className={
                                  "star-column " +
                                  (p.major.includes(s.name) ? "major" : "") +
                                  ""
                                }
                              >
                                <span className="star-name">{s.name}</span>
                                <small>{s.brightness || "　"}</small>
                                {s.mutagen && (
                                  <span className="mutagen">{s.mutagen}</span>
                                )}
                                {layer?.mutagen.includes(s.name) && (
                                  <span className="overlay">
                                    {
                                      [
                                        fortuneZh.ui.lu,
                                        fortuneZh.ui.quan,
                                        fortuneZh.ui.ke,
                                        fortuneZh.ui.ji,
                                      ][layer.mutagen.indexOf(s.name)]
                                    }
                                  </span>
                                )}
                              </span>
                            ))}
                          </span>
                          <span className="minor-stars">
                            {p.minor.join(" ")}
                          </span>
                          <span className="ages">
                            {fortuneZh.ui.minorAges}
                            {p.ages.slice(0, 5).join(", ")}
                            <br />
                            {p.changsheng}
                          </span>
                          <span className="palace-bottom">
                            <small>
                              {p.decadal.join("–")}
                              {fortuneZh.ui.years73}
                            </small>
                            <strong>
                              <small>
                                {p.heavenlyStem}
                                {p.earthlyBranch}
                              </small>
                              <br />
                              {p.name}
                              {p.isBodyPalace ? fortuneZh.ui.body : ""}
                            </strong>
                          </span>
                          {layer && (
                            <span className="overlay">
                              {views.find((v) => v.key === view)?.label} ·{" "}
                              {layer.names[i]}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                  <p className="hint">
                    {view === "natal"
                      ? fortuneZh.ui.natalChart
                      : "" +
                        transit +
                        " \u00B7 " +
                        views.find((v) => v.key === view)?.label +
                        fortuneZh.ui.overlay}
                    {fortuneZh.ui.nominalAge}
                    {chart.nominalAge}
                    {
                      fortuneZh.ui
                        .blueSelectedTimingLayerRedNatalTransformations
                    }
                  </p>
                </div>
                <section className="reading-panel">
                  <div
                    className="topics"
                    aria-label={fortuneZh.ui.readingCategories}
                  >
                    {topics.map((t) => (
                      <button
                        key={t}
                        aria-pressed={topic === t}
                        onClick={() => selectTopic(t)}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                  <div className="star-summary">
                    {fortuneZh.ui.selfPalaceMajorStars}
                    {mingStars.join(" · ") ||
                      fortuneZh.ui.noMajorStarsConsultRelatedPalaces}
                    {!ming?.major.length && mingStars.length
                      ? fortuneZh.ui.borrowedFromOppositePalace
                      : ""}
                    {ming?.isBodyPalace
                      ? " " + fortuneZh.ui.selfAndBodyCoincide
                      : ""}
                  </div>
                  <h2>
                    {topic === fortuneZh.ui.overview
                      ? fortuneZh.ui.understandYourselfThroughTheStars
                      : "" + topic + (" " + fortuneZh.ui.chartInterpretation)}
                  </h2>
                  <p className="lead">
                    {descriptions[topicPalaces[topics.indexOf(topic)]]}
                  </p>
                  {topic === fortuneZh.ui.overview && (
                    <Radar chart={chart} onSelect={selectTopic} />
                  )}
                  <div className="cards">
                    <div className="card">
                      <small>
                        {fortuneZh.ui.self86}
                        {ming?.earthlyBranch}
                      </small>
                      <p>
                        <b>
                          {ming?.major.join("、") ||
                            fortuneZh.ui.noMajorStarsInThisPalace}
                        </b>
                      </p>
                      <p>
                        {ming?.major.length
                          ? fortuneZh.ui
                              .readSupportingStarsAndRelatedPalacesTogether
                          : fortuneZh.ui.anEmptyPalaceIsNotABlank}
                      </p>
                    </div>
                    <div className="card">
                      <small>{fortuneZh.ui.currentDecadeNominalAge}</small>
                      <p>
                        <b>
                          {currentDecadal?.decadal.join("–")} ·{" "}
                          {currentDecadal?.name}
                        </b>
                      </p>
                      <p>
                        {transit} · {chart.layers.yearly.stem}
                        {chart.layers.yearly.branch}
                        {fortuneZh.ui.year91}
                      </p>
                    </div>
                  </div>
                  <DetailedReading
                    chart={chart}
                    topic={topic}
                    view={view}
                    unknownTime={result.form.unknownTime}
                  />
                  <h3>{fortuneZh.ui.natalTransformations}</h3>
                  <div className="mutagen-list">
                    {sihua.map((s) => (
                      <button key={s.name} onClick={() => setSelected(s.index)}>
                        {s.name}
                        {fortuneZh.ui.transformation}
                        {s.mutagen} · {s.palace}
                      </button>
                    ))}
                  </div>
                  {palace && (
                    <div className="palace-detail">
                      <h3>
                        {palace.name} · {palace.heavenlyStem}
                        {palace.earthlyBranch}
                      </h3>
                      <p>{descriptions[palace.name]}</p>
                      <p>
                        {fortuneZh.ui.majorSupportingStars}
                        {palace.stars
                          .map(
                            (s) =>
                              "" +
                              s.name +
                              "" +
                              (s.brightness
                                ? "\uFF08" + s.brightness + "\uFF09"
                                : "") +
                              "" +
                              (s.mutagen
                                ? fortuneZh.ui.transformation + s.mutagen + ""
                                : "") +
                              "",
                          )
                          .join("、") || fortuneZh.ui.noMajorOrSupportingStars}
                      </p>
                      <p>
                        {fortuneZh.ui.otherStars}
                        {palace.minor.join("、") || fortuneZh.ui.none}
                      </p>
                      <p>
                        {fortuneZh.ui.fourRelatedPalaces}
                        {[0, 4, 6, 8]
                          .map((n) => chart.palaces[(selected + n) % 12].name)
                          .join(" · ")}
                      </p>
                    </div>
                  )}
                </section>
              </div>
            </>
          )
        )}
        {error && (
          <div className="error" role="alert">
            {error}
          </div>
        )}
      </div>
      <footer>{fortuneZh.ui.aiGeneratedContentIsForReferenceCombining}</footer>
    </Page>,
  );
}
