import type { DemoUser, VenueConnectionProfile, VenueId } from "@/types";

export const demoUsers: DemoUser[] = [
  {
    id: "user-owner",
    name: "Ярослав Чорнобривий",
    email: "owner@expirenza.demo",
    role: "owner",
    venueIds: ["snickers-rest", "urban-garden"],
  },
  {
    id: "user-manager",
    name: "Олена Керуюча",
    email: "manager@expirenza.demo",
    role: "manager",
    venueIds: ["snickers-rest"],
  },
  {
    id: "user-admin",
    name: "Expirenza Admin",
    email: "admin@expirenza.demo",
    role: "admin",
    venueIds: ["snickers-rest", "urban-garden"],
  },
];

export const defaultDemoUserId = "user-owner";

export const venueConnectionProfiles: Record<VenueId, VenueConnectionProfile> = {
  "snickers-rest": {
    venueId: "snickers-rest",
    enabled: true,
    workspaceId: "aiw_snickers_rest_001",
    provisionedAt: "2026-06-18T09:20:00+03:00",
    sources: [
      {
        id: "qr",
        name: "QR-оплати",
        status: "connected",
        coverage: 0.92,
        lastSync: "12 хв тому",
        action: "Дані надходять стабільно",
      },
      {
        id: "pos",
        name: "POS / Syrve",
        status: "pending",
        coverage: 0.54,
        lastSync: "очікує дозволу",
        action: "Дозволити передачу даних із POS",
      },
      {
        id: "reviews",
        name: "Відгуки",
        status: "connected",
        coverage: 0.78,
        lastSync: "18 хв тому",
        action: "Підключено до сигналів сервісу",
      },
      {
        id: "menu",
        name: "Меню",
        status: "connected",
        coverage: 0.88,
        lastSync: "24 хв тому",
        action: "Меню готове для аналітики",
      },
      {
        id: "staff",
        name: "Команда",
        status: "stale",
        coverage: 0.66,
        lastSync: "2 дні тому",
        action: "Оновити список офіціантів",
      },
      {
        id: "documents",
        name: "AI-документи",
        status: "connected",
        coverage: 0.61,
        lastSync: "1 год тому",
        action: "Розпізнавання працює в demo mode",
      },
    ],
  },
  "urban-garden": {
    venueId: "urban-garden",
    enabled: true,
    workspaceId: "aiw_urban_garden_002",
    provisionedAt: "2026-06-19T14:40:00+03:00",
    sources: [
      {
        id: "qr",
        name: "QR-оплати",
        status: "connected",
        coverage: 0.86,
        lastSync: "9 хв тому",
        action: "Дані надходять стабільно",
      },
      {
        id: "pos",
        name: "POS / Syrve",
        status: "missing",
        coverage: 0.22,
        lastSync: "не підключено",
        action: "Підключити POS для глибшої аналітики",
      },
      {
        id: "reviews",
        name: "Відгуки",
        status: "connected",
        coverage: 0.74,
        lastSync: "21 хв тому",
        action: "Підключено до сигналів сервісу",
      },
      {
        id: "menu",
        name: "Меню",
        status: "stale",
        coverage: 0.69,
        lastSync: "1 день тому",
        action: "Оновити категорії меню",
      },
      {
        id: "staff",
        name: "Команда",
        status: "connected",
        coverage: 0.81,
        lastSync: "36 хв тому",
        action: "Командні метрики готові",
      },
      {
        id: "documents",
        name: "AI-документи",
        status: "pending",
        coverage: 0.44,
        lastSync: "очікує першого файлу",
        action: "Завантажити першу накладну",
      },
    ],
  },
};

export function getAccessibleVenueIds(user: DemoUser) {
  return user.venueIds;
}
