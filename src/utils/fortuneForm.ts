import { Lunar, LunarMonth, Solar } from "lunar-typescript";
import { birthToday, validBirth, type BirthInput } from "./fortune";

export interface FortuneForm {
  name: string;
  calendar: "solar" | "lunar";
  year: string;
  month: string;
  day: string;
  clockHour: number;
  clockMinute: number;
  unknownTime: boolean;
  province: string;
  city: string;
  longitude: number;
  gender: "男" | "女";
}
export const emptyFortuneForm: FortuneForm = {
  name: "",
  calendar: "solar",
  year: "",
  month: "",
  day: "",
  clockHour: 8,
  clockMinute: 0,
  unknownTime: false,
  province: "",
  city: "",
  longitude: 120,
  gender: "男",
};
export const pad2 = (n: number) => String(n).padStart(2, "0");
export function monthDays(form: FortuneForm) {
  const year = Number(form.year),
    month = Number(form.month);
  if (!year || !month) return 31;
  return form.calendar === "lunar"
    ? LunarMonth.fromYm(year, month)?.getDayCount() || 0
    : new Date(Date.UTC(year, month, 0)).getUTCDate();
}
export function solarDate(form: FortuneForm) {
  const y = Number(form.year),
    m = Number(form.month),
    d = Number(form.day);
  if (!y || !m || !d || d > monthDays(form))
    throw new Error("请选择有效的出生年月日");
  if (form.calendar === "lunar")
    return Lunar.fromYmd(y, m, d).getSolar().toYmd();
  return `${y}-${pad2(m)}-${pad2(d)}`;
}
export function formBirth(form: FortuneForm): BirthInput {
  const birth: BirthInput = {
    date: solarDate(form),
    hour: 0,
    gender: form.gender,
    clockHour: form.clockHour,
    clockMinute: form.clockMinute,
    unknownTime: form.unknownTime,
    ...(form.province ? { longitude: form.longitude } : {}),
  };
  if (!validBirth(birth))
    throw new Error(
      `请选择 1900-01-01 至 ${birthToday()} 的有效出生日期及地点`,
    );
  return birth;
}
export function switchCalendar(
  form: FortuneForm,
  calendar: FortuneForm["calendar"],
): FortuneForm {
  if (form.calendar === calendar) return form;
  try {
    const date = solarDate(form),
      [y, m, d] = date.split("-").map(Number);
    if (calendar === "solar")
      return {
        ...form,
        calendar,
        year: String(y),
        month: String(m),
        day: String(d),
      };
    const lunar = Solar.fromYmd(y, m, d).getLunar();
    return {
      ...form,
      calendar,
      year: String(lunar.getYear()),
      month: String(lunar.getMonth()),
      day: String(lunar.getDay()),
    };
  } catch {
    return { ...form, calendar, year: "", month: "", day: "" };
  }
}
export function readFortuneParams(params: URLSearchParams): FortuneForm | null {
  if (!params.has("y") || !params.has("m") || !params.has("d")) return null;
  const form: FortuneForm = {
    ...emptyFortuneForm,
    name: (params.get("n") || "").slice(0, 40),
    year: params.get("y")!,
    month: params.get("m")!,
    day: params.get("d")!,
    calendar: params.get("cal") === "lunar" ? "lunar" : "solar",
    clockHour: Number(params.get("h") ?? 8),
    clockMinute: Number(params.get("mi") ?? 0),
    unknownTime: params.get("u") === "1",
    province: (params.get("p") || "").slice(0, 80),
    city: (params.get("c") || "").slice(0, 80),
    longitude: Number(params.get("lo") ?? 120),
    gender: params.get("g") === "f" ? "女" : "男",
  };
  try {
    formBirth(form);
    return form;
  } catch {
    return null;
  }
}
export function fortuneParams(form: FortuneForm) {
  const params = new URLSearchParams({
    tab: "fortune",
    y: form.year,
    m: form.month,
    d: form.day,
    g: form.gender === "男" ? "m" : "f",
  });
  if (form.calendar === "lunar") params.set("cal", "lunar");
  if (form.name) params.set("n", form.name);
  if (form.unknownTime) params.set("u", "1");
  else {
    params.set("h", String(form.clockHour));
    params.set("mi", String(form.clockMinute));
  }
  if (form.province) {
    params.set("p", form.province);
    params.set("c", form.city);
    params.set("lo", String(form.longitude));
  }
  return params;
}
