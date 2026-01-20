import { useParams, Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  Clock,
  Cpu,
  HardDrive,
  Activity,
  TrendingDown,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  Play,
  Square,
  Edit2,
  Save,
  X,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";
import type { TrainingJob } from "@shared/schema";
import { formatDistanceToNow, format } from "date-fns";
import { apiRequest } from "@/lib/queryClient";

const statusColors = {
  queued: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  running: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  completed: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  failed: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  stopped: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
};

const statusIcons = {
  queued: Clock,
  running: Loader2,
  completed: CheckCircle2,
  failed: XCircle,
  stopped: Square,
};

export default function TrainingJobDetail() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [editedNotes, setEditedNotes] = useState("");

  const { data: job, isLoading } = useQuery<TrainingJob>({
    queryKey: ["/api/training-jobs", id],
    refetchInterval: (query) => {
      const data = query.state.data;
      return data?.status === "running" ? 3000 : false;
    },
  });

  const updateNotesMutation = useMutation({
    mutationFn: async (notes: string) => {
      return apiRequest("PATCH", `/api/training-jobs/${id}`, { notes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/training-jobs", id] });
      setIsEditingNotes(false);
    },
  });

  const stopTrainingMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", `/api/training-jobs/${id}/stop`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/training-jobs", id] });
      queryClient.invalidateQueries({ queryKey: ["/api/training-jobs"] });
    },
  });

  const startTrainingMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", `/api/training-jobs/${id}/start`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/training-jobs", id] });
      queryClient.invalidateQueries({ queryKey: ["/api/training-jobs"] });
    },
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="h-8 w-64 animate-shimmer rounded" />
        <div className="h-96 animate-shimmer rounded" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-muted-foreground">Training job not found</p>
            <Button asChild className="mt-4" data-testid="button-back-to-training">
              <Link href="/training">Back to Training Jobs</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const StatusIcon = statusIcons[job.status];
  const elapsedTime = formatDistanceToNow(new Date(job.startedAt), { addSuffix: false });
  const stepMetrics = job.stepMetrics || [];
  
  const lossChartData = stepMetrics.map((m) => ({
    step: m.step,
    epoch: m.epoch,
    trainLoss: m.trainLoss,
    valLoss: m.valLoss,
  }));

  const accuracyChartData = stepMetrics.map((m) => ({
    step: m.step,
    epoch: m.epoch,
    trainAccuracy: m.trainAccuracy ? (m.trainAccuracy * 100).toFixed(1) : null,
    valAccuracy: m.valAccuracy ? (m.valAccuracy * 100).toFixed(1) : null,
  }));

  const lrChartData = stepMetrics.map((m) => ({
    step: m.step,
    learningRate: m.learningRate,
  }));

  const throughputData = stepMetrics.map((m) => ({
    step: m.step,
    throughput: m.throughput?.toFixed(0),
  }));

  const handleEditNotes = () => {
    setEditedNotes(job.notes || "");
    setIsEditingNotes(true);
  };

  const handleSaveNotes = () => {
    updateNotesMutation.mutate(editedNotes);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild data-testid="button-back">
          <Link href="/training">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">{job.name}</h1>
            <Badge className={statusColors[job.status]}>
              <StatusIcon className={`mr-1 h-3 w-3 ${job.status === "running" ? "animate-spin" : ""}`} />
              {job.status}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Training {job.modelName} {job.version} • Started by {job.author}
          </p>
        </div>
        {job.status === "running" && (
          <Button 
            variant="destructive" 
            size="sm" 
            onClick={() => stopTrainingMutation.mutate()}
            disabled={stopTrainingMutation.isPending}
            data-testid="button-stop-training"
          >
            {stopTrainingMutation.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Square className="mr-2 h-4 w-4" />
            )}
            {stopTrainingMutation.isPending ? "Stopping..." : "Stop Training"}
          </Button>
        )}
        {job.status === "queued" && (
          <Button 
            size="sm" 
            onClick={() => startTrainingMutation.mutate()}
            disabled={startTrainingMutation.isPending}
            data-testid="button-start-training"
          >
            {startTrainingMutation.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Play className="mr-2 h-4 w-4" />
            )}
            {startTrainingMutation.isPending ? "Starting..." : "Start Now"}
          </Button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Progress</CardDescription>
            <CardTitle className="text-2xl">{job.progress}%</CardTitle>
          </CardHeader>
          <CardContent>
            <Progress value={job.progress} className="h-2" />
            <p className="text-xs text-muted-foreground mt-2">
              Epoch {job.currentEpoch} / {job.totalEpochs}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Elapsed Time</CardDescription>
            <CardTitle className="text-2xl flex items-center gap-2">
              <Clock className="h-5 w-5 text-muted-foreground" />
              {elapsedTime}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              {job.estimatedCompletion && job.status === "running"
                ? `ETA: ${formatDistanceToNow(new Date(job.estimatedCompletion))}`
                : job.completedAt
                ? `Completed ${formatDistanceToNow(new Date(job.completedAt), { addSuffix: true })}`
                : "Calculating..."}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>GPU Utilization</CardDescription>
            <CardTitle className="text-2xl flex items-center gap-2">
              <Cpu className="h-5 w-5 text-muted-foreground" />
              {job.gpuUtilization}%
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Progress value={job.gpuUtilization} className="h-2" />
            <p className="text-xs text-muted-foreground mt-2">{job.gpuType || "GPU"}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Memory Usage</CardDescription>
            <CardTitle className="text-2xl flex items-center gap-2">
              <HardDrive className="h-5 w-5 text-muted-foreground" />
              {job.memoryUtilization}%
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Progress value={job.memoryUtilization} className="h-2" />
            <p className="text-xs text-muted-foreground mt-2">
              {job.datasetSize ? `${(job.datasetSize / 1000000).toFixed(1)}M samples` : ""}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Current Train Loss</CardDescription>
            <CardTitle className="text-2xl text-orange-600 dark:text-orange-400">
              {job.trainLoss.toFixed(4)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Current Val Loss</CardDescription>
            <CardTitle className="text-2xl text-blue-600 dark:text-blue-400">
              {job.valLoss.toFixed(4)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Best Val Loss</CardDescription>
            <CardTitle className="text-2xl text-green-600 dark:text-green-400">
              {job.bestValLoss?.toFixed(4) || "—"} 
              {job.bestEpoch && (
                <span className="text-sm font-normal text-muted-foreground ml-2">
                  @ epoch {job.bestEpoch}
                </span>
              )}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Tabs defaultValue="metrics" className="space-y-4">
        <TabsList>
          <TabsTrigger value="metrics" data-testid="tab-metrics">Training Metrics</TabsTrigger>
          <TabsTrigger value="config" data-testid="tab-config">Configuration</TabsTrigger>
          <TabsTrigger value="notes" data-testid="tab-notes">Notes</TabsTrigger>
        </TabsList>

        <TabsContent value="metrics" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Loss Curves</CardTitle>
                <CardDescription>Train and validation loss over training steps</CardDescription>
              </CardHeader>
              <CardContent>
                {lossChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={lossChartData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis 
                        dataKey="step" 
                        tick={{ fontSize: 12 }}
                        tickFormatter={(v) => `${(v/1000).toFixed(0)}k`}
                      />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--card))', 
                          border: '1px solid hsl(var(--border))' 
                        }}
                        formatter={(value: number) => value.toFixed(4)}
                      />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="trainLoss" 
                        stroke="#f97316" 
                        name="Train Loss"
                        dot={false}
                        strokeWidth={2}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="valLoss" 
                        stroke="#3b82f6" 
                        name="Val Loss"
                        dot={false}
                        strokeWidth={2}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    No metrics available yet
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Accuracy</CardTitle>
                <CardDescription>Train and validation accuracy over training steps</CardDescription>
              </CardHeader>
              <CardContent>
                {accuracyChartData.length > 0 && accuracyChartData[0].trainAccuracy ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={accuracyChartData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis 
                        dataKey="step" 
                        tick={{ fontSize: 12 }}
                        tickFormatter={(v) => `${(v/1000).toFixed(0)}k`}
                      />
                      <YAxis tick={{ fontSize: 12 }} domain={[40, 100]} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--card))', 
                          border: '1px solid hsl(var(--border))' 
                        }}
                        formatter={(value: number) => `${value}%`}
                      />
                      <Legend />
                      <Area 
                        type="monotone" 
                        dataKey="trainAccuracy" 
                        stroke="#22c55e" 
                        fill="#22c55e20"
                        name="Train Accuracy"
                        strokeWidth={2}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="valAccuracy" 
                        stroke="#8b5cf6" 
                        fill="#8b5cf620"
                        name="Val Accuracy"
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    No accuracy metrics available
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Learning Rate Schedule</CardTitle>
                <CardDescription>Learning rate over training steps</CardDescription>
              </CardHeader>
              <CardContent>
                {lrChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={lrChartData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis 
                        dataKey="step" 
                        tick={{ fontSize: 12 }}
                        tickFormatter={(v) => `${(v/1000).toFixed(0)}k`}
                      />
                      <YAxis 
                        tick={{ fontSize: 12 }} 
                        tickFormatter={(v) => v.toExponential(0)}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--card))', 
                          border: '1px solid hsl(var(--border))' 
                        }}
                        formatter={(value: number) => value.toExponential(4)}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="learningRate" 
                        stroke="#0a66c2" 
                        name="Learning Rate"
                        dot={false}
                        strokeWidth={2}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                    No learning rate data available
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Training Throughput</CardTitle>
                <CardDescription>Samples processed per second</CardDescription>
              </CardHeader>
              <CardContent>
                {throughputData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <AreaChart data={throughputData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis 
                        dataKey="step" 
                        tick={{ fontSize: 12 }}
                        tickFormatter={(v) => `${(v/1000).toFixed(0)}k`}
                      />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--card))', 
                          border: '1px solid hsl(var(--border))' 
                        }}
                        formatter={(value: number) => `${value} samples/s`}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="throughput" 
                        stroke="#06b6d4" 
                        fill="#06b6d420"
                        name="Throughput"
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                    No throughput data available
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {stepMetrics.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Recent Training Steps</CardTitle>
                <CardDescription>Last 10 logged steps</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2 px-3 font-medium">Step</th>
                        <th className="text-left py-2 px-3 font-medium">Epoch</th>
                        <th className="text-left py-2 px-3 font-medium">Time</th>
                        <th className="text-right py-2 px-3 font-medium">Train Loss</th>
                        <th className="text-right py-2 px-3 font-medium">Val Loss</th>
                        <th className="text-right py-2 px-3 font-medium">LR</th>
                        <th className="text-right py-2 px-3 font-medium">Throughput</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stepMetrics.slice(-10).reverse().map((m, i) => (
                        <tr key={i} className="border-b border-border/50">
                          <td className="py-2 px-3 font-mono">{m.step.toLocaleString()}</td>
                          <td className="py-2 px-3">{m.epoch}</td>
                          <td className="py-2 px-3 text-muted-foreground">
                            {format(new Date(m.timestamp), "HH:mm:ss")}
                          </td>
                          <td className="py-2 px-3 text-right font-mono text-orange-600 dark:text-orange-400">
                            {m.trainLoss.toFixed(4)}
                          </td>
                          <td className="py-2 px-3 text-right font-mono text-blue-600 dark:text-blue-400">
                            {m.valLoss.toFixed(4)}
                          </td>
                          <td className="py-2 px-3 text-right font-mono text-muted-foreground">
                            {m.learningRate.toExponential(2)}
                          </td>
                          <td className="py-2 px-3 text-right font-mono">
                            {m.throughput?.toFixed(0)}/s
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="config" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Training Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Framework</p>
                    <p className="font-medium">{job.framework || "Unknown"}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">GPU Type</p>
                    <p className="font-medium">{job.gpuType || "Unknown"}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Batch Size</p>
                    <p className="font-medium">{job.batchSize}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Learning Rate</p>
                    <p className="font-medium font-mono">{job.learningRate}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Total Epochs</p>
                    <p className="font-medium">{job.totalEpochs}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Total Steps</p>
                    <p className="font-medium">{job.totalSteps?.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Dataset Size</p>
                    <p className="font-medium">
                      {job.datasetSize ? `${(job.datasetSize / 1000000).toFixed(2)}M samples` : "Unknown"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Parent Model</p>
                    <p className="font-medium">{job.parentModelId || "New model"}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Hyperparameters</CardTitle>
              </CardHeader>
              <CardContent>
                {job.hyperparameters ? (
                  <div className="space-y-2 text-sm font-mono">
                    {Object.entries(job.hyperparameters).map(([key, value]) => (
                      <div key={key} className="flex justify-between">
                        <span className="text-muted-foreground">{key}:</span>
                        <span>
                          {Array.isArray(value) 
                            ? `[${value.join(", ")}]` 
                            : typeof value === "number" 
                            ? value.toString() 
                            : String(value)}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">No hyperparameters recorded</p>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{job.description || "No description provided"}</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notes" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <div>
                <CardTitle className="text-lg">Training Notes</CardTitle>
                <CardDescription>Add observations, issues, or next steps</CardDescription>
              </div>
              {!isEditingNotes ? (
                <Button variant="outline" size="sm" onClick={handleEditNotes} data-testid="button-edit-notes">
                  <Edit2 className="mr-2 h-4 w-4" />
                  Edit Notes
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    onClick={handleSaveNotes}
                    disabled={updateNotesMutation.isPending}
                    data-testid="button-save-notes"
                  >
                    <Save className="mr-2 h-4 w-4" />
                    Save
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setIsEditingNotes(false)}
                    data-testid="button-cancel-notes"
                  >
                    <X className="mr-2 h-4 w-4" />
                    Cancel
                  </Button>
                </div>
              )}
            </CardHeader>
            <CardContent>
              {isEditingNotes ? (
                <Textarea
                  value={editedNotes}
                  onChange={(e) => setEditedNotes(e.target.value)}
                  placeholder="Add notes about this training run..."
                  className="min-h-[200px]"
                  data-testid="textarea-notes"
                />
              ) : (
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  {job.notes ? (
                    <p className="whitespace-pre-wrap">{job.notes}</p>
                  ) : (
                    <p className="text-muted-foreground italic">No notes yet. Click "Edit Notes" to add observations.</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
