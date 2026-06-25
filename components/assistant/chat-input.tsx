"use client";

import { useState } from "react";
import { Mic, Send } from "lucide-react";
import { PixelHeart } from "@/components/assistant/pixel-heart";
import { Button } from "@/components/ui/button";

type ChatInputProps = {
  onSubmit: (query: string) => void;
};

export function ChatInput({ onSubmit }: ChatInputProps) {
  const [value, setValue] = useState("");
  const [helperMessage, setHelperMessage] = useState<string | null>(null);

  function submitQuery() {
    const query = value.trim();

    if (!query) {
      setHelperMessage("Напишіть запит або оберіть готову картку вище.");
      return;
    }

    onSubmit(query);
    setValue("");
    setHelperMessage(null);
  }

  return (
    <div className="border-t border-[#e9e7ef] bg-white px-3 py-2 sm:px-5 sm:py-3">
      {helperMessage ? (
        <p className="mx-auto mb-2 max-w-[860px] text-[12px] leading-4 text-muted-foreground">
          {helperMessage}
        </p>
      ) : null}
      <div className="mx-auto flex max-w-[860px] items-center gap-2 rounded-xl border border-[#dedbe8] bg-[#fffefe] px-2.5 py-1.5 shadow-[0_2px_8px_rgba(25,25,40,0.04)] sm:px-3 sm:py-2">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center">
          <PixelHeart size="sm" />
        </span>
        <input
          className="h-9 min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-[#8f8a96] sm:text-[14px]"
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              submitQuery();
            }
          }}
          placeholder="Запитай AI..."
          type="text"
          value={value}
        />
        <button
          aria-label="Голосове введення"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-[#f6f3f8] hover:text-foreground"
          onClick={() => setHelperMessage("Голосове введення зʼявиться після підключення інтеграцій. У демо введіть запит текстом.")}
          type="button"
        >
          <Mic className="h-4 w-4" />
        </button>
        <Button
          aria-label="Надіслати"
          className="h-8 w-8 rounded-lg bg-primary p-0 text-white shadow-none hover:bg-primary/90"
          onClick={submitQuery}
          type="button"
        >
          <Send className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
