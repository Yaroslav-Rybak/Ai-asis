import type { DataSourceStatus } from "@/types";

export type PortfolioVenueStatus = "ready" | "needs_action" | "syncing" | "not_connected";
export type PortfolioRisk = "high" | "medium" | "low";
export type PortfolioSegment = "restaurant" | "coffee" | "bar" | "fastfood" | "bakery";

export type PortfolioVenue = {
  id: string;
  name: string;
  city: string;
  segment: PortfolioSegment;
  status: PortfolioVenueStatus;
  workspaceId: string | null;
  dataHealth: number;
  qrCoverage: number;
  posStatus: DataSourceStatus;
  reviewsStatus: DataSourceStatus;
  menuStatus: DataSourceStatus;
  staffStatus: DataSourceStatus;
  monthlyRevenue: number;
  guests: number;
  risk: PortfolioRisk;
  lastSync: string;
  recommendedAction: string;
};

const cities = ["Київ", "Львів", "Одеса", "Дніпро", "Харків", "Вінниця", "Івано-Франківськ", "Тернопіль"];
const segments: PortfolioSegment[] = ["restaurant", "coffee", "bar", "fastfood", "bakery"];
const nameParts = ["Garden", "Rest", "Urban", "Mono", "Bistro", "Kitchen", "Cafe", "Food", "Point", "Terrace"];
const sourceStatuses: DataSourceStatus[] = ["connected", "pending", "stale", "missing"];

export const portfolioTotalVenues = 3184;

export function getPortfolioVenues(): PortfolioVenue[] {
  return Array.from({ length: portfolioTotalVenues }, (_, index) => buildPortfolioVenue(index + 1));
}

export function getPortfolioSummary(venues = getPortfolioVenues()) {
  const ready = venues.filter((venue) => venue.status === "ready").length;
  const needsAction = venues.filter((venue) => venue.status === "needs_action").length;
  const syncing = venues.filter((venue) => venue.status === "syncing").length;
  const notConnected = venues.filter((venue) => venue.status === "not_connected").length;
  const highRisk = venues.filter((venue) => venue.risk === "high").length;
  const averageHealth = venues.reduce((total, venue) => total + venue.dataHealth, 0) / venues.length;
  const readyForTwoClick = venues.filter(
    (venue) => venue.status === "not_connected" && venue.qrCoverage >= 0.7 && venue.posStatus !== "missing",
  ).length;
  const revenueCoverage = venues
    .filter((venue) => venue.status !== "not_connected")
    .reduce((total, venue) => total + venue.monthlyRevenue, 0);

  return {
    total: venues.length,
    ready,
    needsAction,
    syncing,
    notConnected,
    highRisk,
    averageHealth,
    readyForTwoClick,
    revenueCoverage,
  };
}

export function getPortfolioSourceHealth(venues = getPortfolioVenues()) {
  return [
    buildSourceHealth("QR-оплати", venues.map((venue) => venue.qrCoverage)),
    buildSourceHealth("POS / Syrve", venues.map((venue) => sourceStatusToCoverage(venue.posStatus))),
    buildSourceHealth("Відгуки", venues.map((venue) => sourceStatusToCoverage(venue.reviewsStatus))),
    buildSourceHealth("Меню", venues.map((venue) => sourceStatusToCoverage(venue.menuStatus))),
    buildSourceHealth("Команда", venues.map((venue) => sourceStatusToCoverage(venue.staffStatus))),
  ];
}

export function getPriorityPortfolioVenues(venues = getPortfolioVenues()) {
  return [...venues]
    .filter((venue) => venue.status !== "ready" || venue.risk === "high")
    .sort((a, b) => {
      const riskDiff = riskWeight(a.risk) - riskWeight(b.risk);

      if (riskDiff !== 0) {
        return riskDiff;
      }

      return a.dataHealth - b.dataHealth;
    })
    .slice(0, 12);
}

function buildPortfolioVenue(index: number): PortfolioVenue {
  const city = cities[index % cities.length];
  const segment = segments[index % segments.length];
  const name = index <= 2 ? (index === 1 ? "Snickers Rest" : "Urban Garden") : `${nameParts[index % nameParts.length]} ${index}`;
  const posStatus = statusByIndex(index, 11, 7, 5);
  const reviewsStatus = statusByIndex(index + 2, 13, 8, 6);
  const menuStatus = statusByIndex(index + 4, 17, 9, 7);
  const staffStatus = statusByIndex(index + 6, 19, 10, 8);
  const qrCoverage = clampCoverage(0.62 + ((index * 7) % 34) / 100);
  const sourceHealth = [
    qrCoverage,
    sourceStatusToCoverage(posStatus),
    sourceStatusToCoverage(reviewsStatus),
    sourceStatusToCoverage(menuStatus),
    sourceStatusToCoverage(staffStatus),
  ];
  const dataHealth = sourceHealth.reduce((total, value) => total + value, 0) / sourceHealth.length;
  const status = getVenueStatus(index, dataHealth, posStatus);
  const risk = dataHealth < 0.58 || status === "not_connected" ? "high" : dataHealth < 0.76 ? "medium" : "low";

  return {
    id: `venue_${String(index).padStart(4, "0")}`,
    name,
    city,
    segment,
    status,
    workspaceId: status === "not_connected" ? null : `aiw_${String(index).padStart(4, "0")}`,
    dataHealth,
    qrCoverage,
    posStatus,
    reviewsStatus,
    menuStatus,
    staffStatus,
    monthlyRevenue: 480000 + ((index * 137_000) % 3_900_000),
    guests: 850 + ((index * 193) % 7200),
    risk,
    lastSync: getLastSync(index, status),
    recommendedAction: getRecommendedAction(status, posStatus, menuStatus, staffStatus),
  };
}

function buildSourceHealth(name: string, values: number[]) {
  const coverage = values.reduce((total, value) => total + value, 0) / values.length;
  const weakCount = values.filter((value) => value < 0.6).length;

  return {
    name,
    coverage,
    weakCount,
    readyCount: values.filter((value) => value >= 0.78).length,
  };
}

function statusByIndex(index: number, missingEvery: number, pendingEvery: number, staleEvery: number): DataSourceStatus {
  if (index % missingEvery === 0) {
    return "missing";
  }

  if (index % pendingEvery === 0) {
    return "pending";
  }

  if (index % staleEvery === 0) {
    return "stale";
  }

  return "connected";
}

function getVenueStatus(index: number, dataHealth: number, posStatus: DataSourceStatus): PortfolioVenueStatus {
  if (index % 23 === 0 || posStatus === "missing") {
    return "not_connected";
  }

  if (index % 9 === 0) {
    return "syncing";
  }

  if (dataHealth < 0.74 || posStatus === "pending") {
    return "needs_action";
  }

  return "ready";
}

function getLastSync(index: number, status: PortfolioVenueStatus) {
  if (status === "not_connected") {
    return "не підключено";
  }

  if (status === "syncing") {
    return "sync зараз";
  }

  if (index % 8 === 0) {
    return "2 год тому";
  }

  return `${8 + (index % 41)} хв тому`;
}

function getRecommendedAction(
  status: PortfolioVenueStatus,
  posStatus: DataSourceStatus,
  menuStatus: DataSourceStatus,
  staffStatus: DataSourceStatus,
) {
  if (status === "not_connected") {
    return "Запустити workspace і підтвердити merchant mapping";
  }

  if (posStatus === "missing" || posStatus === "pending") {
    return "Підтвердити доступ до POS / Syrve";
  }

  if (menuStatus === "stale") {
    return "Оновити меню й категорії";
  }

  if (staffStatus === "stale") {
    return "Оновити список команди";
  }

  if (status === "syncing") {
    return "Дочекатися завершення sync";
  }

  return "Готово до AI-звітів і алертів";
}

function sourceStatusToCoverage(status: DataSourceStatus) {
  const coverage: Record<DataSourceStatus, number> = {
    connected: 0.9,
    stale: 0.66,
    pending: 0.48,
    missing: 0.18,
  };

  return coverage[status];
}

function riskWeight(risk: PortfolioRisk) {
  const weights: Record<PortfolioRisk, number> = {
    high: 1,
    medium: 2,
    low: 3,
  };

  return weights[risk];
}

function clampCoverage(value: number) {
  return Math.max(0.1, Math.min(0.98, value));
}
