import { ArrowUpRight, ListChecks, TrendingUp, TriangleAlert, WalletCards } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import type { AlertSignal, AssistantResponse, DemoScenario, OwnerAction } from "@/types";

type OwnerReportBriefProps = {
  response: AssistantResponse;
};

export function OwnerReportBrief({ response }: OwnerReportBriefProps) {
  const moneySignals = getMoneySignals(response.alertSignals);
  const growthText = getGrowthOpportunity(response);
  const guestRisk = getGuestRisk(response);
  const compactActions = response.nextActions.slice(0, 3);

  return (
    <section className="grid gap-3 lg:grid-cols-2">
      <BriefCard
        icon={WalletCards}
        kicker="управлінський фокус"
        title="Де ми втрачаємо гроші"
      >
        <div className="space-y-2">
          {moneySignals.map((signal) => (
            <SignalLine key={signal.id} signal={signal} />
          ))}
        </div>
      </BriefCard>

      <BriefCard
        icon={TrendingUp}
        kicker="одна найшвидша дія"
        title="Найшвидша точка росту"
      >
        <p className="text-[13px] font-medium leading-5 text-foreground">{growthText.title}</p>
        <p className="mt-1 text-[12px] leading-5 text-muted-foreground">{growthText.detail}</p>
        <div className="mt-3 rounded-md bg-[#fbf9ff] px-3 py-2 text-[12px] leading-5 text-muted-foreground">
          <span className="font-medium text-foreground">Що протестувати: </span>
          {growthText.action}
        </div>
      </BriefCard>

      <BriefCard
        icon={TriangleAlert}
        kicker="лояльність і повторні візити"
        title="Ризик втрати гостей"
      >
        <p className="text-[12px] leading-5 text-muted-foreground">
          <span className="font-medium text-foreground">Сегмент: </span>
          {guestRisk.segment}
        </p>
        <p className="mt-1 text-[12px] leading-5 text-muted-foreground">
          <span className="font-medium text-foreground">Чому важливо: </span>
          {guestRisk.why}
        </p>
        <p className="mt-1 text-[12px] leading-5 text-muted-foreground">
          <span className="font-medium text-foreground">Тест: </span>
          {guestRisk.action}
        </p>
      </BriefCard>

      <BriefCard
        icon={ListChecks}
        kicker="операційний чеклист"
        title="Що зробити цього тижня"
      >
        <ol className="space-y-2">
          {compactActions.map((action, index) => (
            <CompactAction action={action} index={index} key={action.task} />
          ))}
        </ol>
      </BriefCard>
    </section>
  );
}

type BriefCardProps = {
  children: ReactNode;
  icon: LucideIcon;
  kicker: string;
  title: string;
};

function BriefCard({ children, icon: Icon, kicker, title }: BriefCardProps) {
  return (
    <article className="rounded-lg border border-[#e5e5ec] bg-white p-4">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f5f1ff] text-primary">
            <Icon className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-[13px] font-semibold leading-5 text-foreground">{title}</h3>
            <p className="text-[11px] leading-4 text-muted-foreground">{kicker}</p>
          </div>
        </div>
        <ArrowUpRight className="h-4 w-4 shrink-0 text-primary" />
      </div>
      {children}
    </article>
  );
}

function SignalLine({ signal }: { signal: AlertSignal }) {
  return (
    <div className="rounded-md border border-[#eeeef4] bg-[#fafafd] px-3 py-2">
      <div className="mb-1 flex items-center justify-between gap-2">
        <p className="text-[12px] font-semibold leading-5 text-foreground">{signal.title}</p>
        <span className={getSeverityBadgeClass(signal.severity)}>{getSeverityLabel(signal.severity)}</span>
      </div>
      <p className="text-[12px] leading-5 text-muted-foreground">{signal.explanation}</p>
    </div>
  );
}

function CompactAction({ action, index }: { action: OwnerAction; index: number }) {
  return (
    <li className="rounded-md bg-[#fafafd] px-3 py-2 text-[12px] leading-5 text-muted-foreground">
      <div className="flex gap-2">
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-white">
          {index + 1}
        </span>
        <span className="font-medium text-foreground">{action.task}</span>
      </div>
      <p className="mt-1 pl-7">
        <span className="font-medium text-foreground">Навіщо: </span>
        {action.whyNow}
      </p>
      <p className="pl-7">
        <span className="font-medium text-foreground">Ефект: </span>
        {action.expectedEffect}
      </p>
    </li>
  );
}

function getMoneySignals(alerts: AlertSignal[]) {
  const preferredIds = [
    "weak-hours",
    "low-margin-item",
    "average-check-gap",
    "returning-guests-risk",
    "low-tip-rate",
    "top-item-concentration",
  ];
  const preferred = preferredIds
    .map((id) => alerts.find((alert) => alert.id === id))
    .filter((alert): alert is AlertSignal => Boolean(alert));

  return preferred.length ? preferred.slice(0, 3) : alerts.slice(0, 3);
}

function getGrowthOpportunity(response: AssistantResponse) {
  if (response.weeklyDigest?.growthOpportunity) {
    return {
      title: "Найшвидша точка росту з дайджесту",
      detail: response.weeklyDigest.growthOpportunity,
      action: response.nextActions[0]?.task ?? "обрати одну дію з чеклиста і перевірити результат у наступному періоді.",
    };
  }

  const scenarioText: Record<DemoScenario, { title: string; detail: string; action: string }> = {
    revenue: {
      title: "Повернути виручку через слабкі години",
      detail: "У звіті вже видно день або слот, де оборот нижчий за потенціал.",
      action: "перевірити слабкі години і запустити точкову пропозицію без знижки на весь день.",
    },
    "average-check": {
      title: "Підняти середній чек через короткий upsell",
      detail: "Розрив між сильними й слабкими днями показує, що сценарій продажу працює нерівномірно.",
      action: "додати просту рекомендацію напою, десерту або сету до основної страви.",
    },
    "repeat-guests": {
      title: "Повернути гостей у слабший день",
      detail: "Повторні гості вже є в потоці, тому їх легше активувати, ніж купувати новий трафік.",
      action: "запустити пропозицію для повторного візиту саме у недозавантажений слот.",
    },
    "top-items": {
      title: "Зібрати сет навколо топової позиції",
      detail: "Топ страва вже має попит, тому її можна використовувати як якір для середнього чека.",
      action: "звʼязати хіт меню з позицією вищої маржі або напоєм.",
    },
    "underloaded-hours": {
      title: "Добрати трафік у слабкий слот",
      detail: "Недозавантажені години є найшвидшою операційною зоною росту.",
      action: "протестувати коротке промо у конкретну годину, а не широку акцію.",
    },
    "waiter-ranking": {
      title: "Повторити сценарій продажу лідера",
      detail: "Різниця в результатах команди означає, що сильний сценарій уже існує всередині закладу.",
      action: "провести короткий coaching і перенести best practice на зміну.",
    },
    "weekly-digest": {
      title: "Сфокусувати команду на одній зоні росту",
      detail: "Дайджест уже зібрав найважливіші сигнали за період.",
      action: "обрати одну дію з чеклиста і перевірити результат у наступному періоді.",
    },
    "shift-changes": {
      title: "Почати день із короткого зрізу зміни",
      detail: "Останній зріз показує, що змінилось у грошах, гостях і чеку без повного dashboard.",
      action: "передати керуючому одну зміну, один ризик і одну дію на сьогодні.",
    },
  };

  return scenarioText[response.scenario];
}

function getGuestRisk(response: AssistantResponse) {
  const returningRisk = response.alertSignals.find((alert) => alert.id === "returning-guests-risk");

  if (returningRisk) {
    return {
      segment: "повторні гості у слабші дні",
      why: returningRisk.whyItMatters,
      action: returningRisk.suggestedAction,
    };
  }

  return {
    segment: "нові гості, які ще не сформували повторний візит",
    why: "Якщо не створити причину повернутися, наступний візит доведеться купувати через новий трафік.",
    action: "перевірити сценарій “Повторні гості” і протестувати пропозицію для другого візиту.",
  };
}

function getSeverityLabel(severity: AlertSignal["severity"]) {
  const labels: Record<AlertSignal["severity"], string> = {
    high: "високий",
    medium: "середній",
    low: "низький",
  };

  return labels[severity];
}

function getSeverityBadgeClass(severity: AlertSignal["severity"]) {
  const classes: Record<AlertSignal["severity"], string> = {
    high: "rounded-full bg-[#fff1f2] px-2 py-0.5 text-[10px] font-medium text-[#be123c]",
    medium: "rounded-full bg-[#fff7ed] px-2 py-0.5 text-[10px] font-medium text-[#c2410c]",
    low: "rounded-full bg-[#eefcf6] px-2 py-0.5 text-[10px] font-medium text-[#047857]",
  };

  return classes[severity];
}
