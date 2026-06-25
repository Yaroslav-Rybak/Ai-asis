"use client";

import { ShieldCheck } from "lucide-react";
import { PixelHeart } from "@/components/assistant/pixel-heart";
import { Button } from "@/components/ui/button";
import { demoData } from "@/data/demo-data";
import type { DemoUser } from "@/types";

type LoginScreenProps = {
  onLogin: (user: DemoUser) => void;
  users: DemoUser[];
};

export function LoginScreen({ onLogin, users }: LoginScreenProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fafafd] px-5 py-8 text-foreground">
      <section className="w-full max-w-[860px] rounded-xl border border-[#e5e5ec] bg-white p-5 shadow-[0_18px_60px_rgba(25,25,40,0.06)]">
        <div className="grid gap-6 md:grid-cols-[0.95fr_1.05fr]">
          <div className="flex flex-col justify-between rounded-lg border border-[#eeeef4] bg-[#fbfbfd] p-5">
            <div>
              <div className="mb-4 flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#f3d4e5] bg-white">
                  <PixelHeart size="sm" />
                </span>
                <div>
                  <p className="text-[14px] font-semibold leading-5">Expirenza by mono</p>
                  <p className="text-[12px] font-medium leading-4 text-muted-foreground">AI crm</p>
                </div>
              </div>
              <h1 className="text-[28px] font-semibold leading-9 tracking-normal">
                Вхід у демо-простір закладів
              </h1>
              <p className="mt-3 text-[14px] leading-6 text-muted-foreground">
                Оберіть роль, щоб побачити, як у майбутньому користувач отримуватиме доступ лише
                до своїх закладів, джерел даних і AI-звітів.
              </p>
            </div>

            <div className="mt-6 rounded-lg bg-white px-3 py-3 text-[12px] leading-5 text-muted-foreground">
              <div className="mb-1 flex items-center gap-2 font-medium text-foreground">
                <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                Multi-tenant demo
              </div>
              Авторизація тут frontend-only. У production цей шар має перевіряти user, role і venue_id.
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {users.map((user) => {
              const venues = demoData
                .filter((item) => user.venueIds.includes(item.venue.id))
                .map((item) => item.venue.name)
                .join(", ");

              return (
                <button
                  className="rounded-lg border border-[#e5e5ec] bg-white p-4 text-left transition-colors hover:border-[#d6cbed] hover:bg-[#fffafd]"
                  key={user.id}
                  onClick={() => onLogin(user)}
                  type="button"
                >
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[14px] font-semibold leading-5 text-foreground">{user.name}</p>
                      <p className="text-[12px] leading-4 text-muted-foreground">{user.email}</p>
                    </div>
                    <span className="rounded-full bg-[#f2edff] px-2 py-1 text-[10px] font-semibold uppercase leading-3 text-primary">
                      {user.role}
                    </span>
                  </div>
                  <p className="text-[12px] leading-5 text-muted-foreground">
                    Доступні заклади: {venues}
                  </p>
                </button>
              );
            })}

            <Button className="mt-1 h-9 rounded-md bg-primary text-white hover:bg-primary/90" onClick={() => onLogin(users[0])} type="button">
              Увійти як власник
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
