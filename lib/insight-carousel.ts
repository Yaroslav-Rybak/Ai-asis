import { assistantInsightDescriptors } from "@/data/assistant-insights";
import { formatCurrency, formatHour, formatNumber, formatPercent } from "@/lib/format";
import type { AnalyticsSummary, VenueAnalyticsData, VenueId } from "@/types";

export type InsightTextPart = {
  text: string;
  strong?: boolean;
};

export type GeneratedAssistantInsight = {
  id: string;
  icon: string;
  parts: InsightTextPart[];
};

type InsightContext = {
  data: VenueAnalyticsData;
  digitalShare: number;
  periodLabel: string;
  qrShare: number;
  summary: AnalyticsSummary;
  topCategory: string;
  topItemName: string;
  weakHoursText: string;
};

const venueDigitalShare: Record<VenueId, number> = {
  "snickers-rest": 0.62,
  "urban-garden": 0.55,
};

export function buildAssistantInsights(
  data: VenueAnalyticsData,
  summary: AnalyticsSummary,
): GeneratedAssistantInsight[] {
  const context = buildInsightContext(data, summary);

  return assistantInsightDescriptors.map((descriptor) => ({
    id: descriptor.id,
    icon: descriptor.icon,
    parts: buildInsightParts(descriptor.id, context),
  }));
}

function buildInsightContext(data: VenueAnalyticsData, summary: AnalyticsSummary): InsightContext {
  const periodLabel = getPeriodPhrase(summary.period?.label);
  const digitalShare = venueDigitalShare[data.venue.id];
  const qrShare = clamp(digitalShare - 0.07 + (summary.repeatGuestRate - 0.3) * 0.12, 0.45, 0.72);
  const topItem = [...data.menuItems].sort((a, b) => b.revenue - a.revenue)[0];
  const topCategory = topItem?.category ?? "меню";

  return {
    data,
    digitalShare,
    periodLabel,
    qrShare,
    summary,
    topCategory,
    topItemName: topItem?.name ?? summary.topItemName,
    weakHoursText: summary.underloadedHours.length
      ? summary.underloadedHours.map(formatHour).join(", ")
      : "без критичних провалів",
  };
}

function buildInsightParts(id: string, context: InsightContext): InsightTextPart[] {
  const venueName = context.data.venue.name;

  switch (id) {
    case "qr-share":
      return parts(
        "Зараз ",
        strong(formatPercent.format(context.qrShare)),
        " оплат у ",
        strong(venueName),
        " проходять через QR-код. Якщо збільшити цю частку, AI-помічник отримає більше даних про гостей і замовлення ",
        context.periodLabel,
        ".",
      );
    case "pos-syrve":
      return parts(
        "Дозвольте передачу даних із ",
        strong("Syrve"),
        ", щоб expirenza by mono бачила POS-дані ",
        context.periodLabel,
        " і відкривала глибші підказки для ",
        strong(venueName),
        ".",
      );
    case "terminal":
      return parts(
        "Підключіть ",
        strong("POS-термінал від expirenza by mono"),
        ": для ",
        venueName,
        " це допоможе збільшити частку цифрових оплат понад ",
        strong(formatPercent.format(context.digitalShare)),
        " і точніше керувати сервісом.",
      );
    case "data-quality":
      return parts(
        "За ",
        strong(context.periodLabel.replace("за ", "")),
        " у вибірці є ",
        strong(formatNumber.format(context.summary.orders)),
        " чеків. Чим більше цифрових оплат, тим точніше аналітика по середньому чеку та повторних гостях.",
      );
    case "ai-data":
      return parts(
        "Дані з POS, оплат, чайових і відгуків допомагають AI-помічнику формувати рекомендації для ",
        strong(venueName),
        ": зараз середній чек становить ",
        strong(formatCurrency.format(context.summary.averageCheck)),
        ".",
      );
    case "repeat-guests":
      return parts(
        "У ",
        strong(venueName),
        " частка повторних гостей ",
        context.periodLabel,
        " становить ",
        strong(formatPercent.format(context.summary.repeatGuestRate)),
        ". QR-оплати допоможуть краще бачити звички цих гостей.",
      );
    case "weak-hours":
      return parts(
        "Слабкі години ",
        context.periodLabel,
        ": ",
        strong(context.weakHoursText),
        ". Більше цифрових оплат допоможе точніше зрозуміти, які пропозиції запускати у ці проміжки.",
      );
    case "management":
      return parts(
        "Топова категорія для ",
        strong(venueName),
        " зараз: ",
        strong(context.topCategory),
        ". Дані про оплату й меню допоможуть приймати сильніші управлінські рішення ",
        context.periodLabel,
        ".",
      );
    default:
      return parts("AI-помічник підготував нову рекомендацію для ", strong(venueName), ".");
  }
}

function getPeriodPhrase(label?: string) {
  if (!label) {
    return "у межах обраного періоду";
  }

  const normalized = label.toLowerCase();

  if (normalized.includes("7")) {
    return "за останні 7 днів";
  }

  if (normalized.includes("30")) {
    return "за останні 30 днів";
  }

  if (normalized.includes("90")) {
    return "за останні 90 днів";
  }

  if (normalized.includes("поперед")) {
    return "за попередній місяць";
  }

  if (normalized.includes("поточ")) {
    return "за поточний місяць";
  }

  return "у межах обраного періоду";
}

function parts(...items: Array<string | InsightTextPart>): InsightTextPart[] {
  return items.map((item) => (typeof item === "string" ? { text: item } : item));
}

function strong(text: string): InsightTextPart {
  return { text, strong: true };
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
