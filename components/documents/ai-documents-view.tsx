"use client";

import { useRef, useState } from "react";
import { CheckCircle2, FileCheck2, FileScan, Loader2, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type AiDocumentsViewProps = {
  onBackToAssistant: () => void;
};

type UploadState = "idle" | "drag-over" | "selected" | "processing" | "result";

const demoRows = [
  ["Борошно пшеничне", "25 кг", "1 250 грн"],
  ["Сир моцарела", "8 кг", "2 640 грн"],
  ["Томати пелаті", "12 шт", "1 080 грн"],
  ["Оливкова олія", "6 л", "1 740 грн"],
];

export function AiDocumentsView({ onBackToAssistant }: AiDocumentsViewProps) {
  const [state, setState] = useState<UploadState>("idle");
  const [fileName, setFileName] = useState("");
  const [showStructure, setShowStructure] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const timerRef = useRef<number | null>(null);

  function clearTimer() {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  function runDemoRecognition(nextFileName: string) {
    clearTimer();
    setFileName(nextFileName);
    setShowStructure(false);
    setState("selected");

    timerRef.current = window.setTimeout(() => {
      setState("processing");
      timerRef.current = window.setTimeout(() => {
        setState("result");
      }, 1300);
    }, 650);
  }

  function handleFile(file?: File) {
    if (!file) {
      return;
    }

    runDemoRecognition(file.name);
  }

  function reset() {
    clearTimer();
    setFileName("");
    setShowStructure(false);
    setState("idle");
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  const processing = state === "processing";
  const result = state === "result";
  const selected = state === "selected";
  const dragOver = state === "drag-over";

  return (
    <section className="flex min-w-0 flex-1 flex-col bg-[#fafafd]">
      <header className="border-b border-[#e5e5ec] bg-white">
        <div className="flex h-[56px] items-center justify-between px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f2edff] text-primary">
              <FileScan className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-[16px] font-semibold leading-5">AI-документи</h1>
                <BetaBadge />
              </div>
              <p className="mt-0.5 truncate text-[12px] leading-4 text-muted-foreground">
                Демо-розпізнавання накладних і актів
              </p>
            </div>
          </div>
          <Button
            className="h-8 rounded-md bg-white px-3 text-[13px]"
            onClick={onBackToAssistant}
            type="button"
            variant="outline"
          >
            До AI асистента
          </Button>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-8">
        <div className="mx-auto flex w-full max-w-[920px] flex-col items-center">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="mb-3 flex items-center gap-2">
              <span className="text-[14px] font-semibold leading-5 text-foreground">AI-документи</span>
              <BetaBadge />
            </div>
            <h2 className="text-[30px] font-semibold leading-9 tracking-normal text-foreground">
              Розпізнавання документів
            </h2>
            <p className="mt-3 max-w-[650px] text-[14px] leading-6 text-muted-foreground">
              Завантажте фото або скан акту чи номенклатурної накладної — AI розпізнає і
              структурує дані
            </p>
          </div>

          <button
            className={cn(
              "flex min-h-[310px] w-full flex-col items-center justify-center rounded-2xl border border-dashed border-[#d8d7e2] bg-white px-6 py-10 text-center transition-colors",
              "hover:border-[#cfc2ec] hover:bg-[#fffafd]",
              dragOver && "border-primary bg-[#fbf8ff]",
              (selected || processing || result) && "border-[#dcd6ee] bg-[#fbfbfd]",
            )}
            onClick={() => inputRef.current?.click()}
            onDragLeave={(event) => {
              event.preventDefault();
              if (!fileName) {
                setState("idle");
              }
            }}
            onDragOver={(event) => {
              event.preventDefault();
              if (!processing && !result) {
                setState("drag-over");
              }
            }}
            onDrop={(event) => {
              event.preventDefault();
              handleFile(event.dataTransfer.files[0]);
            }}
            type="button"
          >
            <input
              accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
              className="hidden"
              onChange={(event) => handleFile(event.target.files?.[0])}
              ref={inputRef}
              type="file"
            />

            <DropzoneContent fileName={fileName} state={state} />
          </button>

          {result ? (
            <DemoResult
              fileName={fileName}
              onClear={reset}
              onToggleStructure={() => setShowStructure((value) => !value)}
              showStructure={showStructure}
            />
          ) : null}
        </div>
      </div>
    </section>
  );
}

function DropzoneContent({ fileName, state }: { fileName: string; state: UploadState }) {
  if (state === "processing") {
    return (
      <>
        <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f2edff] text-primary">
          <Loader2 className="h-6 w-6 animate-spin" />
        </span>
        <p className="text-[16px] font-semibold leading-6 text-foreground">AI розпізнає документ</p>
        <p className="mt-1 text-[13px] leading-5 text-muted-foreground">
          Структуруємо реквізити, постачальника, суму та рядки номенклатури
        </p>
      </>
    );
  }

  if (state === "selected") {
    return (
      <>
        <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f2edff] text-primary">
          <FileCheck2 className="h-6 w-6" />
        </span>
        <p className="text-[16px] font-semibold leading-6 text-foreground">Файл додано</p>
        <p className="mt-1 text-[13px] leading-5 text-muted-foreground">{fileName}</p>
      </>
    );
  }

  if (state === "result") {
    return (
      <>
        <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eefcf6] text-[#047857]">
          <CheckCircle2 className="h-6 w-6" />
        </span>
        <p className="text-[16px] font-semibold leading-6 text-foreground">Документ розпізнано</p>
        <p className="mt-1 text-[13px] leading-5 text-muted-foreground">
          Дані готові до перегляду нижче
        </p>
      </>
    );
  }

  return (
    <>
      <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f2edff] text-primary">
        <Upload className="h-6 w-6" />
      </span>
      <p className="text-[16px] font-semibold leading-6 text-foreground">
        Перетягніть файл або натисніть для вибору
      </p>
      <p className="mt-1 text-[13px] leading-5 text-muted-foreground">Фото, скан або PDF документу</p>
      <div className="mt-4 flex flex-wrap justify-center gap-1.5">
        {["JPG", "PNG", "WEBP", "PDF"].map((format) => (
          <span
            className="rounded-full border border-[#e6e6ee] bg-[#fafafd] px-2.5 py-1 text-[11px] font-medium text-muted-foreground"
            key={format}
          >
            {format}
          </span>
        ))}
      </div>
    </>
  );
}

function DemoResult({
  fileName,
  onClear,
  onToggleStructure,
  showStructure,
}: {
  fileName: string;
  onClear: () => void;
  onToggleStructure: () => void;
  showStructure: boolean;
}) {
  return (
    <section className="mt-5 w-full rounded-xl border border-[#e5e5ec] bg-white p-4">
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="text-[14px] font-semibold leading-5 text-foreground">Результат розпізнавання</h3>
          <p className="mt-1 text-[12px] leading-4 text-muted-foreground">
            Демо-структура для файлу: {fileName}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={onToggleStructure} type="button" variant="outline">
            Переглянути структуру
          </Button>
          <Button className="bg-white" onClick={onClear} type="button" variant="outline">
            <X className="h-3.5 w-3.5" />
            Очистити
          </Button>
        </div>
      </div>

      <div className="grid gap-2 md:grid-cols-3">
        <ResultField label="Назва документа" value="Накладна № INV-2406-18" />
        <ResultField label="Тип документа" value="Номенклатурна накладна" />
        <ResultField label="Дата" value="18 червня 2026" />
        <ResultField label="Постачальник" value="Fresh Market Supply" />
        <ResultField label="Сума" value="6 710 грн" />
        <ResultField label="Рядки номенклатури" value="4 позиції" />
      </div>

      {showStructure ? (
        <div className="mt-4 overflow-x-auto rounded-lg border border-[#eeeef4]">
          <table className="w-full min-w-[540px] border-separate border-spacing-0 text-[13px]">
            <thead>
              <tr>
                {["Позиція", "Кількість", "Сума"].map((column) => (
                  <th
                    className="border-b border-[#e9e9f0] bg-[#fafafd] px-3 py-2.5 text-left text-[11px] font-medium text-muted-foreground"
                    key={column}
                  >
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {demoRows.map((row) => (
                <tr key={row.join("-")}>
                  {row.map((cell) => (
                    <td className="border-b border-[#eeeef4] px-3 py-2.5 text-foreground" key={cell}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}

function ResultField({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-[#eeeef4] bg-[#fafafd] px-3 py-2.5">
      <p className="text-[11px] font-medium leading-4 text-muted-foreground">{label}</p>
      <p className="mt-1 text-[13px] font-semibold leading-5 text-foreground">{value}</p>
    </div>
  );
}

function BetaBadge() {
  return (
    <span className="rounded-full bg-[#f2edff] px-2 py-0.5 text-[10px] font-semibold uppercase leading-4 text-primary">
      Beta
    </span>
  );
}
