import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type { Activity } from "@shared/schema";
import { Rocket, Brain, AlertTriangle, FlaskConical, Database } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const typeIcons = {
  deployment: Rocket,
  training: Brain,
  alert: AlertTriangle,
  experiment: FlaskConical,
  model: Database,
};

const statusColors = {
  success: "text-green-600 dark:text-green-400",
  pending: "text-amber-600 dark:text-amber-400",
  failed: "text-red-600 dark:text-red-400",
  info: "text-blue-600 dark:text-blue-400",
};

interface ActivityFeedProps {
  activities: Activity[];
  className?: string;
}

export function ActivityFeed({ activities, className }: ActivityFeedProps) {
  return (
    <Card className={cn("", className)}>
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[320px] px-4 pb-4">
          <div className="space-y-4">
            {activities.map((activity, index) => {
              const Icon = typeIcons[activity.type];
              return (
                <div
                  key={activity.id}
                  className="flex gap-3"
                  data-testid={`activity-item-${index}`}
                >
                  <div
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                      activity.status === "success"
                        ? "bg-green-100 dark:bg-green-900/30"
                        : activity.status === "pending"
                        ? "bg-amber-100 dark:bg-amber-900/30"
                        : activity.status === "failed"
                        ? "bg-red-100 dark:bg-red-900/30"
                        : "bg-blue-100 dark:bg-blue-900/30"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-4 w-4",
                        statusColors[activity.status]
                      )}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium leading-tight truncate">
                      {activity.title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5 truncate">
                      {activity.description}
                    </p>
                    <p className="text-xs text-muted-foreground/70 mt-1">
                      {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })} by {activity.user}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

export function ActivityFeedSkeleton() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="h-5 w-32 animate-shimmer rounded" />
      </CardHeader>
      <CardContent className="p-0 px-4 pb-4">
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex gap-3">
              <div className="h-8 w-8 shrink-0 animate-shimmer rounded-full" />
              <div className="flex-1">
                <div className="h-4 w-3/4 animate-shimmer rounded" />
                <div className="mt-1 h-3 w-1/2 animate-shimmer rounded" />
                <div className="mt-1 h-3 w-1/3 animate-shimmer rounded" />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
