import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ModelStatus, TrainingStatus, ExperimentStatus } from "@shared/schema";

type Status = ModelStatus | TrainingStatus | ExperimentStatus | "healthy" | "degraded" | "down";

const statusConfig: Record<Status, { label: string; variant: "default" | "secondary" | "destructive" | "outline"; className: string }> = {
  training: {
    label: "Training",
    variant: "secondary",
    className: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800",
  },
  staged: {
    label: "Staged",
    variant: "secondary",
    className: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800",
  },
  production: {
    label: "Production",
    variant: "default",
    className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800",
  },
  deprecated: {
    label: "Deprecated",
    variant: "secondary",
    className: "bg-gray-100 text-gray-600 dark:bg-gray-800/50 dark:text-gray-400 border-gray-200 dark:border-gray-700",
  },
  queued: {
    label: "Queued",
    variant: "secondary",
    className: "bg-gray-100 text-gray-600 dark:bg-gray-800/50 dark:text-gray-400 border-gray-200 dark:border-gray-700",
  },
  running: {
    label: "Running",
    variant: "secondary",
    className: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800",
  },
  completed: {
    label: "Completed",
    variant: "default",
    className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800",
  },
  failed: {
    label: "Failed",
    variant: "destructive",
    className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800",
  },
  stopped: {
    label: "Stopped",
    variant: "secondary",
    className: "bg-gray-100 text-gray-600 dark:bg-gray-800/50 dark:text-gray-400 border-gray-200 dark:border-gray-700",
  },
  draft: {
    label: "Draft",
    variant: "secondary",
    className: "bg-gray-100 text-gray-600 dark:bg-gray-800/50 dark:text-gray-400 border-gray-200 dark:border-gray-700",
  },
  paused: {
    label: "Paused",
    variant: "secondary",
    className: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800",
  },
  healthy: {
    label: "Healthy",
    variant: "default",
    className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800",
  },
  degraded: {
    label: "Degraded",
    variant: "secondary",
    className: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800",
  },
  down: {
    label: "Down",
    variant: "destructive",
    className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800",
  },
};

interface StatusBadgeProps {
  status: Status;
  className?: string;
  showDot?: boolean;
}

export function StatusBadge({ status, className, showDot = true }: StatusBadgeProps) {
  const config = statusConfig[status];
  
  return (
    <Badge
      variant="outline"
      className={cn("font-medium border", config.className, className)}
    >
      {showDot && (
        <span
          className={cn(
            "mr-1.5 h-1.5 w-1.5 rounded-full",
            status === "running" || status === "training" ? "animate-pulse-dot" : "",
            status === "production" || status === "completed" || status === "healthy"
              ? "bg-green-500"
              : status === "failed" || status === "down"
              ? "bg-red-500"
              : status === "running" || status === "training"
              ? "bg-blue-500"
              : status === "degraded" || status === "paused"
              ? "bg-amber-500"
              : "bg-gray-400"
          )}
        />
      )}
      {config.label}
    </Badge>
  );
}
