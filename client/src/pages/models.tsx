import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, ChevronRight, ArrowUpDown } from "lucide-react";
import type { Model, ModelStatus } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

export default function Models() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ModelStatus | "all">("all");
  const [sortBy, setSortBy] = useState<"name" | "createdAt" | "auc">("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const { data: models, isLoading } = useQuery<Model[]>({
    queryKey: ["/api/models"],
  });

  const filteredModels = models
    ?.filter((model) => {
      // Exclude models with "training" status - those are shown in Training Studio
      if (model.status === "training") return false;
      const matchesSearch =
        model.name.toLowerCase().includes(search.toLowerCase()) ||
        model.author.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === "all" || model.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      let comparison = 0;
      if (sortBy === "name") {
        comparison = a.name.localeCompare(b.name);
      } else if (sortBy === "createdAt") {
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      } else if (sortBy === "auc") {
        comparison = a.auc - b.auc;
      }
      return sortOrder === "asc" ? comparison : -comparison;
    });

  const toggleSort = (column: typeof sortBy) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortOrder("desc");
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Model Registry</h1>
          <p className="text-sm text-muted-foreground">
            Manage and monitor all your ML models
          </p>
        </div>
        <Button asChild data-testid="button-new-model">
          <Link href="/train">
            <Plus className="mr-2 h-4 w-4" />
            New Model
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search models..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
                data-testid="input-search-models"
              />
            </div>
            <Select
              value={statusFilter}
              onValueChange={(v) => setStatusFilter(v as ModelStatus | "all")}
            >
              <SelectTrigger className="w-[150px]" data-testid="select-status-filter">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="staged">Staged</SelectItem>
                <SelectItem value="production">Production</SelectItem>
                <SelectItem value="deprecated">Deprecated</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead
                    className="cursor-pointer"
                    onClick={() => toggleSort("name")}
                  >
                    <div className="flex items-center gap-1">
                      Model Name
                      <ArrowUpDown className="h-3 w-3" />
                    </div>
                  </TableHead>
                  <TableHead>Version</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead
                    className="cursor-pointer"
                    onClick={() => toggleSort("createdAt")}
                  >
                    <div className="flex items-center gap-1">
                      Created
                      <ArrowUpDown className="h-3 w-3" />
                    </div>
                  </TableHead>
                  <TableHead>Author</TableHead>
                  <TableHead
                    className="cursor-pointer"
                    onClick={() => toggleSort("auc")}
                  >
                    <div className="flex items-center gap-1">
                      AUC
                      <ArrowUpDown className="h-3 w-3" />
                    </div>
                  </TableHead>
                  <TableHead>Accuracy</TableHead>
                  <TableHead>Tags</TableHead>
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
                ) : filteredModels?.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="h-32 text-center">
                      <p className="text-muted-foreground">No models found</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredModels?.map((model) => (
                    <TableRow
                      key={model.id}
                      className="hover-elevate cursor-pointer"
                      data-testid={`model-row-${model.id}`}
                    >
                      <TableCell className="font-medium">{model.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-mono text-xs">
                          {model.version}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={model.status} />
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {formatDistanceToNow(new Date(model.createdAt), {
                          addSuffix: true,
                        })}
                      </TableCell>
                      <TableCell className="text-sm">{model.author}</TableCell>
                      <TableCell className="font-mono text-sm">
                        {model.auc.toFixed(3)}
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {(model.accuracy * 100).toFixed(1)}%
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1 flex-wrap">
                          {model.tags.slice(0, 2).map((tag) => (
                            <Badge
                              key={tag}
                              variant="secondary"
                              className="text-xs"
                            >
                              {tag}
                            </Badge>
                          ))}
                          {model.tags.length > 2 && (
                            <Badge variant="outline" className="text-xs">
                              +{model.tags.length - 2}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          asChild
                          data-testid={`button-view-model-${model.id}`}
                        >
                          <Link href={`/models/${model.id}`}>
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
