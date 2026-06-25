"use client";

import {
  Bell,
  Bot,
  ChefHat,
  ClipboardList,
  FileBarChart2,
  LayoutDashboard,
  Settings,
  UsersRound,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { AppSection } from "@/types";

type MobileNavProps = {
  activeSection: AppSection;
  forceVisible?: boolean;
  onSectionChange: (section: AppSection) => void;
};

const mobileNavItems = [
  { id: "assistant", label: "AI", icon: Bot },
  { id: "overview", label: "Огляд", icon: LayoutDashboard },
  { id: "actions", label: "Дії", icon: ClipboardList },
  { id: "owner-report", label: "Звіт", icon: FileBarChart2 },
  { id: "menu", label: "Меню", icon: ChefHat },
  { id: "guests", label: "Гості", icon: UsersRound },
  { id: "alerts", label: "Алерти", icon: Bell },
  { id: "settings", label: "Налашт.", icon: Settings },
] satisfies Array<{ id: AppSection; label: string; icon: typeof Bot }>;

export function MobileNav({ activeSection, forceVisible = false, onSectionChange }: MobileNavProps) {
  return (
    <nav className={cn("border-t border-[#e7e5ef] bg-white px-2 pb-[max(10px,env(safe-area-inset-bottom))] pt-2", !forceVisible && "lg:hidden")}>
      <div className="flex gap-1 overflow-x-auto">
        {mobileNavItems.map((item) => {
          const active = activeSection === item.id;

          return (
            <button
              className={cn(
                "flex min-w-[58px] flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-[10px] font-medium text-muted-foreground transition-colors",
                active && "bg-[#f2edff] text-primary",
              )}
              key={item.id}
              onClick={() => onSectionChange(item.id)}
              type="button"
            >
              <item.icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
