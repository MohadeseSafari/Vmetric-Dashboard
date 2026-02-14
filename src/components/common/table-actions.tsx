"use client";

import type { ReactNode } from "react";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/src/components/ui/button/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "@/src/components/ui/tooltip/tooltip";
import { cn } from "@/lib/cn";

type TableActionsProps = {
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  viewHref?: string;
  viewDisabled?: boolean;
  editDisabled?: boolean;
  deleteDisabled?: boolean;
  className?: string;
};

type IconActionButtonProps = {
  icon: ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
};

function IconActionButton({
  icon,
  label,
  onClick,
  disabled = false,
  className
}: IconActionButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="inline-flex">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className={cn(
              "h-8 w-8 p-0 text-neutral-600 dark:text-neutral-200 transition-all duration-150 hover:-translate-y-px hover:bg-accent/80 hover:text-foreground focus-visible:ring-primary-400",
              className
            )}
            onClick={onClick}
            aria-label={label}
            disabled={disabled}
          >
            {icon}
          </Button>
        </span>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

export default function TableActions({
  onView,
  onEdit,
  onDelete,
  viewHref,
  viewDisabled = false,
  editDisabled = false,
  deleteDisabled = false,
  className
}: TableActionsProps) {
  const router = useRouter();
  const canView = Boolean(onView || viewHref);

  function handleView() {
    if (viewDisabled) {
      return;
    }

    if (onView) {
      onView();
      return;
    }

    if (viewHref) {
      router.push(viewHref);
    }
  }

  return (
    <TooltipProvider delayDuration={100}>
      <div className={cn("flex items-center justify-end gap-1", className)}>
        {canView ? (
          <IconActionButton
            icon={<Eye className="h-4 w-4" aria-hidden="true" />}
            label="View details"
            onClick={handleView}
            disabled={viewDisabled}
          />
        ) : null}

        {onEdit ? (
          <IconActionButton
            icon={<Pencil className="h-4 w-4" aria-hidden="true" />}
            label="Edit user"
            onClick={onEdit}
            disabled={editDisabled}
          />
        ) : null}

        {onDelete ? (
          <IconActionButton
            icon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
            label="Delete user"
            onClick={onDelete}
            disabled={deleteDisabled}
            className="text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-950/40 dark:hover:text-red-300"
          />
        ) : null}
      </div>
    </TooltipProvider>
  );
}

