import { randomUUID } from "crypto";
import type {
  Model,
  InsertModel,
  Feature,
  InsertFeature,
  UseCase,
  InsertUseCase,
  TrainingJob,
  InsertTrainingJob,
  Experiment,
  InsertExperiment,
  Alert,
  InsertAlert,
  Activity,
  DashboardStats,
  MetricsPoint,
} from "@shared/schema";

export interface IStorage {
  // Models
  getModels(): Promise<Model[]>;
  getModel(id: string): Promise<Model | undefined>;
  createModel(model: InsertModel): Promise<Model>;
  updateModel(id: string, model: Partial<Model>): Promise<Model | undefined>;

  // Features
  getFeatures(): Promise<Feature[]>;
  getFeature(id: string): Promise<Feature | undefined>;
  createFeature(feature: InsertFeature): Promise<Feature>;

  // Use Cases
  getUseCases(): Promise<UseCase[]>;
  getUseCase(id: string): Promise<UseCase | undefined>;
  createUseCase(useCase: InsertUseCase): Promise<UseCase>;
  updateUseCase(id: string, useCase: Partial<UseCase>): Promise<UseCase | undefined>;

  // Training Jobs
  getTrainingJobs(): Promise<TrainingJob[]>;
  getTrainingJob(id: string): Promise<TrainingJob | undefined>;
  createTrainingJob(job: InsertTrainingJob): Promise<TrainingJob>;
  updateTrainingJob(id: string, job: Partial<TrainingJob>): Promise<TrainingJob | undefined>;

  // Experiments
  getExperiments(): Promise<Experiment[]>;
  getExperiment(id: string): Promise<Experiment | undefined>;
  createExperiment(experiment: InsertExperiment): Promise<Experiment>;
  updateExperiment(id: string, experiment: Partial<Experiment>): Promise<Experiment | undefined>;

  // Alerts
  getAlerts(): Promise<Alert[]>;
  getAlert(id: string): Promise<Alert | undefined>;
  createAlert(alert: InsertAlert): Promise<Alert>;
  acknowledgeAlert(id: string, acknowledgedBy: string): Promise<Alert | undefined>;

  // Dashboard
  getDashboardStats(): Promise<DashboardStats>;
  getActivities(): Promise<Activity[]>;
  getMetrics(): Promise<MetricsPoint[]>;
}

function generateMetricsData(): MetricsPoint[] {
  const data: MetricsPoint[] = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    data.push({
      timestamp: date.toISOString(),
      qps: 65000 + Math.floor(Math.random() * 10000),
      latencyP50: 8 + Math.floor(Math.random() * 4),
      latencyP95: 25 + Math.floor(Math.random() * 10),
      latencyP99: 50 + Math.floor(Math.random() * 20),
      errorRate: 0.01 + Math.random() * 0.02,
    });
  }
  return data;
}

function generateActivities(): Activity[] {
  const activities: Activity[] = [
    {
      id: "act-1",
      type: "deployment",
      title: "Model Deployed",
      description: "trial_propensity_v3 promoted to production",
      timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
      user: "Sarah Chen",
      status: "success",
    },
    {
      id: "act-2",
      type: "training",
      title: "Training Completed",
      description: "sku_ranking_v3 finished training with 0.892 AUC",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
      user: "Mike Johnson",
      status: "success",
    },
    {
      id: "act-3",
      type: "alert",
      title: "Latency Warning",
      description: "discount_optimizer_v1 P99 exceeded 100ms threshold",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
      user: "System",
      status: "pending",
    },
    {
      id: "act-4",
      type: "experiment",
      title: "Experiment Started",
      description: "A/B test for new premium trial copy variants",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
      user: "Emily Brown",
      status: "info",
    },
    {
      id: "act-5",
      type: "model",
      title: "Model Staged",
      description: "copy_selector_v5 ready for A/B testing",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
      user: "Alex Kim",
      status: "success",
    },
    {
      id: "act-6",
      type: "training",
      title: "Training Started",
      description: "member_engagement_predictor_v2 queued for training",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 16).toISOString(),
      user: "David Lee",
      status: "pending",
    },
  ];
  return activities;
}

// Generate realistic training step metrics for a job
function generateTrainingStepMetrics(
  totalEpochs: number, 
  stepsPerEpoch: number, 
  startTime: Date, 
  completed: boolean = false,
  failed: boolean = false
) {
  const metrics = [];
  const epochs = completed ? totalEpochs : totalEpochs;
  const baseTrainLoss = 1.2 + Math.random() * 0.3;
  const baseValLoss = 1.3 + Math.random() * 0.3;
  const baseLR = 0.001;
  
  // Calculate time per step based on realistic training duration
  const totalDuration = completed ? 6 * 60 * 60 * 1000 : epochs * 3.5 * 60 * 1000; // ~3.5 min per epoch
  const timePerStep = totalDuration / (epochs * stepsPerEpoch / 10); // log every 10 steps
  
  for (let epoch = 1; epoch <= epochs; epoch++) {
    // Log metrics every 10 steps
    for (let step = stepsPerEpoch / 10; step <= stepsPerEpoch; step += stepsPerEpoch / 10) {
      const globalStep = (epoch - 1) * stepsPerEpoch + step;
      const progress = globalStep / (totalEpochs * stepsPerEpoch);
      
      // Realistic loss decay with some noise
      const lossDecay = Math.exp(-progress * 2.5);
      const noise = 0.02 * (Math.random() - 0.5);
      
      // Training loss decreases over time
      let trainLoss = baseTrainLoss * lossDecay + 0.15 + noise;
      let valLoss = baseValLoss * lossDecay + 0.18 + noise * 1.5;
      
      // If job failed, simulate divergence
      if (failed && epoch > totalEpochs * 0.7) {
        trainLoss += (epoch - totalEpochs * 0.7) * 0.05;
        valLoss += (epoch - totalEpochs * 0.7) * 0.1;
      }
      
      // Accuracy improves inversely to loss
      const trainAccuracy = Math.min(0.95, 0.5 + (1 - lossDecay) * 0.4 + noise * 0.5);
      const valAccuracy = Math.min(0.93, 0.48 + (1 - lossDecay) * 0.38 + noise * 0.5);
      
      // Learning rate with warmup and decay
      let lr = baseLR;
      if (progress < 0.05) {
        lr = baseLR * (progress / 0.05); // warmup
      } else {
        lr = baseLR * (1 - progress * 0.7); // linear decay
      }
      
      const timestamp = new Date(startTime.getTime() + globalStep / 10 * timePerStep);
      
      metrics.push({
        epoch,
        step: globalStep,
        timestamp: timestamp.toISOString(),
        trainLoss: Math.max(0.1, trainLoss),
        valLoss: Math.max(0.12, valLoss),
        trainAccuracy,
        valAccuracy,
        learningRate: Math.max(0.00001, lr),
        gradientNorm: 0.5 + Math.random() * 1.5,
        throughput: 450 + Math.random() * 100, // samples/sec
      });
    }
  }
  
  return metrics;
}

export class MemStorage implements IStorage {
  private models: Map<string, Model>;
  private features: Map<string, Feature>;
  private useCases: Map<string, UseCase>;
  private trainingJobs: Map<string, TrainingJob>;
  private experiments: Map<string, Experiment>;
  private alerts: Map<string, Alert>;

  constructor() {
    this.models = new Map();
    this.features = new Map();
    this.useCases = new Map();
    this.trainingJobs = new Map();
    this.experiments = new Map();
    this.alerts = new Map();
    this.seedData();
  }

  private seedData() {
    // Seed Models
    const models: Model[] = [
      {
        id: "model-1",
        name: "trial_propensity_v3",
        version: "v3.2.1",
        status: "production",
        description: "Predicts likelihood of member converting to Premium trial",
        author: "Sarah Chen",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString(),
        updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
        auc: 0.891,
        accuracy: 0.847,
        precision: 0.823,
        recall: 0.801,
        f1Score: 0.812,
        tags: ["premium", "conversion", "production"],
        featureIds: ["f1", "f2", "f3", "f5", "f7", "f8"],
        useCaseId: "uc-1",
      },
      {
        id: "model-2",
        name: "sku_ranking_v2",
        version: "v2.1.0",
        status: "production",
        description: "Ranks Premium SKUs for optimal presentation order",
        author: "Mike Johnson",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 45).toISOString(),
        updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
        auc: 0.867,
        accuracy: 0.812,
        precision: 0.798,
        recall: 0.815,
        f1Score: 0.806,
        tags: ["ranking", "premium", "production"],
        featureIds: ["f1", "f4", "f6", "f9", "f11"],
        useCaseId: "uc-2",
      },
      {
        id: "model-3",
        name: "copy_selector_v4",
        version: "v4.0.3",
        status: "production",
        description: "Selects optimal marketing copy for upsell surfaces",
        author: "Emily Brown",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60).toISOString(),
        updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
        auc: 0.834,
        accuracy: 0.789,
        precision: 0.776,
        recall: 0.792,
        f1Score: 0.784,
        tags: ["copy", "upsell", "production"],
        featureIds: ["f2", "f3", "f10", "f12", "f13"],
        useCaseId: "uc-3",
      },
      {
        id: "model-4",
        name: "discount_optimizer_v1",
        version: "v1.5.2",
        status: "production",
        description: "Optimizes discount depth for checkout conversions",
        author: "Alex Kim",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 90).toISOString(),
        updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
        auc: 0.856,
        accuracy: 0.821,
        precision: 0.834,
        recall: 0.808,
        f1Score: 0.821,
        tags: ["pricing", "discount", "production"],
        featureIds: ["f1", "f5", "f7", "f14", "f15"],
        useCaseId: "uc-4",
      },
      {
        id: "model-5",
        name: "sku_ranking_v3",
        version: "v3.0.0",
        status: "staged",
        description: "Next generation SKU ranking with transformer architecture",
        author: "Mike Johnson",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
        updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
        auc: 0.892,
        accuracy: 0.845,
        precision: 0.831,
        recall: 0.847,
        f1Score: 0.839,
        tags: ["ranking", "premium", "staged", "transformer"],
        featureIds: ["f1", "f4", "f6", "f9", "f11", "f16"],
      },
      {
        id: "model-6",
        name: "copy_selector_v5",
        version: "v5.0.0-beta",
        status: "staged",
        description: "Enhanced copy selection with context-aware embeddings",
        author: "Emily Brown",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
        updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
        auc: 0.858,
        accuracy: 0.812,
        precision: 0.798,
        recall: 0.824,
        f1Score: 0.811,
        tags: ["copy", "upsell", "staged"],
        featureIds: ["f2", "f3", "f10", "f12", "f13", "f17"],
      },
      {
        id: "model-7",
        name: "member_engagement_v2",
        version: "v2.0.0",
        status: "training",
        description: "Predicts member engagement scores for targeting",
        author: "David Lee",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
        updatedAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
        auc: 0.0,
        accuracy: 0.0,
        precision: 0.0,
        recall: 0.0,
        f1Score: 0.0,
        tags: ["engagement", "training"],
        featureIds: ["f1", "f2", "f8", "f9", "f18"],
      },
      {
        id: "model-8",
        name: "trial_propensity_v2",
        version: "v2.8.0",
        status: "deprecated",
        description: "Previous generation trial propensity model",
        author: "Sarah Chen",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 120).toISOString(),
        updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString(),
        auc: 0.845,
        accuracy: 0.801,
        precision: 0.787,
        recall: 0.765,
        f1Score: 0.776,
        tags: ["premium", "conversion", "deprecated"],
        featureIds: ["f1", "f2", "f3", "f5"],
      },
    ];
    models.forEach((m) => this.models.set(m.id, m));

    // Seed Features
    const features: Feature[] = [
      // Offline Features
      { id: "f1", name: "member_tenure_days", displayName: "Member Tenure (Days)", type: "offline", dataType: "int", fillRate: 99.8, freshness: "daily", description: "Number of days since member joined", ownerTeam: "Member Platform", sla: "24h" },
      { id: "f2", name: "historical_engagement_score", displayName: "Historical Engagement Score", type: "offline", dataType: "float", fillRate: 98.5, freshness: "daily", description: "Aggregate engagement score based on historical activity", ownerTeam: "Analytics", sla: "24h" },
      { id: "f3", name: "industry_category", displayName: "Industry Category", type: "offline", dataType: "categorical", fillRate: 94.2, freshness: "weekly", description: "Primary industry of the member", ownerTeam: "Member Platform", sla: "7d" },
      { id: "f4", name: "company_size", displayName: "Company Size", type: "offline", dataType: "categorical", fillRate: 87.6, freshness: "weekly", description: "Size category of member's company", ownerTeam: "Company Graph", sla: "7d" },
      { id: "f5", name: "job_function", displayName: "Job Function", type: "offline", dataType: "categorical", fillRate: 91.3, freshness: "weekly", description: "Primary job function of the member", ownerTeam: "Member Platform", sla: "7d" },
      { id: "f6", name: "past_subscription_history", displayName: "Past Subscription History", type: "offline", dataType: "json", fillRate: 100, freshness: "daily", description: "History of past premium subscriptions", ownerTeam: "Subscriptions", sla: "24h" },
      { id: "f7", name: "content_consumption_pattern", displayName: "Content Consumption Pattern", type: "offline", dataType: "embedding", fillRate: 96.4, freshness: "daily", description: "Embedding of content consumption behavior", ownerTeam: "Content Team", sla: "24h" },
      // Nearline Features
      { id: "f8", name: "recent_profile_views_7d", displayName: "Recent Profile Views (7d)", type: "nearline", dataType: "int", fillRate: 100, freshness: "hourly", description: "Profile views in the last 7 days", ownerTeam: "Analytics", sla: "1h" },
      { id: "f9", name: "recent_job_applications_7d", displayName: "Recent Job Applications (7d)", type: "nearline", dataType: "int", fillRate: 100, freshness: "hourly", description: "Job applications in the last 7 days", ownerTeam: "Jobs Team", sla: "1h" },
      { id: "f10", name: "recent_inmails_sent_7d", displayName: "Recent InMails Sent (7d)", type: "nearline", dataType: "int", fillRate: 100, freshness: "hourly", description: "InMails sent in the last 7 days", ownerTeam: "Messaging", sla: "1h" },
      { id: "f11", name: "session_frequency", displayName: "Session Frequency", type: "nearline", dataType: "float", fillRate: 99.9, freshness: "hourly", description: "Average sessions per day over the last week", ownerTeam: "Analytics", sla: "1h" },
      { id: "f12", name: "feature_usage_intensity", displayName: "Feature Usage Intensity", type: "nearline", dataType: "embedding", fillRate: 98.7, freshness: "hourly", description: "Intensity scores for premium feature usage", ownerTeam: "Product", sla: "1h" },
      // Online Features
      { id: "f13", name: "current_session_duration", displayName: "Current Session Duration", type: "online", dataType: "int", fillRate: 100, freshness: "real-time", description: "Duration of current session in seconds", ownerTeam: "Session Team", sla: "real-time" },
      { id: "f14", name: "pages_viewed_this_session", displayName: "Pages Viewed This Session", type: "online", dataType: "int", fillRate: 100, freshness: "real-time", description: "Number of pages viewed in current session", ownerTeam: "Session Team", sla: "real-time" },
      { id: "f15", name: "current_page_context", displayName: "Current Page Context", type: "online", dataType: "categorical", fillRate: 100, freshness: "real-time", description: "Context of the current page being viewed", ownerTeam: "Frontend", sla: "real-time" },
      { id: "f16", name: "device_type", displayName: "Device Type", type: "online", dataType: "categorical", fillRate: 100, freshness: "real-time", description: "Type of device being used", ownerTeam: "Frontend", sla: "real-time" },
      { id: "f17", name: "geo_location", displayName: "Geo Location", type: "online", dataType: "categorical", fillRate: 99.5, freshness: "real-time", description: "Geographic location of the member", ownerTeam: "Geo Team", sla: "real-time" },
      { id: "f18", name: "time_of_day", displayName: "Time of Day", type: "online", dataType: "categorical", fillRate: 100, freshness: "real-time", description: "Current time of day bucket", ownerTeam: "Frontend", sla: "real-time" },
    ];
    features.forEach((f) => this.features.set(f.id, f));

    // Seed Use Cases
    const useCases: UseCase[] = [
      {
        id: "uc-1",
        name: "Premium Trial Recommendation",
        description: "Surface free trial offers to members most likely to convert",
        surface: "Homepage upsell banner",
        modelId: "model-1",
        modelName: "trial_propensity_v3",
        decision: "Which members see free trial offer",
        currentQps: 12500,
        p50Latency: 8,
        p95Latency: 22,
        p99Latency: 45,
        errorRate: 0.001,
        status: "healthy",
        featureCount: { offline: 4, nearline: 3, online: 2 },
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 180).toISOString(),
        updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
      },
      {
        id: "uc-2",
        name: "SKU Recommendation",
        description: "Optimize the order of Premium products shown to each member",
        surface: "Premium landing page",
        modelId: "model-2",
        modelName: "sku_ranking_v2",
        decision: "Order of Premium products shown",
        currentQps: 8200,
        p50Latency: 15,
        p95Latency: 38,
        p99Latency: 72,
        errorRate: 0.002,
        status: "healthy",
        featureCount: { offline: 3, nearline: 2, online: 1 },
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 150).toISOString(),
        updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
      },
      {
        id: "uc-3",
        name: "Upsell Copy Optimization",
        description: "Select the most effective marketing copy for upsell surfaces",
        surface: "Multiple (InMail, Job Search, Profile Views)",
        modelId: "model-3",
        modelName: "copy_selector_v4",
        decision: "Which marketing copy to display",
        currentQps: 45000,
        p50Latency: 5,
        p95Latency: 12,
        p99Latency: 28,
        errorRate: 0.0005,
        status: "healthy",
        featureCount: { offline: 2, nearline: 2, online: 3 },
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 200).toISOString(),
        updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
      },
      {
        id: "uc-4",
        name: "Discount Depth Personalization",
        description: "Personalize discount percentage at checkout",
        surface: "Checkout page",
        modelId: "model-4",
        modelName: "discount_optimizer_v1",
        decision: "Discount percentage (0%, 20%, 50%)",
        currentQps: 3100,
        p50Latency: 12,
        p95Latency: 35,
        p99Latency: 85,
        errorRate: 0.003,
        status: "degraded",
        featureCount: { offline: 3, nearline: 1, online: 2 },
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 90).toISOString(),
        updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
      },
    ];
    useCases.forEach((uc) => this.useCases.set(uc.id, uc));

    // Seed Training Jobs with realistic multi-hour runs and step metrics
    const trainingJobs: TrainingJob[] = [
      {
        id: "tj-1",
        name: "member_engagement_v2_training",
        modelName: "member_engagement_v2",
        modelId: "model-5",
        parentModelId: "model-5",
        version: "v2.1",
        status: "running",
        progress: 67,
        currentEpoch: 67,
        totalEpochs: 100,
        currentStep: 13400,
        totalSteps: 20000,
        trainLoss: 0.3245,
        valLoss: 0.3512,
        bestValLoss: 0.3198,
        bestEpoch: 52,
        learningRate: 0.0008,
        batchSize: 256,
        startedAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(), // 4 hours ago
        estimatedCompletion: new Date(Date.now() + 1000 * 60 * 60 * 2).toISOString(),
        author: "David Lee",
        gpuUtilization: 87,
        memoryUtilization: 72,
        description: "Training member engagement model with new behavioral features",
        notes: "Using cosine annealing LR schedule. Added 3 new connection strength features.",
        framework: "PyTorch",
        gpuType: "NVIDIA A100 80GB",
        datasetSize: 5120000,
        hyperparameters: {
          optimizer: "AdamW",
          weight_decay: 0.01,
          warmup_steps: 500,
          lr_scheduler: "cosine_annealing",
          hidden_dims: [512, 256, 128],
          dropout: 0.2,
          attention_heads: 8,
        },
        stepMetrics: generateTrainingStepMetrics(67, 200, new Date(Date.now() - 1000 * 60 * 60 * 4)),
      },
      {
        id: "tj-2",
        name: "sku_ranking_v4_training",
        modelName: "sku_ranking_v4",
        modelId: "model-1",
        parentModelId: "model-1",
        version: "v4.0",
        status: "running",
        progress: 23,
        currentEpoch: 23,
        totalEpochs: 100,
        currentStep: 9200,
        totalSteps: 40000,
        trainLoss: 0.4521,
        valLoss: 0.4892,
        bestValLoss: 0.4756,
        bestEpoch: 18,
        learningRate: 0.001,
        batchSize: 512,
        startedAt: new Date(Date.now() - 1000 * 60 * 60 * 2.5).toISOString(), // 2.5 hours ago
        estimatedCompletion: new Date(Date.now() + 1000 * 60 * 60 * 8).toISOString(),
        author: "Sarah Chen",
        gpuUtilization: 92,
        memoryUtilization: 85,
        description: "Training new ranking model with transformer architecture",
        notes: "Experimenting with multi-head attention. Increased embedding dimension to 256.",
        framework: "PyTorch",
        gpuType: "NVIDIA A100 80GB",
        datasetSize: 12800000,
        hyperparameters: {
          optimizer: "AdamW",
          weight_decay: 0.02,
          warmup_steps: 1000,
          lr_scheduler: "linear_warmup_cosine",
          num_heads: 8,
          num_layers: 6,
          d_model: 256,
          d_ff: 1024,
          dropout: 0.1,
        },
        stepMetrics: generateTrainingStepMetrics(23, 400, new Date(Date.now() - 1000 * 60 * 60 * 2.5)),
      },
      {
        id: "tj-3",
        name: "trial_propensity_v4_training",
        modelName: "trial_propensity_v4",
        modelId: "model-2",
        parentModelId: "model-2",
        version: "v4.0",
        status: "completed",
        progress: 100,
        currentEpoch: 80,
        totalEpochs: 80,
        currentStep: 32000,
        totalSteps: 32000,
        trainLoss: 0.2145,
        valLoss: 0.2312,
        bestValLoss: 0.2198,
        bestEpoch: 72,
        learningRate: 0.0001,
        batchSize: 256,
        startedAt: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(), // 8 hours ago
        completedAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // completed 2 hours ago
        author: "Mike Johnson",
        gpuUtilization: 0,
        memoryUtilization: 0,
        description: "Improved trial propensity model with XGBoost ensemble",
        notes: "Best performing model so far. AUC improved by 3.2% over v3. Ready for A/B test.",
        framework: "XGBoost",
        gpuType: "NVIDIA V100 32GB",
        datasetSize: 8192000,
        hyperparameters: {
          n_estimators: 500,
          max_depth: 8,
          learning_rate: 0.05,
          subsample: 0.8,
          colsample_bytree: 0.8,
          min_child_weight: 3,
          gamma: 0.1,
          reg_alpha: 0.1,
          reg_lambda: 1.0,
        },
        stepMetrics: generateTrainingStepMetrics(80, 400, new Date(Date.now() - 1000 * 60 * 60 * 8), true),
      },
      {
        id: "tj-4",
        name: "churn_predictor_v1_training",
        modelName: "churn_predictor_v1",
        version: "v1.0",
        status: "queued",
        progress: 0,
        currentEpoch: 0,
        totalEpochs: 150,
        currentStep: 0,
        totalSteps: 60000,
        trainLoss: 0,
        valLoss: 0,
        learningRate: 0.0005,
        batchSize: 512,
        startedAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
        estimatedCompletion: new Date(Date.now() + 1000 * 60 * 60 * 10).toISOString(),
        author: "Sarah Chen",
        gpuUtilization: 0,
        memoryUtilization: 0,
        description: "New churn prediction model using BERT embeddings for activity text",
        notes: "Waiting for GPU resources. Will use pretrained LI-BERT base model.",
        framework: "PyTorch + HuggingFace",
        gpuType: "NVIDIA A100 80GB",
        datasetSize: 4500000,
        hyperparameters: {
          base_model: "linkedin-bert-base",
          fine_tune_layers: 4,
          learning_rate: 2e-5,
          warmup_ratio: 0.1,
          max_seq_length: 128,
          classifier_dropout: 0.1,
        },
        stepMetrics: [],
      },
      {
        id: "tj-5",
        name: "discount_optimizer_v2_training",
        modelName: "discount_optimizer_v2",
        modelId: "model-4",
        parentModelId: "model-4",
        version: "v2.0",
        status: "failed",
        progress: 45,
        currentEpoch: 45,
        totalEpochs: 100,
        currentStep: 18000,
        totalSteps: 40000,
        trainLoss: 0.8921,
        valLoss: 1.2345,
        bestValLoss: 0.7823,
        bestEpoch: 32,
        learningRate: 0.001,
        batchSize: 128,
        startedAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(), // 6 hours ago
        completedAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(), // failed 3 hours ago
        author: "Alex Kim",
        gpuUtilization: 0,
        memoryUtilization: 0,
        description: "Reinforcement learning approach for discount optimization",
        notes: "Training diverged at epoch 45 due to reward signal instability. Need to adjust reward shaping.",
        framework: "PyTorch + Stable-Baselines3",
        gpuType: "NVIDIA A100 80GB",
        datasetSize: 2000000,
        hyperparameters: {
          algorithm: "DQN",
          replay_buffer_size: 100000,
          learning_rate: 0.001,
          gamma: 0.99,
          epsilon_start: 1.0,
          epsilon_end: 0.1,
          epsilon_decay_steps: 10000,
          target_update_freq: 1000,
        },
        stepMetrics: generateTrainingStepMetrics(45, 400, new Date(Date.now() - 1000 * 60 * 60 * 6), false, true),
      },
    ];
    trainingJobs.forEach((tj) => this.trainingJobs.set(tj.id, tj));

    // Seed Experiments
    const experiments: Experiment[] = [
      {
        id: "exp-1",
        name: "SKU Ranking v3 A/B Test",
        description: "Testing transformer-based SKU ranking against current production model",
        status: "running",
        controlModel: "sku_ranking_v2",
        treatmentModel: "sku_ranking_v3",
        trafficSplit: 20,
        startDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
        primaryMetric: "conversion_rate",
        controlValue: 0.0423,
        treatmentValue: 0.0456,
        lift: 7.8,
        pValue: 0.023,
        isSignificant: true,
        sampleSize: 125000,
      },
      {
        id: "exp-2",
        name: "Premium Copy Test Q4",
        description: "Testing new value proposition messaging for Premium upsell",
        status: "running",
        controlModel: "copy_selector_v4",
        treatmentModel: "copy_selector_v5",
        trafficSplit: 15,
        startDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
        primaryMetric: "click_through_rate",
        controlValue: 0.0312,
        treatmentValue: 0.0289,
        lift: -7.4,
        pValue: 0.156,
        isSignificant: false,
        sampleSize: 45000,
      },
      {
        id: "exp-3",
        name: "Discount Optimization Test",
        description: "Testing personalized vs fixed discount tiers",
        status: "completed",
        controlModel: "fixed_discount",
        treatmentModel: "discount_optimizer_v1",
        trafficSplit: 50,
        startDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString(),
        endDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
        primaryMetric: "revenue_per_user",
        controlValue: 12.45,
        treatmentValue: 14.23,
        lift: 14.3,
        pValue: 0.001,
        isSignificant: true,
        sampleSize: 250000,
      },
      {
        id: "exp-4",
        name: "Trial Messaging Experiment",
        description: "Testing urgency vs benefit-focused trial messaging",
        status: "paused",
        controlModel: "trial_propensity_v3",
        treatmentModel: "trial_propensity_v3_urgency",
        trafficSplit: 10,
        startDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14).toISOString(),
        primaryMetric: "trial_starts",
        controlValue: 0.0567,
        treatmentValue: 0.0523,
        lift: -7.8,
        pValue: 0.234,
        isSignificant: false,
        sampleSize: 78000,
      },
      {
        id: "exp-5",
        name: "Homepage Banner Position",
        description: "Testing banner placement for maximum visibility",
        status: "draft",
        controlModel: "trial_propensity_v3",
        treatmentModel: "trial_propensity_v3",
        trafficSplit: 25,
        startDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3).toISOString(),
        primaryMetric: "impressions",
        controlValue: 0,
        treatmentValue: 0,
        lift: 0,
        pValue: 1,
        isSignificant: false,
        sampleSize: 0,
      },
    ];
    experiments.forEach((e) => this.experiments.set(e.id, e));

    // Seed Alerts
    const alerts: Alert[] = [
      {
        id: "alert-1",
        title: "High Latency Alert",
        message: "discount_optimizer_v1 P99 latency exceeded 100ms threshold for 5 minutes",
        severity: "warning",
        source: "Model Serving",
        timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
        acknowledged: false,
      },
      {
        id: "alert-2",
        title: "Training Job Memory Warning",
        message: "member_engagement_v2 training job using 85% of allocated GPU memory",
        severity: "info",
        source: "Training Cluster",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
        acknowledged: true,
        acknowledgedBy: "David Lee",
        acknowledgedAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
      },
      {
        id: "alert-3",
        title: "Feature Freshness Degraded",
        message: "historical_engagement_score feature is 6 hours stale (SLA: 24h)",
        severity: "warning",
        source: "Feature Store",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
        acknowledged: false,
      },
      {
        id: "alert-4",
        title: "Error Rate Spike",
        message: "sku_ranking_v2 error rate increased to 0.5% (baseline: 0.2%)",
        severity: "critical",
        source: "Model Serving",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
        acknowledged: true,
        acknowledgedBy: "Mike Johnson",
        acknowledgedAt: new Date(Date.now() - 1000 * 60 * 60 * 7).toISOString(),
      },
      {
        id: "alert-5",
        title: "Experiment Traffic Imbalance",
        message: "SKU Ranking v3 A/B Test showing 3% traffic imbalance",
        severity: "info",
        source: "Experimentation",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
        acknowledged: false,
      },
    ];
    alerts.forEach((a) => this.alerts.set(a.id, a));
  }

  // Models
  async getModels(): Promise<Model[]> {
    return Array.from(this.models.values());
  }

  async getModel(id: string): Promise<Model | undefined> {
    return this.models.get(id);
  }

  async createModel(model: InsertModel): Promise<Model> {
    const id = `model-${randomUUID()}`;
    const now = new Date().toISOString();
    const newModel: Model = { ...model, id, createdAt: now, updatedAt: now };
    this.models.set(id, newModel);
    return newModel;
  }

  async updateModel(id: string, updates: Partial<Model>): Promise<Model | undefined> {
    const model = this.models.get(id);
    if (!model) return undefined;
    const updated = { ...model, ...updates, updatedAt: new Date().toISOString() };
    this.models.set(id, updated);
    return updated;
  }

  // Features
  async getFeatures(): Promise<Feature[]> {
    return Array.from(this.features.values());
  }

  async getFeature(id: string): Promise<Feature | undefined> {
    return this.features.get(id);
  }

  async createFeature(feature: InsertFeature): Promise<Feature> {
    const id = `f-${randomUUID()}`;
    const newFeature: Feature = { ...feature, id };
    this.features.set(id, newFeature);
    return newFeature;
  }

  // Use Cases
  async getUseCases(): Promise<UseCase[]> {
    return Array.from(this.useCases.values());
  }

  async getUseCase(id: string): Promise<UseCase | undefined> {
    return this.useCases.get(id);
  }

  async createUseCase(useCase: InsertUseCase): Promise<UseCase> {
    const id = `uc-${randomUUID()}`;
    const now = new Date().toISOString();
    const newUseCase: UseCase = { ...useCase, id, createdAt: now, updatedAt: now };
    this.useCases.set(id, newUseCase);
    return newUseCase;
  }

  async updateUseCase(id: string, updates: Partial<UseCase>): Promise<UseCase | undefined> {
    const useCase = this.useCases.get(id);
    if (!useCase) return undefined;
    const updated = { ...useCase, ...updates, updatedAt: new Date().toISOString() };
    this.useCases.set(id, updated);
    return updated;
  }

  // Training Jobs
  async getTrainingJobs(): Promise<TrainingJob[]> {
    return Array.from(this.trainingJobs.values());
  }

  async getTrainingJob(id: string): Promise<TrainingJob | undefined> {
    return this.trainingJobs.get(id);
  }

  async createTrainingJob(job: InsertTrainingJob): Promise<TrainingJob> {
    const id = `tj-${randomUUID()}`;
    const newJob: TrainingJob = { ...job, id, startedAt: new Date().toISOString() };
    this.trainingJobs.set(id, newJob);
    return newJob;
  }

  async updateTrainingJob(id: string, updates: Partial<TrainingJob>): Promise<TrainingJob | undefined> {
    const job = this.trainingJobs.get(id);
    if (!job) return undefined;
    const updated = { ...job, ...updates };
    this.trainingJobs.set(id, updated);
    return updated;
  }

  // Experiments
  async getExperiments(): Promise<Experiment[]> {
    return Array.from(this.experiments.values());
  }

  async getExperiment(id: string): Promise<Experiment | undefined> {
    return this.experiments.get(id);
  }

  async createExperiment(experiment: InsertExperiment): Promise<Experiment> {
    const id = `exp-${randomUUID()}`;
    const newExperiment: Experiment = { ...experiment, id };
    this.experiments.set(id, newExperiment);
    return newExperiment;
  }

  async updateExperiment(id: string, updates: Partial<Experiment>): Promise<Experiment | undefined> {
    const exp = this.experiments.get(id);
    if (!exp) return undefined;
    const updated = { ...exp, ...updates };
    this.experiments.set(id, updated);
    return updated;
  }

  // Alerts
  async getAlerts(): Promise<Alert[]> {
    return Array.from(this.alerts.values()).sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }

  async getAlert(id: string): Promise<Alert | undefined> {
    return this.alerts.get(id);
  }

  async createAlert(alert: InsertAlert): Promise<Alert> {
    const id = `alert-${randomUUID()}`;
    const newAlert: Alert = { ...alert, id, timestamp: new Date().toISOString() };
    this.alerts.set(id, newAlert);
    return newAlert;
  }

  async acknowledgeAlert(id: string, acknowledgedBy: string): Promise<Alert | undefined> {
    const alert = this.alerts.get(id);
    if (!alert) return undefined;
    const updated = {
      ...alert,
      acknowledged: true,
      acknowledgedBy,
      acknowledgedAt: new Date().toISOString(),
    };
    this.alerts.set(id, updated);
    return updated;
  }

  // Dashboard
  async getDashboardStats(): Promise<DashboardStats> {
    const models = await this.getModels();
    const productionModels = models.filter((m) => m.status === "production");
    const trainingJobs = await this.getTrainingJobs();
    const runningJobs = trainingJobs.filter((j) => j.status === "running");
    const useCases = await this.getUseCases();
    
    const totalQps = useCases.reduce((sum, uc) => sum + uc.currentQps, 0);
    const avgLatency = Math.round(
      useCases.reduce((sum, uc) => sum + uc.p50Latency, 0) / useCases.length
    );

    return {
      activeModels: productionModels.length,
      totalQps,
      avgLatency,
      trainingJobsRunning: runningJobs.length,
    };
  }

  async getActivities(): Promise<Activity[]> {
    return generateActivities();
  }

  async getMetrics(): Promise<MetricsPoint[]> {
    return generateMetricsData();
  }
}

export const storage = new MemStorage();
