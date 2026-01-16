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
  TrendingUp,
  TrendingDown,
  Users,
  Clock,
  BarChart3,
  AlertTriangle,
  Play,
  Pause,
  CheckCircle2,
  XCircle,
  Target,
  FlaskConical,
} from "lucide-react";
import { formatDistanceToNow, format, differenceInDays } from "date-fns";
import type { Experiment } from "@shared/schema";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from "recharts";

const metricsOverTime = Array.from({ length: 14 }, (_, i) => ({
  day: `Day ${i + 1}`,
  control: 0.042 + Math.random() * 0.005,
  treatment: 0.044 + Math.random() * 0.006,
}));

const secondaryMetrics = [
  { name: "Click-through Rate", control: 0.0312, treatment: 0.0334, lift: 7.1, pValue: 0.034, significant: true },
  { name: "Time on Page", control: 45.2, treatment: 48.7, lift: 7.7, pValue: 0.012, significant: true },
  { name: "Bounce Rate", control: 0.234, treatment: 0.218, lift: -6.8, pValue: 0.089, significant: false },
  { name: "Pages per Session", control: 3.2, treatment: 3.4, lift: 6.3, pValue: 0.156, significant: false },
  { name: "Revenue per User", control: 12.45, treatment: 13.21, lift: 6.1, pValue: 0.023, significant: true },
];

const segmentBreakdown = [
  { segment: "New Users", control: 0.038, treatment: 0.044, lift: 15.8, sampleSize: 45000 },
  { segment: "Returning Users", control: 0.045, treatment: 0.047, lift: 4.4, sampleSize: 80000 },
  { segment: "Mobile", control: 0.041, treatment: 0.048, lift: 17.1, sampleSize: 65000 },
  { segment: "Desktop", control: 0.044, treatment: 0.045, lift: 2.3, sampleSize: 60000 },
  { segment: "US", control: 0.046, treatment: 0.051, lift: 10.9, sampleSize: 52000 },
  { segment: "International", control: 0.039, treatment: 0.042, lift: 7.7, sampleSize: 73000 },
];

export default function ExperimentDetail() {
  const { id } = useParams<{ id: string }>();

  const { data: experiments, isLoading } = useQuery<Experiment[]>({
    queryKey: ["/api/experiments"],
  });

  const experiment = experiments?.find((e) => e.id === id);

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

  if (!experiment) {
    return (
      <div className="p-6">
        <div className="flex flex-col items-center justify-center py-16">
          <AlertTriangle className="h-12 w-12 text-muted-foreground/50" />
          <p className="mt-4 text-lg font-medium">Experiment not found</p>
          <Button asChild className="mt-4">
            <Link href="/experiments">Back to Experiments</Link>
          </Button>
        </div>
      </div>
    );
  }

  const daysRunning = differenceInDays(
    experiment.endDate ? new Date(experiment.endDate) : new Date(),
    new Date(experiment.startDate)
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/experiments">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">{experiment.name}</h1>
            <StatusBadge status={experiment.status} />
          </div>
          <p className="text-sm text-muted-foreground mt-1">{experiment.description}</p>
        </div>
        <div className="flex items-center gap-2">
          {experiment.status === "running" && (
            <Button variant="outline" data-testid="button-pause-experiment">
              <Pause className="mr-2 h-4 w-4" />
              Pause
            </Button>
          )}
          {experiment.status === "paused" && (
            <Button data-testid="button-resume-experiment">
              <Play className="mr-2 h-4 w-4" />
              Resume
            </Button>
          )}
          {experiment.status === "draft" && (
            <Button data-testid="button-start-experiment">
              <Play className="mr-2 h-4 w-4" />
              Start Experiment
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <TrendingUp className="h-3.5 w-3.5" />
              Lift
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className={`text-3xl font-bold flex items-center gap-2 ${
              experiment.lift > 0 
                ? "text-green-600 dark:text-green-400" 
                : experiment.lift < 0 
                ? "text-red-600 dark:text-red-400" 
                : ""
            }`}>
              {experiment.lift > 0 ? <TrendingUp className="h-6 w-6" /> : <TrendingDown className="h-6 w-6" />}
              {experiment.lift > 0 ? "+" : ""}{experiment.lift.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground mt-1">{experiment.primaryMetric}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <BarChart3 className="h-3.5 w-3.5" />
              Statistical Significance
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              {experiment.isSignificant ? (
                <>
                  <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-400" />
                  <span className="text-2xl font-bold text-green-600 dark:text-green-400">
                    p={experiment.pValue.toFixed(3)}
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="h-6 w-6 text-muted-foreground" />
                  <span className="text-2xl font-bold text-muted-foreground">
                    p={experiment.pValue.toFixed(3)}
                  </span>
                </>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {experiment.isSignificant ? "Statistically significant" : "Not significant yet"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              Sample Size
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{(experiment.sampleSize / 1000).toFixed(0)}K</div>
            <p className="text-xs text-muted-foreground mt-1">Total participants</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              Duration
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{daysRunning}</div>
            <p className="text-xs text-muted-foreground mt-1">Days running</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview" data-testid="tab-overview">
            <FlaskConical className="mr-1.5 h-3.5 w-3.5" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="metrics" data-testid="tab-metrics">
            <BarChart3 className="mr-1.5 h-3.5 w-3.5" />
            Metrics
          </TabsTrigger>
          <TabsTrigger value="segments" data-testid="tab-segments">
            <Users className="mr-1.5 h-3.5 w-3.5" />
            Segments
          </TabsTrigger>
          <TabsTrigger value="timeline" data-testid="tab-timeline">
            <TrendingUp className="mr-1.5 h-3.5 w-3.5" />
            Timeline
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Experiment Configuration</CardTitle>
                <CardDescription>Control vs Treatment setup</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg border bg-muted/30">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-3 h-3 rounded-full bg-blue-500" />
                      <span className="text-sm font-medium">Control</span>
                    </div>
                    <p className="text-lg font-mono">{experiment.controlModel}</p>
                    <p className="text-sm text-muted-foreground mt-2">
                      {experiment.primaryMetric}: {experiment.controlValue.toFixed(4)}
                    </p>
                  </div>
                  <div className="p-4 rounded-lg border bg-primary/5">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-3 h-3 rounded-full bg-green-500" />
                      <span className="text-sm font-medium">Treatment</span>
                    </div>
                    <p className="text-lg font-mono">{experiment.treatmentModel}</p>
                    <p className="text-sm text-muted-foreground mt-2">
                      {experiment.primaryMetric}: {experiment.treatmentValue.toFixed(4)}
                    </p>
                  </div>
                </div>
                <div className="pt-3 border-t">
                  <div className="flex justify-between text-sm mb-2">
                    <span>Traffic Split</span>
                    <span className="font-medium">{experiment.trafficSplit}% treatment</span>
                  </div>
                  <Progress value={experiment.trafficSplit} className="h-2" />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>Control: {100 - experiment.trafficSplit}%</span>
                    <span>Treatment: {experiment.trafficSplit}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Primary Metric Comparison</CardTitle>
                <CardDescription>{experiment.primaryMetric}</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart
                    data={[
                      { name: "Control", value: experiment.controlValue, fill: "hsl(var(--muted-foreground))" },
                      { name: "Treatment", value: experiment.treatmentValue, fill: "hsl(var(--primary))" },
                    ]}
                    layout="vertical"
                  >
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis type="number" className="text-xs" />
                    <YAxis type="category" dataKey="name" width={80} className="text-xs" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--popover))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "6px",
                      }}
                      formatter={(value: number) => [value.toFixed(4), experiment.primaryMetric]}
                    />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                      {[0, 1].map((index) => (
                        <Cell
                          key={index}
                          className={index === 0 ? "fill-muted-foreground" : "fill-primary"}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Experiment Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">Started</p>
                  <p className="text-sm font-medium">{format(new Date(experiment.startDate), "MMM d, yyyy")}</p>
                </div>
                <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all"
                    style={{ width: `${Math.min(100, (daysRunning / 30) * 100)}%` }}
                  />
                </div>
                <div className="flex-1 text-right">
                  <p className="text-xs text-muted-foreground">
                    {experiment.endDate ? "Ended" : "Estimated End"}
                  </p>
                  <p className="text-sm font-medium">
                    {experiment.endDate
                      ? format(new Date(experiment.endDate), "MMM d, yyyy")
                      : "In progress"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="metrics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Secondary Metrics</CardTitle>
              <CardDescription>Additional metrics being tracked</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Metric</TableHead>
                    <TableHead>Control</TableHead>
                    <TableHead>Treatment</TableHead>
                    <TableHead>Lift</TableHead>
                    <TableHead>P-Value</TableHead>
                    <TableHead>Significance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {secondaryMetrics.map((metric) => (
                    <TableRow key={metric.name}>
                      <TableCell className="font-medium">{metric.name}</TableCell>
                      <TableCell className="font-mono text-sm">
                        {typeof metric.control === "number" && metric.control < 1
                          ? (metric.control * 100).toFixed(2) + "%"
                          : metric.control.toFixed(2)}
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {typeof metric.treatment === "number" && metric.treatment < 1
                          ? (metric.treatment * 100).toFixed(2) + "%"
                          : metric.treatment.toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <span className={`font-mono ${
                          metric.lift > 0 
                            ? "text-green-600 dark:text-green-400" 
                            : "text-red-600 dark:text-red-400"
                        }`}>
                          {metric.lift > 0 ? "+" : ""}{metric.lift.toFixed(1)}%
                        </span>
                      </TableCell>
                      <TableCell className="font-mono text-sm">{metric.pValue.toFixed(3)}</TableCell>
                      <TableCell>
                        {metric.significant ? (
                          <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                            <CheckCircle2 className="mr-1 h-3 w-3" />
                            Significant
                          </Badge>
                        ) : (
                          <Badge variant="secondary">
                            <XCircle className="mr-1 h-3 w-3" />
                            Not Significant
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

        <TabsContent value="segments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Segment Analysis</CardTitle>
              <CardDescription>Performance breakdown by user segment</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Segment</TableHead>
                    <TableHead>Control Rate</TableHead>
                    <TableHead>Treatment Rate</TableHead>
                    <TableHead>Lift</TableHead>
                    <TableHead>Sample Size</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {segmentBreakdown.map((segment) => (
                    <TableRow key={segment.segment}>
                      <TableCell className="font-medium">{segment.segment}</TableCell>
                      <TableCell className="font-mono text-sm">
                        {(segment.control * 100).toFixed(2)}%
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {(segment.treatment * 100).toFixed(2)}%
                      </TableCell>
                      <TableCell>
                        <span className={`font-mono ${
                          segment.lift > 0 
                            ? "text-green-600 dark:text-green-400" 
                            : "text-red-600 dark:text-red-400"
                        }`}>
                          {segment.lift > 0 ? "+" : ""}{segment.lift.toFixed(1)}%
                        </span>
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {(segment.sampleSize / 1000).toFixed(0)}K
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="timeline" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Metric Progression Over Time</CardTitle>
              <CardDescription>{experiment.primaryMetric} by day</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={metricsOverTime}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="day" className="text-xs" />
                  <YAxis className="text-xs" domain={["auto", "auto"]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--popover))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px",
                    }}
                    formatter={(value: number) => [(value * 100).toFixed(2) + "%"]}
                  />
                  <Line
                    type="monotone"
                    dataKey="control"
                    stroke="hsl(var(--muted-foreground))"
                    strokeWidth={2}
                    dot={false}
                    name="Control"
                  />
                  <Line
                    type="monotone"
                    dataKey="treatment"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={false}
                    name="Treatment"
                  />
                </LineChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-muted-foreground" />
                  <span className="text-sm">Control</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-primary" />
                  <span className="text-sm">Treatment</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex items-center gap-2 pt-4 border-t text-sm text-muted-foreground">
        <Clock className="h-4 w-4" />
        <span>Started {formatDistanceToNow(new Date(experiment.startDate), { addSuffix: true })}</span>
        {experiment.endDate && (
          <>
            <span className="text-muted-foreground">·</span>
            <span>Ended {format(new Date(experiment.endDate), "MMM d, yyyy")}</span>
          </>
        )}
      </div>
    </div>
  );
}
