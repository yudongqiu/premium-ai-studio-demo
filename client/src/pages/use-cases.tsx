import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, ChevronRight, Zap, Clock, AlertCircle, Layers } from "lucide-react";
import type { UseCase } from "@shared/schema";

export default function UseCases() {
  const [search, setSearch] = useState("");

  const { data: useCases, isLoading } = useQuery<UseCase[]>({
    queryKey: ["/api/use-cases"],
  });

  const filteredUseCases = useCases?.filter((useCase) =>
    useCase.name.toLowerCase().includes(search.toLowerCase()) ||
    useCase.surface.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Use Cases</h1>
          <p className="text-sm text-muted-foreground">
            AI-powered features for LinkedIn Premium products
          </p>
        </div>
        <Button data-testid="button-new-use-case">
          <Plus className="mr-2 h-4 w-4" />
          New Use Case
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search use cases..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
          data-testid="input-search-use-cases"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {isLoading ? (
          [...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <div className="h-5 w-48 animate-shimmer rounded" />
                <div className="h-4 w-32 animate-shimmer rounded mt-2" />
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="h-4 w-full animate-shimmer rounded" />
                  <div className="h-20 w-full animate-shimmer rounded" />
                </div>
              </CardContent>
            </Card>
          ))
        ) : filteredUseCases?.length === 0 ? (
          <div className="col-span-2 flex flex-col items-center justify-center py-16">
            <AlertCircle className="h-12 w-12 text-muted-foreground/50" />
            <p className="mt-4 text-lg font-medium text-muted-foreground">
              No use cases found
            </p>
            <p className="text-sm text-muted-foreground/70">
              Try adjusting your search or create a new use case
            </p>
          </div>
        ) : (
          filteredUseCases?.map((useCase) => (
            <Card
              key={useCase.id}
              className="hover-elevate transition-all duration-200"
              data-testid={`use-case-card-${useCase.id}`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-base font-semibold truncate">
                      {useCase.name}
                    </CardTitle>
                    <CardDescription className="mt-1">
                      Surface: {useCase.surface}
                    </CardDescription>
                  </div>
                  <StatusBadge status={useCase.status} />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {useCase.decision}
                </p>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Zap className="h-3 w-3" />
                      QPS
                    </div>
                    <p className="text-sm font-semibold">
                      {useCase.currentQps.toLocaleString()}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      P50 Latency
                    </div>
                    <p className="text-sm font-semibold">{useCase.p50Latency}ms</p>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Layers className="h-3 w-3" />
                      Features
                    </div>
                    <p className="text-sm font-semibold">
                      {useCase.featureCount.offline + useCase.featureCount.nearline + useCase.featureCount.online}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="outline" className="text-xs">
                    {useCase.featureCount.offline} offline
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {useCase.featureCount.nearline} nearline
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {useCase.featureCount.online} online
                  </Badge>
                </div>

                {useCase.modelName && (
                  <div className="flex items-center justify-between pt-2 border-t">
                    <span className="text-xs text-muted-foreground">
                      Model: <span className="font-medium text-foreground">{useCase.modelName}</span>
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      asChild
                      data-testid={`button-view-use-case-${useCase.id}`}
                    >
                      <Link href={`/use-cases/${useCase.id}`}>
                        View Details
                        <ChevronRight className="ml-1 h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
