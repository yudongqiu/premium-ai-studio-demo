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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
  Plus,
  Cpu,
  MemoryStick,
  X,
  GripVertical,
  Loader2,
  CheckCircle2,
  XCircle,
  ExternalLink,
  AlertCircle,
} from "lucide-react";
import type { Feature, FeatureType, TrainingConfig, TrainingJob } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";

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

const statusConfig = {
  running: { icon: Loader2, color: "text-blue-500", bgColor: "bg-blue-100 dark:bg-blue-900/30", animate: true },
  completed: { icon: CheckCircle2, color: "text-green-500", bgColor: "bg-green-100 dark:bg-green-900/30", animate: false },
  failed: { icon: XCircle, color: "text-red-500", bgColor: "bg-red-100 dark:bg-red-900/30", animate: false },
  queued: { icon: Clock, color: "text-yellow-500", bgColor: "bg-yellow-100 dark:bg-yellow-900/30", animate: false },
  stopped: { icon: Square, color: "text-muted-foreground", bgColor: "bg-muted", animate: false },
};

const labelTemplates = [
  { id: "premium_7d", name: "Converted to Premium within 7 days", type: "binary" },
  { id: "sku_selection", name: "Selected SKU (Career, Business, Sales Nav, Recruiter)", type: "multiclass" },
  { id: "days_to_conversion", name: "Days to conversion", type: "regression" },
  { id: "upsell_ctr_rank", name: "Upsell copy click-through rank", type: "ranking" },
];

export default function TrainStudio() {
  const { toast } = useToast();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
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

  const { data: features, isLoading: featuresLoading } = useQuery<Feature[]>({
    queryKey: ["/api/features"],
  });

  const { data: trainingJobs, isLoading: jobsLoading } = useQuery<TrainingJob[]>({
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
    onSuccess: () => {
      setShowCreateDialog(false);
      toast({
        title: "Training started",
        description: "Your model training job has been queued.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/training-jobs"] });
      // Reset config
      setConfig({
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
    },
  });

  const stopTrainingMutation = useMutation({
    mutationFn: async (jobId: string) => {
      return apiRequest("POST", `/api/training-jobs/${jobId}/stop`);
    },
    onSuccess: () => {
      toast({
        title: "Training stopped",
        description: "Your training job has been stopped.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/training-jobs"] });
    },
  });

  const startJobMutation = useMutation({
    mutationFn: async (jobId: string) => {
      return apiRequest("POST", `/api/training-jobs/${jobId}/start`);
    },
    onSuccess: () => {
      toast({
        title: "Training started",
        description: "Your training job is now running.",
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

  // Stats calculation
  const runningJobs = trainingJobs?.filter(j => j.status === "running").length || 0;
  const queuedJobs = trainingJobs?.filter(j => j.status === "queued").length || 0;
  const completedJobs = trainingJobs?.filter(j => j.status === "completed").length || 0;
  const failedJobs = trainingJobs?.filter(j => j.status === "failed").length || 0;

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)]">
      {/* Header */}
      <div className="p-4 border-b flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold">Training Studio</h1>
          <p className="text-sm text-muted-foreground">
            Manage and monitor your ML training jobs
          </p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)} data-testid="button-create-training">
          <Plus className="mr-2 h-4 w-4" />
          Create Training
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="p-4 grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                <Loader2 className="h-4 w-4 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{runningJobs}</p>
                <p className="text-xs text-muted-foreground">Running</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-yellow-100 dark:bg-yellow-900/30">
                <Clock className="h-4 w-4 text-yellow-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{queuedJobs}</p>
                <p className="text-xs text-muted-foreground">Queued</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{completedJobs}</p>
                <p className="text-xs text-muted-foreground">Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30">
                <XCircle className="h-4 w-4 text-red-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{failedJobs}</p>
                <p className="text-xs text-muted-foreground">Failed</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Training Jobs Table */}
      <div className="flex-1 p-4 pt-0 overflow-hidden">
        <Card className="h-full flex flex-col">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Training Jobs</CardTitle>
            <CardDescription>View and manage all training jobs</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 overflow-hidden p-0">
            <ScrollArea className="h-full">
              {jobsLoading ? (
                <div className="p-6 space-y-3">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="h-16 animate-shimmer rounded-lg" />
                  ))}
                </div>
              ) : trainingJobs && trainingJobs.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Job Name</TableHead>
                      <TableHead>Model</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Progress</TableHead>
                      <TableHead>Started</TableHead>
                      <TableHead>Author</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {trainingJobs.map((job) => {
                      const status = statusConfig[job.status as keyof typeof statusConfig] || statusConfig.stopped;
                      const StatusIcon = status.icon;
                      return (
                        <TableRow key={job.id} data-testid={`training-job-row-${job.id}`}>
                          <TableCell>
                            <Link href={`/training/${job.id}`}>
                              <span className="font-medium hover:underline cursor-pointer">
                                {job.name}
                              </span>
                            </Link>
                            <p className="text-xs text-muted-foreground">{job.version}</p>
                          </TableCell>
                          <TableCell>
                            <span className="text-sm">{job.modelName}</span>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary" className={`${status.bgColor} capitalize`}>
                              <StatusIcon className={`h-3 w-3 mr-1 ${status.color} ${status.animate ? "animate-spin" : ""}`} />
                              {job.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {job.status === "running" || job.status === "completed" ? (
                              <div className="flex items-center gap-2 min-w-[120px]">
                                <Progress value={job.progress} className="h-2 flex-1" />
                                <span className="text-xs text-muted-foreground w-10">{job.progress}%</span>
                              </div>
                            ) : job.status === "queued" ? (
                              <span className="text-xs text-muted-foreground">Waiting...</span>
                            ) : (
                              <span className="text-xs text-muted-foreground">-</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <span className="text-sm text-muted-foreground">
                              {formatDistanceToNow(new Date(job.startedAt), { addSuffix: true })}
                            </span>
                          </TableCell>
                          <TableCell>
                            <span className="text-sm">{job.author}</span>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              {job.status === "running" && (
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    stopTrainingMutation.mutate(job.id);
                                  }}
                                  disabled={stopTrainingMutation.isPending}
                                  data-testid={`button-stop-${job.id}`}
                                >
                                  {stopTrainingMutation.isPending ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                  ) : (
                                    <Square className="h-4 w-4" />
                                  )}
                                </Button>
                              )}
                              {job.status === "queued" && (
                                <Button
                                  size="sm"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    startJobMutation.mutate(job.id);
                                  }}
                                  disabled={startJobMutation.isPending}
                                  data-testid={`button-start-${job.id}`}
                                >
                                  {startJobMutation.isPending ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                  ) : (
                                    <Play className="h-4 w-4" />
                                  )}
                                </Button>
                              )}
                              <Link href={`/training/${job.id}`}>
                                <Button variant="ghost" size="sm" data-testid={`button-view-${job.id}`}>
                                  <ExternalLink className="h-4 w-4" />
                                </Button>
                              </Link>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              ) : (
                <div className="flex flex-col items-center justify-center h-[300px] text-center">
                  <Brain className="h-12 w-12 text-muted-foreground/50 mb-4" />
                  <h3 className="font-semibold text-lg">No training jobs yet</h3>
                  <p className="text-sm text-muted-foreground max-w-sm mt-1">
                    Create your first training job to start training ML models
                  </p>
                  <Button className="mt-4" onClick={() => setShowCreateDialog(true)} data-testid="button-create-first-training">
                    <Plus className="mr-2 h-4 w-4" />
                    Create Training
                  </Button>
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Create Training Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>Create Training Job</DialogTitle>
            <DialogDescription>
              Configure your model training parameters and select features
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex-1 overflow-hidden flex gap-4">
            {/* Feature Selection Panel */}
            <div className="w-64 border-r pr-4 flex flex-col">
              <h3 className="font-medium text-sm mb-2">Feature Selection</h3>
              <ScrollArea className="flex-1 max-h-[400px]">
                <div className="space-y-2">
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

            {/* Configuration Panel */}
            <div className="flex-1 overflow-y-auto">
              <ScrollArea className="h-[400px] pr-4">
                <div className="space-y-6">
                  {/* Selected Features */}
                  <div>
                    <Label className="text-sm font-medium">Selected Features ({config.selectedFeatures?.length || 0})</Label>
                    <div className="mt-2 flex flex-wrap gap-2 min-h-[40px] p-2 border rounded-md">
                      {selectedFeatureObjects.length === 0 ? (
                        <p className="text-xs text-muted-foreground">Click features to select them</p>
                      ) : (
                        selectedFeatureObjects.map((feature) => (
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
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </Badge>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Model Configuration */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Model Type</Label>
                      <Select
                        value={config.modelType}
                        onValueChange={(value) => setConfig((prev) => ({ 
                          ...prev, 
                          modelType: value as TrainingConfig["modelType"] 
                        }))}
                      >
                        <SelectTrigger data-testid="select-model-type">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="neural_network">Neural Network</SelectItem>
                          <SelectItem value="xgboost">XGBoost</SelectItem>
                          <SelectItem value="transformer">Transformer</SelectItem>
                          <SelectItem value="two_tower">Two Tower</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Label Template</Label>
                      <Select
                        value={config.labelTemplate}
                        onValueChange={(value) => {
                          const template = labelTemplates.find((t) => t.id === value);
                          setConfig((prev) => ({
                            ...prev,
                            labelTemplate: value,
                            labelType: (template?.type || "binary") as TrainingConfig["labelType"],
                          }));
                        }}
                      >
                        <SelectTrigger data-testid="select-label-template">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {labelTemplates.map((template) => (
                            <SelectItem key={template.id} value={template.id}>
                              {template.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Hyperparameters */}
                  <div className="space-y-4">
                    <Label className="text-sm font-medium">Hyperparameters</Label>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs">Learning Rate</Label>
                          <span className="text-xs text-muted-foreground">
                            {config.hyperparameters?.learningRate}
                          </span>
                        </div>
                        <Slider
                          value={[Math.log10(config.hyperparameters?.learningRate || 0.001) + 4]}
                          onValueChange={([value]) =>
                            setConfig((prev) => ({
                              ...prev,
                              hyperparameters: {
                                ...prev.hyperparameters!,
                                learningRate: Math.pow(10, value - 4),
                              },
                            }))
                          }
                          min={0}
                          max={3}
                          step={0.1}
                        />
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs">Batch Size</Label>
                          <span className="text-xs text-muted-foreground">
                            {config.hyperparameters?.batchSize}
                          </span>
                        </div>
                        <Slider
                          value={[Math.log2(config.hyperparameters?.batchSize || 256)]}
                          onValueChange={([value]) =>
                            setConfig((prev) => ({
                              ...prev,
                              hyperparameters: {
                                ...prev.hyperparameters!,
                                batchSize: Math.pow(2, Math.round(value)),
                              },
                            }))
                          }
                          min={4}
                          max={12}
                          step={1}
                        />
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs">Epochs</Label>
                          <span className="text-xs text-muted-foreground">
                            {config.hyperparameters?.epochs}
                          </span>
                        </div>
                        <Slider
                          value={[config.hyperparameters?.epochs || 100]}
                          onValueChange={([value]) =>
                            setConfig((prev) => ({
                              ...prev,
                              hyperparameters: {
                                ...prev.hyperparameters!,
                                epochs: value,
                              },
                            }))
                          }
                          min={10}
                          max={500}
                          step={10}
                        />
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs">Regularization</Label>
                          <span className="text-xs text-muted-foreground">
                            {config.hyperparameters?.regularization}
                          </span>
                        </div>
                        <Slider
                          value={[Math.log10(config.hyperparameters?.regularization || 0.01) + 4]}
                          onValueChange={([value]) =>
                            setConfig((prev) => ({
                              ...prev,
                              hyperparameters: {
                                ...prev.hyperparameters!,
                                regularization: Math.pow(10, value - 4),
                              },
                            }))
                          }
                          min={0}
                          max={3}
                          step={0.1}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Data Split */}
                  <div className="space-y-4">
                    <Label className="text-sm font-medium">Data Split</Label>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs">Train</Label>
                          <span className="text-xs text-muted-foreground">{config.trainSplit}%</span>
                        </div>
                        <Slider
                          value={[config.trainSplit || 70]}
                          onValueChange={([value]) => {
                            const remaining = 100 - value;
                            const valRatio = (config.validationSplit || 15) / ((config.validationSplit || 15) + (config.testSplit || 15));
                            setConfig((prev) => ({
                              ...prev,
                              trainSplit: value,
                              validationSplit: Math.round(remaining * valRatio),
                              testSplit: Math.round(remaining * (1 - valRatio)),
                            }));
                          }}
                          min={50}
                          max={90}
                          step={5}
                        />
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs">Validation</Label>
                          <span className="text-xs text-muted-foreground">{config.validationSplit}%</span>
                        </div>
                        <Progress value={config.validationSplit} className="h-2" />
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs">Test</Label>
                          <span className="text-xs text-muted-foreground">{config.testSplit}%</span>
                        </div>
                        <Progress value={config.testSplit} className="h-2" />
                      </div>
                    </div>
                  </div>
                </div>
              </ScrollArea>
            </div>
          </div>

          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => startTrainingMutation.mutate()}
              disabled={!config.selectedFeatures?.length || startTrainingMutation.isPending}
              data-testid="button-confirm-training"
            >
              {startTrainingMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Starting...
                </>
              ) : (
                <>
                  <Play className="mr-2 h-4 w-4" />
                  Start Training
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
