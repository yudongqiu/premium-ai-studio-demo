import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertModelSchema,
  insertFeatureSchema,
  insertUseCaseSchema,
  insertExperimentSchema,
  insertAlertSchema,
} from "@shared/schema";
import { z } from "zod";
import { fromZodError } from "zod-validation-error";
import { startTrainingSimulation } from "./training-simulator";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Dashboard endpoints
  app.get("/api/dashboard/stats", async (_req, res) => {
    const stats = await storage.getDashboardStats();
    res.json(stats);
  });

  app.get("/api/dashboard/activities", async (_req, res) => {
    const activities = await storage.getActivities();
    res.json(activities);
  });

  app.get("/api/dashboard/metrics", async (_req, res) => {
    const metrics = await storage.getMetrics();
    res.json(metrics);
  });

  // Models endpoints
  app.get("/api/models", async (_req, res) => {
    const models = await storage.getModels();
    res.json(models);
  });

  app.get("/api/models/:id", async (req, res) => {
    const model = await storage.getModel(req.params.id);
    if (!model) {
      return res.status(404).json({ error: "Model not found" });
    }
    res.json(model);
  });

  app.post("/api/models", async (req, res) => {
    try {
      const validated = insertModelSchema.parse(req.body);
      const model = await storage.createModel(validated);
      res.status(201).json(model);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: fromZodError(error).message });
      }
      res.status(400).json({ error: "Invalid model data" });
    }
  });

  app.patch("/api/models/:id", async (req, res) => {
    try {
      const partialSchema = insertModelSchema.partial();
      const validated = partialSchema.parse(req.body);
      const model = await storage.updateModel(req.params.id, validated);
      if (!model) {
        return res.status(404).json({ error: "Model not found" });
      }
      res.json(model);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: fromZodError(error).message });
      }
      res.status(400).json({ error: "Invalid model data" });
    }
  });

  // Features endpoints
  app.get("/api/features", async (_req, res) => {
    const features = await storage.getFeatures();
    res.json(features);
  });

  app.get("/api/features/:id", async (req, res) => {
    const feature = await storage.getFeature(req.params.id);
    if (!feature) {
      return res.status(404).json({ error: "Feature not found" });
    }
    res.json(feature);
  });

  app.post("/api/features", async (req, res) => {
    try {
      const validated = insertFeatureSchema.parse(req.body);
      const feature = await storage.createFeature(validated);
      res.status(201).json(feature);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: fromZodError(error).message });
      }
      res.status(400).json({ error: "Invalid feature data" });
    }
  });

  // Use Cases endpoints
  app.get("/api/use-cases", async (_req, res) => {
    const useCases = await storage.getUseCases();
    res.json(useCases);
  });

  app.get("/api/use-cases/:id", async (req, res) => {
    const useCase = await storage.getUseCase(req.params.id);
    if (!useCase) {
      return res.status(404).json({ error: "Use case not found" });
    }
    res.json(useCase);
  });

  app.post("/api/use-cases", async (req, res) => {
    try {
      const validated = insertUseCaseSchema.parse(req.body);
      const useCase = await storage.createUseCase(validated);
      res.status(201).json(useCase);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: fromZodError(error).message });
      }
      res.status(400).json({ error: "Invalid use case data" });
    }
  });

  app.patch("/api/use-cases/:id", async (req, res) => {
    try {
      const partialSchema = insertUseCaseSchema.partial();
      const validated = partialSchema.parse(req.body);
      const useCase = await storage.updateUseCase(req.params.id, validated);
      if (!useCase) {
        return res.status(404).json({ error: "Use case not found" });
      }
      res.json(useCase);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: fromZodError(error).message });
      }
      res.status(400).json({ error: "Invalid use case data" });
    }
  });

  // Training Jobs endpoints
  app.get("/api/training-jobs", async (_req, res) => {
    const jobs = await storage.getTrainingJobs();
    res.json(jobs);
  });

  app.get("/api/training-jobs/:id", async (req, res) => {
    const job = await storage.getTrainingJob(req.params.id);
    if (!job) {
      return res.status(404).json({ error: "Training job not found" });
    }
    res.json(job);
  });

  const createTrainingJobSchema = z.object({
    name: z.string().optional(),
    modelName: z.string(),
    modelId: z.string().optional(),
    parentModelId: z.string().optional(),
    version: z.string().optional(),
    description: z.string().optional(),
    notes: z.string().optional(),
    framework: z.string().optional(),
    gpuType: z.string().optional(),
    datasetSize: z.number().optional(),
    hyperparameters: z.record(z.any()).optional(),
    totalEpochs: z.number().optional(),
    batchSize: z.number().optional(),
    learningRate: z.number().optional(),
    author: z.string().optional(),
  });

  app.post("/api/training-jobs", async (req, res) => {
    try {
      const validated = createTrainingJobSchema.parse(req.body);
      const totalEpochs = validated.totalEpochs || 100;
      const stepsPerEpoch = Math.ceil((validated.datasetSize || 1000000) / (validated.batchSize || 256));
      const job = await storage.createTrainingJob({
        name: validated.name || `${validated.modelName}_training`,
        modelName: validated.modelName,
        modelId: validated.modelId,
        parentModelId: validated.parentModelId,
        version: validated.version || "v1.0",
        status: "queued",
        progress: 0,
        currentEpoch: 0,
        totalEpochs,
        currentStep: 0,
        totalSteps: totalEpochs * stepsPerEpoch,
        trainLoss: 0,
        valLoss: 0,
        learningRate: validated.learningRate || 0.001,
        batchSize: validated.batchSize || 256,
        author: validated.author || "Current User",
        gpuUtilization: 0,
        memoryUtilization: 0,
        description: validated.description,
        notes: validated.notes,
        framework: validated.framework,
        gpuType: validated.gpuType || "NVIDIA A100 80GB",
        datasetSize: validated.datasetSize,
        hyperparameters: validated.hyperparameters,
        stepMetrics: [],
      });
      res.status(201).json(job);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: fromZodError(error).message });
      }
      res.status(400).json({ error: "Invalid training job data" });
    }
  });

  app.patch("/api/training-jobs/:id", async (req, res) => {
    const job = await storage.updateTrainingJob(req.params.id, req.body);
    if (!job) {
      return res.status(404).json({ error: "Training job not found" });
    }
    res.json(job);
  });

  // Stop a training job
  app.post("/api/training-jobs/:id/stop", async (req, res) => {
    const job = await storage.getTrainingJob(req.params.id);
    if (!job) {
      return res.status(404).json({ error: "Training job not found" });
    }
    if (job.status !== "running" && job.status !== "queued") {
      return res.status(400).json({ error: "Job is not running or queued" });
    }
    const updatedJob = await storage.updateTrainingJob(req.params.id, {
      status: "stopped",
      completedAt: new Date().toISOString(),
      gpuUtilization: 0,
      memoryUtilization: 0,
    });
    res.json(updatedJob);
  });

  // Start a queued training job
  app.post("/api/training-jobs/:id/start", async (req, res) => {
    const job = await storage.getTrainingJob(req.params.id);
    if (!job) {
      return res.status(404).json({ error: "Training job not found" });
    }
    if (job.status !== "queued") {
      return res.status(400).json({ error: "Job is not queued" });
    }
    const updatedJob = await storage.updateTrainingJob(req.params.id, {
      status: "running",
      startedAt: new Date().toISOString(),
      gpuUtilization: 75 + Math.floor(Math.random() * 20),
      memoryUtilization: 60 + Math.floor(Math.random() * 25),
      progress: 1,
      currentEpoch: 1,
      currentStep: job.totalSteps ? Math.floor(job.totalSteps / job.totalEpochs!) : 100,
    });
    res.json(updatedJob);
  });

  // Experiments endpoints
  app.get("/api/experiments", async (_req, res) => {
    const experiments = await storage.getExperiments();
    res.json(experiments);
  });

  app.get("/api/experiments/:id", async (req, res) => {
    const experiment = await storage.getExperiment(req.params.id);
    if (!experiment) {
      return res.status(404).json({ error: "Experiment not found" });
    }
    res.json(experiment);
  });

  app.post("/api/experiments", async (req, res) => {
    try {
      const validated = insertExperimentSchema.parse(req.body);
      const experiment = await storage.createExperiment(validated);
      res.status(201).json(experiment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: fromZodError(error).message });
      }
      res.status(400).json({ error: "Invalid experiment data" });
    }
  });

  app.patch("/api/experiments/:id", async (req, res) => {
    try {
      const partialSchema = insertExperimentSchema.partial();
      const validated = partialSchema.parse(req.body);
      const experiment = await storage.updateExperiment(req.params.id, validated);
      if (!experiment) {
        return res.status(404).json({ error: "Experiment not found" });
      }
      res.json(experiment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: fromZodError(error).message });
      }
      res.status(400).json({ error: "Invalid experiment data" });
    }
  });

  // Alerts endpoints
  app.get("/api/alerts", async (_req, res) => {
    const alerts = await storage.getAlerts();
    res.json(alerts);
  });

  app.get("/api/alerts/:id", async (req, res) => {
    const alert = await storage.getAlert(req.params.id);
    if (!alert) {
      return res.status(404).json({ error: "Alert not found" });
    }
    res.json(alert);
  });

  app.post("/api/alerts", async (req, res) => {
    try {
      const validated = insertAlertSchema.parse(req.body);
      const alert = await storage.createAlert(validated);
      res.status(201).json(alert);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: fromZodError(error).message });
      }
      res.status(400).json({ error: "Invalid alert data" });
    }
  });

  app.patch("/api/alerts/:id/acknowledge", async (req, res) => {
    const alert = await storage.acknowledgeAlert(
      req.params.id,
      req.body.acknowledgedBy || "Current User"
    );
    if (!alert) {
      return res.status(404).json({ error: "Alert not found" });
    }
    res.json(alert);
  });

  // Start the training simulator to update running jobs
  startTrainingSimulation(
    () => storage.getTrainingJobs(),
    (id, updates) => storage.updateTrainingJob(id, updates),
    3000 // Update every 3 seconds
  );

  return httpServer;
}
