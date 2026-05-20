import Image from "next/image";
import { Shield } from "lucide-react";
import { cn } from "@/lib/utils";

export function TeamLogo({
  src,
  name,
  acronym,
  size = "md"
}: {
  src?: string | null;
  name: string;
  acronym?: string | null;
  size?: "sm" | "md";
}) {
  const sm = size === "sm";
  return (
    <div className={cn("relative grid shrink-0 place-items-center overflow-hidden rounded-sm border border-line bg-surfaceRaised", sm ? "size-10" : "size-14")}>
      {src ? (
        <Image src={src} alt={`${name} logo`} fill sizes={sm ? "40px" : "56px"} className="object-contain p-1.5" />
      ) : (
        <div className="flex flex-col items-center text-muted">
          <Shield size={sm ? 14 : 18} aria-hidden="true" />
          <span className={cn("mt-0.5 font-display font-bold", sm ? "text-[9px]" : "text-[10px]")}>{acronym?.slice(0, 3) ?? name.slice(0, 3).toUpperCase()}</span>
        </div>
      )}
    </div>
  );
}
