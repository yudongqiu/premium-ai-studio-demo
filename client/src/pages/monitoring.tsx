import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/status-badge";
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock,
  Activity,
  Server,
  Database,
  Cpu,
} from "lucide-react";
import type { Alert, AlertSeverity } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const severityConfig: Record<AlertSeverity, { icon: typeof AlertTriangle; color: string; bg: string }> = {
  info: {
    icon: Bell,
    color: "text-blue-600 dark:text-blue-400",
    bg: "bg-blue-100 dark:bg-blue-900/30",
  },
  warning: {
    icon: AlertTriangle,
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-100 dark:bg-amber-900/30",
  },
  critical: {
    icon: AlertTriangle,
    color: "text-red-600 dark:text-red-400",
    bg: "bg-red-100 dark:bg-red-900/30",
  },
};

export default function Monitoring() {
  const [tab, setTab] = useState("alerts");
  const { toast } = useToast();

  const { data: alerts, isLoading } = useQuery<Alert[]>({
    queryKey: ["/api/alerts"],
  });

  const acknowledgeMutation = useMutation({
    mutationFn: async (alertId: string) => {
      await apiRequest("PATCH", `/api/alerts/${alertId}/acknowledge`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/alerts"] });
      toast({
        title: "Alert acknowledged",
        description: "The alert has been marked as acknowledged.",
      });
    },
  });

  const unacknowledgedAlerts = alerts?.filter((a) => !a.acknowledged) || [];
  const criticalAlerts = alerts?.filter((a) => a.severity === "critical" && !a.acknowledged) || [];

  const systemHealth = {
    apiGateway: { status: "healthy" as const, latency: 12 },
    featureStore: { status: "healthy" as const, latency: 8 },
    modelServing: { status: "healthy" as const, latency: 15 },
    trainingCluster: { status: "degraded" as const, latency: 45 },
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Monitoring</h1>
          <p className="text-sm text-muted-foreground">
            System health and alert management
          </p>
        </div>
        <div className="flex items-center gap-2">
          {criticalAlerts.length > 0 && (
            <Badge variant="destructive" className="animate-pulse">
              {criticalAlerts.length} Critical
            </Badge>
          )}
          {unacknowledgedAlerts.length > 0 && (
            <Badge variant="secondary">
              {unacknowledgedAlerts.length} Unacknowledged
            </Badge>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {Object.entries(systemHealth).map(([name, data]) => (
          <Card key={name}>
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full ${
                      data.status === "healthy"
                        ? "bg-green-100 dark:bg-green-900/30"
                        : data.status === "degraded"
                        ? "bg-amber-100 dark:bg-amber-900/30"
                        : "bg-red-100 dark:bg-red-900/30"
                    }`}
                  >
                    {name === "apiGateway" ? (
                      <Server className="h-5 w-5 text-muted-foreground" />
                    ) : name === "featureStore" ? (
                      <Database className="h-5 w-5 text-muted-foreground" />
                    ) : name === "modelServing" ? (
                      <Activity className="h-5 w-5 text-muted-foreground" />
                    ) : (
                      <Cpu className="h-5 w-5 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium capitalize">
                      {name.replace(/([A-Z])/g, " $1").trim()}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {data.latency}ms latency
                    </p>
                  </div>
                </div>
                <StatusBadge status={data.status} showDot={true} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="alerts" data-testid="tab-alerts">
            <Bell className="mr-1.5 h-4 w-4" />
            Alerts ({alerts?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="incidents" data-testid="tab-incidents">
            <AlertTriangle className="mr-1.5 h-4 w-4" />
            Incidents
          </TabsTrigger>
        </TabsList>

        <TabsContent value="alerts" className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Active Alerts</CardTitle>
              <CardDescription>
                Real-time alerts from your ML infrastructure
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[400px]">
                <div className="divide-y">
                  {isLoading ? (
                    [...Array(5)].map((_, i) => (
                      <div key={i} className="flex items-start gap-4 p-4">
                        <div className="h-10 w-10 animate-shimmer rounded-full" />
                        <div className="flex-1 space-y-2">
                          <div className="h-4 w-3/4 animate-shimmer rounded" />
                          <div className="h-3 w-1/2 animate-shimmer rounded" />
                        </div>
                      </div>
                    ))
                  ) : alerts?.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16">
                      <CheckCircle2 className="h-12 w-12 text-green-500" />
                      <p className="mt-4 text-lg font-medium">All clear!</p>
                      <p className="text-sm text-muted-foreground">
                        No active alerts at this time
                      </p>
                    </div>
                  ) : (
                    alerts?.map((alert) => {
                      const config = severityConfig[alert.severity];
                      const Icon = config.icon;
                      return (
                        <div
                          key={alert.id}
                          className={`flex items-start gap-4 p-4 ${
                            alert.acknowledged ? "opacity-60" : ""
                          }`}
                          data-testid={`alert-item-${alert.id}`}
                        >
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${config.bg}`}
                          >
                            <Icon className={`h-5 w-5 ${config.color}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="font-medium">{alert.title}</p>
                                <p className="text-sm text-muted-foreground mt-0.5">
                                  {alert.message}
                                </p>
                              </div>
                              <Badge
                                variant="outline"
                                className={
                                  alert.severity === "critical"
                                    ? "border-red-200 dark:border-red-800 text-red-600 dark:text-red-400"
                                    : alert.severity === "warning"
                                    ? "border-amber-200 dark:border-amber-800 text-amber-600 dark:text-amber-400"
                                    : "border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400"
                                }
                              >
                                {alert.severity}
                              </Badge>
                            </div>
                            <div className="flex items-center justify-between mt-2">
                              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {formatDistanceToNow(new Date(alert.timestamp), {
                                    addSuffix: true,
                                  })}
                                </span>
                                <span>Source: {alert.source}</span>
                              </div>
                              {!alert.acknowledged && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => acknowledgeMutation.mutate(alert.id)}
                                  disabled={acknowledgeMutation.isPending}
                                  data-testid={`button-acknowledge-${alert.id}`}
                                >
                                  <CheckCircle2 className="mr-1 h-4 w-4" />
                                  Acknowledge
                                </Button>
                              )}
                              {alert.acknowledged && (
                                <span className="text-xs text-muted-foreground">
                                  Acknowledged by {alert.acknowledgedBy}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="incidents" className="mt-4">
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <CheckCircle2 className="h-12 w-12 text-green-500" />
              <p className="mt-4 text-lg font-medium">No active incidents</p>
              <p className="text-sm text-muted-foreground">
                All systems are operating normally
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
