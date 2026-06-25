import Image from "next/image";
import { cn } from "@/lib/utils";

type PixelHeartProps = {
  className?: string;
  size?: "sm" | "md";
};

export function PixelHeart({ className, size = "md" }: PixelHeartProps) {
  const sizeClass = size === "sm" ? "h-[18px] w-[22px]" : "h-[44px] w-[55px]";

  return (
    <span className={cn("inline-flex shrink-0 items-center justify-center", sizeClass, className)} aria-hidden="true">
      <Image
        alt=""
        className="h-full w-full object-contain"
        draggable={false}
        height={310}
        src="/brand/pixel-heart.png"
        style={{ imageRendering: "pixelated" }}
        unoptimized
        width={386}
      />
    </span>
  );
}
