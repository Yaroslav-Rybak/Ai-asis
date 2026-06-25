import { BarChart3, MessageSquare, Plus, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ChatHistoryItem, Venue } from "@/types";

type ChatHistoryProps = {
  activeHistoryId: string | null;
  items: ChatHistoryItem[];
  onClearHistory: () => void;
  onNewChat: () => void;
  onSelectItem: (item: ChatHistoryItem) => void;
  venue: Venue;
};

export function ChatHistory({
  activeHistoryId,
  items,
  onClearHistory,
  onNewChat,
  onSelectItem,
  venue,
}: ChatHistoryProps) {
  return (
    <aside className="hidden w-[252px] shrink-0 border-r border-[#e4e4eb] bg-[#f3f3f7] px-3 py-4 xl:block">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-[14px] font-semibold leading-5">Історія чатів</h2>
          <p className="truncate text-[12px] leading-4 text-muted-foreground">{venue.name}</p>
        </div>
        <Button
          aria-label="Новий чат"
          className="h-7 w-7 rounded-md bg-white"
          onClick={onNewChat}
          size="icon"
          variant="outline"
        >
          <Plus className="h-3.5 w-3.5" />
        </Button>
      </div>

      <button
        aria-label="Пошук по історії буде доступний після підключення бекенду"
        className="mb-3 flex h-8 w-full cursor-not-allowed items-center gap-2 rounded-lg border border-[#dddde7] bg-white px-2.5 text-left text-[12px] text-muted-foreground opacity-80"
        disabled
        type="button"
      >
        <Search className="h-3.5 w-3.5" />
        <span className="truncate">Пошук по історії · скоро</span>
      </button>

      <div className="mb-2 flex items-center justify-between px-1 text-[11px] text-muted-foreground">
        <span>Останні</span>
        <button className="flex items-center gap-1 hover:text-foreground" onClick={onClearHistory} type="button">
          <Trash2 className="h-3 w-3" />
          Очистити
        </button>
      </div>

      <div className="space-y-1">
        {items.length ? items.map((item) => (
          <button
            className={cnHistoryItem(item.id === activeHistoryId)}
            key={item.id}
            onClick={() => onSelectItem(item)}
            type="button"
          >
            {item.scenario === "weekly-digest" ? (
              <BarChart3 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
            ) : (
              <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            )}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-medium leading-5">{item.title}</span>
              <span className="block truncate text-[12px] leading-4 text-muted-foreground">
                {item.subtitle}
              </span>
            </span>
          </button>
        )) : (
          <div className="rounded-lg border border-dashed border-[#d8d8e4] bg-[#fafafd] px-3 py-4 text-[12px] leading-5 text-muted-foreground">
            Історія порожня. Почніть із готової картки або напишіть запит внизу.
          </div>
        )}
      </div>

      <div className="mt-4 rounded-lg border border-dashed border-[#d8d8e4] bg-[#fafafd] px-3 py-3 text-[12px] leading-5 text-muted-foreground">
        Збережені діалоги та фільтри зʼявляться після підключення бекенду.
      </div>
    </aside>
  );
}

function cnHistoryItem(active: boolean) {
  return cn(
    "flex w-full gap-2 rounded-lg px-2.5 py-2 text-left transition-colors",
    active ? "bg-white ring-1 ring-[#dcd6ef]" : "hover:bg-white",
  );
}
