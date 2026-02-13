import { cn } from "@/lib/cn";
import { BrandWithTextIcon } from "@/src/components/common/icon";

type BrandLoadingScreenProps = {
  className?: string;
};

export default function BrandLoadingScreen({
  className
}: BrandLoadingScreenProps) {
  return (
    <section
      className={cn(
        "relative grid min-h-screen place-items-center overflow-hidden bg-[radial-gradient(circle_at_16%_20%,rgba(132,88,253,0.14),transparent_40%),radial-gradient(circle_at_84%_14%,rgba(160,134,255,0.12),transparent_34%),rgb(var(--bg))]",
        className
      )}
    >
      <div
        className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.42),rgba(255,255,255,0)_45%)] dark:bg-[linear-gradient(180deg,rgba(17,24,39,0.4),rgba(3,7,18,0)_45%)]"
        aria-hidden="true"
      />
      <div className="relative flex flex-col items-center gap-4 text-neutral-400 dark:text-neutral-500">
        <div className="brand-fade-loop w-[200px] sm:w-[230px]">
          <BrandWithTextIcon />
        </div>
      </div>
    </section>
  );
}
