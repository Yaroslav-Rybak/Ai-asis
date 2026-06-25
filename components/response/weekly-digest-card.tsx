import { BarChart3, CheckCircle2, ListChecks, TriangleAlert } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { AssistantResponse } from "@/types";

type WeeklyDigestCardProps = {
  response: AssistantResponse;
};

export function WeeklyDigestCard({ response }: WeeklyDigestCardProps) {
  const digest = response.weeklyDigest;

  if (!digest) {
    return (
      <section className="rounded-lg border border-[#ded8ef] bg-[#fbf9ff] p-4">
        <DigestHeader subtitle="Стислий контекст відповіді" title="Картка тижня" />
        <p className="text-[12px] leading-5 text-muted-foreground">{response.directAnswer}</p>
      </section>
    );
  }

  return (
    <section className="rounded-lg border border-[#ded8ef] bg-[#fbf9ff] p-4">
      <DigestHeader subtitle="Менеджерський підсумок на понеділок" title="Щотижневий дайджест" />
      <p className="mb-3 text-[12px] leading-5 text-muted-foreground">{digest.summary}</p>

      <DigestList icon={CheckCircle2} items={digest.workedWell} title="Що спрацювало добре" />
      <div className="my-3 rounded-md bg-white px-3 py-2">
        <div className="mb-1 flex items-center gap-1.5 text-[12px] font-semibold text-foreground">
          <TriangleAlert className="h-3.5 w-3.5 text-[#c2410c]" />
          Головна проблема періоду
        </div>
        <p className="text-[12px] leading-5 text-muted-foreground">{digest.mainProblem}</p>
      </div>
      <div className="mb-3 rounded-md bg-white px-3 py-2">
        <div className="mb-1 flex items-center gap-1.5 text-[12px] font-semibold text-foreground">
          <BarChart3 className="h-3.5 w-3.5 text-primary" />
          Де є ріст
        </div>
        <p className="text-[12px] leading-5 text-muted-foreground">{digest.growthOpportunity}</p>
      </div>
      <DigestList icon={ListChecks} items={digest.nextWeekActions} title="3 дії на наступний період" />
      <div className="mt-3 flex flex-wrap gap-1.5">
        {digest.risks.map((risk) => (
          <span
            className="rounded-full border border-[#e4dff3] bg-white px-2 py-1 text-[11px] text-muted-foreground"
            key={risk}
          >
            {risk}
          </span>
        ))}
      </div>
    </section>
  );
}

function DigestHeader({ subtitle, title }: { subtitle: string; title: string }) {
  return (
    <div className="mb-3 flex items-center gap-2">
      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-primary ring-1 ring-[#e6ddfb]">
        <BarChart3 className="h-3.5 w-3.5" />
      </span>
      <div>
        <h3 className="text-[13px] font-semibold leading-5">{title}</h3>
        <p className="text-[12px] leading-4 text-muted-foreground">{subtitle}</p>
      </div>
    </div>
  );
}

type DigestListProps = {
  icon: LucideIcon;
  items: string[];
  title: string;
};

function DigestList({ icon: Icon, items, title }: DigestListProps) {
  return (
    <div className="rounded-md bg-white px-3 py-2">
      <div className="mb-1.5 flex items-center gap-1.5 text-[12px] font-semibold text-foreground">
        <Icon className="h-3.5 w-3.5 text-primary" />
        {title}
      </div>
      <ul className="space-y-1">
        {items.map((item) => (
          <li className="text-[12px] leading-5 text-muted-foreground" key={item}>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
