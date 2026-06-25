export type VenueId = "snickers-rest" | "urban-garden";

export type AppSection =
  | "assistant"
  | "overview"
  | "actions"
  | "owner-report"
  | "documents"
  | "connections"
  | "guests"
  | "menu"
  | "team"
  | "traffic"
  | "alerts"
  | "settings";

export type PeriodId = "7d" | "30d" | "current-month" | "previous-month" | "90d";

export type PeriodOption = {
  id: PeriodId;
  label: string;
  shortLabel: string;
};

export type PeriodContext = {
  id: PeriodId;
  label: string;
  startDate: string;
  endDate: string;
  dayCount: number;
  comparisonLabel: string;
  comparisonStartDate: string;
  comparisonEndDate: string;
};

export type DemoScenario =
  | "revenue"
  | "average-check"
  | "repeat-guests"
  | "top-items"
  | "underloaded-hours"
  | "waiter-ranking"
  | "weekly-digest"
  | "shift-changes";

export type Venue = {
  id: VenueId;
  name: string;
  city: string;
  format: string;
  currency: "UAH";
};

export type UserRole = "owner" | "manager" | "accountant" | "staff" | "admin";

export type DemoUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  venueIds: VenueId[];
};

export type DataSourceKind = "qr" | "pos" | "reviews" | "menu" | "staff" | "documents";

export type DataSourceStatus = "connected" | "pending" | "stale" | "missing";

export type VenueDataSource = {
  id: DataSourceKind;
  name: string;
  status: DataSourceStatus;
  coverage: number;
  lastSync: string;
  action: string;
};

export type VenueConnectionProfile = {
  venueId: VenueId;
  enabled: boolean;
  workspaceId: string;
  provisionedAt: string;
  sources: VenueDataSource[];
};

export type DailyMetric = {
  date: string;
  revenue: number;
  orders: number;
  guests: number;
  repeatGuests: number;
};

export type HourlyMetric = {
  hour: number;
  revenue: number;
  orders: number;
  guests: number;
};

export type MenuItemMetric = {
  id: string;
  name: string;
  category: string;
  quantity: number;
  revenue: number;
  margin: number;
};

export type WaiterMetric = {
  id: string;
  name: string;
  tables: number;
  revenue: number;
  averageCheck: number;
  tips: number;
};

export type VenueAnalyticsData = {
  venue: Venue;
  daily: DailyMetric[];
  hourly: HourlyMetric[];
  menuItems: MenuItemMetric[];
  waiters: WaiterMetric[];
  comparisonDaily?: DailyMetric[];
  period?: PeriodContext;
};

export type AnalyticsSummary = {
  revenue: number;
  orders: number;
  guests: number;
  averageCheck: number;
  repeatGuestRate: number;
  topItemName: string;
  underloadedHours: number[];
  averageDailyRevenue: number;
  revenueChange: number | null;
  period?: PeriodContext;
};

export type PromptCard = {
  id: DemoScenario;
  title: string;
  description: string;
  question: string;
};

export type ChatHistoryItem = {
  id: string;
  scenario?: DemoScenario;
  fallbackQuery?: string;
  periodId?: PeriodId;
  title: string;
  subtitle: string;
};

export type ResponseChart = {
  scenario: DemoScenario;
  data: Record<string, string | number>[];
};

export type ResponseTable = {
  title: string;
  columns: string[];
  rows: string[][];
};

export type AlertSeverity = "high" | "medium" | "low";

export type AlertSignal = {
  id: string;
  title: string;
  explanation: string;
  whyItMatters: string;
  severity: AlertSeverity;
  priority: number;
  suggestedAction: string;
};

export type OwnerAction = {
  task: string;
  whyNow: string;
  expectedEffect: string;
  owner: string;
};

export type WeeklyDigestSummary = {
  summary: string;
  workedWell: string[];
  mainProblem: string;
  growthOpportunity: string;
  nextWeekActions: string[];
  risks: string[];
};

export type AssistantResponse = {
  scenario: DemoScenario;
  title: string;
  question: string;
  directAnswer: string;
  periodContext: string;
  selectedPeriod: string;
  comparisonBasis: string;
  normalizedContext: string;
  dataFreshness: string;
  coverage: string;
  chart: ResponseChart;
  table: ResponseTable;
  alertSignals: AlertSignal[];
  weeklyDigest?: WeeklyDigestSummary;
  keyInsights: string[];
  recommendations: string[];
  nextActions: OwnerAction[];
};
