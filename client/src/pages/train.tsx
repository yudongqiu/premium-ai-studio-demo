import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Clock,
  Brain,
  Play,
  Square,
  Plus,
  Loader2,
  CheckCircle2,
  XCircle,
  ExternalLink,
} from "lucide-react";
import type { TrainingJob } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";

const statusConfig = {
  running: { icon: Loader2, color: "text-blue-500", bgColor: "bg-blue-100 dark:bg-blue-900/30", animate: true },
  completed: { icon: CheckCircle2, color: "text-green-500", bgColor: "bg-green-100 dark:bg-green-900/30", animate: false },
  failed: { icon: XCircle, color: "text-red-500", bgColor: "bg-red-100 dark:bg-red-900/30", animate: false },
  queued: { icon: Clock, color: "text-yellow-500", bgColor: "bg-yellow-100 dark:bg-yellow-900/30", animate: false },
  stopped: { icon: Square, color: "text-muted-foreground", bgColor: "bg-muted", animate: false },
};

export default function TrainStudio() {
  const { toast } = useToast();

  const { data: trainingJobs, isLoading: jobsLoading } = useQuery<TrainingJob[]>({
    queryKey: ["/api/training-jobs"],
    refetchInterval: (query) => {
      const data = query.state.data;
      const hasRunning = data?.some(j => j.status === "running");
      return hasRunning ? 3000 : false;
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
        <Button asChild data-testid="button-create-training">
          <Link href="/training/new">
            <Plus className="mr-2 h-4 w-4" />
            Create Training
          </Link>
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
                  <Button className="mt-4" asChild data-testid="button-create-first-training">
                    <Link href="/training/new">
                      <Plus className="mr-2 h-4 w-4" />
                      Create Training
                    </Link>
                  </Button>
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
