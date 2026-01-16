import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  LayoutDashboard,
  Brain,
  Database,
  Target,
  Layers,
  FlaskConical,
  Activity,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const pages = [
  { name: "Dashboard", url: "/", icon: LayoutDashboard },
  { name: "Training Studio", url: "/train", icon: Brain },
  { name: "Models", url: "/models", icon: Database },
  { name: "Use Cases", url: "/use-cases", icon: Target },
  { name: "Features", url: "/features", icon: Layers },
  { name: "Experiments", url: "/experiments", icon: FlaskConical },
  { name: "Monitoring", url: "/monitoring", icon: Activity },
];

export function SearchCommand() {
  const [open, setOpen] = useState(false);
  const [, setLocation] = useLocation();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const handleSelect = (url: string) => {
    setLocation(url);
    setOpen(false);
  };

  return (
    <>
      <Button
        variant="outline"
        className="relative h-9 w-64 justify-start text-sm text-muted-foreground"
        onClick={() => setOpen(true)}
        data-testid="button-search"
      >
        <Search className="mr-2 h-4 w-4" />
        <span>Search...</span>
        <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-xs font-medium opacity-100 sm:flex">
          <span className="text-xs">⌘</span>K
        </kbd>
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Type to search..." data-testid="input-search" />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Pages">
            {pages.map((page) => (
              <CommandItem
                key={page.url}
                onSelect={() => handleSelect(page.url)}
                data-testid={`search-result-${page.name.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <page.icon className="mr-2 h-4 w-4" />
                <span>{page.name}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}
