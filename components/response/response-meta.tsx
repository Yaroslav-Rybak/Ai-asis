import type { AssistantResponse } from "@/types";

type ResponseMetaProps = {
  response: AssistantResponse;
};

export function ResponseMeta({ response }: ResponseMetaProps) {
  const items = [
    {
      label: "Контекст періоду",
      value: response.periodContext,
      icon: "📅",
    },
    {
      label: "Оновлення даних",
      value: response.dataFreshness,
      icon: "🗂️",
    },
    {
      label: "Покриття",
      value: response.coverage,
      icon: "📊",
    },
    {
      label: "База порівняння",
      value: response.comparisonBasis,
      icon: "↔️",
    },
    {
      label: "Нормалізація",
      value: response.normalizedContext,
      icon: "🧾",
    },
  ];

  return (
    <div>
      <h3 className="mb-2 text-[12px] font-semibold uppercase leading-4 text-muted-foreground">
        Контекст
      </h3>
      <div className="grid gap-2.5 md:grid-cols-2 xl:grid-cols-5">
        {items.map((item) => (
          <div className="rounded-lg border border-[#e6e6ee] bg-[#fafafd] p-3" key={item.label}>
            <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
              <span className="text-[13px] leading-none" aria-hidden="true">
                {item.icon}
              </span>
              {item.label}
            </div>
            <p className="text-[12px] leading-5 text-foreground">{item.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
