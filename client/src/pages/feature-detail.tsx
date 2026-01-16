import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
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
  Clock,
  Database,
  Radio,
  Layers,
  GitBranch,
  AlertTriangle,
  Settings2,
  TrendingUp,
  Users,
  BarChart3,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import type { Feature, Model } from "@shared/schema";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const typeIcons = {
  offline: Database,
  nearline: Clock,
  online: Radio,
};

const typeColors = {
  offline: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
  nearline: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  online: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
};

const fillRateHistory = Array.from({ length: 30 }, (_, i) => ({
  day: i + 1,
  fillRate: 95 + Math.random() * 4.5,
}));

const qualityMetrics = [
  { metric: "Null Rate", value: "0.2%", status: "pass", threshold: "< 1%" },
  { metric: "Out of Range", value: "0.05%", status: "pass", threshold: "< 0.5%" },
  { metric: "Cardinality Drift", value: "2.3%", status: "pass", threshold: "< 10%" },
  { metric: "Distribution Shift", value: "0.012", status: "pass", threshold: "< 0.1 KL" },
  { metric: "Latency (P99)", value: "12ms", status: "pass", threshold: "< 50ms" },
  { metric: "Freshness Lag", value: "45min", status: "pass", threshold: "< 1h" },
];

const lineageData = {
  upstream: [
    { name: "member_activity_events", type: "Kafka Topic", owner: "Data Platform" },
    { name: "member_profile_snapshot", type: "Hive Table", owner: "Member Platform" },
    { name: "session_analytics", type: "Spark Job", owner: "Analytics" },
  ],
  downstream: [
    { name: "trial_propensity_v3", type: "Model" },
    { name: "member_engagement_v2", type: "Model" },
    { name: "Premium Trial Recommendation", type: "Use Case" },
  ],
};

export default function FeatureDetail() {
  const { id } = useParams<{ id: string }>();

  const { data: features, isLoading } = useQuery<Feature[]>({
    queryKey: ["/api/features"],
  });

  const { data: models } = useQuery<Model[]>({
    queryKey: ["/api/models"],
  });

  const feature = features?.find((f) => f.id === id);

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

  if (!feature) {
    return (
      <div className="p-6">
        <div className="flex flex-col items-center justify-center py-16">
          <AlertTriangle className="h-12 w-12 text-muted-foreground/50" />
          <p className="mt-4 text-lg font-medium">Feature not found</p>
          <Button asChild className="mt-4">
            <Link href="/features">Back to Features</Link>
          </Button>
        </div>
      </div>
    );
  }

  const TypeIcon = typeIcons[feature.type];
  const modelsUsingFeature = models?.filter((m) => m.featureIds.includes(feature.id)) || [];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/features">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">{feature.displayName}</h1>
            <Badge variant="outline" className={typeColors[feature.type]}>
              <TypeIcon className="mr-1 h-3 w-3" />
              {feature.type}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-1 font-mono">{feature.name}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" data-testid="button-edit-feature">
            <Settings2 className="mr-2 h-4 w-4" />
            Configure
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <BarChart3 className="h-3.5 w-3.5" />
              Fill Rate
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{feature.fillRate}%</div>
            <Progress value={feature.fillRate} className="mt-2 h-1.5" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              Freshness
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold capitalize">{feature.freshness}</div>
            <p className="text-xs text-muted-foreground mt-1">Update frequency</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <Layers className="h-3.5 w-3.5" />
              Data Type
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">{feature.dataType}</div>
            <p className="text-xs text-muted-foreground mt-1">Value type</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              Used By
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{modelsUsingFeature.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Active models</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview" data-testid="tab-overview">
            <Layers className="mr-1.5 h-3.5 w-3.5" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="quality" data-testid="tab-quality">
            <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
            Quality
          </TabsTrigger>
          <TabsTrigger value="lineage" data-testid="tab-lineage">
            <GitBranch className="mr-1.5 h-3.5 w-3.5" />
            Lineage
          </TabsTrigger>
          <TabsTrigger value="usage" data-testid="tab-usage">
            <TrendingUp className="mr-1.5 h-3.5 w-3.5" />
            Usage
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Feature Details</CardTitle>
                <CardDescription>Configuration and metadata</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Owner Team</p>
                    <p className="text-sm font-medium">{feature.ownerTeam}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">SLA</p>
                    <p className="text-sm font-medium">{feature.sla}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Feature Type</p>
                    <p className="text-sm font-medium capitalize">{feature.type}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Data Type</p>
                    <p className="text-sm font-medium font-mono">{feature.dataType}</p>
                  </div>
                </div>
                <div className="pt-3 border-t">
                  <p className="text-xs text-muted-foreground mb-1">Description</p>
                  <p className="text-sm">{feature.description}</p>
                </div>
                {feature.pipelineLink && (
                  <div className="pt-3 border-t">
                    <p className="text-xs text-muted-foreground mb-1">Pipeline Link</p>
                    <a href={feature.pipelineLink} className="text-sm text-primary hover:underline">
                      {feature.pipelineLink}
                    </a>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Fill Rate History</CardTitle>
                <CardDescription>Last 30 days</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={fillRateHistory}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="day" className="text-xs" />
                    <YAxis domain={[90, 100]} className="text-xs" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--popover))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "6px",
                      }}
                      formatter={(value: number) => [`${value.toFixed(2)}%`, "Fill Rate"]}
                    />
                    <Line
                      type="monotone"
                      dataKey="fillRate"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="quality" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Quality Checks</CardTitle>
              <CardDescription>Automated data quality monitoring results</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Metric</TableHead>
                    <TableHead>Current Value</TableHead>
                    <TableHead>Threshold</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {qualityMetrics.map((metric) => (
                    <TableRow key={metric.metric}>
                      <TableCell className="font-medium">{metric.metric}</TableCell>
                      <TableCell className="font-mono">{metric.value}</TableCell>
                      <TableCell className="text-muted-foreground">{metric.threshold}</TableCell>
                      <TableCell>
                        {metric.status === "pass" ? (
                          <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                            <CheckCircle2 className="mr-1 h-3 w-3" />
                            Pass
                          </Badge>
                        ) : (
                          <Badge variant="destructive">
                            <XCircle className="mr-1 h-3 w-3" />
                            Fail
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="lineage" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Upstream Dependencies</CardTitle>
                <CardDescription>Data sources feeding this feature</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {lineageData.upstream.map((item, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-lg border">
                    <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                      <Database className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{item.name}</p>
                      <p className="text-xs text-muted-foreground">{item.type} · {item.owner}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Downstream Consumers</CardTitle>
                <CardDescription>Models and use cases using this feature</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {lineageData.downstream.map((item, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-lg border">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Layers className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{item.name}</p>
                      <p className="text-xs text-muted-foreground">{item.type}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="usage" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Models Using This Feature</CardTitle>
              <CardDescription>{modelsUsingFeature.length} models depend on this feature</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Model</TableHead>
                    <TableHead>Version</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>AUC</TableHead>
                    <TableHead>Author</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {modelsUsingFeature.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-24 text-center">
                        <p className="text-muted-foreground">No models are using this feature</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    modelsUsingFeature.map((model) => (
                      <TableRow key={model.id}>
                        <TableCell>
                          <Link href={`/models/${model.id}`} className="font-medium hover:underline">
                            {model.name}
                          </Link>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-mono text-xs">
                            {model.version}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={model.status === "production" ? "default" : "secondary"}
                            className={
                              model.status === "production"
                                ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                                : ""
                            }
                          >
                            {model.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-mono">{model.auc.toFixed(3)}</TableCell>
                        <TableCell className="text-sm">{model.author}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
