"use client";

import {
  Bell,
  Bot,
  Building2,
  ChefHat,
  ChevronDown,
  Clock3,
  ClipboardList,
  FileBarChart2,
  FileScan,
  LayoutDashboard,
  LogOut,
  Settings,
  UserRoundCog,
  UsersRound,
} from "lucide-react";
import { PixelHeart } from "@/components/assistant/pixel-heart";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { AppSection, DemoUser, Venue, VenueId } from "@/types";

type SidebarProps = {
  activeSection: AppSection;
  currentUser: DemoUser;
  venues: Venue[];
  selectedVenueId: VenueId;
  presentationMode: boolean;
  onLogout: () => void;
  onSectionChange: (section: AppSection) => void;
  onTogglePresentationMode: () => void;
  onVenueChange: (venueId: VenueId) => void;
};

const navItems = [
  { id: "assistant", label: "AI асистент", icon: Bot },
  { id: "overview", label: "Огляд закладу", icon: LayoutDashboard },
  { id: "actions", label: "Центр дій", icon: ClipboardList },
  { id: "owner-report", label: "Звіт власника", icon: FileBarChart2 },
  { id: "documents", label: "AI-документи", icon: FileScan, beta: true },
  { id: "guests", label: "Гості", icon: UsersRound },
  { id: "menu", label: "Меню", icon: ChefHat },
  { id: "team", label: "Команда", icon: UserRoundCog },
  { id: "traffic", label: "Трафік і години", icon: Clock3 },
  { id: "alerts", label: "Алерти", icon: Bell },
  { id: "settings", label: "Налаштування", icon: Settings },
] satisfies Array<{
  id: AppSection;
  label: string;
  icon: typeof Bot;
  beta?: boolean;
}>;

export function Sidebar({
  activeSection,
  currentUser,
  presentationMode,
  venues,
  selectedVenueId,
  onLogout,
  onSectionChange,
  onTogglePresentationMode,
  onVenueChange,
}: SidebarProps) {
  const selectedVenue = venues.find((venue) => venue.id === selectedVenueId);

  return (
    <aside className="group hidden w-[64px] shrink-0 overflow-hidden border-r border-[#e4e4eb] bg-[#f8f8fb] px-2.5 py-4 transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:w-[226px] lg:flex lg:flex-col">
      <div className="mb-4 px-1.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#f3d4e5] bg-white">
            <PixelHeart size="sm" />
          </div>
          <div className="min-w-[150px] opacity-0 transition-opacity delay-75 duration-300 group-hover:opacity-100">
            <p className="truncate text-[13px] font-semibold leading-5">Expirenza by mono</p>
            <p className="text-[11px] font-medium leading-4 text-muted-foreground">AI crm</p>
          </div>
        </div>
      </div>

      <div className="mb-3 rounded-lg border border-[#e4e4ec] bg-white px-2.5 py-2">
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground group-hover:mb-2">
          <Building2 className="h-3.5 w-3.5 shrink-0" />
          <span className="min-w-[120px] opacity-0 transition-opacity delay-75 duration-300 group-hover:opacity-100">
            Заклад
          </span>
        </div>
        <div className="relative hidden group-hover:block">
          <Select
            aria-label="Виберіть заклад"
            className="appearance-none bg-white pr-7"
            onChange={(event) => onVenueChange(event.target.value as VenueId)}
            value={selectedVenueId}
          >
            {venues.map((venue) => (
              <option key={venue.id} value={venue.id}>
                {venue.name}
              </option>
            ))}
          </Select>
          <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        </div>
        {selectedVenue ? (
          <p className="mt-1.5 hidden truncate text-[11px] leading-4 text-muted-foreground group-hover:block">
            {selectedVenue.city} · {selectedVenue.format}
          </p>
        ) : null}
      </div>

      <nav className="space-y-0.5">
        {navItems.map((item) => {
          const active = activeSection === item.id;

          return (
            <button
              className={cn(
                "flex h-8 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[13px] font-medium text-muted-foreground transition-colors hover:bg-white hover:text-foreground",
                active && "bg-[#f0ecff] text-primary",
              )}
              key={item.id}
              onClick={() => onSectionChange(item.id)}
              type="button"
            >
              <span
                className={cn(
                  "flex h-6 w-6 items-center justify-center rounded-md",
                  active ? "bg-white text-primary" : "text-muted-foreground",
                )}
              >
                <item.icon className="h-3.5 w-3.5" />
              </span>
              <span className="min-w-[120px] flex-1 truncate opacity-0 transition-opacity delay-75 duration-300 group-hover:opacity-100">
                {item.label}
              </span>
              {item.beta ? (
                <span className="rounded-full bg-[#f2edff] px-1.5 py-0.5 text-[9px] font-semibold uppercase leading-3 text-primary opacity-0 transition-opacity delay-75 duration-300 group-hover:opacity-100">
                  Beta
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-[#e6e6ee] px-1.5 pt-3 opacity-0 transition-opacity delay-75 duration-300 group-hover:opacity-100">
        <button
          className={cn(
            "mb-3 flex h-8 w-full items-center justify-between rounded-md border px-2 text-left text-[12px] transition-colors",
            presentationMode
              ? "border-[#ded8ef] bg-[#f7f3ff] text-primary"
              : "border-[#e8e8ef] bg-white text-muted-foreground hover:text-foreground",
          )}
          onClick={onTogglePresentationMode}
          type="button"
        >
          <span>Режим презентації</span>
          <span
            className={cn(
              "h-4 w-7 rounded-full p-0.5 transition-colors",
              presentationMode ? "bg-primary" : "bg-[#e1e1e8]",
            )}
          >
            <span
              className={cn(
                "block h-3 w-3 rounded-full bg-white transition-transform",
                presentationMode && "translate-x-3",
              )}
            />
          </span>
        </button>
        <p className="truncate text-[12px] font-medium text-foreground">{currentUser.name}</p>
        <p className="mt-0.5 text-[11px] uppercase leading-4 text-muted-foreground">{currentUser.role}</p>
        <button
          className="mt-2 flex h-8 w-full items-center gap-2 rounded-md px-2 text-left text-[12px] text-muted-foreground transition-colors hover:bg-white hover:text-foreground"
          onClick={onLogout}
          type="button"
        >
          <LogOut className="h-3.5 w-3.5" />
          Вийти
        </button>
      </div>
    </aside>
  );
}
