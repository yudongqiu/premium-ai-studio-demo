import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { StatusBadge } from "@/components/status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Search, Plus, TrendingUp, TrendingDown, CheckCircle2, XCircle, ChevronRight } from "lucide-react";
import type { Experiment } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

export default function Experiments() {
  const [search, setSearch] = useState("");

  const { data: experiments, isLoading } = useQuery<Experiment[]>({
    queryKey: ["/api/experiments"],
  });

  const filteredExperiments = experiments?.filter((exp) =>
    exp.name.toLowerCase().includes(search.toLowerCase())
  );

  const activeExperiments = experiments?.filter((e) => e.status === "running").length || 0;
  const significantResults = experiments?.filter((e) => e.isSignificant).length || 0;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Experiments</h1>
          <p className="text-sm text-muted-foreground">
            A/B test management and results analysis
          </p>
        </div>
        <Button data-testid="button-new-experiment">
          <Plus className="mr-2 h-4 w-4" />
          New Experiment
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Active Experiments</CardDescription>
            <CardTitle className="text-3xl">{activeExperiments}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Significant Results</CardDescription>
            <CardTitle className="text-3xl text-green-600 dark:text-green-400">
              {significantResults}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Experiments</CardDescription>
            <CardTitle className="text-3xl">{experiments?.length || 0}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search experiments..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
                data-testid="input-search-experiments"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Experiment</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Models</TableHead>
                  <TableHead>Traffic Split</TableHead>
                  <TableHead>Primary Metric</TableHead>
                  <TableHead>Lift</TableHead>
                  <TableHead>Significance</TableHead>
                  <TableHead>Started</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  [...Array(5)].map((_, i) => (
                    <TableRow key={i}>
                      {[...Array(9)].map((_, j) => (
                        <TableCell key={j}>
                          <div className="h-4 w-20 animate-shimmer rounded" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : filteredExperiments?.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="h-32 text-center">
                      <p className="text-muted-foreground">No experiments found</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredExperiments?.map((exp) => (
                    <TableRow
                      key={exp.id}
                      className="hover-elevate cursor-pointer"
                      data-testid={`experiment-row-${exp.id}`}
                    >
                      <TableCell>
                        <div>
                          <p className="font-medium">{exp.name}</p>
                          <p className="text-xs text-muted-foreground line-clamp-1">
                            {exp.description}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={exp.status} />
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <p className="text-muted-foreground">Control: {exp.controlModel}</p>
                          <p className="text-muted-foreground">Treatment: {exp.treatmentModel}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={exp.trafficSplit} className="w-16 h-1.5" />
                          <span className="text-xs text-muted-foreground">
                            {exp.trafficSplit}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <p className="font-medium">{exp.primaryMetric}</p>
                          <p className="text-xs text-muted-foreground">
                            {exp.controlValue.toFixed(3)} vs {exp.treatmentValue.toFixed(3)}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          {exp.lift > 0 ? (
                            <TrendingUp className="h-4 w-4 text-green-600 dark:text-green-400" />
                          ) : (
                            <TrendingDown className="h-4 w-4 text-red-600 dark:text-red-400" />
                          )}
                          <span
                            className={
                              exp.lift > 0
                                ? "text-green-600 dark:text-green-400 font-medium"
                                : "text-red-600 dark:text-red-400 font-medium"
                            }
                          >
                            {exp.lift > 0 ? "+" : ""}{exp.lift.toFixed(1)}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          {exp.isSignificant ? (
                            <>
                              <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                              <Badge variant="outline" className="text-green-600 dark:text-green-400 border-green-200 dark:border-green-800">
                                p={exp.pValue.toFixed(3)}
                              </Badge>
                            </>
                          ) : (
                            <>
                              <XCircle className="h-4 w-4 text-muted-foreground" />
                              <Badge variant="outline" className="text-muted-foreground">
                                p={exp.pValue.toFixed(3)}
                              </Badge>
                            </>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDistanceToNow(new Date(exp.startDate), { addSuffix: true })}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          asChild
                          data-testid={`button-view-experiment-${exp.id}`}
                        >
                          <Link href={`/experiments/${exp.id}`}>
                            <ChevronRight className="h-4 w-4" />
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
