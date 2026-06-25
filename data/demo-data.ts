import type { DailyMetric, VenueAnalyticsData } from "@/types";

const snickersLatestWeek: DailyMetric[] = [
  { date: "2026-06-16", revenue: 84200, orders: 168, guests: 214, repeatGuests: 68 },
  { date: "2026-06-17", revenue: 91300, orders: 181, guests: 229, repeatGuests: 74 },
  { date: "2026-06-18", revenue: 87500, orders: 173, guests: 218, repeatGuests: 70 },
  { date: "2026-06-19", revenue: 101800, orders: 204, guests: 261, repeatGuests: 92 },
  { date: "2026-06-20", revenue: 128400, orders: 241, guests: 314, repeatGuests: 109 },
  { date: "2026-06-21", revenue: 119700, orders: 226, guests: 296, repeatGuests: 102 },
  { date: "2026-06-22", revenue: 94700, orders: 189, guests: 236, repeatGuests: 79 },
];

const urbanLatestWeek: DailyMetric[] = [
  { date: "2026-06-16", revenue: 63300, orders: 142, guests: 178, repeatGuests: 51 },
  { date: "2026-06-17", revenue: 69200, orders: 151, guests: 190, repeatGuests: 59 },
  { date: "2026-06-18", revenue: 71400, orders: 158, guests: 201, repeatGuests: 64 },
  { date: "2026-06-19", revenue: 76800, orders: 169, guests: 213, repeatGuests: 72 },
  { date: "2026-06-20", revenue: 94600, orders: 197, guests: 251, repeatGuests: 88 },
  { date: "2026-06-21", revenue: 90200, orders: 188, guests: 239, repeatGuests: 83 },
  { date: "2026-06-22", revenue: 73600, orders: 162, guests: 204, repeatGuests: 66 },
];

export const demoData: VenueAnalyticsData[] = [
  {
    venue: {
      id: "snickers-rest",
      name: "Snickers Rest",
      city: "Київ",
      format: "міський casual dining",
      currency: "UAH",
    },
    daily: buildDailySeries(snickersLatestWeek, 11),
    hourly: [
      { hour: 10, revenue: 5200, orders: 12, guests: 15 },
      { hour: 11, revenue: 7800, orders: 17, guests: 22 },
      { hour: 12, revenue: 18400, orders: 38, guests: 49 },
      { hour: 13, revenue: 22600, orders: 45, guests: 58 },
      { hour: 14, revenue: 16900, orders: 34, guests: 43 },
      { hour: 15, revenue: 7400, orders: 16, guests: 19 },
      { hour: 16, revenue: 6100, orders: 13, guests: 17 },
      { hour: 17, revenue: 9800, orders: 21, guests: 27 },
      { hour: 18, revenue: 21400, orders: 43, guests: 55 },
      { hour: 19, revenue: 28700, orders: 55, guests: 72 },
      { hour: 20, revenue: 26300, orders: 51, guests: 66 },
      { hour: 21, revenue: 14800, orders: 29, guests: 37 },
    ],
    menuItems: [
      { id: "sr-1", name: "Бургер з яловичиною", category: "Основні страви", quantity: 186, revenue: 61380, margin: 0.64 },
      { id: "sr-2", name: "Курячі стріпси", category: "Закуски", quantity: 154, revenue: 36960, margin: 0.58 },
      { id: "sr-3", name: "Шоколадний брауні", category: "Десерти", quantity: 121, revenue: 19360, margin: 0.72 },
      { id: "sr-4", name: "Лимонад маракуя", category: "Напої", quantity: 212, revenue: 27560, margin: 0.78 },
      { id: "sr-5", name: "Паста з томатами", category: "Основні страви", quantity: 96, revenue: 31680, margin: 0.52 },
    ],
    waiters: [
      { id: "w-1", name: "Марія", tables: 76, revenue: 168900, averageCheck: 2222, tips: 18200 },
      { id: "w-2", name: "Олег", tables: 68, revenue: 147600, averageCheck: 2171, tips: 15100 },
      { id: "w-3", name: "Данило", tables: 59, revenue: 120400, averageCheck: 2041, tips: 11800 },
      { id: "w-4", name: "Ірина", tables: 64, revenue: 139200, averageCheck: 2175, tips: 14300 },
    ],
  },
  {
    venue: {
      id: "urban-garden",
      name: "Urban Garden",
      city: "Львів",
      format: "сучасне бістро",
      currency: "UAH",
    },
    daily: buildDailySeries(urbanLatestWeek, 23),
    hourly: [
      { hour: 9, revenue: 4300, orders: 11, guests: 13 },
      { hour: 10, revenue: 6200, orders: 15, guests: 18 },
      { hour: 11, revenue: 9800, orders: 24, guests: 29 },
      { hour: 12, revenue: 17600, orders: 39, guests: 48 },
      { hour: 13, revenue: 19400, orders: 42, guests: 53 },
      { hour: 14, revenue: 13800, orders: 31, guests: 39 },
      { hour: 15, revenue: 6900, orders: 16, guests: 19 },
      { hour: 16, revenue: 5700, orders: 13, guests: 15 },
      { hour: 17, revenue: 8500, orders: 20, guests: 25 },
      { hour: 18, revenue: 15700, orders: 35, guests: 44 },
      { hour: 19, revenue: 21800, orders: 47, guests: 61 },
      { hour: 20, revenue: 19700, orders: 42, guests: 55 },
    ],
    menuItems: [
      { id: "ug-1", name: "Боул з лососем", category: "Основні страви", quantity: 138, revenue: 64860, margin: 0.49 },
      { id: "ug-2", name: "Авокадо тост", category: "Сніданки", quantity: 174, revenue: 43500, margin: 0.61 },
      { id: "ug-3", name: "Крем-суп броколі", category: "Супи", quantity: 116, revenue: 26680, margin: 0.67 },
      { id: "ug-4", name: "Матча тонік", category: "Напої", quantity: 203, revenue: 30450, margin: 0.76 },
      { id: "ug-5", name: "Чізкейк фісташка", category: "Десерти", quantity: 89, revenue: 19580, margin: 0.69 },
    ],
    waiters: [
      { id: "w-5", name: "Софія", tables: 70, revenue: 142300, averageCheck: 2033, tips: 13700 },
      { id: "w-6", name: "Андрій", tables: 62, revenue: 124800, averageCheck: 2013, tips: 12200 },
      { id: "w-7", name: "Христина", tables: 58, revenue: 119700, averageCheck: 2064, tips: 12600 },
      { id: "w-8", name: "Назар", tables: 54, revenue: 103900, averageCheck: 1924, tips: 9900 },
    ],
  },
];

export const defaultVenueId = "snickers-rest";

function buildDailySeries(latestWeek: DailyMetric[], seed: number): DailyMetric[] {
  const latestByDate = new Map(latestWeek.map((day) => [day.date, day]));
  const start = parseDate("2026-03-25");
  const end = parseDate("2026-06-22");
  const latestStart = parseDate("2026-06-16");
  const latestEnd = parseDate("2026-06-22");
  const series: DailyMetric[] = [];

  for (let cursor = start, index = 0; cursor <= end; cursor = addDays(cursor, 1), index += 1) {
    const date = toDateKey(cursor);
    const latestValue = latestByDate.get(date);

    if (latestValue) {
      series.push(latestValue);
      continue;
    }

    const base = latestWeek[positiveModulo(daysBetween(latestStart, cursor), latestWeek.length)];
    const daysBeforeLatest = Math.max(0, daysBetween(cursor, latestEnd));
    const month = cursor.getUTCMonth() + 1;
    const trend = 1 - daysBeforeLatest * 0.0018;
    const wave = Math.sin((index + seed) * 0.61) * 0.045;
    const monthLift = month === 5 ? 0.025 : month === 4 ? -0.035 : month === 3 ? -0.055 : 0;
    const factor = clamp(trend + wave + monthLift, 0.78, 1.08);
    const repeatRate = clamp(base.repeatGuests / base.guests + Math.sin((index + seed) * 0.37) * 0.018, 0.24, 0.4);
    const revenue = roundTo(base.revenue * factor, 100);
    const orders = Math.max(1, Math.round(base.orders * factor));
    const guests = Math.max(1, Math.round(base.guests * factor));

    series.push({
      date,
      revenue,
      orders,
      guests,
      repeatGuests: Math.round(guests * repeatRate),
    });
  }

  return series;
}

function parseDate(date: string) {
  const [year, month, day] = date.split("-").map(Number);

  return new Date(Date.UTC(year, month - 1, day));
}

function toDateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + days);

  return next;
}

function daysBetween(start: Date, end: Date) {
  return Math.round((end.getTime() - start.getTime()) / 86400000);
}

function positiveModulo(value: number, divisor: number) {
  return ((value % divisor) + divisor) % divisor;
}

function roundTo(value: number, step: number) {
  return Math.round(value / step) * step;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
