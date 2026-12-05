import {
  Children,
  cloneElement,
  isValidElement,
  type ReactNode,
  type ReactElement,
} from "react";
import { useTranslation } from "react-i18next";
import zh from "../i18n/locales/zh/fortune";
import en from "../i18n/locales/en/fortune";
import zhLabels from "../i18n/locales/zh/fortuneLabels";
import enLabels from "../i18n/locales/en/fortuneLabels";

const pairs = new Map<string, string>();
for (const key of Object.keys(zh.ui) as (keyof typeof zh.ui)[])
  pairs.set(zh.ui[key], en.ui[key]);
for (const key of Object.keys(zhLabels) as (keyof typeof zhLabels)[])
  if (!pairs.has(zhLabels[key])) pairs.set(zhLabels[key], enLabels[key]);
const timing: Record<string, string> = {
  natal: "Natal",
  decadal: "Decade",
  yearly: "Year",
  age: "Minor period",
  monthly: "Month",
  daily: "Day",
};
const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const pattern = new RegExp(
  [...pairs.keys()]
    .sort((a, b) => b.length - a.length)
    .map(escape)
    .join("|"),
  "g",
);
export function fortuneLabel(value: string, language: string) {
  return language.startsWith("en")
    ? timing[value] ||
        value
          .replace(pattern, (match) => pairs.get(match) || match)
          .replace(/）/g, ")")
          .replace(/（/g, "(")
    : value;
}
/** Translate display nodes only. Form values, event callbacks and chart identifiers stay canonical. */
export function useFortuneLocale() {
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage || i18n.language || "zh";
  const label = (value: string) => fortuneLabel(value, language);
  const localize = (node: ReactNode): ReactNode => {
    if (typeof node === "string") return label(node);
    if (Array.isArray(node)) return Children.map(node, localize);
    if (!isValidElement(node)) return node;
    const element = node as ReactElement<Record<string, unknown>>;
    if (element.props.translate === "no") return element;
    const props: Record<string, unknown> = {};
    for (const key of ["aria-label", "placeholder", "title"])
      if (typeof element.props[key] === "string")
        props[key] = label(element.props[key] as string);
    if (
      element.type === "option" &&
      element.props.value === undefined &&
      typeof element.props.children === "string"
    )
      props.value = element.props.children;
    if (element.props.children !== undefined)
      props.children = Children.map(
        element.props.children as ReactNode,
        localize,
      );
    return cloneElement(element, props);
  };
  const lunarDate = (date: string, fallback: string) => {
    if (!language.startsWith("en")) return fallback;
    const [y, m, d] = date.split("-").map(Number);
    return new Intl.DateTimeFormat("en-u-ca-chinese", {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC",
    }).format(new Date(Date.UTC(y, m - 1, d)));
  };
  return { language, label, localize, lunarDate };
}
