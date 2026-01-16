import { useState, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ChevronDown,
  ChevronRight,
  Database,
  Clock,
  Radio,
  Layers,
  Brain,
  Target,
  Play,
  Square,
  Save,
  Cpu,
  MemoryStick,
  X,
  GripVertical,
  Loader2,
  CheckCircle2,
  XCircle,
  ExternalLink,
} from "lucide-react";
import type { Feature, FeatureType, TrainingConfig, TrainingJob } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const typeIcons = {
  offline: Database,
  nearline: Clock,
  online: Radio,
};

const typeColors = {
  offline: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  nearline: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  online: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
};

const labelTemplates = [
  { id: "premium_7d", name: "Converted to Premium within 7 days", type: "binary" },
  { id: "sku_selection", name: "Selected SKU (Career, Business, Sales Nav, Recruiter)", type: "multiclass" },
  { id: "days_to_conversion", name: "Days to conversion", type: "regression" },
  { id: "upsell_ctr_rank", name: "Upsell copy click-through rank", type: "ranking" },
];

export default function TrainStudio() {
  const { toast } = useToast();
  const [expandedSections, setExpandedSections] = useState<Record<FeatureType, boolean>>({
    offline: true,
    nearline: true,
    online: true,
  });

  const [config, setConfig] = useState<Partial<TrainingConfig>>({
    selectedFeatures: [],
    embeddingType: "dense",
    embeddingDimension: 128,
    modelType: "neural_network",
    layers: [{ units: 256, activation: "relu" }, { units: 128, activation: "relu" }],
    hyperparameters: {
      learningRate: 0.001,
      batchSize: 256,
      epochs: 100,
      regularization: 0.01,
    },
    labelType: "binary",
    labelTemplate: "premium_7d",
    trainSplit: 70,
    validationSplit: 15,
    testSplit: 15,
    samplingStrategy: "stratified",
  });

  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [activeJob, setActiveJob] = useState<TrainingJob | null>(null);

  const { data: features, isLoading: featuresLoading } = useQuery<Feature[]>({
    queryKey: ["/api/features"],
  });

  const { data: trainingJobs } = useQuery<TrainingJob[]>({
    queryKey: ["/api/training-jobs"],
  });

  const startTrainingMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/training-jobs", {
        name: `Training Job ${Date.now()}`,
        modelName: config.modelType || "custom_model",
        config,
      });
      return res.json();
    },
    onSuccess: (job: TrainingJob) => {
      setActiveJob(job);
      setShowConfirmDialog(false);
      toast({
        title: "Training started",
        description: "Your model training job has been queued.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/training-jobs"] });
    },
  });

  const stopTrainingMutation = useMutation({
    mutationFn: async () => {
      if (!activeJob) return;
      return apiRequest("POST", `/api/training-jobs/${activeJob.id}/stop`);
    },
    onSuccess: () => {
      toast({
        title: "Training stopped",
        description: "Your training job has been stopped.",
      });
      setActiveJob(null);
      queryClient.invalidateQueries({ queryKey: ["/api/training-jobs"] });
    },
  });

  const saveCheckpointMutation = useMutation({
    mutationFn: async () => {
      if (!activeJob) return;
      return apiRequest("PATCH", `/api/training-jobs/${activeJob.id}`, {
        notes: `Checkpoint saved at epoch ${activeJob.currentEpoch}`,
      });
    },
    onSuccess: () => {
      toast({
        title: "Checkpoint saved",
        description: `Model checkpoint saved at epoch ${activeJob?.currentEpoch || 0}.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/training-jobs"] });
    },
  });

  const groupedFeatures = features?.reduce(
    (acc, feature) => {
      acc[feature.type].push(feature);
      return acc;
    },
    { offline: [], nearline: [], online: [] } as Record<FeatureType, Feature[]>
  );

  const toggleFeature = useCallback((featureId: string) => {
    setConfig((prev) => {
      const selected = prev.selectedFeatures || [];
      if (selected.includes(featureId)) {
        return { ...prev, selectedFeatures: selected.filter((id) => id !== featureId) };
      } else {
        return { ...prev, selectedFeatures: [...selected, featureId] };
      }
    });
  }, []);

  const removeFeature = useCallback((featureId: string) => {
    setConfig((prev) => ({
      ...prev,
      selectedFeatures: (prev.selectedFeatures || []).filter((id) => id !== featureId),
    }));
  }, []);

  const selectedFeatureObjects = features?.filter((f) =>
    config.selectedFeatures?.includes(f.id)
  ) || [];

  return (
    <div className="flex h-[calc(100vh-3.5rem)]">
      <div className="w-72 border-r bg-card flex flex-col">
        <div className="p-4 border-b">
          <h2 className="font-semibold">Feature Selection</h2>
          <p className="text-xs text-muted-foreground mt-1">
            Click features to add them to your pipeline
          </p>
        </div>
        <ScrollArea className="flex-1 custom-scrollbar">
          <div className="p-2">
            {(["offline", "nearline", "online"] as FeatureType[]).map((type) => {
              const Icon = typeIcons[type];
              const typeFeatures = groupedFeatures?.[type] || [];
              return (
                <Collapsible
                  key={type}
                  open={expandedSections[type]}
                  onOpenChange={(open) =>
                    setExpandedSections((prev) => ({ ...prev, [type]: open }))
                  }
                >
                  <CollapsibleTrigger asChild>
                    <Button
                      variant="ghost"
                      className="w-full justify-between px-2 py-1.5 h-auto"
                      data-testid={`collapse-${type}`}
                    >
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4 text-muted-foreground" />
                        <span className="capitalize font-medium text-sm">{type}</span>
                        <Badge variant="secondary" className="text-xs">
                          {typeFeatures.length}
                        </Badge>
                      </div>
                      {expandedSections[type] ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className="py-1 space-y-0.5">
                      {featuresLoading ? (
                        [...Array(3)].map((_, i) => (
                          <div key={i} className="h-8 mx-2 animate-shimmer rounded" />
                        ))
                      ) : (
                        typeFeatures.map((feature) => {
                          const isSelected = config.selectedFeatures?.includes(feature.id);
                          return (
                            <Button
                              key={feature.id}
                              variant="ghost"
                              size="sm"
                              className={`w-full justify-start px-2 h-auto py-1.5 text-left ${
                                isSelected ? "bg-accent" : ""
                              }`}
                              onClick={() => toggleFeature(feature.id)}
                              data-testid={`feature-${feature.id}`}
                            >
                              <GripVertical className="h-3 w-3 mr-1 text-muted-foreground/50" />
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-medium truncate">
                                  {feature.displayName}
                                </p>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <Badge variant="outline" className="text-[10px] px-1 py-0">
                                    {feature.dataType}
                                  </Badge>
                                  <span className="text-[10px] text-muted-foreground">
                                    {feature.fillRate}%
                                  </span>
                                </div>
                              </div>
                            </Button>
                          );
                        })
                      )}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              );
            })}
          </div>
        </ScrollArea>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="p-4 border-b flex items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold">Training Studio</h1>
            <p className="text-sm text-muted-foreground">
              Configure and train your ML model
            </p>
          </div>
          <div className="flex items-center gap-2">
            {activeJob ? (
              <>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => saveCheckpointMutation.mutate()}
                  disabled={saveCheckpointMutation.isPending}
                  data-testid="button-save-checkpoint"
                >
                  {saveCheckpointMutation.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 h-4 w-4" />
                  )}
                  {saveCheckpointMutation.isPending ? "Saving..." : "Save Checkpoint"}
                </Button>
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
              </>
            ) : (
              <Button
                onClick={() => setShowConfirmDialog(true)}
                disabled={!config.selectedFeatures?.length}
                data-testid="button-start-training"
              >
                <Play className="mr-2 h-4 w-4" />
                Start Training
              </Button>
            )}
          </div>
        </div>

        <ScrollArea className="flex-1 custom-scrollbar">
          <div className="p-6 space-y-6">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Layers className="h-5 w-5 text-primary" />
                  <CardTitle className="text-base">Selected Features</CardTitle>
                </div>
                <CardDescription>
                  {config.selectedFeatures?.length || 0} features selected for training
                </CardDescription>
              </CardHeader>
              <CardContent>
                {selectedFeatureObjects.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    Select features from the left panel to add them here
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {selectedFeatureObjects.map((feature) => (
                      <Badge
                        key={feature.id}
                        variant="secondary"
                        className={`${typeColors[feature.type]} pr-1`}
                      >
                        {feature.displayName}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-4 w-4 ml-1 hover:bg-transparent"
                          onClick={() => removeFeature(feature.id)}
                          data-testid={`remove-feature-${feature.id}`}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Database className="h-5 w-5 text-primary" />
                    <CardTitle className="text-base">Embedding Configuration</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Embedding Type</Label>
                    <Select
                      value={config.embeddingType}
                      onValueChange={(v) =>
                        setConfig((prev) => ({ ...prev, embeddingType: v as any }))
                      }
                    >
                      <SelectTrigger data-testid="select-embedding-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="dense">Dense</SelectItem>
                        <SelectItem value="sparse">Sparse</SelectItem>
                        <SelectItem value="hybrid">Hybrid</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Dimension Size: {config.embeddingDimension}</Label>
                    <Slider
                      value={[config.embeddingDimension || 128]}
                      onValueChange={([v]) =>
                        setConfig((prev) => ({ ...prev, embeddingDimension: v }))
                      }
                      min={64}
                      max={512}
                      step={64}
                      data-testid="slider-embedding-dimension"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>64</span>
                      <span>512</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Brain className="h-5 w-5 text-primary" />
                    <CardTitle className="text-base">Model Architecture</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Model Type</Label>
                    <Select
                      value={config.modelType}
                      onValueChange={(v) =>
                        setConfig((prev) => ({ ...prev, modelType: v as any }))
                      }
                    >
                      <SelectTrigger data-testid="select-model-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="xgboost">XGBoost</SelectItem>
                        <SelectItem value="neural_network">Neural Network</SelectItem>
                        <SelectItem value="transformer">Transformer</SelectItem>
                        <SelectItem value="two_tower">Two-Tower</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Learning Rate</Label>
                      <Input
                        type="number"
                        value={config.hyperparameters?.learningRate}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            hyperparameters: {
                              ...prev.hyperparameters!,
                              learningRate: parseFloat(e.target.value),
                            },
                          }))
                        }
                        step={0.0001}
                        data-testid="input-learning-rate"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Batch Size</Label>
                      <Input
                        type="number"
                        value={config.hyperparameters?.batchSize}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            hyperparameters: {
                              ...prev.hyperparameters!,
                              batchSize: parseInt(e.target.value),
                            },
                          }))
                        }
                        data-testid="input-batch-size"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Epochs</Label>
                      <Input
                        type="number"
                        value={config.hyperparameters?.epochs}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            hyperparameters: {
                              ...prev.hyperparameters!,
                              epochs: parseInt(e.target.value),
                            },
                          }))
                        }
                        data-testid="input-epochs"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Regularization</Label>
                      <Input
                        type="number"
                        value={config.hyperparameters?.regularization}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            hyperparameters: {
                              ...prev.hyperparameters!,
                              regularization: parseFloat(e.target.value),
                            },
                          }))
                        }
                        step={0.001}
                        data-testid="input-regularization"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-primary" />
                    <CardTitle className="text-base">Label Definition</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Label Type</Label>
                    <Select
                      value={config.labelType}
                      onValueChange={(v) =>
                        setConfig((prev) => ({ ...prev, labelType: v as any }))
                      }
                    >
                      <SelectTrigger data-testid="select-label-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="binary">Binary Classification</SelectItem>
                        <SelectItem value="multiclass">Multi-class</SelectItem>
                        <SelectItem value="regression">Regression</SelectItem>
                        <SelectItem value="ranking">Ranking</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Label Template</Label>
                    <Select
                      value={config.labelTemplate}
                      onValueChange={(v) =>
                        setConfig((prev) => ({ ...prev, labelTemplate: v }))
                      }
                    >
                      <SelectTrigger data-testid="select-label-template">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {labelTemplates
                          .filter((t) => t.type === config.labelType)
                          .map((template) => (
                            <SelectItem key={template.id} value={template.id}>
                              {template.name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Data Split Configuration</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Sampling Strategy</Label>
                    <Select
                      value={config.samplingStrategy}
                      onValueChange={(v) =>
                        setConfig((prev) => ({ ...prev, samplingStrategy: v as any }))
                      }
                    >
                      <SelectTrigger data-testid="select-sampling-strategy">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="random">Random</SelectItem>
                        <SelectItem value="stratified">Stratified</SelectItem>
                        <SelectItem value="time_based">Time-based</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-4">
                    <div className="flex justify-between text-sm">
                      <span>Train: {config.trainSplit}%</span>
                      <span>Val: {config.validationSplit}%</span>
                      <span>Test: {config.testSplit}%</span>
                    </div>
                    <div className="flex gap-1 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-primary"
                        style={{ width: `${config.trainSplit}%` }}
                      />
                      <div
                        className="bg-chart-2"
                        style={{ width: `${config.validationSplit}%` }}
                      />
                      <div
                        className="bg-chart-3"
                        style={{ width: `${config.testSplit}%` }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {activeJob && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Training Progress</CardTitle>
                  <CardDescription>
                    Epoch {activeJob.currentEpoch} / {activeJob.totalEpochs}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Progress value={activeJob.progress} className="h-2" />
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Train Loss</p>
                      <p className="text-lg font-semibold">{activeJob.trainLoss.toFixed(4)}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Val Loss</p>
                      <p className="text-lg font-semibold">{activeJob.valLoss.toFixed(4)}</p>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Cpu className="h-3 w-3" />
                        GPU
                      </div>
                      <div className="flex items-center gap-2">
                        <Progress value={activeJob.gpuUtilization} className="h-1.5 flex-1" />
                        <span className="text-sm font-medium">{activeJob.gpuUtilization}%</span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MemoryStick className="h-3 w-3" />
                        Memory
                      </div>
                      <div className="flex items-center gap-2">
                        <Progress value={activeJob.memoryUtilization} className="h-1.5 flex-1" />
                        <span className="text-sm font-medium">{activeJob.memoryUtilization}%</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Training Jobs List */}
            {trainingJobs && trainingJobs.length > 0 && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Training Jobs</CardTitle>
                  <CardDescription>Recent and active training jobs</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {trainingJobs.map((job) => {
                    const StatusIcon = job.status === "running" ? Loader2 
                      : job.status === "completed" ? CheckCircle2 
                      : job.status === "failed" ? XCircle 
                      : job.status === "queued" ? Clock
                      : Square;
                    const statusColor = job.status === "running" ? "text-blue-500" 
                      : job.status === "completed" ? "text-green-500" 
                      : job.status === "failed" ? "text-red-500" 
                      : job.status === "queued" ? "text-yellow-500"
                      : "text-muted-foreground";
                    return (
                      <Link key={job.id} href={`/training/${job.id}`}>
                        <div 
                          className="flex items-center justify-between p-3 rounded-lg border hover-elevate cursor-pointer"
                          data-testid={`training-job-row-${job.id}`}
                        >
                          <div className="flex items-center gap-3">
                            <StatusIcon className={`h-4 w-4 ${statusColor} ${job.status === "running" ? "animate-spin" : ""}`} />
                            <div>
                              <p className="font-medium text-sm">{job.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {job.version} • {job.author}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            {job.status === "running" && (
                              <div className="flex items-center gap-2">
                                <Progress value={job.progress} className="w-20 h-1.5" />
                                <span className="text-xs text-muted-foreground">{job.progress}%</span>
                              </div>
                            )}
                            <Badge variant="outline" className="capitalize text-xs">
                              {job.status}
                            </Badge>
                            <ExternalLink className="h-4 w-4 text-muted-foreground" />
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </CardContent>
              </Card>
            )}
          </div>
        </ScrollArea>
      </div>

      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Start Training Job</DialogTitle>
            <DialogDescription>
              You're about to start a training job with {config.selectedFeatures?.length} features.
              This will consume GPU resources.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-2">
            <p className="text-sm">
              <span className="text-muted-foreground">Model Type:</span>{" "}
              <span className="font-medium capitalize">{config.modelType?.replace("_", " ")}</span>
            </p>
            <p className="text-sm">
              <span className="text-muted-foreground">Epochs:</span>{" "}
              <span className="font-medium">{config.hyperparameters?.epochs}</span>
            </p>
            <p className="text-sm">
              <span className="text-muted-foreground">Estimated Time:</span>{" "}
              <span className="font-medium">~45 minutes</span>
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfirmDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => startTrainingMutation.mutate()}
              disabled={startTrainingMutation.isPending}
              data-testid="button-confirm-training"
            >
              {startTrainingMutation.isPending ? "Starting..." : "Start Training"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
