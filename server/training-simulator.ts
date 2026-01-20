import type { TrainingJob, TrainingStepMetrics } from "@shared/schema";

interface SimulationState {
  isRunning: boolean;
  intervalId: NodeJS.Timeout | null;
}

const state: SimulationState = {
  isRunning: false,
  intervalId: null,
};

function generateStepMetric(
  epoch: number,
  step: number,
  totalEpochs: number,
  baseTrainLoss: number,
  startTime: Date
): TrainingStepMetrics {
  const progress = epoch / totalEpochs;
  const lossDecay = Math.exp(-3 * progress);
  const noise = (Math.random() - 0.5) * 0.05;
  
  const trainLoss = baseTrainLoss * lossDecay * (1 + noise);
  const valLoss = trainLoss * (1.05 + Math.random() * 0.15);
  
  const baseLr = 0.001;
  const learningRate = baseLr * Math.max(0.1, 1 - progress * 0.9);
  
  return {
    epoch,
    step,
    timestamp: new Date(startTime.getTime() + step * 200).toISOString(),
    trainLoss: Math.max(0.05, trainLoss),
    valLoss: Math.max(0.08, valLoss),
    trainAccuracy: Math.min(0.99, 0.5 + progress * 0.45 + (Math.random() - 0.5) * 0.05),
    valAccuracy: Math.min(0.97, 0.48 + progress * 0.42 + (Math.random() - 0.5) * 0.05),
    learningRate,
    gradientNorm: 0.5 + Math.random() * 2,
    throughput: 800 + Math.random() * 400,
  };
}

export function simulateTrainingTick(
  job: TrainingJob,
  stepsPerTick: number = 50
): Partial<TrainingJob> | null {
  if (job.status !== "running") {
    return null;
  }

  const newStep = Math.min(job.currentStep + stepsPerTick, job.totalSteps);
  const stepsPerEpoch = Math.floor(job.totalSteps / job.totalEpochs);
  const newEpoch = Math.floor(newStep / stepsPerEpoch);
  const newProgress = Math.round((newStep / job.totalSteps) * 100);

  const progress = newStep / job.totalSteps;
  const baseTrainLoss = job.stepMetrics?.[0]?.trainLoss || 0.8;
  const lossDecay = Math.exp(-3 * progress);
  const noise = (Math.random() - 0.5) * 0.03;
  
  const newTrainLoss = Math.max(0.05, baseTrainLoss * lossDecay * (1 + noise));
  const newValLoss = Math.max(0.08, newTrainLoss * (1.05 + Math.random() * 0.1));
  
  const baseLr = job.learningRate || 0.001;
  const newLearningRate = baseLr * Math.max(0.1, 1 - progress * 0.9);
  
  const newGpuUtilization = 75 + Math.random() * 20;
  const newMemoryUtilization = 60 + Math.random() * 25;

  const newStepMetrics = [...(job.stepMetrics || [])];
  const startTime = new Date(job.startedAt);
  
  for (let s = job.currentStep + 1; s <= newStep; s += 10) {
    const stepEpoch = Math.floor(s / stepsPerEpoch);
    newStepMetrics.push(generateStepMetric(stepEpoch, s, job.totalEpochs, baseTrainLoss, startTime));
  }

  const bestValLoss = job.bestValLoss && newValLoss < job.bestValLoss ? newValLoss : job.bestValLoss;
  const bestEpoch = bestValLoss === newValLoss ? newEpoch : job.bestEpoch;

  const elapsedMs = Date.now() - new Date(job.startedAt).getTime();
  const msPerStep = elapsedMs / Math.max(1, newStep);
  const remainingSteps = job.totalSteps - newStep;
  const estimatedRemainingMs = remainingSteps * msPerStep;
  const estimatedCompletion = new Date(Date.now() + estimatedRemainingMs).toISOString();

  const isCompleted = newProgress >= 100;

  return {
    currentStep: newStep,
    currentEpoch: newEpoch,
    progress: Math.min(100, newProgress),
    trainLoss: Number(newTrainLoss.toFixed(4)),
    valLoss: Number(newValLoss.toFixed(4)),
    bestValLoss: bestValLoss ? Number(bestValLoss.toFixed(4)) : undefined,
    bestEpoch,
    learningRate: Number(newLearningRate.toFixed(6)),
    gpuUtilization: Math.round(newGpuUtilization),
    memoryUtilization: Math.round(newMemoryUtilization),
    stepMetrics: newStepMetrics.slice(-200),
    estimatedCompletion: isCompleted ? undefined : estimatedCompletion,
    status: isCompleted ? "completed" : "running",
    completedAt: isCompleted ? new Date().toISOString() : undefined,
  };
}

export function startTrainingSimulation(
  getJobs: () => Promise<TrainingJob[]>,
  updateJob: (id: string, updates: Partial<TrainingJob>) => Promise<TrainingJob | undefined>,
  intervalMs: number = 3000
): void {
  if (state.isRunning) {
    return;
  }

  state.isRunning = true;
  
  const tick = async () => {
    try {
      const jobs = await getJobs();
      const runningJobs = jobs.filter(j => j.status === "running");
      
      for (const job of runningJobs) {
        const updates = simulateTrainingTick(job, 25 + Math.floor(Math.random() * 50));
        if (updates) {
          await updateJob(job.id, updates);
        }
      }
    } catch (error) {
      console.error("Training simulation tick error:", error);
    }
  };

  tick();
  
  state.intervalId = setInterval(tick, intervalMs);
  console.log(`Training simulator started (interval: ${intervalMs}ms)`);
}

export function stopTrainingSimulation(): void {
  if (state.intervalId) {
    clearInterval(state.intervalId);
    state.intervalId = null;
  }
  state.isRunning = false;
  console.log("Training simulator stopped");
}

export function isSimulationRunning(): boolean {
  return state.isRunning;
}
