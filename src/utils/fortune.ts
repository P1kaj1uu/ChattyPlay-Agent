import { astro } from "iztro";

export interface BirthInput {
  date: string;
  hour: number;
  gender: "男" | "女";
  clockHour?: number;
  clockMinute?: number;
  unknownTime?: boolean;
  longitude?: number;
}
export const birthToday = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Shanghai" }).format(
    new Date(),
  );
export function validBirth(input: unknown): input is BirthInput {
  if (!input || typeof input !== "object") return false;
  const { date, hour, gender, clockHour, clockMinute, longitude, unknownTime } =
    input as BirthInput;
  if (
    clockHour !== undefined &&
    (!Number.isInteger(clockHour) || clockHour < 0 || clockHour > 23)
  )
    return false;
  if (
    clockMinute !== undefined &&
    (!Number.isInteger(clockMinute) ||
      clockMinute < 0 ||
      clockMinute > 59 ||
      clockHour === undefined)
  )
    return false;
  if (unknownTime !== undefined && typeof unknownTime !== "boolean")
    return false;
  if (
    longitude !== undefined &&
    (typeof longitude !== "number" ||
      !Number.isFinite(longitude) ||
      longitude < -180 ||
      longitude > 180)
  )
    return false;
  if (
    typeof date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    date < "1900-01-01" ||
    date > birthToday()
  )
    return false;
  const parsed = new Date(`${date}T12:00:00Z`);
  return (
    Number.isFinite(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date &&
    Number.isInteger(hour) &&
    hour >= 0 &&
    hour <= 12 &&
    ["男", "女"].includes(gender)
  );
}
export function resolveBirthTime(input: BirthInput) {
  if (!validBirth(input)) throw new Error("出生信息无效");
  if (input.unknownTime)
    return { date: input.date, hour: 0, clock: "时辰不详", correction: 0 };
  if (input.clockHour === undefined)
    return { date: input.date, hour: input.hour, clock: "", correction: 0 };
  const day = new Date(`${input.date}T00:00:00Z`);
  const y = day.getUTCFullYear();
  const daysInYear = (Date.UTC(y + 1, 0, 1) - Date.UTC(y, 0, 1)) / 86400000;
  const ordinal = (day.getTime() - Date.UTC(y, 0, 0)) / 86400000;
  const h = input.clockHour,
    mi = input.clockMinute || 0;
  const gamma =
    ((2 * Math.PI) / daysInYear) * (ordinal - 1 + (h + mi / 60 - 12) / 24);
  const eot =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));
  const correction =
    input.longitude === undefined ? 0 : (input.longitude - 120) * 4 + eot;
  const seconds = Math.round((h * 60 + mi + correction) * 60);
  const offset = Math.floor(seconds / 86400);
  const normalized = ((seconds % 86400) + 86400) % 86400;
  const hour =
    normalized >= 23 * 3600 ? 12 : Math.floor((normalized / 3600 + 1) / 2);
  day.setUTCDate(day.getUTCDate() + offset);
  // iztro itself advances the date for index 12 (late Zi); do not shift it twice.
  return {
    date: day.toISOString().slice(0, 10),
    hour,
    clock: `${String(Math.floor(normalized / 3600)).padStart(2, "0")}:${String(Math.floor((normalized % 3600) / 60)).padStart(2, "0")}`,
    correction,
  };
}
export function createFortuneChart(
  input: BirthInput,
  transitDate = birthToday(),
) {
  if (!validBirth(input))
    throw new Error("请输入有效的出生日期、时辰和排盘性别");
  const resolved = resolveBirthTime(input);
  const chart = astro.bySolar(
    resolved.date,
    resolved.hour,
    input.gender,
    true,
    "zh-CN",
  );
  const parsedTransit = new Date(`${transitDate}T12:00:00Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(transitDate) ||
    !Number.isFinite(parsedTransit.getTime()) ||
    parsedTransit.toISOString().slice(0, 10) !== transitDate ||
    transitDate < input.date ||
    transitDate > "2100-12-31"
  )
    throw new Error("运限日期须在出生日期至 2100 年之间");
  const horoscope = chart.horoscope(transitDate);
  const layer = (value: typeof horoscope.decadal) => ({
    names: value.palaceNames,
    mutagen: value.mutagen,
    index: value.index,
    stem: value.heavenlyStem,
    branch: value.earthlyBranch,
  });
  return {
    transitDate,
    nominalAge: horoscope.age.nominalAge,
    layers: {
      decadal: layer(horoscope.decadal),
      yearly: layer(horoscope.yearly),
      age: layer(horoscope.age),
      monthly: layer(horoscope.monthly),
      daily: layer(horoscope.daily),
    },
    time: resolved,
    solarDate: chart.solarDate,
    lunarDate: chart.lunarDate,
    chineseDate: chart.chineseDate,
    fiveElementsClass: chart.fiveElementsClass,
    soul: chart.soul,
    body: chart.body,
    zodiac: chart.zodiac,
    palaces: chart.palaces.map((p) => ({
      name: p.name,
      earthlyBranch: p.earthlyBranch,
      heavenlyStem: p.heavenlyStem,
      isBodyPalace: p.isBodyPalace,
      decadal: p.decadal.range,
      minor: p.adjectiveStars.map((s) => s.name),
      changsheng: p.changsheng12,
      ages: p.ages,
      major: p.majorStars.map((s) => s.name),
      stars: [...p.majorStars, ...p.minorStars].map((s) => ({
        name: s.name,
        brightness: s.brightness,
        mutagen: s.mutagen,
      })),
    })),
  };
}
export type FortuneChart = ReturnType<typeof createFortuneChart>;
