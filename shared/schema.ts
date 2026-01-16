import { z } from "zod";

// Model status enum
export const modelStatusEnum = z.enum(["training", "staged", "production", "deprecated"]);
export type ModelStatus = z.infer<typeof modelStatusEnum>;

// Feature type enum
export const featureTypeEnum = z.enum(["offline", "nearline", "online"]);
export type FeatureType = z.infer<typeof featureTypeEnum>;

// Label type enum
export const labelTypeEnum = z.enum(["binary", "multiclass", "regression", "ranking"]);
export type LabelType = z.infer<typeof labelTypeEnum>;

// Training job status
export const trainingStatusEnum = z.enum(["queued", "running", "completed", "failed", "stopped"]);
export type TrainingStatus = z.infer<typeof trainingStatusEnum>;

// Experiment status
export const experimentStatusEnum = z.enum(["draft", "running", "paused", "completed"]);
export type ExperimentStatus = z.infer<typeof experimentStatusEnum>;

// Alert severity
export const alertSeverityEnum = z.enum(["info", "warning", "critical"]);
export type AlertSeverity = z.infer<typeof alertSeverityEnum>;

// Model Schema
export const modelSchema = z.object({
  id: z.string(),
  name: z.string(),
  version: z.string(),
  status: modelStatusEnum,
  description: z.string(),
  author: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  auc: z.number().min(0).max(1),
  accuracy: z.number().min(0).max(1),
  precision: z.number().min(0).max(1),
  recall: z.number().min(0).max(1),
  f1Score: z.number().min(0).max(1),
  tags: z.array(z.string()),
  featureIds: z.array(z.string()),
  useCaseId: z.string().optional(),
});
export type Model = z.infer<typeof modelSchema>;
export const insertModelSchema = modelSchema.omit({ id: true, createdAt: true, updatedAt: true });
export type InsertModel = z.infer<typeof insertModelSchema>;

// Feature Schema
export const featureSchema = z.object({
  id: z.string(),
  name: z.string(),
  displayName: z.string(),
  type: featureTypeEnum,
  dataType: z.string(),
  fillRate: z.number().min(0).max(100),
  freshness: z.string(),
  description: z.string(),
  ownerTeam: z.string(),
  pipelineLink: z.string().optional(),
  sla: z.string(),
});
export type Feature = z.infer<typeof featureSchema>;
export const insertFeatureSchema = featureSchema.omit({ id: true });
export type InsertFeature = z.infer<typeof insertFeatureSchema>;

// Use Case Schema
export const useCaseSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  surface: z.string(),
  modelId: z.string().optional(),
  modelName: z.string().optional(),
  decision: z.string(),
  currentQps: z.number(),
  p50Latency: z.number(),
  p95Latency: z.number(),
  p99Latency: z.number(),
  errorRate: z.number(),
  status: z.enum(["healthy", "degraded", "down"]),
  featureCount: z.object({
    offline: z.number(),
    nearline: z.number(),
    online: z.number(),
  }),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type UseCase = z.infer<typeof useCaseSchema>;
export const insertUseCaseSchema = useCaseSchema.omit({ id: true, createdAt: true, updatedAt: true });
export type InsertUseCase = z.infer<typeof insertUseCaseSchema>;

// Training Step Metrics
export const trainingStepMetricsSchema = z.object({
  epoch: z.number(),
  step: z.number(),
  timestamp: z.string(),
  trainLoss: z.number(),
  valLoss: z.number(),
  trainAccuracy: z.number().optional(),
  valAccuracy: z.number().optional(),
  learningRate: z.number(),
  gradientNorm: z.number().optional(),
  throughput: z.number().optional(), // samples per second
});
export type TrainingStepMetrics = z.infer<typeof trainingStepMetricsSchema>;

// Training Job Schema
export const trainingJobSchema = z.object({
  id: z.string(),
  name: z.string(),
  modelName: z.string(),
  modelId: z.string().optional(),
  parentModelId: z.string().optional(), // For versioning - which model this was trained from
  version: z.string(),
  status: trainingStatusEnum,
  progress: z.number().min(0).max(100),
  currentEpoch: z.number(),
  totalEpochs: z.number(),
  currentStep: z.number(),
  totalSteps: z.number(),
  trainLoss: z.number(),
  valLoss: z.number(),
  bestValLoss: z.number().optional(),
  bestEpoch: z.number().optional(),
  learningRate: z.number(),
  batchSize: z.number(),
  startedAt: z.string(),
  estimatedCompletion: z.string().optional(),
  completedAt: z.string().optional(),
  author: z.string(),
  gpuUtilization: z.number().min(0).max(100),
  memoryUtilization: z.number().min(0).max(100),
  description: z.string().optional(),
  notes: z.string().optional(),
  hyperparameters: z.record(z.any()).optional(),
  stepMetrics: z.array(trainingStepMetricsSchema).optional(),
  framework: z.string().optional(),
  gpuType: z.string().optional(),
  datasetSize: z.number().optional(), // number of training samples
});
export type TrainingJob = z.infer<typeof trainingJobSchema>;
export const insertTrainingJobSchema = trainingJobSchema.omit({ id: true, startedAt: true });
export type InsertTrainingJob = z.infer<typeof insertTrainingJobSchema>;

// Experiment Schema
export const experimentSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  status: experimentStatusEnum,
  controlModel: z.string(),
  treatmentModel: z.string(),
  trafficSplit: z.number().min(0).max(100),
  startDate: z.string(),
  endDate: z.string().optional(),
  primaryMetric: z.string(),
  controlValue: z.number(),
  treatmentValue: z.number(),
  lift: z.number(),
  pValue: z.number(),
  isSignificant: z.boolean(),
  sampleSize: z.number(),
});
export type Experiment = z.infer<typeof experimentSchema>;
export const insertExperimentSchema = experimentSchema.omit({ id: true });
export type InsertExperiment = z.infer<typeof insertExperimentSchema>;

// Alert Schema
export const alertSchema = z.object({
  id: z.string(),
  title: z.string(),
  message: z.string(),
  severity: alertSeverityEnum,
  source: z.string(),
  timestamp: z.string(),
  acknowledged: z.boolean(),
  acknowledgedBy: z.string().optional(),
  acknowledgedAt: z.string().optional(),
});
export type Alert = z.infer<typeof alertSchema>;
export const insertAlertSchema = alertSchema.omit({ id: true, timestamp: true });
export type InsertAlert = z.infer<typeof insertAlertSchema>;

// Activity Feed Item
export const activitySchema = z.object({
  id: z.string(),
  type: z.enum(["deployment", "training", "alert", "experiment", "model"]),
  title: z.string(),
  description: z.string(),
  timestamp: z.string(),
  user: z.string(),
  status: z.enum(["success", "pending", "failed", "info"]),
});
export type Activity = z.infer<typeof activitySchema>;

// Metrics Data Point
export const metricsPointSchema = z.object({
  timestamp: z.string(),
  qps: z.number(),
  latencyP50: z.number(),
  latencyP95: z.number(),
  latencyP99: z.number(),
  errorRate: z.number(),
});
export type MetricsPoint = z.infer<typeof metricsPointSchema>;

// Dashboard Stats
export const dashboardStatsSchema = z.object({
  activeModels: z.number(),
  totalQps: z.number(),
  avgLatency: z.number(),
  trainingJobsRunning: z.number(),
});
export type DashboardStats = z.infer<typeof dashboardStatsSchema>;

// Pipeline Node for Training Studio
export const pipelineNodeSchema = z.object({
  id: z.string(),
  type: z.enum(["input", "embedding", "model", "output"]),
  position: z.object({ x: z.number(), y: z.number() }),
  data: z.record(z.any()),
});
export type PipelineNode = z.infer<typeof pipelineNodeSchema>;

// Training Configuration
export const trainingConfigSchema = z.object({
  selectedFeatures: z.array(z.string()),
  embeddingType: z.enum(["dense", "sparse", "hybrid"]),
  embeddingDimension: z.number(),
  modelType: z.enum(["xgboost", "neural_network", "transformer", "two_tower"]),
  layers: z.array(z.object({ units: z.number(), activation: z.string() })),
  hyperparameters: z.object({
    learningRate: z.number(),
    batchSize: z.number(),
    epochs: z.number(),
    regularization: z.number(),
  }),
  labelType: labelTypeEnum,
  labelTemplate: z.string(),
  dateRange: z.object({
    start: z.string(),
    end: z.string(),
  }),
  trainSplit: z.number(),
  validationSplit: z.number(),
  testSplit: z.number(),
  samplingStrategy: z.enum(["random", "stratified", "time_based"]),
});
export type TrainingConfig = z.infer<typeof trainingConfigSchema>;

// Keep existing user types for compatibility
export const users = {
  id: "",
  username: "",
  password: "",
};
export type User = { id: string; username: string; password: string };
export type InsertUser = { username: string; password: string };
