import { demoData } from "@/data/demo-data";
import {
  formatCurrency,
  formatDate,
  formatDateRange,
  formatHour,
  formatNumber,
  formatPercent,
} from "@/lib/format";
import { filterDailyByRange, getPeriodContext, getPeriodDisplay } from "@/lib/periods";
import type {
  AlertSignal,
  AnalyticsSummary,
  AssistantResponse,
  DemoScenario,
  HourlyMetric,
  MenuItemMetric,
  OwnerAction,
  PeriodContext,
  PeriodId,
  VenueAnalyticsData,
  VenueId,
  WaiterMetric,
  WeeklyDigestSummary,
} from "@/types";

export function getVenueData(venueId: VenueId): VenueAnalyticsData {
  const venue = demoData.find((item) => item.venue.id === venueId);

  if (!venue) {
    throw new Error(`Unknown demo venue: ${venueId}`);
  }

  return venue;
}

export function getPeriodizedVenueData(
  data: VenueAnalyticsData,
  periodId: PeriodId,
): VenueAnalyticsData {
  const period = getPeriodContext(data.daily, periodId);
  const daily = filterDailyByRange(data.daily, period.startDate, period.endDate);
  const comparisonDaily = filterDailyByRange(
    data.daily,
    period.comparisonStartDate,
    period.comparisonEndDate,
  );
  const latestWeek = filterDailyByRange(data.daily, "2026-06-16", "2026-06-22");
  const revenueScale = safeRatio(sum(daily.map((day) => day.revenue)), sum(latestWeek.map((day) => day.revenue)));
  const orderScale = safeRatio(sum(daily.map((day) => day.orders)), sum(latestWeek.map((day) => day.orders)));
  const guestScale = safeRatio(sum(daily.map((day) => day.guests)), sum(latestWeek.map((day) => day.guests)));

  return {
    ...data,
    daily,
    comparisonDaily,
    period,
    hourly: scaleHourly(data.hourly, period, revenueScale, orderScale, guestScale),
    menuItems: scaleMenuItems(data.menuItems, period, revenueScale, orderScale),
    waiters: scaleWaiters(data.waiters, period, revenueScale, orderScale),
  };
}

export function getAnalyticsSummary(data: VenueAnalyticsData): AnalyticsSummary {
  const revenue = sum(data.daily.map((day) => day.revenue));
  const orders = sum(data.daily.map((day) => day.orders));
  const guests = sum(data.daily.map((day) => day.guests));
  const repeatGuests = sum(data.daily.map((day) => day.repeatGuests));
  const comparisonRevenue = sum(data.comparisonDaily?.map((day) => day.revenue) ?? []);
  const topItem = [...data.menuItems].sort((a, b) => b.revenue - a.revenue)[0];
  const averageHourlyOrders = sum(data.hourly.map((hour) => hour.orders)) / data.hourly.length;

  return {
    revenue,
    orders,
    guests,
    averageCheck: revenue / Math.max(orders, 1),
    repeatGuestRate: repeatGuests / Math.max(guests, 1),
    topItemName: topItem?.name ?? "Немає даних",
    underloadedHours: data.hourly
      .filter((hour) => hour.orders < averageHourlyOrders * 0.65)
      .map((hour) => hour.hour),
    averageDailyRevenue: revenue / Math.max(data.daily.length, 1),
    revenueChange: comparisonRevenue ? (revenue - comparisonRevenue) / comparisonRevenue : null,
    period: data.period,
  };
}

export function getRevenueChange(data: VenueAnalyticsData): number {
  const [firstDay] = data.daily;
  const lastDay = data.daily[data.daily.length - 1];

  return (lastDay.revenue - firstDay.revenue) / firstDay.revenue;
}

export function getBestWaiter(data: VenueAnalyticsData) {
  return [...data.waiters].sort((a, b) => b.revenue - a.revenue)[0];
}

export function getTopMenuItems(data: VenueAnalyticsData, limit = 3) {
  return [...data.menuItems].sort((a, b) => b.revenue - a.revenue).slice(0, limit);
}

export function getAlertSignals(data: VenueAnalyticsData): AlertSignal[] {
  return buildAlertSignals(data).sort((a, b) => a.priority - b.priority);
}

export function buildAssistantResponse(
  scenario: DemoScenario,
  data: VenueAnalyticsData,
): AssistantResponse {
  const builders: Record<DemoScenario, (venueData: VenueAnalyticsData) => AssistantResponse> = {
    revenue: buildRevenueResponse,
    "average-check": buildAverageCheckResponse,
    "repeat-guests": buildRepeatGuestsResponse,
    "top-items": buildTopItemsResponse,
    "underloaded-hours": buildUnderloadedHoursResponse,
    "waiter-ranking": buildWaiterRankingResponse,
    "weekly-digest": buildWeeklyDigestResponse,
    "shift-changes": buildShiftChangesResponse,
  };

  const response = builders[scenario](data);

  return {
    ...response,
    alertSignals: getScenarioAlerts(scenario, data),
    weeklyDigest: scenario === "weekly-digest" ? buildWeeklyDigestSummary(data) : undefined,
  };
}

function buildRevenueResponse(data: VenueAnalyticsData): AssistantResponse {
  const summary = getAnalyticsSummary(data);
  const bestDay = maxBy(data.daily, (day) => day.revenue);
  const weakestDay = minBy(data.daily, (day) => day.revenue);
  const change = getRevenueChange(data);
  const chartRows = getDailyChartRows(data);

  return {
    scenario: "revenue",
    title: "Оборот",
    question: "Покажи оборот",
    directAnswer: `${data.venue.name} зробив ${formatCurrency.format(summary.revenue)} обороту за ${shortPeriodText(data)}. Середньоденний темп - ${formatCurrency.format(summary.averageDailyRevenue)}; зміна між першим і останнім днем ${formatPercent.format(change)}. Це вже хороший сигнал динаміки, але найслабший день показує, де заклад недоотримує потенціал.`,
    ...getResponseContext(data, `${data.daily.length} денних записів по виручці, замовленнях і гостях.`),
    chart: {
      scenario: "revenue",
      data: chartRows.map((row) => ({
        label: row.label,
        date: row.startDate,
        revenue: row.revenue,
        orders: row.orders,
      })),
    },
    table: {
      title: "Виручка по днях",
      columns: ["Дата", "Виручка", "Замовлення", "Гості"],
      rows: data.daily.map((day) => [
        formatDate(day.date),
        formatCurrency.format(day.revenue),
        formatNumber.format(day.orders),
        formatNumber.format(day.guests),
      ]),
    },
    alertSignals: [],
    keyInsights: [
      `${formatDate(bestDay.date)} дав найбільший оборот - ${formatCurrency.format(bestDay.revenue)}. Варто зрозуміти, що саме спрацювало в цей день.`,
      `${formatDate(weakestDay.date)} просів до ${formatCurrency.format(weakestDay.revenue)}. Це головна точка, де можна швидко повернути частину виручки.`,
      `Середній чек ${formatCurrency.format(summary.averageCheck)} показує, що ріст обороту краще підсилювати не лише трафіком, а й якістю продажу в чеку.`,
      getComparisonInsight(summary),
    ],
    recommendations: [
      "Порівняти меню, зміну та промо у найсильніший і найслабший дні - різниця вже достатня, щоб шукати керовану причину.",
      "Перенести найуспішнішу пропозицію з пікового дня на слабший слот і перевірити ефект протягом наступного періоду.",
    ],
    nextActions: [
      ownerAction(
        "Відкрити слабкі години і знайти, де саме губиться оборот.",
        "Найслабший день уже показує недоотриманий потенціал.",
        "Повернути частину виручки без збільшення витрат на весь день.",
        "Керуючий",
      ),
      ownerAction(
        "Перевірити топ позиції меню за цей самий період.",
        "Оборот краще підсилювати через страви, які вже продаються.",
        "Підняти середній чек через рекомендації офіціантів.",
        "Менеджер залу",
      ),
    ],
  };
}

function buildAverageCheckResponse(data: VenueAnalyticsData): AssistantResponse {
  const summary = getAnalyticsSummary(data);
  const dailyAverageChecks = data.daily.map((day) => ({
    ...day,
    averageCheck: day.revenue / day.orders,
  }));
  const chartRows = getDailyChartRows(data);
  const bestDay = maxBy(dailyAverageChecks, (day) => day.averageCheck);
  const weakestDay = minBy(dailyAverageChecks, (day) => day.averageCheck);

  return {
    scenario: "average-check",
    title: "Середній чек",
    question: "Який середній чек і де він просів?",
    directAnswer: `Середній чек за ${shortPeriodText(data)} становить ${formatCurrency.format(summary.averageCheck)}. Найнижча точка - ${formatDate(weakestDay.date)} з ${formatCurrency.format(weakestDay.averageCheck)} на чек. Це вже помітний сигнал: заклад міг мати той самий трафік, але заробляти більше з кожного замовлення.`,
    ...getResponseContext(data, `${data.daily.length} денних записів з виручкою та кількістю замовлень.`),
    chart: {
      scenario: "average-check",
      data: chartRows.map((row) => ({
        label: row.label,
        averageCheck: Math.round(row.revenue / Math.max(row.orders, 1)),
        orders: row.orders,
      })),
    },
    table: {
      title: "Середній чек по днях",
      columns: ["Дата", "Середній чек", "Виручка", "Замовлення"],
      rows: dailyAverageChecks.map((day) => [
        formatDate(day.date),
        formatCurrency.format(day.averageCheck),
        formatCurrency.format(day.revenue),
        formatNumber.format(day.orders),
      ]),
    },
    alertSignals: [],
    keyInsights: [
      `Найкращий день за чеком - ${formatDate(bestDay.date)}: ${formatCurrency.format(bestDay.averageCheck)}. Це корисний орієнтир для upsell-сценарію.`,
      `Розрив між максимумом і мінімумом - ${formatCurrency.format(bestDay.averageCheck - weakestDay.averageCheck)}. Це вже не просто шум між днями.`,
      `${formatNumber.format(summary.orders)} чеків дають достатню базу, щоб тестувати конкретну дію, а не здогадуватись.`,
      getComparisonInsight(summary),
    ],
    recommendations: [
      "Подивитися, які страви або комбо продавалися у день з найвищим чеком, і повторити цей сценарій у слабші дні.",
      "Запустити короткий upsell-скрипт: напій, десерт або сет до основної страви. Це найшвидша точка росту без збільшення трафіку.",
    ],
    nextActions: [
      ownerAction(
        "Зібрати простий upsell: напій, десерт або сет до основної страви.",
        "Розрив між максимумом і мінімумом чека вже помітний.",
        "Збільшити виручку без додаткового трафіку.",
        "Керуючий",
      ),
      ownerAction(
        "Порівняти середній чек із рейтингом офіціантів.",
        "Різниця часто пояснюється якістю рекомендації в залі.",
        "Знайти сценарій продажу, який можна повторити команді.",
        "Менеджер зміни",
      ),
    ],
  };
}

function buildRepeatGuestsResponse(data: VenueAnalyticsData): AssistantResponse {
  const summary = getAnalyticsSummary(data);
  const repeatRows = data.daily.map((day) => ({
    ...day,
    repeatRate: day.repeatGuests / day.guests,
  }));
  const chartRows = getDailyChartRows(data);
  const bestDay = maxBy(repeatRows, (day) => day.repeatRate);
  const totalRepeatGuests = sum(data.daily.map((day) => day.repeatGuests));
  const newGuests = summary.guests - totalRepeatGuests;

  return {
    scenario: "repeat-guests",
    title: "Повторні гості",
    question: "Скільки гостей повертаються повторно?",
    directAnswer: `За ${shortPeriodText(data)} повернулися ${formatNumber.format(totalRepeatGuests)} гостей - це ${formatPercent.format(summary.repeatGuestRate)} від усього потоку. Для ресторану це хороший сигнал лояльності: частина гостей уже має звичку повертатися, і цю базу варто не втрачати.`,
    ...getResponseContext(data, `${data.daily.length} денних записів по гостях і повторних гостях.`),
    chart: {
      scenario: "repeat-guests",
      data: [
        {
          label: "Повторні гості",
          value: totalRepeatGuests,
          share: Math.round(summary.repeatGuestRate * 1000) / 10,
        },
        {
          label: "Нові гості",
          value: newGuests,
          share: Math.round((newGuests / Math.max(summary.guests, 1)) * 1000) / 10,
        },
        ...chartRows.map((row) => ({
          label: row.label,
          guests: row.guests,
          repeatGuests: row.repeatGuests,
          repeatRate: Math.round((row.repeatGuests / Math.max(row.guests, 1)) * 1000) / 10,
        })),
      ],
    },
    table: {
      title: "Повторні гості по днях",
      columns: ["Дата", "Гості", "Повторні гості", "Частка"],
      rows: repeatRows.map((day) => [
        formatDate(day.date),
        formatNumber.format(day.guests),
        formatNumber.format(day.repeatGuests),
        formatPercent.format(day.repeatRate),
      ]),
    },
    alertSignals: [],
    keyInsights: [
      `Найкраща частка повторних гостей була ${formatDate(bestDay.date)} - ${formatPercent.format(bestDay.repeatRate)}. Це день, який варто розібрати як позитивний приклад.`,
      `Загальний потік - ${formatNumber.format(summary.guests)} гостей, з них ${formatNumber.format(totalRepeatGuests)} вже повернулися. Це база для персональних пропозицій.`,
      `Повторні гості присутні у кожному дні вибірки, тобто лояльність не випадкова, а стала частина потоку.`,
      getComparisonInsight(summary),
    ],
    recommendations: [
      "Запустити просту пропозицію для повторного візиту саме у слабші дні, а не в пікові години.",
      "Перевірити, які позиції меню найчастіше купують повторні гості, і винести їх у персональні рекомендації.",
    ],
    nextActions: [
      ownerAction(
        "Запустити пропозицію для повторного візиту у слабший день.",
        "Повторні гості вже є стабільною частиною потоку.",
        "Підняти повернення без перевантаження пікових годин.",
        "Маркетинг / керуючий",
      ),
      ownerAction(
        "Подивитися слабкі години для запуску цієї пропозиції.",
        "Акцію краще ставити там, де зал недозавантажений.",
        "Добрати гостей у слотах із нижчим трафіком.",
        "Керуючий",
      ),
    ],
  };
}

function buildTopItemsResponse(data: VenueAnalyticsData): AssistantResponse {
  const topItems = getTopMenuItems(data, data.menuItems.length);
  const topItem = topItems[0];
  const menuRevenue = sum(data.menuItems.map((item) => item.revenue));
  const topShare = topItem.revenue / menuRevenue;

  return {
    scenario: "top-items",
    title: "Топ-10 страв",
    question: "Покажи топ-10 страв",
    directAnswer: `За ${shortPeriodText(data)} головний хіт меню - ${topItem.name}: ${formatCurrency.format(topItem.revenue)} виручки і ${formatNumber.format(topItem.quantity)} продажів. Це не просто лідер списку, а позиція, через яку заклад зараз найшвидше монетизує попит.`,
    ...getResponseContext(data, `${data.menuItems.length} позицій меню з кількістю продажів, виручкою та маржею.`),
    chart: {
      scenario: "top-items",
      data: topItems.map((item) => ({
        label: item.name,
        revenue: item.revenue,
        quantity: item.quantity,
        margin: Math.round(item.margin * 100),
      })),
    },
    table: {
      title: "Позиції меню",
      columns: ["Позиція", "Категорія", "Кількість", "Виручка", "Маржа"],
      rows: topItems.map((item) => [
        item.name,
        item.category,
        formatNumber.format(item.quantity),
        formatCurrency.format(item.revenue),
        formatPercent.format(item.margin),
      ]),
    },
    alertSignals: [],
    keyInsights: [
      `${topItem.name} дає ${formatPercent.format(topShare)} виручки у меню-вибірці. Це сильна залежність від одного хіта.`,
      `Найвища маржа у позиції ${maxBy(data.menuItems, (item) => item.margin).name}; її варто активніше зв'язувати з топовими продажами.`,
      `Топ-3 позиції разом дають ${formatCurrency.format(sum(topItems.slice(0, 3).map((item) => item.revenue)))}. Саме тут найкраща зона для швидкого меню-експерименту.`,
      getComparisonInsight(getAnalyticsSummary(data)),
    ],
    recommendations: [
      "Поставити топову позицію у перші рекомендації офіціантів і digital-меню - це може швидко підняти оборот без нової акції.",
      "Зібрати сет із позиції з високою виручкою та позиції з високою маржею, щоб не залежати лише від одного хіта.",
    ],
    nextActions: [
      ownerAction(
        "Винести топову позицію в рекомендації офіціантів і digital-меню.",
        "Вона вже дає найбільшу частку виручки.",
        "Швидко підсилити продаж без нового меню.",
        "Менеджер залу",
      ),
      ownerAction(
        "Зібрати сет із топової позиції та позиції з високою маржею.",
        "Так заклад менше залежить від одного хіта.",
        "Підняти маржу й середній чек.",
        "Шеф / керуючий",
      ),
    ],
  };
}

function buildUnderloadedHoursResponse(data: VenueAnalyticsData): AssistantResponse {
  const averageOrders = sum(data.hourly.map((hour) => hour.orders)) / data.hourly.length;
  const threshold = averageOrders * 0.65;
  const underloaded = data.hourly.filter((hour) => hour.orders < threshold);
  const weakestHour = minBy(data.hourly, (hour) => hour.orders);
  const perDayWeakestOrders = weakestHour.orders / Math.max(data.period?.dayCount ?? data.daily.length, 1);

  return {
    scenario: "underloaded-hours",
    title: "Години недозавантаження",
    question: "У які години зал недовантажений?",
    directAnswer: underloaded.length
      ? `За ${shortPeriodText(data)} слабкі години: ${underloaded.map((hour) => formatHour(hour.hour)).join(", ")}. Найслабша точка - ${formatHour(weakestHour.hour)} з ${formatNumber.format(perDayWeakestOrders)} замовленнями на день. Саме тут заклад зараз недоотримує потенціал без додаткових витрат на пікові години.`
      : "У цій демо-вибірці немає годин нижче порогу недозавантаження. Це хороший сигнал: трафік розподілений рівніше, ніж очікувалось.",
    ...getResponseContext(data, `${data.hourly.length} погодинних слотів з виручкою, замовленнями та гостями.`),
    chart: {
      scenario: "underloaded-hours",
      data: data.hourly.map((hour) => ({
        label: formatHour(hour.hour),
        orders: hour.orders,
        guests: hour.guests,
        revenue: hour.revenue,
        threshold: Math.round(threshold),
      })),
    },
    table: {
      title: "Погодинне навантаження",
      columns: ["Година", "Замовлення", "Гості", "Виручка", "Статус"],
      rows: data.hourly.map((hour) => [
        formatHour(hour.hour),
        formatNumber.format(hour.orders),
        formatNumber.format(hour.guests),
        formatCurrency.format(hour.revenue),
        hour.orders < threshold ? "Недовантажено" : "Норма",
      ]),
    },
    alertSignals: [],
    keyInsights: [
      `Середній рівень замовлень за годину - ${formatNumber.format(averageOrders)}; усе нижче ${formatNumber.format(threshold)} вже варто трактувати як слабкий слот.`,
      `Найнижча виручка за годину - ${formatCurrency.format(minBy(data.hourly, (hour) => hour.revenue).revenue)}. Це зона для точкового промо, а не загальної знижки на весь день.`,
      underloaded.length
        ? `Недовантажені слоти повторюються в межах дня: ${underloaded.map((hour) => formatHour(hour.hour)).join(", ")}. Це керована операційна проблема.`
        : "Поріг недозавантаження не перетнуто, тому краще фокусуватись на середньому чеку й меню.",
      getComparisonInsight(getAnalyticsSummary(data)),
    ],
    recommendations: [
      "Протестувати невелику пропозицію саме в слабкий слот: напій + десерт або сет із топовою позицією.",
      "Перенести частину підготовчих задач команди на слабкі години, щоб не втрачати продуктивність у піковий час.",
    ],
    nextActions: [
      ownerAction(
        "Протестувати промо саме в слабкий слот.",
        "Ці години вже нижче порогу навантаження.",
        "Добрати замовлення без знижки на весь день.",
        "Керуючий",
      ),
      ownerAction(
        "Перенести підготовчі задачі команди на слабкі години.",
        "У ці проміжки трафік нижчий, а команда має резерв.",
        "Зменшити операційний тиск у пікові години.",
        "Менеджер зміни",
      ),
    ],
  };
}

function buildWaiterRankingResponse(data: VenueAnalyticsData): AssistantResponse {
  const waiters = [...data.waiters].sort((a, b) => b.revenue - a.revenue);
  const leader = waiters[0];
  const bestAverageCheck = maxBy(waiters, (waiter) => waiter.averageCheck);

  return {
    scenario: "waiter-ranking",
    title: "Рейтинг офіціантів",
    question: "Хто з офіціантів показує найкращий результат?",
    directAnswer: `За ${shortPeriodText(data)} лідер за виручкою - ${leader.name}: ${formatCurrency.format(leader.revenue)}. Найвищий середній чек у ${bestAverageCheck.name}: ${formatCurrency.format(bestAverageCheck.averageCheck)} на чек. Це показує не лише навантаження, а й різницю в якості продажу.`,
    ...getResponseContext(data, `${data.waiters.length} офіціанти з кількістю столів, виручкою, середнім чеком і чайовими.`),
    chart: {
      scenario: "waiter-ranking",
      data: waiters.map((waiter) => ({
        label: waiter.name,
        revenue: waiter.revenue,
        averageCheck: waiter.averageCheck,
        tips: waiter.tips,
      })),
    },
    table: {
      title: "Показники команди",
      columns: ["Офіціант", "Столи", "Виручка", "Середній чек", "Чайові"],
      rows: waiters.map((waiter) => [
        waiter.name,
        formatNumber.format(waiter.tables),
        formatCurrency.format(waiter.revenue),
        formatCurrency.format(waiter.averageCheck),
        formatCurrency.format(waiter.tips),
      ]),
    },
    alertSignals: [],
    keyInsights: [
      `${leader.name} веде за виручкою і обслужив(ла) ${formatNumber.format(leader.tables)} столів. Це сильний benchmark для зміни.`,
      `${bestAverageCheck.name} має найкращий середній чек - саме його/її сценарій варто розібрати для upsell-навчання.`,
      `Різниця між першим і останнім за виручкою - ${formatCurrency.format(leader.revenue - waiters[waiters.length - 1].revenue)}. Це вже помітна управлінська різниця, а не просто випадковість.`,
      getComparisonInsight(getAnalyticsSummary(data)),
    ],
    recommendations: [
      "Провести 10-хвилинний розбір із командою: що саме робить лідер за виручкою і як це повторити.",
      "Окремо переглянути роботу вечірньої зміни та чайові - там часто видно якість сервісного контакту.",
    ],
    nextActions: [
      ownerAction(
        "Провести короткий розбір сценарію продажу лідера.",
        "Різниця між першим і останнім уже управлінська.",
        "Підтягнути середній чек команди.",
        "Менеджер залу",
      ),
      ownerAction(
        "Окремо переглянути чайові та вечірню зміну.",
        "Чайові добре показують якість контакту з гостем.",
        "Покращити сервіс і повторні візити.",
        "Керуючий",
      ),
    ],
  };
}

function buildWeeklyDigestResponse(data: VenueAnalyticsData): AssistantResponse {
  const summary = getAnalyticsSummary(data);
  const bestDay = maxBy(data.daily, (day) => day.revenue);
  const topItem = getTopMenuItems(data, 1)[0];
  const bestWaiter = getBestWaiter(data);
  const chartRows = getDailyChartRows(data);

  return {
    scenario: "weekly-digest",
    title: "Щотижневий дайджест",
    question: "Покажи щотижневий дайджест",
    directAnswer: `${data.venue.name} за ${shortPeriodText(data)} показує ${formatCurrency.format(summary.revenue)} виручки, ${formatNumber.format(summary.guests)} гостей і середній чек ${formatCurrency.format(summary.averageCheck)}. Загалом картина керована: є сильні точки в меню й команді, але слабкі години залишаються головною зоною росту.`,
    ...getResponseContext(
      data,
      `${data.daily.length} денних записів, ${data.hourly.length} погодинних слотів, ${data.menuItems.length} позицій меню і ${data.waiters.length} офіціанти.`,
    ),
    chart: {
      scenario: "weekly-digest",
      data: chartRows.map((row) => ({
        label: row.label,
        revenue: row.revenue,
        guests: row.guests,
        orders: row.orders,
      })),
    },
    table: {
      title: "Ключові показники періоду",
      columns: ["Показник", "Значення", "Джерело"],
      rows: [
        ["Виручка", formatCurrency.format(summary.revenue), "Денні записи"],
        ["Замовлення", formatNumber.format(summary.orders), "Денні записи"],
        ["Гості", formatNumber.format(summary.guests), "Денні записи"],
        ["Повторні гості", formatPercent.format(summary.repeatGuestRate), "Денні записи"],
        ["Топ позиція", topItem.name, "Меню"],
        ["Лідер команди", bestWaiter.name, "Офіціанти"],
      ],
    },
    alertSignals: [],
    weeklyDigest: buildWeeklyDigestSummary(data),
    keyInsights: [
      `Найкращий день періоду - ${formatDate(bestDay.date)} з ${formatCurrency.format(bestDay.revenue)}. Це день, який варто розкласти на причини успіху.`,
      `Топ позиція меню - ${topItem.name}; вона вже стала головним драйвером продажів.`,
      summary.underloadedHours.length
        ? `Недовантажені години: ${summary.underloadedHours.map(formatHour).join(", ")}. Саме там можна найшвидше добрати виручку.`
        : "Критичних слабких годин немає, тому фокус краще тримати на середньому чеку та повторних гостях.",
      getComparisonInsight(summary),
    ],
    recommendations: [
      "Сформувати короткий Monday-review: оборот, середній чек, повторні гості, слабкі години.",
      "Окремо пройтися по меню, яке можна просувати в недозавантажені години.",
      "Провести 15-хвилинний розбір із командою по середньому чеку, чайових і найкращому сценарію продажу.",
    ],
    nextActions: [
      ownerAction(
        "Запустити точкове промо у години недозавантаження.",
        "Це найшвидша зона добору виручки.",
        "Підняти трафік без широкої знижки.",
        "Керуючий",
      ),
      ownerAction(
        "Підсилити рекомендації топових позицій меню.",
        "Топ позиція вже довела попит.",
        "Підняти середній чек і оборот.",
        "Менеджер залу",
      ),
      ownerAction(
        "Провести короткий розбір по чайових і середньому чеку.",
        "Командна різниця вже впливає на результат.",
        "Вирівняти сервісний сценарій.",
        "Керуючий / менеджер зміни",
      ),
    ],
  };
}

function buildShiftChangesResponse(data: VenueAnalyticsData): AssistantResponse {
  const lastDay = data.daily[data.daily.length - 1];
  const previousDay = data.daily[data.daily.length - 2] ?? lastDay;
  const revenueDelta = safeRatio(lastDay.revenue - previousDay.revenue, previousDay.revenue);
  const guestsDelta = safeRatio(lastDay.guests - previousDay.guests, previousDay.guests);
  const lastAverageCheck = lastDay.revenue / Math.max(lastDay.orders, 1);
  const previousAverageCheck = previousDay.revenue / Math.max(previousDay.orders, 1);
  const checkDelta = safeRatio(lastAverageCheck - previousAverageCheck, previousAverageCheck);
  const weakestHour = minBy(data.hourly, (hour) => hour.orders);
  const topAlert = getAlertSignals(data)[0];

  return {
    scenario: "shift-changes",
    title: "Що змінилось за зміну",
    question: "Що змінилось за ніч або останню зміну?",
    directAnswer: `Останній зріз за ${formatDate(lastDay.date)}: оборот ${formatRevenueDelta(revenueDelta)}, гості ${formatPercent.format(guestsDelta)}, середній чек ${formatPercent.format(checkDelta)} до попереднього дня. Найважливіше для керівника зараз - ${topAlert?.title ?? `слабкий слот ${formatHour(weakestHour.hour)}`}.`,
    ...getResponseContext(data, "Останні 2 денні записи, погодинні слоти, меню та команда."),
    chart: {
      scenario: "shift-changes",
      data: [
        {
          label: formatShortDate(previousDay.date),
          revenue: previousDay.revenue,
          guests: previousDay.guests,
          averageCheck: Math.round(previousAverageCheck),
        },
        {
          label: formatShortDate(lastDay.date),
          revenue: lastDay.revenue,
          guests: lastDay.guests,
          averageCheck: Math.round(lastAverageCheck),
        },
      ],
    },
    table: {
      title: "Зміни останнього зрізу",
      columns: ["Показник", "Було", "Стало", "Зміна"],
      rows: [
        ["Оборот", formatCurrency.format(previousDay.revenue), formatCurrency.format(lastDay.revenue), formatPercent.format(revenueDelta)],
        ["Гості", formatNumber.format(previousDay.guests), formatNumber.format(lastDay.guests), formatPercent.format(guestsDelta)],
        ["Середній чек", formatCurrency.format(previousAverageCheck), formatCurrency.format(lastAverageCheck), formatPercent.format(checkDelta)],
        ["Слабкий слот", "контроль", formatHour(weakestHour.hour), `${formatNumber.format(weakestHour.orders)} замовлень`],
      ],
    },
    alertSignals: [],
    keyInsights: [
      `Оборот ${formatRevenueDelta(revenueDelta)} порівняно з попереднім днем, тому варто дивитись не тільки на суму, а й на причину зміни.`,
      `Середній чек змінився на ${formatPercent.format(checkDelta)}. Це швидкий сигнал якості рекомендацій у чеку.`,
      topAlert ? `Новий фокус для керівника: ${topAlert.title}.` : `Окремо перевірте слот ${formatHour(weakestHour.hour)}.`,
    ],
    recommendations: [
      "Почати день із короткого розбору: оборот, чек, гості, один ризик і одна дія.",
      "Не відкривати всі звіти одразу: спочатку перевірити зміну, потім перейти до конкретного сценарію.",
    ],
    nextActions: [
      ownerAction(
        "Передати керуючому короткий підсумок зміни.",
        "Останні зміни вже показують, де потрібна увага.",
        "Швидше відреагувати без довгого аналізу.",
        "Власник / керуючий",
      ),
      ownerAction(
        topAlert?.suggestedAction ?? `Перевірити слот ${formatHour(weakestHour.hour)}.`,
        "Це найпомітніший сигнал у поточному зрізі.",
        "Зменшити втрату обороту або сервісний ризик.",
        "Керуючий",
      ),
    ],
  };
}

function getScenarioAlerts(scenario: DemoScenario, data: VenueAnalyticsData): AlertSignal[] {
  const allSignals = buildAlertSignals(data);
  const map: Record<DemoScenario, string[]> = {
    revenue: ["weak-hours", "top-item-concentration", "low-tip-rate"],
    "average-check": ["average-check-gap", "low-tip-rate", "low-margin-item"],
    "repeat-guests": ["returning-guests-risk", "weak-hours", "top-item-concentration"],
    "top-items": ["low-margin-item", "top-item-concentration", "weak-hours"],
    "underloaded-hours": ["weak-hours", "returning-guests-risk", "low-margin-item"],
    "waiter-ranking": ["low-tip-rate", "average-check-gap", "weak-hours"],
    "weekly-digest": [
      "weak-hours",
      "returning-guests-risk",
      "low-tip-rate",
      "low-margin-item",
      "top-item-concentration",
      "average-check-gap",
    ],
    "shift-changes": ["weak-hours", "returning-guests-risk", "low-tip-rate", "average-check-gap"],
  };

  return map[scenario]
    .map((id) => allSignals.find((signal) => signal.id === id))
    .filter((signal): signal is AlertSignal => Boolean(signal))
    .sort((a, b) => a.priority - b.priority)
    .slice(0, scenario === "weekly-digest" ? 5 : 3);
}

function buildAlertSignals(data: VenueAnalyticsData): AlertSignal[] {
  const summary = getAnalyticsSummary(data);
  const averageHourlyOrders = sum(data.hourly.map((hour) => hour.orders)) / data.hourly.length;
  const underloadedHours = data.hourly.filter((hour) => hour.orders < averageHourlyOrders * 0.65);
  const weakestHour = minBy(data.hourly, (hour) => hour.orders);
  const waiterTipRates = data.waiters.map((waiter) => ({
    ...waiter,
    tipRate: waiter.tips / waiter.revenue,
  }));
  const weakestTipWaiter = minBy(waiterTipRates, (waiter) => waiter.tipRate);
  const averageTipRate =
    sum(data.waiters.map((waiter) => waiter.tips)) / sum(data.waiters.map((waiter) => waiter.revenue));
  const lowestMarginItem = minBy(data.menuItems, (item) => item.margin);
  const averageMargin = sum(data.menuItems.map((item) => item.margin)) / data.menuItems.length;
  const topItem = getTopMenuItems(data, 1)[0];
  const menuRevenue = sum(data.menuItems.map((item) => item.revenue));
  const topItemShare = topItem.revenue / menuRevenue;
  const dailyAverageChecks = data.daily.map((day) => day.revenue / day.orders);
  const maxAverageCheck = Math.max(...dailyAverageChecks);
  const minAverageCheck = Math.min(...dailyAverageChecks);
  const averageCheckGap = (maxAverageCheck - minAverageCheck) / maxAverageCheck;

  return [
    {
      id: "weak-hours",
      title: "Слабкі години по трафіку",
      explanation: underloadedHours.length
        ? `${underloadedHours.map((hour) => formatHour(hour.hour)).join(", ")} нижче порогу навантаження; найслабше в ${formatHour(weakestHour.hour)}.`
        : "У демо-даних немає годин нижче порогу навантаження.",
      whyItMatters: "Слабкі слоти напряму зменшують денний оборот і завантаження команди.",
      severity: underloadedHours.length >= 3 ? "high" : "medium",
      priority: 1,
      suggestedAction: "Запустити легку пропозицію або перенести частину підготовчих задач на ці години.",
    },
    {
      id: "returning-guests-risk",
      title: "Ризик втрати returning guests",
      explanation: `Частка повторних гостей становить ${formatPercent.format(summary.repeatGuestRate)}; це потрібно підтримати у слабші дні.`,
      whyItMatters: "Коли повернення слабшає, заклад дорожче купує кожен наступний візит.",
      severity: summary.repeatGuestRate < 0.32 ? "high" : "medium",
      priority: 2,
      suggestedAction: "Підготувати персональну пропозицію для повторного візиту у години з нижчим трафіком.",
    },
    {
      id: "low-tip-rate",
      title: "Офіціант із низьким % чайових",
      explanation: `${weakestTipWaiter.name} має ${formatPercent.format(weakestTipWaiter.tipRate)} чайових від виручки проти середніх ${formatPercent.format(averageTipRate)} по команді.`,
      whyItMatters: "Чайові часто показують якість сервісного контакту краще, ніж лише виручка.",
      severity: weakestTipWaiter.tipRate < averageTipRate * 0.85 ? "high" : "medium",
      priority: 3,
      suggestedAction: "Провести короткий coaching по сервісному сценарію та рекомендаціях десертів/напоїв.",
    },
    {
      id: "low-margin-item",
      title: "Страва з нижчою маржею за норму",
      explanation: `${lowestMarginItem.name} має маржу ${formatPercent.format(lowestMarginItem.margin)} проти середніх ${formatPercent.format(averageMargin)} по меню.`,
      whyItMatters: "Низька маржа зʼїдає прибуток навіть при нормальних продажах.",
      severity: lowestMarginItem.margin < averageMargin * 0.82 ? "medium" : "low",
      priority: 4,
      suggestedAction: "Перевірити собівартість або продавати цю позицію у сеті з високорентабельним напоєм.",
    },
    {
      id: "top-item-concentration",
      title: "Залежність від однієї топ-позиції",
      explanation: `${topItem.name} дає ${formatPercent.format(topItemShare)} виручки у меню-вибірці.`,
      whyItMatters: "Залежність від одного хіта робить меню вразливим до просідання попиту.",
      severity: topItemShare > 0.32 ? "medium" : "low",
      priority: 5,
      suggestedAction: "Розширити рекомендації на ще 2-3 позиції, щоб не тримати продажі на одному хіті.",
    },
    {
      id: "average-check-gap",
      title: "Нестабільний середній чек",
      explanation: `Розрив між найвищим і найнижчим середнім чеком за день становить ${formatPercent.format(averageCheckGap)}.`,
      whyItMatters: "Нестабільний чек означає, що команда не повторює сильний сценарій продажу.",
      severity: averageCheckGap > 0.08 ? "medium" : "low",
      priority: 6,
      suggestedAction: "Закріпити upsell-сценарій у дні з нижчим середнім чеком.",
    },
  ];
}

function buildWeeklyDigestSummary(data: VenueAnalyticsData): WeeklyDigestSummary {
  const summary = getAnalyticsSummary(data);
  const bestDay = maxBy(data.daily, (day) => day.revenue);
  const topItem = getTopMenuItems(data, 1)[0];
  const bestWaiter = getBestWaiter(data);
  const alerts = buildAlertSignals(data).sort((a, b) => a.priority - b.priority);

  return {
    summary: `${data.venue.name}: за ${shortPeriodText(data)} ${formatCurrency.format(summary.revenue)} обороту, ${formatNumber.format(summary.guests)} гостей і середній чек ${formatCurrency.format(summary.averageCheck)}. Це короткий управлінський зріз: що спрацювало, де ризик і що варто зробити далі.`,
    workedWell: [
      `${formatDate(bestDay.date)} був найсильнішим днем за оборотом - його варто розібрати як позитивний сценарій.`,
      `${topItem.name} утримує лідерство у меню й може бути основою для сету або рекомендацій офіціантів.`,
      `${bestWaiter.name} показує найвищу виручку серед офіціантів - це хороший внутрішній benchmark.`,
    ],
    mainProblem: alerts[0]?.explanation ?? "Критичних ризиків у демо-даних не знайдено.",
    growthOpportunity: summary.underloadedHours.length
      ? `Найшвидша точка росту - години ${summary.underloadedHours.map(formatHour).join(", ")}: там можна добрати трафік точковою пропозицією.`
      : `Найшвидша точка росту - середній чек: ${formatCurrency.format(summary.averageCheck)} можна підсилити сетами й рекомендаціями.`,
    nextWeekActions: [
      "Запустити точкове промо у години недозавантаження, а не робити загальну знижку на весь день.",
      "Підсилити рекомендації топових позицій меню через офіціантів і digital-меню.",
      "Провести короткий розбір по чайових і середньому чеку з командою.",
    ],
    risks: alerts.slice(0, 3).map((alert) => alert.title),
  };
}

function ownerAction(task: string, whyNow: string, expectedEffect: string, owner: string): OwnerAction {
  return {
    task,
    whyNow,
    expectedEffect,
    owner,
  };
}

function getResponseContext(data: VenueAnalyticsData, coverage: string) {
  const lastDay = data.daily[data.daily.length - 1];
  const summary = getAnalyticsSummary(data);

  return {
    periodContext: `Період аналізу: ${selectedPeriodText(data)}.`,
    selectedPeriod: selectedPeriodText(data),
    comparisonBasis: data.period?.comparisonLabel ?? "порівняння з попереднім періодом недоступне",
    normalizedContext: `Нормалізація: ${formatCurrency.format(summary.averageDailyRevenue)} на день · ${formatCurrency.format(summary.averageCheck)} на чек · ${formatNumber.format(summary.guests / Math.max(data.daily.length, 1))} гостей на день.`,
    dataFreshness: `Останній запис у демо-даних: ${formatDate(lastDay.date)}.`,
    coverage,
  };
}

function formatShortDate(date: string) {
  return date.slice(5).replace("-", ".");
}

function formatRevenueDelta(value: number) {
  if (Math.abs(value) < 0.01) {
    return "майже без змін";
  }

  return value > 0 ? `виріс на ${formatPercent.format(value)}` : `просів на ${formatPercent.format(Math.abs(value))}`;
}

type DailyChartRow = {
  label: string;
  startDate: string;
  endDate: string;
  revenue: number;
  orders: number;
  guests: number;
  repeatGuests: number;
};

function getDailyChartRows(data: VenueAnalyticsData): DailyChartRow[] {
  if (data.daily.length <= 35) {
    return data.daily.map((day) => ({
      label: formatShortDate(day.date),
      startDate: day.date,
      endDate: day.date,
      revenue: day.revenue,
      orders: day.orders,
      guests: day.guests,
      repeatGuests: day.repeatGuests,
    }));
  }

  const rows: DailyChartRow[] = [];

  for (let index = 0; index < data.daily.length; index += 7) {
    const group = data.daily.slice(index, index + 7);
    const first = group[0];
    const last = group[group.length - 1];

    rows.push({
      label: `${formatShortDate(first.date)}-${formatShortDate(last.date)}`,
      startDate: first.date,
      endDate: last.date,
      revenue: sum(group.map((day) => day.revenue)),
      orders: sum(group.map((day) => day.orders)),
      guests: sum(group.map((day) => day.guests)),
      repeatGuests: sum(group.map((day) => day.repeatGuests)),
    });
  }

  return rows;
}

function selectedPeriodText(data: VenueAnalyticsData) {
  if (!data.period) {
    const firstDay = data.daily[0];
    const lastDay = data.daily[data.daily.length - 1];

    return `${data.daily.length} днів · ${formatDateRange(firstDay.date, lastDay.date)}`;
  }

  return getPeriodDisplay(data.period);
}

function shortPeriodText(data: VenueAnalyticsData) {
  return data.period?.label ?? `${data.daily.length} днів`;
}

function getComparisonInsight(summary: AnalyticsSummary) {
  if (summary.revenueChange === null) {
    return "Порівняння з попереднім періодом недоступне для цього діапазону.";
  }

  const direction = summary.revenueChange >= 0 ? "вище" : "нижче";

  return `Оборот ${direction} на ${formatPercent.format(Math.abs(summary.revenueChange))} порівняно з базою порівняння.`;
}

function scaleHourly(
  hourly: HourlyMetric[],
  period: PeriodContext,
  revenueScale: number,
  orderScale: number,
  guestScale: number,
): HourlyMetric[] {
  return hourly.map((hour, index) => {
    const modifier = 1 + Math.sin((period.dayCount + index) * 0.42) * 0.035;

    return {
      hour: hour.hour,
      revenue: Math.round(hour.revenue * revenueScale * modifier),
      orders: Math.max(1, Math.round(hour.orders * orderScale * modifier)),
      guests: Math.max(1, Math.round(hour.guests * guestScale * modifier)),
    };
  });
}

function scaleMenuItems(
  items: MenuItemMetric[],
  period: PeriodContext,
  revenueScale: number,
  orderScale: number,
): MenuItemMetric[] {
  return items.map((item, index) => {
    const modifier = 1 + Math.sin((index + 1) * (period.dayCount + 3) * 0.13) * 0.045;

    return {
      ...item,
      quantity: Math.max(1, Math.round(item.quantity * orderScale * modifier)),
      revenue: Math.round(item.revenue * revenueScale * modifier),
      margin: clamp(item.margin + Math.sin((period.dayCount + index) * 0.19) * 0.012, 0.42, 0.82),
    };
  });
}

function scaleWaiters(
  waiters: WaiterMetric[],
  period: PeriodContext,
  revenueScale: number,
  orderScale: number,
): WaiterMetric[] {
  return waiters.map((waiter, index) => {
    const modifier = 1 + Math.cos((period.dayCount + index) * 0.31) * 0.035;
    const tables = Math.max(1, Math.round(waiter.tables * orderScale * modifier));
    const revenue = Math.round(waiter.revenue * revenueScale * modifier);
    const tipModifier = 0.96 + Math.sin((period.dayCount + index) * 0.27) * 0.025;

    return {
      ...waiter,
      tables,
      revenue,
      averageCheck: Math.round(revenue / tables),
      tips: Math.round(waiter.tips * revenueScale * modifier * tipModifier),
    };
  });
}

function safeRatio(value: number, baseline: number) {
  return baseline ? value / baseline : 1;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function maxBy<T>(items: T[], getValue: (item: T) => number): T {
  return items.reduce((best, item) => (getValue(item) > getValue(best) ? item : best));
}

function minBy<T>(items: T[], getValue: (item: T) => number): T {
  return items.reduce((best, item) => (getValue(item) < getValue(best) ? item : best));
}

function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0);
}
