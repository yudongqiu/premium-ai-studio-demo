import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { StatCard, StatCardSkeleton } from "@/components/stat-card";
import { ActivityFeed, ActivityFeedSkeleton } from "@/components/activity-feed";
import { MetricsChart, MetricsChartSkeleton } from "@/components/metrics-chart";
import { Database, Zap, Clock, Brain, Plus, Eye, ListOrdered } from "lucide-react";
import type { DashboardStats, Activity, MetricsPoint } from "@shared/schema";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: activities, isLoading: activitiesLoading } = useQuery<Activity[]>({
    queryKey: ["/api/dashboard/activities"],
  });

  const { data: metrics, isLoading: metricsLoading } = useQuery<MetricsPoint[]>({
    queryKey: ["/api/dashboard/metrics"],
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Overview of your ML models and system health
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button asChild data-testid="button-new-model">
            <Link href="/train">
              <Plus className="mr-2 h-4 w-4" />
              New Model
            </Link>
          </Button>
          <Button variant="outline" asChild data-testid="button-view-use-cases">
            <Link href="/use-cases">
              <Eye className="mr-2 h-4 w-4" />
              View Use Cases
            </Link>
          </Button>
          <Button variant="outline" asChild data-testid="button-training-queue">
            <Link href="/models?status=training">
              <ListOrdered className="mr-2 h-4 w-4" />
              Training Queue
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statsLoading ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : stats ? (
          <>
            <StatCard
              title="Active Models"
              value={stats.activeModels}
              subtitle="In production"
              icon={Database}
              trend={{ value: 12, positive: true }}
              data-testid="stat-active-models"
            />
            <StatCard
              title="Total QPS"
              value={stats.totalQps.toLocaleString()}
              subtitle="Queries per second"
              icon={Zap}
              trend={{ value: 8, positive: true }}
              data-testid="stat-total-qps"
            />
            <StatCard
              title="Avg Latency"
              value={`${stats.avgLatency}ms`}
              subtitle="P50 across all models"
              icon={Clock}
              trend={{ value: -5, positive: true }}
              data-testid="stat-avg-latency"
            />
            <StatCard
              title="Training Jobs"
              value={stats.trainingJobsRunning}
              subtitle="Currently running"
              icon={Brain}
              data-testid="stat-training-jobs"
            />
          </>
        ) : null}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          {metricsLoading ? (
            <>
              <MetricsChartSkeleton />
              <MetricsChartSkeleton />
            </>
          ) : metrics ? (
            <>
              <MetricsChart
                title="QPS Trend (Last 7 Days)"
                data={metrics}
                dataKeys={[
                  { key: "qps", name: "QPS", color: "hsl(210, 89%, 39%)" },
                ]}
                yAxisLabel="QPS"
                data-testid="chart-qps"
              />
              <MetricsChart
                title="Latency Percentiles (Last 7 Days)"
                data={metrics}
                dataKeys={[
                  { key: "latencyP50", name: "P50", color: "hsl(173, 58%, 39%)" },
                  { key: "latencyP95", name: "P95", color: "hsl(43, 74%, 66%)" },
                  { key: "latencyP99", name: "P99", color: "hsl(27, 87%, 67%)" },
                ]}
                yAxisLabel="ms"
                data-testid="chart-latency"
              />
            </>
          ) : null}
        </div>
        <div>
          {activitiesLoading ? (
            <ActivityFeedSkeleton />
          ) : activities ? (
            <ActivityFeed activities={activities} />
          ) : null}
        </div>
      </div>
    </div>
  );
}
