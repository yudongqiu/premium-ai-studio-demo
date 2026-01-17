import { useState, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
  ChevronDown,
  ChevronRight,
  Database,
  Clock,
  Radio,
  Layers,
  Brain,
  Target,
  Play,
  ArrowLeft,
  X,
  GripVertical,
  Loader2,
} from "lucide-react";
import type { Feature, FeatureType, TrainingConfig } from "@shared/schema";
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

export default function TrainNew() {
  const { toast } = useToast();
  const [, navigate] = useLocation();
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
      toast({
        title: "Training started",
        description: "Your model training job has been queued.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/training-jobs"] });
      navigate("/training");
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
      {/* Feature Selection Sidebar */}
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

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="p-4 border-b flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/training")} data-testid="button-back">
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-xl font-bold">Create Training Job</h1>
              <p className="text-sm text-muted-foreground">
                Configure your model training parameters
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => navigate("/training")} data-testid="button-cancel">
              Cancel
            </Button>
            <Button
              onClick={() => startTrainingMutation.mutate()}
              disabled={!config.selectedFeatures?.length || startTrainingMutation.isPending}
              data-testid="button-start-training"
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
          </div>
        </div>

        <ScrollArea className="flex-1 custom-scrollbar">
          <div className="p-6 space-y-6">
            {/* Selected Features */}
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
              {/* Model Configuration */}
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
                    <Label>Embedding Type</Label>
                    <Select
                      value={config.embeddingType}
                      onValueChange={(value) => setConfig((prev) => ({ 
                        ...prev, 
                        embeddingType: value as TrainingConfig["embeddingType"]
                      }))}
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
                    <div className="flex items-center justify-between">
                      <Label>Embedding Dimension</Label>
                      <span className="text-sm text-muted-foreground">{config.embeddingDimension}</span>
                    </div>
                    <Slider
                      value={[config.embeddingDimension || 128]}
                      onValueChange={([value]) => setConfig((prev) => ({ ...prev, embeddingDimension: value }))}
                      min={32}
                      max={512}
                      step={32}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Label Configuration */}
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-primary" />
                    <CardTitle className="text-base">Label Configuration</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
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
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <p className="text-xs text-muted-foreground">
                      <span className="font-medium">Label Type:</span>{" "}
                      <span className="capitalize">{config.labelType}</span>
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Hyperparameters */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Hyperparameters</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">Learning Rate</Label>
                      <span className="text-sm text-muted-foreground">
                        {config.hyperparameters?.learningRate?.toFixed(4)}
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
                      <Label className="text-sm">Batch Size</Label>
                      <span className="text-sm text-muted-foreground">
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
                      <Label className="text-sm">Epochs</Label>
                      <span className="text-sm text-muted-foreground">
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
                      <Label className="text-sm">Regularization</Label>
                      <span className="text-sm text-muted-foreground">
                        {config.hyperparameters?.regularization?.toFixed(4)}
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
                </CardContent>
              </Card>

              {/* Data Split */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Data Split</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">Train Split</Label>
                      <span className="text-sm text-muted-foreground">{config.trainSplit}%</span>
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
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm">Validation</Label>
                        <span className="text-sm text-muted-foreground">{config.validationSplit}%</span>
                      </div>
                      <Progress value={config.validationSplit} className="h-2" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm">Test</Label>
                        <span className="text-sm text-muted-foreground">{config.testSplit}%</span>
                      </div>
                      <Progress value={config.testSplit} className="h-2" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm">Sampling Strategy</Label>
                    <Select
                      value={config.samplingStrategy}
                      onValueChange={(value) => setConfig((prev) => ({ 
                        ...prev, 
                        samplingStrategy: value as TrainingConfig["samplingStrategy"]
                      }))}
                    >
                      <SelectTrigger data-testid="select-sampling-strategy">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="random">Random</SelectItem>
                        <SelectItem value="stratified">Stratified</SelectItem>
                        <SelectItem value="time_based">Time Based</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
