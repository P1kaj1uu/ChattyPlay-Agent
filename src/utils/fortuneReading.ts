import { buildFortuneReading as zhReading } from "../i18n/locales/zh/fortuneReading";
import { buildFortuneReading as enReading } from "../i18n/locales/en/fortuneReading";
import type { FortuneChart } from "./fortune";
export {
  readingTopics,
  readingPalaces,
} from "../i18n/locales/zh/fortuneReading";
export type { ReadingSection } from "../i18n/locales/zh/fortuneReading";
export function buildFortuneReading(
  chart: FortuneChart,
  topic: string,
  view = "natal",
  language = "zh",
) {
  return language.startsWith("en")
    ? enReading(chart, topic, view)
    : zhReading(chart, topic, view);
}
