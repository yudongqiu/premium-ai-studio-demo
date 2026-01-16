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
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Plus, Clock, Database, Zap, Radio, ChevronRight } from "lucide-react";
import type { Feature, FeatureType } from "@shared/schema";

const typeIcons = {
  offline: Database,
  nearline: Clock,
  online: Radio,
};

const typeColors = {
  offline: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400 border-purple-200 dark:border-purple-800",
  nearline: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800",
  online: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800",
};

export default function Features() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<FeatureType | "all">("all");
  const [ownerFilter, setOwnerFilter] = useState<string>("all");

  const { data: features, isLoading } = useQuery<Feature[]>({
    queryKey: ["/api/features"],
  });

  const owners = Array.from(new Set(features?.map((f) => f.ownerTeam) || []));

  const filteredFeatures = features?.filter((feature) => {
    const matchesSearch =
      feature.name.toLowerCase().includes(search.toLowerCase()) ||
      feature.displayName.toLowerCase().includes(search.toLowerCase());
    const matchesType = typeFilter === "all" || feature.type === typeFilter;
    const matchesOwner = ownerFilter === "all" || feature.ownerTeam === ownerFilter;
    return matchesSearch && matchesType && matchesOwner;
  });

  const featureCounts = {
    all: features?.length || 0,
    offline: features?.filter((f) => f.type === "offline").length || 0,
    nearline: features?.filter((f) => f.type === "nearline").length || 0,
    online: features?.filter((f) => f.type === "online").length || 0,
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Feature Store</h1>
          <p className="text-sm text-muted-foreground">
            Catalog of all available features for model training
          </p>
        </div>
        <Button data-testid="button-request-feature">
          <Plus className="mr-2 h-4 w-4" />
          Request Feature
        </Button>
      </div>

      <Tabs value={typeFilter} onValueChange={(v) => setTypeFilter(v as FeatureType | "all")}>
        <TabsList>
          <TabsTrigger value="all" data-testid="tab-all">
            All ({featureCounts.all})
          </TabsTrigger>
          <TabsTrigger value="offline" data-testid="tab-offline">
            <Database className="mr-1.5 h-3.5 w-3.5" />
            Offline ({featureCounts.offline})
          </TabsTrigger>
          <TabsTrigger value="nearline" data-testid="tab-nearline">
            <Clock className="mr-1.5 h-3.5 w-3.5" />
            Nearline ({featureCounts.nearline})
          </TabsTrigger>
          <TabsTrigger value="online" data-testid="tab-online">
            <Radio className="mr-1.5 h-3.5 w-3.5" />
            Online ({featureCounts.online})
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search features..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
                data-testid="input-search-features"
              />
            </div>
            <Select value={ownerFilter} onValueChange={setOwnerFilter}>
              <SelectTrigger className="w-[180px]" data-testid="select-owner-filter">
                <SelectValue placeholder="Owner Team" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Teams</SelectItem>
                {owners.map((owner) => (
                  <SelectItem key={owner} value={owner}>
                    {owner}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Feature</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Data Type</TableHead>
                  <TableHead>Fill Rate</TableHead>
                  <TableHead>Freshness</TableHead>
                  <TableHead>SLA</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  [...Array(8)].map((_, i) => (
                    <TableRow key={i}>
                      {[...Array(8)].map((_, j) => (
                        <TableCell key={j}>
                          <div className="h-4 w-20 animate-shimmer rounded" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : filteredFeatures?.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="h-32 text-center">
                      <p className="text-muted-foreground">No features found</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredFeatures?.map((feature) => {
                    const TypeIcon = typeIcons[feature.type];
                    return (
                      <TableRow
                        key={feature.id}
                        className="hover-elevate cursor-pointer"
                        data-testid={`feature-row-${feature.id}`}
                      >
                        <TableCell>
                          <div>
                            <p className="font-medium">{feature.displayName}</p>
                            <p className="text-xs text-muted-foreground font-mono">
                              {feature.name}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={typeColors[feature.type]}
                          >
                            <TypeIcon className="mr-1 h-3 w-3" />
                            {feature.type}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="font-mono text-xs">
                            {feature.dataType}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Progress
                              value={feature.fillRate}
                              className="w-16 h-1.5"
                            />
                            <span className="text-xs text-muted-foreground">
                              {feature.fillRate}%
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={
                              feature.freshness === "real-time"
                                ? "text-green-600 dark:text-green-400"
                                : feature.freshness === "hourly"
                                ? "text-blue-600 dark:text-blue-400"
                                : "text-muted-foreground"
                            }
                          >
                            {feature.freshness}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {feature.sla}
                        </TableCell>
                        <TableCell className="text-sm">{feature.ownerTeam}</TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            asChild
                            data-testid={`button-view-feature-${feature.id}`}
                          >
                            <Link href={`/features/${feature.id}`}>
                              <ChevronRight className="h-4 w-4" />
                            </Link>
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
