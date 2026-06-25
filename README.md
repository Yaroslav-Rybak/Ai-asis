# AI асистент аналітики ресторану

Демо продукт на Next.js, TypeScript, Tailwind CSS, shadcn/ui-style компонентах і Recharts для ресторанної аналітики.

## Що вже є в першому milestone

- layout shell з лівим меню
- перемикач закладів для Snickers Rest і Urban Garden
- колонка історії чатів
- header AI асистента
- welcome-стан асистента
- prompt cards українською
- демо-дані без бекенду та інтеграцій
- deterministic analytics utils для базових метрик
- перший мінімальний Recharts графік

## Локальний запуск

```bash
npm install
npm run dev
```

Після запуску відкрийте:

```text
http://localhost:3000
```

## Структура

```text
app/
components/
data/
lib/
types/
```

Усі дані зараз знаходяться в `data/demo-data.ts`, а базові розрахунки - у `lib/analytics.ts`.
