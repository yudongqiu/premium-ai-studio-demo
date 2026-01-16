import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { StatusBadge } from "@/components/status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ArrowLeft,
  Zap,
  Clock,
  Target,
  Layers,
  TrendingUp,
  AlertTriangle,
  Settings2,
  Database,
  Radio,
  BarChart3,
  Activity,
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import type { UseCase, Model, Feature } from "@shared/schema";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";

const latencyData = Array.from({ length: 24 }, (_, i) => ({
  hour: `${i}:00`,
  p50: 5 + Math.random() * 8,
  p95: 20 + Math.random() * 15,
  p99: 40 + Math.random() * 30,
}));

const qpsData = Array.from({ length: 24 }, (_, i) => ({
  hour: `${i}:00`,
  qps: 8000 + Math.sin(i * 0.5) * 4000 + Math.random() * 1000,
}));

const surfaceBreakdown = [
  { surface: "Homepage Banner", qps: 5200, latency: 8, conversions: 1247 },
  { surface: "Job Search", qps: 3800, latency: 12, conversions: 892 },
  { surface: "Profile Page", qps: 2100, latency: 6, conversions: 534 },
  { surface: "InMail Compose", qps: 1400, latency: 9, conversions: 312 },
];

export default function UseCaseDetail() {
  const { id } = useParams<{ id: string }>();

  const { data: useCase, isLoading } = useQuery<UseCase>({
    queryKey: ["/api/use-cases", id],
  });

  const { data: models } = useQuery<Model[]>({
    queryKey: ["/api/models"],
  });

  const { data: features } = useQuery<Feature[]>({
    queryKey: ["/api/features"],
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="h-8 w-64 animate-shimmer rounded" />
        <div className="grid gap-4 md:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <div className="h-4 w-24 animate-shimmer rounded" />
              </CardHeader>
              <CardContent>
                <div className="h-8 w-16 animate-shimmer rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!useCase) {
    return (
      <div className="p-6">
        <div className="flex flex-col items-center justify-center py-16">
          <AlertTriangle className="h-12 w-12 text-muted-foreground/50" />
          <p className="mt-4 text-lg font-medium">Use Case not found</p>
          <Button asChild className="mt-4">
            <Link href="/use-cases">Back to Use Cases</Link>
          </Button>
        </div>
      </div>
    );
  }

  const linkedModel = models?.find((m) => m.id === useCase.modelId);
  const totalFeatures = useCase.featureCount.offline + useCase.featureCount.nearline + useCase.featureCount.online;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/use-cases">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">{useCase.name}</h1>
            <StatusBadge status={useCase.status} />
          </div>
          <p className="text-sm text-muted-foreground mt-1">{useCase.description}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" data-testid="button-edit-use-case">
            <Settings2 className="mr-2 h-4 w-4" />
            Configure
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <Zap className="h-3.5 w-3.5" />
              Current QPS
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{useCase.currentQps.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">Queries per second</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              P50 Latency
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{useCase.p50Latency}ms</div>
            <p className="text-xs text-muted-foreground mt-1">Median response time</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <AlertTriangle className="h-3.5 w-3.5" />
              Error Rate
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{(useCase.errorRate * 100).toFixed(2)}%</div>
            <p className="text-xs text-muted-foreground mt-1">Failed requests</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <Layers className="h-3.5 w-3.5" />
              Total Features
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalFeatures}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {useCase.featureCount.offline}O / {useCase.featureCount.nearline}N / {useCase.featureCount.online}R
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview" data-testid="tab-overview">
            <Target className="mr-1.5 h-3.5 w-3.5" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="performance" data-testid="tab-performance">
            <Activity className="mr-1.5 h-3.5 w-3.5" />
            Performance
          </TabsTrigger>
          <TabsTrigger value="features" data-testid="tab-features">
            <Layers className="mr-1.5 h-3.5 w-3.5" />
            Features
          </TabsTrigger>
          <TabsTrigger value="surfaces" data-testid="tab-surfaces">
            <BarChart3 className="mr-1.5 h-3.5 w-3.5" />
            Surfaces
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Configuration</CardTitle>
                <CardDescription>Use case settings and decision logic</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Surface</p>
                    <p className="text-sm font-medium">{useCase.surface}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Decision Type</p>
                    <p className="text-sm font-medium">{useCase.decision}</p>
                  </div>
                </div>
                <div className="pt-3 border-t">
                  <p className="text-xs text-muted-foreground mb-2">Linked Model</p>
                  {linkedModel ? (
                    <Link
                      href={`/models/${linkedModel.id}`}
                      className="flex items-center gap-3 p-3 rounded-lg border hover-elevate"
                    >
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <Target className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{linkedModel.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {linkedModel.version} · AUC: {linkedModel.auc.toFixed(3)}
                        </p>
                      </div>
                      <StatusBadge status={linkedModel.status} />
                    </Link>
                  ) : (
                    <p className="text-sm text-muted-foreground">No model linked</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Latency Distribution</CardTitle>
                <CardDescription>Response time percentiles</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-500" />
                        P50
                      </span>
                      <span className="font-mono">{useCase.p50Latency}ms</span>
                    </div>
                    <Progress value={(useCase.p50Latency / 100) * 100} className="h-2" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-yellow-500" />
                        P95
                      </span>
                      <span className="font-mono">{useCase.p95Latency}ms</span>
                    </div>
                    <Progress value={(useCase.p95Latency / 100) * 100} className="h-2" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-red-500" />
                        P99
                      </span>
                      <span className="font-mono">{useCase.p99Latency}ms</span>
                    </div>
                    <Progress value={(useCase.p99Latency / 100) * 100} className="h-2" />
                  </div>
                </div>
                <div className="pt-3 border-t text-xs text-muted-foreground">
                  SLA: P99 &lt; 100ms
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Feature Breakdown</CardTitle>
              <CardDescription>Features by type used in this use case</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="flex items-center gap-4 p-4 rounded-lg bg-purple-50 dark:bg-purple-900/20">
                  <div className="w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900/40 flex items-center justify-center">
                    <Database className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{useCase.featureCount.offline}</p>
                    <p className="text-sm text-muted-foreground">Offline Features</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                  <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center">
                    <Clock className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{useCase.featureCount.nearline}</p>
                    <p className="text-sm text-muted-foreground">Nearline Features</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-4 rounded-lg bg-green-50 dark:bg-green-900/20">
                  <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/40 flex items-center justify-center">
                    <Radio className="h-6 w-6 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{useCase.featureCount.online}</p>
                    <p className="text-sm text-muted-foreground">Online Features</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">QPS Over Time</CardTitle>
                <CardDescription>Last 24 hours</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <AreaChart data={qpsData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="hour" className="text-xs" interval={3} />
                    <YAxis className="text-xs" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--popover))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "6px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="qps"
                      stroke="hsl(var(--primary))"
                      fill="hsl(var(--primary) / 0.2)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Latency Trends</CardTitle>
                <CardDescription>P50, P95, P99 over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={latencyData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="hour" className="text-xs" interval={3} />
                    <YAxis className="text-xs" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--popover))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "6px",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="p50"
                      stroke="hsl(142.1 76.2% 36.3%)"
                      strokeWidth={2}
                      dot={false}
                      name="P50"
                    />
                    <Line
                      type="monotone"
                      dataKey="p95"
                      stroke="hsl(48 96% 53%)"
                      strokeWidth={2}
                      dot={false}
                      name="P95"
                    />
                    <Line
                      type="monotone"
                      dataKey="p99"
                      stroke="hsl(var(--destructive))"
                      strokeWidth={2}
                      dot={false}
                      name="P99"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="features" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Feature Catalog</CardTitle>
              <CardDescription>All features used by this use case</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Feature</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Freshness</TableHead>
                    <TableHead>Fill Rate</TableHead>
                    <TableHead>Owner</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {features?.slice(0, totalFeatures).map((feature) => (
                    <TableRow key={feature.id}>
                      <TableCell>
                        <Link href={`/features/${feature.id}`} className="font-medium hover:underline">
                          {feature.displayName}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{feature.type}</Badge>
                      </TableCell>
                      <TableCell className="text-sm">{feature.freshness}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={feature.fillRate} className="w-16 h-1.5" />
                          <span className="text-xs">{feature.fillRate}%</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">{feature.ownerTeam}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="surfaces" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Surface Breakdown</CardTitle>
              <CardDescription>Performance metrics by serving surface</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Surface</TableHead>
                    <TableHead>QPS</TableHead>
                    <TableHead>Avg Latency</TableHead>
                    <TableHead>Conversions (24h)</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {surfaceBreakdown.map((surface) => (
                    <TableRow key={surface.surface}>
                      <TableCell className="font-medium">{surface.surface}</TableCell>
                      <TableCell className="font-mono">{surface.qps.toLocaleString()}</TableCell>
                      <TableCell className="font-mono">{surface.latency}ms</TableCell>
                      <TableCell className="font-mono">{surface.conversions.toLocaleString()}</TableCell>
                      <TableCell>
                        <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                          Healthy
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex items-center gap-2 pt-4 border-t text-sm text-muted-foreground">
        <Clock className="h-4 w-4" />
        <span>Created {formatDistanceToNow(new Date(useCase.createdAt), { addSuffix: true })}</span>
        <span className="text-muted-foreground">·</span>
        <span>Last updated {format(new Date(useCase.updatedAt), "MMM d, yyyy")}</span>
      </div>
    </div>
  );
}
