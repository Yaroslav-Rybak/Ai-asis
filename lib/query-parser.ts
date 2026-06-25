import type { DemoScenario, PeriodId } from "@/types";

export type QueryCommand = "clear-chat" | "back-home" | "show-more";

export type ParsedAssistantQuery = {
  originalQuery: string;
  normalizedQuery: string;
  scenario: DemoScenario | null;
  periodId: PeriodId | null;
  command: QueryCommand | null;
  confidence: "high" | "medium" | "none";
  matchedKeywords: string[];
};

type ScenarioRule = {
  scenario: DemoScenario;
  keywords: string[];
  strongPhrases: string[];
};

const scenarioRules: ScenarioRule[] = [
  {
    scenario: "shift-changes",
    strongPhrases: [
      "що змінилось за ніч",
      "що змінилось за зміну",
      "що змінилося за ніч",
      "що змінилося за зміну",
      "що нового за зміну",
      "що було за ніч",
    ],
    keywords: ["за ніч", "за зміну", "змінилось", "змінилося", "що нового", "нічна зміна"],
  },
  {
    scenario: "revenue",
    strongPhrases: ["покажи виручку", "який оборот", "що з оборотом", "порівняй виручку", "що з грошима"],
    keywords: ["вируч", "оборот", "дохід", "продаж", "каса", "гроші"],
  },
  {
    scenario: "average-check",
    strongPhrases: [
      "середній чек",
      "середнього чека",
      "динаміку середнього чека",
      "чому впав середній чек",
      "просів середній чек",
    ],
    keywords: ["середн чек", "чек", "upsell", "апсел", "просів середн", "впав середн"],
  },
  {
    scenario: "repeat-guests",
    strongPhrases: [
      "повторними гостями",
      "повторних гостей",
      "що з лояльністю",
      "які гості не повертаються",
      "гості не повертаються",
    ],
    keywords: ["повтор", "returning", "лояльн", "поверта", "гості повер", "не поверта"],
  },
  {
    scenario: "top-items",
    strongPhrases: ["топ страви", "топ-10 страв", "топ 10 страв", "по стравах"],
    keywords: ["страв", "меню", "позиці", "топ-10", "топ 10", "просіло по страв"],
  },
  {
    scenario: "underloaded-hours",
    strongPhrases: [
      "слабкі години",
      "недозавантажені години",
      "години просідають",
      "де ми втрачаємо гроші",
      "які години зараз найслабші",
    ],
    keywords: ["недозавантаж", "слабк год", "години прос", "трафік", "порожн", "низький потік", "втрачаємо гроші"],
  },
  {
    scenario: "waiter-ranking",
    strongPhrases: [
      "рейтинг офіціантів",
      "працюють офіціанти",
      "хто просідає по чайових",
      "хто з офіціантів тягне вниз чайові",
      "тягне вниз чайові",
    ],
    keywords: ["офіціант", "персонал", "команд", "чайов", "сервіс", "зміна", "тягне вниз"],
  },
  {
    scenario: "weekly-digest",
    strongPhrases: [
      "підсумок тижня",
      "щотижневий дайджест",
      "що відбулось цього тижня",
      "що сталося за цей тиждень",
      "що зараз найбільше просідає",
      "який підсумок за тиждень",
    ],
    keywords: ["дайджест", "підсум", "цього тижня", "тижд", "огляд", "найбільше просідає"],
  },
];

const periodRules: Array<{ periodId: PeriodId; patterns: string[] }> = [
  {
    periodId: "previous-month",
    patterns: ["попередній місяць", "попереднього місяця", "минулий місяць", "минулого місяця"],
  },
  {
    periodId: "current-month",
    patterns: ["поточний місяць", "поточного місяця", "цей місяць", "цього місяця"],
  },
  {
    periodId: "90d",
    patterns: ["90 днів", "90д", "дев'яносто днів", "девяносто днів"],
  },
  {
    periodId: "30d",
    patterns: ["30 днів", "30д", "місяць", "місяця", "останні 30"],
  },
  {
    periodId: "7d",
    patterns: ["7 днів", "7д", "тиждень", "тижня", "останні 7"],
  },
];

export function parseAssistantQuery(query: string): ParsedAssistantQuery {
  const normalizedQuery = normalizeQuery(query);
  const command = detectCommand(normalizedQuery);
  const periodId = detectPeriod(normalizedQuery);
  const scenarioMatch = detectScenario(normalizedQuery);

  return {
    originalQuery: query,
    normalizedQuery,
    scenario: scenarioMatch.scenario,
    periodId,
    command,
    confidence: scenarioMatch.confidence,
    matchedKeywords: scenarioMatch.matchedKeywords,
  };
}

function detectScenario(normalizedQuery: string): {
  scenario: DemoScenario | null;
  confidence: ParsedAssistantQuery["confidence"];
  matchedKeywords: string[];
} {
  if (!normalizedQuery) {
    return { scenario: null, confidence: "none", matchedKeywords: [] };
  }

  const matches = scenarioRules
    .map((rule) => {
      const strongMatches = rule.strongPhrases.filter((phrase) => normalizedQuery.includes(phrase));
      const keywordMatches = rule.keywords.filter((keyword) => normalizedQuery.includes(keyword));
      const score = strongMatches.length * 4 + keywordMatches.length;

      return {
        scenario: rule.scenario,
        score,
        matchedKeywords: [...strongMatches, ...keywordMatches],
      };
    })
    .filter((match) => match.score > 0)
    .sort((a, b) => b.score - a.score);

  const [best, second] = matches;

  if (!best) {
    return { scenario: null, confidence: "none", matchedKeywords: [] };
  }

  if (second && second.score === best.score && best.score < 4) {
    return { scenario: null, confidence: "none", matchedKeywords: best.matchedKeywords };
  }

  return {
    scenario: best.scenario,
    confidence: best.score >= 4 ? "high" : "medium",
    matchedKeywords: best.matchedKeywords,
  };
}

function detectPeriod(normalizedQuery: string): PeriodId | null {
  for (const rule of periodRules) {
    if (rule.patterns.some((pattern) => normalizedQuery.includes(pattern))) {
      return rule.periodId;
    }
  }

  return null;
}

function detectCommand(normalizedQuery: string): QueryCommand | null {
  if (["очистити чат", "очисти чат", "видали історію", "очистити історію"].some((phrase) => normalizedQuery.includes(phrase))) {
    return "clear-chat";
  }

  if (["повернись назад", "назад", "до запитань", "на головну"].some((phrase) => normalizedQuery.includes(phrase))) {
    return "back-home";
  }

  if (["покажи ще", "ще", "детальніше"].some((phrase) => normalizedQuery === phrase || normalizedQuery.includes(phrase))) {
    return "show-more";
  }

  return null;
}

function normalizeQuery(query: string) {
  return query
    .trim()
    .toLowerCase()
    .replace(/[ʼ’`]/g, "'")
    .replace(/ё/g, "е")
    .replace(/[?.!,;:()[\]{}"«»]/g, " ")
    .replace(/\s+/g, " ");
}
