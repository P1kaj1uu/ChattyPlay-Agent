import fortuneZh from "../../i18n/locales/zh/fortune";
import { useFortuneLocale } from "../../utils/fortuneLocale";
import { LunarYear } from "lunar-typescript";
import { PROVINCES } from "../../data/fortune/cities";
import { birthToday, resolveBirthTime } from "../../utils/fortune";
import {
  emptyFortuneForm,
  formBirth,
  monthDays,
  switchCalendar,
  pad2,
  type FortuneForm,
} from "../../utils/fortuneForm";
export default function BirthForm({
  value: f,
  onChange,
  onSubmit,
}: {
  value: FortuneForm;
  onChange: (value: FortuneForm) => void;
  onSubmit: (e: React.FormEvent) => void;
}) {
  const { localize } = useFortuneLocale();
  const update = (patch: Partial<FortuneForm>) => {
    const next = { ...f, ...patch };
    if (
      (patch.year !== undefined || patch.month !== undefined) &&
      Number(next.day) > monthDays(next)
    )
      next.day = "";
    onChange(next);
  };
  const year = Number(f.year),
    leap =
      year && f.calendar === "lunar"
        ? LunarYear.fromYear(year).getLeapMonth()
        : 0;
  const months = Array.from({ length: 12 }, (_, i) => i + 1).flatMap((m) =>
    m === leap ? [m, -m] : [m],
  );
  const cities = PROVINCES.find((p) => p.name === f.province)?.cities || [];
  let timeLabel: string = fortuneZh.ui.selectABirthDateToPreviewThe;
  try {
    const time = resolveBirthTime(formBirth(f));
    timeLabel = f.unknownTime
      ? fortuneZh.ui.timeUnknownUsingEarlyZiHourWithout
      : "" +
        (f.province
          ? fortuneZh.ui.apparentSolarTime63
          : fortuneZh.ui.beijingTime) +
        " " +
        time.clock +
        " \u00B7 " +
        fortuneZh.ui.ziChouYinMaoChenSiWu[time.hour % 12] +
        fortuneZh.ui.hour +
        (f.province
          ? fortuneZh.ui.correction +
            " " +
            (time.correction >= 0 ? "+" : "") +
            "" +
            time.correction.toFixed(1) +
            (" " + fortuneZh.ui.minutes)
          : "") +
        "";
  } catch {
    /* Incomplete form. */
  }
  return localize(
    <form className="birth-form" autoComplete="off" onSubmit={onSubmit}>
      <h2>{fortuneZh.ui.birthDetails}</h2>
      <label>
        <span>{fortuneZh.ui.nameOptional}</span>
        <input
          type="text"
          name="fortune-display-label"
          autoComplete="new-password"
          data-1p-ignore="true"
          data-lpignore="true"
          data-bwignore="true"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          value={f.name}
          maxLength={40}
          placeholder={fortuneZh.ui.enterANameOrNickname}
          onChange={(e) => update({ name: e.target.value })}
        />
      </label>
      <fieldset>
        <legend>
          {fortuneZh.ui.birthDate}
          {f.calendar === "solar" ? fortuneZh.ui.solar : fortuneZh.ui.lunar}）
        </legend>
        <div className="segmented">
          {(["solar", "lunar"] as const).map((c) => (
            <button
              type="button"
              key={c}
              aria-pressed={f.calendar === c}
              onClick={() => onChange(switchCalendar(f, c))}
            >
              {c === "solar" ? fortuneZh.ui.solar : fortuneZh.ui.lunar}
            </button>
          ))}
        </div>
        <div className="date-fields">
          <select
            required
            aria-label={fortuneZh.ui.birthYear}
            value={f.year}
            onChange={(e) =>
              update({
                year: e.target.value,
                ...(f.calendar === "lunar" && Number(f.month) < 0
                  ? { month: "", day: "" }
                  : {}),
              })
            }
          >
            <option value="">{fortuneZh.ui.year111}</option>
            {Array.from(
              { length: Number(birthToday().slice(0, 4)) - 1899 },
              (_, i) => Number(birthToday().slice(0, 4)) - i,
            ).map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
          <select
            required
            aria-label={fortuneZh.ui.birthMonth}
            value={f.month}
            onChange={(e) => update({ month: e.target.value })}
          >
            <option value="">{fortuneZh.ui.month113}</option>
            {months.map((m) => (
              <option value={m} key={m}>
                {m < 0 ? fortuneZh.ui.leap : ""}
                {Math.abs(m)}
                {fortuneZh.ui.month115}
              </option>
            ))}
          </select>
          <select
            required
            aria-label={fortuneZh.ui.birthDay}
            value={f.day}
            onChange={(e) => update({ day: e.target.value })}
          >
            <option value="">{fortuneZh.ui.day117}</option>
            {Array.from({ length: monthDays(f) }, (_, i) => i + 1).map((d) => (
              <option key={d} value={d}>
                {d}
                {fortuneZh.ui.day118}
              </option>
            ))}
          </select>
        </div>
      </fieldset>
      <fieldset>
        <legend>{fortuneZh.ui.birthTimeBeijingTimeUtc}</legend>
        <div className="date-fields two">
          <select
            aria-label={fortuneZh.ui.birthHour}
            disabled={f.unknownTime}
            value={f.clockHour}
            onChange={(e) => update({ clockHour: Number(e.target.value) })}
          >
            {Array.from({ length: 24 }, (_, i) => (
              <option value={i} key={i}>
                {pad2(i)}
                {fortuneZh.ui.hour}
              </option>
            ))}
          </select>
          <select
            aria-label={fortuneZh.ui.birthMinute}
            disabled={f.unknownTime}
            value={f.clockMinute}
            onChange={(e) => update({ clockMinute: Number(e.target.value) })}
          >
            {Array.from({ length: 60 }, (_, i) => (
              <option value={i} key={i}>
                {pad2(i)}
                {fortuneZh.ui.min}
              </option>
            ))}
          </select>
        </div>
        <p className="time-preview" role="status">
          {timeLabel}
        </p>
        <label className="check">
          <input
            type="checkbox"
            checked={f.unknownTime}
            onChange={(e) => update({ unknownTime: e.target.checked })}
          />
          {fortuneZh.ui.birthTimeUnknownUseZiHour}
        </label>
      </fieldset>
      <fieldset>
        <legend>{fortuneZh.ui.birthplaceForApparentSolarTime}</legend>
        <div className="date-fields two">
          <select
            aria-label={fortuneZh.ui.birthProvinceOrRegion}
            required
            value={f.province}
            onChange={(e) => {
              const p = PROVINCES.find((p) => p.name === e.target.value);
              update({
                province: e.target.value,
                city: p?.cities[0]?.name || "",
                longitude: p?.cities[0]?.longitude ?? 120,
              });
            }}
          >
            <option value="">{fortuneZh.ui.selectProvinceRegion}</option>
            {PROVINCES.map((p) => (
              <option key={p.name}>{p.name}</option>
            ))}
            <option value={fortuneZh.ui.customLocation}>
              {fortuneZh.ui.customOverseasLocation}
            </option>
          </select>
          {f.province === fortuneZh.ui.customLocation ? (
            <input
              aria-label={fortuneZh.ui.birthCity}
              required
              maxLength={80}
              value={f.city}
              onChange={(e) => update({ city: e.target.value })}
              placeholder={fortuneZh.ui.cityName}
            />
          ) : (
            <select
              required
              aria-label={fortuneZh.ui.birthCity}
              value={f.city}
              onChange={(e) =>
                update({
                  city: e.target.value,
                  longitude:
                    cities.find((c) => c.name === e.target.value)?.longitude ??
                    120,
                })
              }
            >
              {cities.map((c) => (
                <option key={c.name}>{c.name}</option>
              ))}
            </select>
          )}
        </div>
        {f.province === fortuneZh.ui.customLocation && (
          <label>
            <span>
              {fortuneZh.ui.birthplaceLongitudeEastPositiveWestNegative}
            </span>
            <input
              type="number"
              required
              min={-180}
              max={180}
              step="0.001"
              value={Number.isFinite(f.longitude) ? f.longitude : ""}
              onChange={(e) =>
                update({
                  longitude:
                    e.target.value === "" ? NaN : Number(e.target.value),
                })
              }
            />
          </label>
        )}
        <p className="hint">
          {f.province && Number.isFinite(f.longitude)
            ? fortuneZh.ui.longitude + " " + f.longitude + "\u00B0 \u00B7 "
            : ""}
          {fortuneZh.ui.forOverseasBirthsConvertLocalTimeTo}
        </p>
      </fieldset>
      <fieldset>
        <legend>{fortuneZh.ui.gender}</legend>
        <div className="segmented">
          {([fortuneZh.ui.male, fortuneZh.ui.female] as const).map((g) => (
            <button
              type="button"
              key={g}
              aria-pressed={f.gender === g}
              onClick={() => update({ gender: g })}
            >
              {g === fortuneZh.ui.male ? "♂" : "♀"} {g}
            </button>
          ))}
        </div>
      </fieldset>
      <button className="primary submit" type="submit">
        {fortuneZh.ui.createChartViewInterpretation}
      </button>
      <p className="hint">{fortuneZh.ui.detailsStayOnThisPageAndClear}</p>
      <button
        className="reset"
        type="button"
        onClick={() => onChange({ ...emptyFortuneForm })}
      >
        {fortuneZh.ui.clearForm}
      </button>
    </form>,
  );
}
