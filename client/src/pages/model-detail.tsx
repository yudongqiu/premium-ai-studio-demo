import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, Link, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { StatusBadge } from "@/components/status-badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  Brain,
  Clock,
  User,
  Tag,
  Layers,
  TrendingUp,
  BarChart3,
  GitBranch,
  Play,
  Pause,
  RotateCcw,
  Download,
  AlertTriangle,
  Sparkles,
  Loader2,
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import type { Model, Feature } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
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

const architectureDetails: Record<string, { type: string; description: string; layers: string[]; framework: string }> = {
  "trial_propensity_v3": {
    type: "Gradient Boosted Trees (XGBoost)",
    description: "Ensemble model using gradient boosting with early stopping and regularization",
    layers: ["Input Layer (18 features)", "Feature Transform", "500 Trees @ max_depth=8", "Leaf Predictions", "Sigmoid Output"],
    framework: "XGBoost 1.7.4"
  },
  "sku_ranking_v2": {
    type: "Two-Tower Neural Network",
    description: "Dual encoder architecture for efficient ranking at scale",
    layers: ["Member Tower (256 → 128 → 64)", "Item Tower (256 → 128 → 64)", "Dot Product Similarity", "Softmax Ranking"],
    framework: "PyTorch 2.1"
  },
  "sku_ranking_v3": {
    type: "Transformer with Cross-Attention",
    description: "Attention-based ranking with contextual feature interactions",
    layers: ["Embedding Layer (d=256)", "4x Self-Attention Blocks", "Cross-Attention", "FFN (512 → 128)", "Ranking Head"],
    framework: "PyTorch 2.1 + Flash Attention"
  },
  "copy_selector_v4": {
    type: "Multi-Armed Bandit + LightGBM",
    description: "Contextual bandit with gradient boosted decision trees for copy selection",
    layers: ["Feature Embedding", "Context Encoder", "200 Trees @ max_depth=6", "Thompson Sampling", "Copy Selection"],
    framework: "LightGBM 4.1"
  },
  "copy_selector_v5": {
    type: "BERT-based Contextual Selector",
    description: "Fine-tuned language model for context-aware copy selection",
    layers: ["BERT Encoder (12 layers)", "Member Context Fusion", "Copy Embedding Pool", "Attention Scoring", "Selection Head"],
    framework: "HuggingFace Transformers"
  },
  "discount_optimizer_v1": {
    type: "Deep Q-Network (DQN)",
    description: "Reinforcement learning model optimizing for long-term revenue",
    layers: ["State Encoder (128)", "Hidden (256 → 256 → 128)", "Q-Value Head (3 actions)", "Epsilon-Greedy Policy"],
    framework: "PyTorch 2.1 + Stable Baselines3"
  },
  "member_engagement_v2": {
    type: "Wide & Deep Network",
    description: "Combines memorization (wide) and generalization (deep) for engagement prediction",
    layers: ["Wide: Linear (12 cross features)", "Deep: MLP (256 → 128 → 64)", "Concatenation Layer", "Sigmoid Output"],
    framework: "TensorFlow 2.14"
  },
  "trial_propensity_v2": {
    type: "Random Forest Classifier",
    description: "Ensemble of decision trees with bootstrap aggregation",
    layers: ["Input Layer (12 features)", "1000 Decision Trees", "Majority Voting", "Probability Calibration"],
    framework: "Scikit-learn 1.3"
  },
};

const hyperparameters: Record<string, Record<string, string | number | boolean>> = {
  "trial_propensity_v3": { learning_rate: 0.05, max_depth: 8, n_estimators: 500, subsample: 0.8, colsample_bytree: 0.8, reg_alpha: 0.1, reg_lambda: 1.0, min_child_weight: 5 },
  "sku_ranking_v2": { learning_rate: 0.001, embedding_dim: 64, hidden_dims: "256-128-64", batch_size: 512, epochs: 50, dropout: 0.2, optimizer: "AdamW", weight_decay: 0.01 },
  "sku_ranking_v3": { learning_rate: 0.0001, d_model: 256, n_heads: 8, n_layers: 4, batch_size: 256, epochs: 100, dropout: 0.1, warmup_steps: 1000, scheduler: "cosine" },
  "copy_selector_v4": { learning_rate: 0.1, num_leaves: 63, max_depth: 6, n_estimators: 200, subsample: 0.7, exploration_rate: 0.1, decay: 0.99 },
  "copy_selector_v5": { learning_rate: 0.00002, model: "bert-base-uncased", batch_size: 32, epochs: 5, max_length: 128, warmup_ratio: 0.1, weight_decay: 0.01 },
  "discount_optimizer_v1": { learning_rate: 0.0005, gamma: 0.99, buffer_size: 100000, batch_size: 64, target_update: 1000, exploration_fraction: 0.1, final_epsilon: 0.02 },
  "member_engagement_v2": { learning_rate: 0.001, wide_features: 12, deep_layers: "256-128-64", batch_size: 256, epochs: 30, dropout: 0.3, l2_reg: 0.001 },
  "trial_propensity_v2": { n_estimators: 1000, max_depth: 12, min_samples_split: 10, min_samples_leaf: 5, max_features: "sqrt", bootstrap: true, class_weight: "balanced" },
};

const trainingCurveData = [
  { epoch: 1, train_loss: 0.693, val_loss: 0.701, train_auc: 0.500, val_auc: 0.498 },
  { epoch: 10, train_loss: 0.521, val_loss: 0.542, train_auc: 0.712, val_auc: 0.698 },
  { epoch: 20, train_loss: 0.412, val_loss: 0.445, train_auc: 0.798, val_auc: 0.776 },
  { epoch: 30, train_loss: 0.345, val_loss: 0.392, train_auc: 0.845, val_auc: 0.821 },
  { epoch: 40, train_loss: 0.298, val_loss: 0.358, train_auc: 0.872, val_auc: 0.847 },
  { epoch: 50, train_loss: 0.267, val_loss: 0.341, train_auc: 0.889, val_auc: 0.863 },
  { epoch: 60, train_loss: 0.245, val_loss: 0.332, train_auc: 0.901, val_auc: 0.874 },
  { epoch: 70, train_loss: 0.228, val_loss: 0.328, train_auc: 0.912, val_auc: 0.882 },
  { epoch: 80, train_loss: 0.215, val_loss: 0.325, train_auc: 0.921, val_auc: 0.887 },
  { epoch: 90, train_loss: 0.205, val_loss: 0.324, train_auc: 0.928, val_auc: 0.890 },
  { epoch: 100, train_loss: 0.198, val_loss: 0.323, train_auc: 0.933, val_auc: 0.891 },
];

const deploymentHistory = [
  { version: "v3.2.1", date: "2026-01-14", status: "current", author: "Sarah Chen", notes: "Hotfix for edge case in feature handling" },
  { version: "v3.2.0", date: "2026-01-10", status: "previous", author: "Sarah Chen", notes: "Added 2 new nearline features" },
  { version: "v3.1.0", date: "2025-12-20", status: "previous", author: "Sarah Chen", notes: "Retrained with Q4 data" },
  { version: "v3.0.0", date: "2025-11-15", status: "previous", author: "Sarah Chen", notes: "Major architecture update to XGBoost" },
];

export default function ModelDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [showTrainDialog, setShowTrainDialog] = useState(false);
  const [trainConfig, setTrainConfig] = useState({
    version: "",
    epochs: 100,
    batchSize: 256,
    learningRate: 0.001,
    description: "",
    notes: "",
  });

  const { data: model, isLoading } = useQuery<Model>({
    queryKey: ["/api/models", id],
  });

  const { data: features } = useQuery<Feature[]>({
    queryKey: ["/api/features"],
  });

  const createTrainingJobMutation = useMutation({
    mutationFn: async () => {
      if (!model) throw new Error("No model loaded");
      const hyperparams = hyperparameters[model.name] || {};
      const arch = architectureDetails[model.name];
      
      const nextVersion = model.version.replace(/v(\d+)\.(\d+)\.(\d+)/, (_, major, minor, patch) => {
        return `v${major}.${parseInt(minor) + 1}.0`;
      });

      return apiRequest("POST", "/api/training-jobs", {
        name: `${model.name}_${trainConfig.version || nextVersion}_training`,
        modelName: model.name,
        modelId: model.id,
        parentModelId: model.id,
        version: trainConfig.version || nextVersion,
        description: trainConfig.description || `Training new version based on ${model.version}`,
        notes: trainConfig.notes,
        framework: arch?.framework || "PyTorch",
        gpuType: "NVIDIA A100 80GB",
        datasetSize: 5000000,
        totalEpochs: trainConfig.epochs,
        batchSize: trainConfig.batchSize,
        learningRate: trainConfig.learningRate,
        author: model.author,
        hyperparameters: {
          ...hyperparams,
          epochs: trainConfig.epochs,
          batch_size: trainConfig.batchSize,
          learning_rate: trainConfig.learningRate,
        },
      });
    },
    onSuccess: async (response) => {
      const job = await response.json();
      queryClient.invalidateQueries({ queryKey: ["/api/training-jobs"] });
      setShowTrainDialog(false);
      toast({
        title: "Training job created",
        description: `Training job ${job.name} has been queued`,
      });
      navigate(`/training/${job.id}`);
    },
    onError: (error) => {
      toast({
        title: "Error creating training job",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleStartTraining = () => {
    createTrainingJobMutation.mutate();
  };

  // Pre-populate version when model loads
  const initializeTrainConfig = () => {
    if (model) {
      const nextVersion = model.version.replace(/v(\d+)\.(\d+)\.(\d+)/, (_, major, minor) => {
        return `v${major}.${parseInt(minor) + 1}.0`;
      });
      const existingHyperparams = hyperparameters[model.name] || {};
      setTrainConfig({
        version: nextVersion,
        epochs: Number(existingHyperparams.epochs) || 100,
        batchSize: Number(existingHyperparams.batch_size || existingHyperparams.batchSize) || 256,
        learningRate: Number(existingHyperparams.learning_rate || existingHyperparams.learningRate) || 0.001,
        description: "",
        notes: "",
      });
    }
  };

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

  if (!model) {
    return (
      <div className="p-6">
        <div className="flex flex-col items-center justify-center py-16">
          <AlertTriangle className="h-12 w-12 text-muted-foreground/50" />
          <p className="mt-4 text-lg font-medium">Model not found</p>
          <Button asChild className="mt-4">
            <Link href="/models">Back to Models</Link>
          </Button>
        </div>
      </div>
    );
  }

  const modelFeatures = features?.filter((f) => model.featureIds.includes(f.id)) || [];
  const arch = architectureDetails[model.name] || architectureDetails["trial_propensity_v3"];
  const hyperparams = hyperparameters[model.name] || hyperparameters["trial_propensity_v3"];

  const featureImportance = modelFeatures.map((f, i) => ({
    name: f.displayName.length > 20 ? f.displayName.slice(0, 20) + "..." : f.displayName,
    importance: Math.max(0.05, 0.35 - i * 0.04 + Math.random() * 0.1),
    fullName: f.displayName,
  })).sort((a, b) => b.importance - a.importance);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/models">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">{model.name}</h1>
            <StatusBadge status={model.status} />
            <Badge variant="outline" className="font-mono">
              {model.version}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-1">{model.description}</p>
        </div>
        <div className="flex items-center gap-2">
          <Dialog open={showTrainDialog} onOpenChange={(open) => {
            setShowTrainDialog(open);
            if (open) initializeTrainConfig();
          }}>
            <DialogTrigger asChild>
              <Button data-testid="button-train-new-version">
                <Sparkles className="mr-2 h-4 w-4" />
                Train New Version
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Train New Version</DialogTitle>
                <DialogDescription>
                  Create a new training job based on {model.name} {model.version}. 
                  All settings are pre-loaded from the current model.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="version">New Version</Label>
                    <Input
                      id="version"
                      value={trainConfig.version}
                      onChange={(e) => setTrainConfig({ ...trainConfig, version: e.target.value })}
                      placeholder="v3.3.0"
                      data-testid="input-version"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="epochs">Epochs</Label>
                    <Input
                      id="epochs"
                      type="number"
                      value={trainConfig.epochs}
                      onChange={(e) => setTrainConfig({ ...trainConfig, epochs: parseInt(e.target.value) || 100 })}
                      data-testid="input-epochs"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="batchSize">Batch Size</Label>
                    <Input
                      id="batchSize"
                      type="number"
                      value={trainConfig.batchSize}
                      onChange={(e) => setTrainConfig({ ...trainConfig, batchSize: parseInt(e.target.value) || 256 })}
                      data-testid="input-batch-size"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="learningRate">Learning Rate</Label>
                    <Input
                      id="learningRate"
                      type="number"
                      step="0.0001"
                      value={trainConfig.learningRate}
                      onChange={(e) => setTrainConfig({ ...trainConfig, learningRate: parseFloat(e.target.value) || 0.001 })}
                      data-testid="input-learning-rate"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Input
                    id="description"
                    value={trainConfig.description}
                    onChange={(e) => setTrainConfig({ ...trainConfig, description: e.target.value })}
                    placeholder="What changes are you making in this version?"
                    data-testid="input-description"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Training Notes</Label>
                  <Textarea
                    id="notes"
                    value={trainConfig.notes}
                    onChange={(e) => setTrainConfig({ ...trainConfig, notes: e.target.value })}
                    placeholder="Add any notes or observations for this training run..."
                    className="min-h-[100px]"
                    data-testid="textarea-training-notes"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowTrainDialog(false)} data-testid="button-cancel-training">
                  Cancel
                </Button>
                <Button 
                  onClick={handleStartTraining} 
                  disabled={createTrainingJobMutation.isPending}
                  data-testid="button-start-training"
                >
                  {createTrainingJobMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating...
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
          {model.status === "staged" && (
            <Button variant="outline" data-testid="button-promote-model">
              <Play className="mr-2 h-4 w-4" />
              Promote to Production
            </Button>
          )}
          {model.status === "production" && (
            <Button variant="outline" data-testid="button-rollback-model">
              <RotateCcw className="mr-2 h-4 w-4" />
              Rollback
            </Button>
          )}
          <Button variant="ghost" size="icon" data-testid="button-download-model">
            <Download className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <BarChart3 className="h-3.5 w-3.5" />
              AUC Score
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{model.auc.toFixed(3)}</div>
            <p className="text-xs text-muted-foreground mt-1">Test set evaluation</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <TrendingUp className="h-3.5 w-3.5" />
              Accuracy
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{(model.accuracy * 100).toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground mt-1">Classification accuracy</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <Layers className="h-3.5 w-3.5" />
              Features
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{model.featureIds.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Input features used</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              Updated
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">
              {formatDistanceToNow(new Date(model.updatedAt), { addSuffix: true })}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {format(new Date(model.updatedAt), "MMM d, yyyy")}
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="architecture" className="space-y-4">
        <TabsList>
          <TabsTrigger value="architecture" data-testid="tab-architecture">
            <Brain className="mr-1.5 h-3.5 w-3.5" />
            Architecture
          </TabsTrigger>
          <TabsTrigger value="metrics" data-testid="tab-metrics">
            <BarChart3 className="mr-1.5 h-3.5 w-3.5" />
            Metrics
          </TabsTrigger>
          <TabsTrigger value="features" data-testid="tab-features">
            <Layers className="mr-1.5 h-3.5 w-3.5" />
            Features
          </TabsTrigger>
          <TabsTrigger value="training" data-testid="tab-training">
            <TrendingUp className="mr-1.5 h-3.5 w-3.5" />
            Training
          </TabsTrigger>
          <TabsTrigger value="deployments" data-testid="tab-deployments">
            <GitBranch className="mr-1.5 h-3.5 w-3.5" />
            Deployments
          </TabsTrigger>
        </TabsList>

        <TabsContent value="architecture" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Model Architecture</CardTitle>
                <CardDescription>{arch.type}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">{arch.description}</p>
                <div>
                  <p className="text-sm font-medium mb-2">Layer Structure</p>
                  <div className="space-y-2">
                    {arch.layers.map((layer, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium">
                          {i + 1}
                        </div>
                        <span className="text-sm font-mono">{layer}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="pt-2 border-t">
                  <p className="text-xs text-muted-foreground">
                    Framework: <span className="font-medium text-foreground">{arch.framework}</span>
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Hyperparameters</CardTitle>
                <CardDescription>Training configuration</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  {Object.entries(hyperparams).map(([key, value]) => (
                    <div key={key} className="space-y-1">
                      <p className="text-xs text-muted-foreground">{key.replace(/_/g, " ")}</p>
                      <p className="text-sm font-mono font-medium">{String(value)}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="metrics" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Classification Metrics</CardTitle>
                <CardDescription>Test set performance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Precision</span>
                      <span className="font-mono">{(model.precision * 100).toFixed(1)}%</span>
                    </div>
                    <Progress value={model.precision * 100} className="h-2" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Recall</span>
                      <span className="font-mono">{(model.recall * 100).toFixed(1)}%</span>
                    </div>
                    <Progress value={model.recall * 100} className="h-2" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>F1 Score</span>
                      <span className="font-mono">{(model.f1Score * 100).toFixed(1)}%</span>
                    </div>
                    <Progress value={model.f1Score * 100} className="h-2" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>AUC-ROC</span>
                      <span className="font-mono">{(model.auc * 100).toFixed(1)}%</span>
                    </div>
                    <Progress value={model.auc * 100} className="h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Feature Importance</CardTitle>
                <CardDescription>Top contributing features</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={featureImportance.slice(0, 6)} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis type="number" domain={[0, 0.4]} className="text-xs" />
                    <YAxis type="category" dataKey="name" width={100} className="text-xs" />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-popover border rounded-md p-2 shadow-md">
                              <p className="text-sm font-medium">{payload[0].payload.fullName}</p>
                              <p className="text-xs text-muted-foreground">
                                Importance: {(payload[0].value as number).toFixed(3)}
                              </p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="importance" radius={[0, 4, 4, 0]}>
                      {featureImportance.slice(0, 6).map((_, index) => (
                        <Cell key={index} className="fill-primary" />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="features" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Input Features</CardTitle>
              <CardDescription>{modelFeatures.length} features used in this model</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Feature</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Data Type</TableHead>
                    <TableHead>Fill Rate</TableHead>
                    <TableHead>Owner</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {modelFeatures.map((feature) => (
                    <TableRow key={feature.id} data-testid={`feature-row-${feature.id}`}>
                      <TableCell>
                        <div>
                          <Link href={`/features/${feature.id}`} className="font-medium hover:underline">
                            {feature.displayName}
                          </Link>
                          <p className="text-xs text-muted-foreground font-mono">{feature.name}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{feature.type}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="font-mono text-xs">
                          {feature.dataType}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={feature.fillRate} className="w-16 h-1.5" />
                          <span className="text-xs text-muted-foreground">{feature.fillRate}%</span>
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

        <TabsContent value="training" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Training Curves</CardTitle>
              <CardDescription>Loss and AUC over training epochs</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={trainingCurveData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="epoch" className="text-xs" />
                  <YAxis yAxisId="left" domain={[0, 1]} className="text-xs" />
                  <YAxis yAxisId="right" orientation="right" domain={[0, 1]} className="text-xs" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--popover))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px",
                    }}
                  />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="train_loss"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={false}
                    name="Train Loss"
                  />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="val_loss"
                    stroke="hsl(var(--destructive))"
                    strokeWidth={2}
                    dot={false}
                    name="Val Loss"
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="val_auc"
                    stroke="hsl(142.1 76.2% 36.3%)"
                    strokeWidth={2}
                    dot={false}
                    name="Val AUC"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Training Duration</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">4h 32m</div>
                <p className="text-xs text-muted-foreground">100 epochs completed</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Training Samples</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">2.4M</div>
                <p className="text-xs text-muted-foreground">80/10/10 split</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>GPU Hours</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">18.1</div>
                <p className="text-xs text-muted-foreground">4x NVIDIA A100</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="deployments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Deployment History</CardTitle>
              <CardDescription>Version history and rollback options</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Version</TableHead>
                    <TableHead>Deployed</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Author</TableHead>
                    <TableHead>Notes</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {deploymentHistory.map((deploy) => (
                    <TableRow key={deploy.version}>
                      <TableCell>
                        <Badge variant="outline" className="font-mono">
                          {deploy.version}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">{deploy.date}</TableCell>
                      <TableCell>
                        {deploy.status === "current" ? (
                          <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                            Current
                          </Badge>
                        ) : (
                          <Badge variant="secondary">Previous</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-sm">{deploy.author}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{deploy.notes}</TableCell>
                      <TableCell>
                        {deploy.status !== "current" && (
                          <Button variant="ghost" size="sm">
                            <RotateCcw className="h-3 w-3 mr-1" />
                            Rollback
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex items-center gap-2 pt-4 border-t">
        <User className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">Created by</span>
        <span className="text-sm font-medium">{model.author}</span>
        <span className="text-muted-foreground">·</span>
        <Clock className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">
          {formatDistanceToNow(new Date(model.createdAt), { addSuffix: true })}
        </span>
        <span className="text-muted-foreground">·</span>
        <Tag className="h-4 w-4 text-muted-foreground" />
        <div className="flex gap-1">
          {model.tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs">
              {tag}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  );
}
