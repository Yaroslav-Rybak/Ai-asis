# Expirenza by mono AI crm — API contracts draft

Це демо-контракт для майбутнього backend/data layer. Frontend не має читати production-таблиці напряму: він працює через нормалізований API з `venue_id`, ролями й статусами джерел даних.

## Auth

```http
GET /api/me
```

```json
{
  "id": "user_123",
  "name": "Ярослав Чорнобривий",
  "email": "owner@example.com",
  "role": "owner",
  "venue_ids": ["snickers-rest", "urban-garden"]
}
```

## Доступні заклади

```http
GET /api/venues
```

Повертає тільки заклади, доступні поточному користувачу.

```json
[
  {
    "id": "snickers-rest",
    "name": "Snickers Rest",
    "city": "Київ",
    "format": "міський casual dining",
    "currency": "UAH"
  }
]
```

## Портфель закладів / admin console

```http
GET /api/portfolio/venues?status=needs_action&limit=50
```

Повертає агрегований операційний список для 3000+ закладів: статус AI workspace, якість джерел даних, ризик, останній sync і наступну рекомендовану дію.

```json
{
  "summary": {
    "total": 3184,
    "ready": 1940,
    "needs_action": 711,
    "syncing": 184,
    "not_connected": 349,
    "average_health": 0.78,
    "ready_for_two_click": 126
  },
  "venues": [
    {
      "venue_id": "venue_0042",
      "name": "Urban 42",
      "city": "Київ",
      "status": "needs_action",
      "workspace_id": "aiw_0042",
      "data_health": 0.64,
      "risk": "high",
      "last_sync": "2 год тому",
      "recommended_action": "Підтвердити доступ до POS / Syrve"
    }
  ]
}
```

```http
POST /api/portfolio/batch-onboarding
```

Запускає пакетне підключення закладів, які вже мають валідний identity mapping і достатнє QR-покриття.

```json
{
  "venue_ids": ["venue_0042", "venue_0043"],
  "mode": "create_workspace_and_sync"
}
```

```json
{
  "batch_id": "batch_2026_06_24_001",
  "status": "running",
  "queued": 126,
  "created_workspaces": 0,
  "failed": 0
}
```

## Provisioning / підключення AI crm

```http
POST /api/venues/:venue_id/ai-workspace
```

```json
{
  "workspace_id": "aiw_snickers_rest_001",
  "status": "enabled",
  "provisioned_at": "2026-06-18T09:20:00+03:00"
}
```

## Статус джерел даних

```http
GET /api/venues/:venue_id/data-sources
```

```json
[
  {
    "id": "qr",
    "name": "QR-оплати",
    "status": "connected",
    "coverage": 0.92,
    "last_sync": "2026-06-24T12:10:00+03:00",
    "action": "Дані надходять стабільно"
  },
  {
    "id": "pos",
    "name": "POS / Syrve",
    "status": "pending",
    "coverage": 0.54,
    "last_sync": null,
    "action": "Дозволити передачу даних із POS"
  }
]
```

## Analytics summary

```http
GET /api/venues/:venue_id/analytics/summary?period=30d
```

```json
{
  "venue_id": "snickers-rest",
  "period": "30d",
  "revenue": 2824000,
  "orders": 5520,
  "guests": 7060,
  "average_check": 512,
  "repeat_guest_rate": 0.34,
  "data_freshness": "2026-06-22",
  "coverage": "Денні записи, меню, команда, погодинні дані"
}
```

## Scenario response

```http
GET /api/venues/:venue_id/assistant/scenarios/:scenario?period=30d
```

Повертає структуровану відповідь: direct answer, chart rows, table rows, insights, recommendations, owner actions.

## Alerts

```http
GET /api/venues/:venue_id/alerts?period=30d
```

```json
[
  {
    "id": "weak-hours",
    "title": "Слабкі години по трафіку",
    "severity": "high",
    "explanation": "15:00, 16:00 нижче порогу навантаження",
    "why_it_matters": "Слабкі слоти зменшують денний оборот",
    "suggested_action": "Запустити точкову пропозицію"
  }
]
```

## Action center

```http
GET /api/venues/:venue_id/actions?period=30d
```

Повертає пріоритетні задачі, які backend формує з алертів, якості даних, меню, гостей, трафіку та команди.

```json
[
  {
    "id": "weak-hours",
    "title": "Підсилити слабкі години без знижки на весь день",
    "priority": "high",
    "status": "new",
    "owner": "manager",
    "source": "traffic",
    "due_at": "2026-06-28",
    "why": "15:00 має найнижче навантаження за обраний період",
    "expected_effect": "Повернути частину денного обороту",
    "suggested_action": "Запустити коротку пропозицію у слабкий слот"
  }
]
```

```http
PATCH /api/venues/:venue_id/actions/:action_id
```

```json
{
  "status": "in_progress",
  "assignee_id": "user_123"
}
```

## Owner weekly report

```http
GET /api/venues/:venue_id/reports/owner-weekly?period=30d
```

Повертає готовий management brief для власника: головні цифри, що спрацювало, що просіло, ризики, 3 дії та короткий share summary.

```json
{
  "venue_id": "snickers-rest",
  "period": "30d",
  "summary": "Оборот стабільний, але слабкі години і повторні гості потребують уваги.",
  "metrics": {
    "revenue": 2824000,
    "average_check": 512,
    "repeat_guest_rate": 0.34,
    "alerts_count": 4
  },
  "worked_well": ["Топові позиції меню тримають оборот"],
  "main_problem": "Слабкі години після обіду",
  "next_actions": ["Підсилити слот 15:00-17:00"],
  "share_summary": "Короткий текст для керуючого або команди"
}
```

## Identity mapping

У production потрібна таблиця відповідності:

```txt
venue_identity_map
- internal_venue_id
- mono_merchant_id
- qr_location_id
- syrve_id
- poster_id
- legal_entity_id
```

Це головний захист від змішування даних між 3000+ закладами.
