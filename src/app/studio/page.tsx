"use client";

import React, { useMemo, useState } from "react";
import { flexRender } from "@tanstack/react-table";
import {
  getCoreRowModel,
  getSortedRowModel,
  type LegacyColumnDef,
  useLegacyTable,
} from "@tanstack/react-table/legacy";
import {
  ArrowUpDown,
  CheckCircle2,
  Copy,
  FileEdit,
  MoreHorizontal,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import gitpressConfig, {
  type ContentFormat,
  type PublicationId,
} from "@config";
import {
  CONTENT_FORMATS,
  CONTENT_STATUSES,
  type ContentItem,
  type ContentStatus,
  slugify,
} from "@/lib/content-model";
import { PUBLICATION_IDS } from "@/lib/experiments-model";
import { useStudio } from "@/components/studio/studio-context";
import { FormatBadge, StatusBadge } from "@/components/studio/format-badges";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Card } from "@/components/ui/card";

type FormatTab = "all" | ContentFormat;
type StatusFilter = "all" | ContentStatus;

function formatPublishDate(iso: string): string {
  if (!iso) return "--";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function ContentPipelinePage() {
  const { items, loadingItems, setSelectedItem, saveItem, deleteItem } = useStudio();
  const [formatTab, setFormatTab] = useState<FormatTab>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [publicationFilter, setPublicationFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const counts = useMemo(() => {
    const c: Record<FormatTab, number> = {
      all: items.length,
      blog: 0,
      linkedin: 0,
      "x-twitter": 0,
      newsletter: 0,
    };
    for (const item of items) {
      c[item.frontmatter.format] += 1;
    }
    return c;
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (formatTab !== "all" && item.frontmatter.format !== formatTab) {
        return false;
      }
      if (statusFilter !== "all" && item.frontmatter.status !== statusFilter) {
        return false;
      }
      if (
        publicationFilter !== "all" &&
        item.frontmatter.publication !== publicationFilter
      ) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        item.frontmatter.title,
        item.frontmatter.source_project,
        item.frontmatter.tags.join(" "),
        item.path,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [items, formatTab, statusFilter, publicationFilter, searchQuery]);

  async function handleQuickStatus(item: ContentItem, nextStatus: ContentStatus) {
    const saved = await saveItem({
      path: item.path,
      sha: item.sha,
      frontmatter: { ...item.frontmatter, status: nextStatus },
      body: item.body,
    });
    if (saved) {
      toast.success(`Marked "${item.frontmatter.title}" as ${nextStatus}`);
    }
  }

  async function handleDuplicate(item: ContentItem) {
    const copyTitle = `${item.frontmatter.title} (Copy)`;
    const saved = await saveItem({
      frontmatter: {
        ...item.frontmatter,
        title: copyTitle,
        slug: slugify(`${item.frontmatter.slug}-copy-${Date.now().toString().slice(-4)}`),
        status: "draft",
        publish_date: "",
      },
      body: item.body,
    });
    if (saved) {
      toast.success(`Duplicated to ${saved.path}`);
    }
  }

  const columns = useMemo<LegacyColumnDef<ContentItem>[]>(
    () => [
      {
        id: "title",
        accessorFn: (row) => row.frontmatter.title,
        header: ({ column }) => (
          <button
            type="button"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="inline-flex items-center gap-1 font-medium hover:text-foreground"
          >
            Title
            <ArrowUpDown className="size-3 text-muted-foreground" />
          </button>
        ),
        cell: ({ row }) => {
          const item = row.original;
          return (
            <div className="min-w-[200px]">
              <div className="font-medium text-foreground">
                {item.frontmatter.title}
              </div>
              <div className="text-[11px] font-mono text-muted-foreground truncate max-w-[300px]">
                {item.path}
              </div>
            </div>
          );
        },
      },
      {
        id: "source_project",
        accessorFn: (row) => row.frontmatter.source_project || "--",
        header: "Publication / Project",
        cell: ({ row }) => {
          const fm = row.original.frontmatter;
          const pub = fm.publication
            ? gitpressConfig.publications[fm.publication]
            : null;
          return (
            <div className="space-y-0.5">
              {pub && (
                <div className="text-xs font-medium text-foreground">
                  {pub.name}
                </div>
              )}
              <div className="text-[11px] text-muted-foreground">
                {fm.source_project || "--"}
              </div>
            </div>
          );
        },
      },
      {
        id: "format",
        accessorFn: (row) => row.frontmatter.format,
        header: "Format",
        cell: ({ row }) => <FormatBadge format={row.original.frontmatter.format} />,
      },
      {
        id: "status",
        accessorFn: (row) => row.frontmatter.status,
        header: "Status",
        cell: ({ row }) => <StatusBadge status={row.original.frontmatter.status} />,
      },
      {
        id: "publish_date",
        accessorFn: (row) => row.frontmatter.publish_date,
        header: ({ column }) => (
          <button
            type="button"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="inline-flex items-center gap-1 font-medium hover:text-foreground"
          >
            Publish
            <ArrowUpDown className="size-3 text-muted-foreground" />
          </button>
        ),
        cell: ({ row }) => (
          <span className="font-mono text-xs text-muted-foreground">
            {formatPublishDate(row.original.frontmatter.publish_date)}
          </span>
        ),
      },
      {
        id: "actions",
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => {
          const item = row.original;
          return (
            <div
              className="flex justify-end"
              onClick={(e) => e.stopPropagation()}
            >
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button variant="ghost" size="icon-sm" aria-label="Row actions" />
                  }
                >
                  <MoreHorizontal className="size-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44">
                  <DropdownMenuItem onClick={() => setSelectedItem(item)}>
                    <FileEdit className="size-3.5 mr-2" />
                    Review &amp; Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => void handleQuickStatus(item, "approved")}
                  >
                    <CheckCircle2 className="size-3.5 mr-2" />
                    Approve for Publish
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => void handleDuplicate(item)}>
                    <Copy className="size-3.5 mr-2" />
                    Duplicate Draft
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => void deleteItem(item)}
                  >
                    <Trash2 className="size-3.5 mr-2" />
                    Delete File
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        },
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [saveItem, deleteItem, setSelectedItem]
  );

  const table = useLegacyTable({
    data: filteredItems,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Content Pipeline</h1>
          <p className="text-xs text-muted-foreground">
            Click any row to open the Review &amp; Approval drawer, edit Markdown, and commit to Git.
          </p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <Tabs
          value={formatTab}
          onValueChange={(val) => setFormatTab(val as FormatTab)}
        >
          <TabsList className="flex-wrap h-auto">
            <TabsTrigger value="all">All ({counts.all})</TabsTrigger>
            {CONTENT_FORMATS.map((fmt) => {
              const labels: Record<ContentFormat, string> = {
                blog: "Blog",
                linkedin: "LinkedIn",
                "x-twitter": "X",
                newsletter: "Newsletter",
              };
              return (
                <TabsTrigger key={fmt} value={fmt}>
                  {labels[fmt]} ({counts[fmt]})
                </TabsTrigger>
              );
            })}
          </TabsList>
        </Tabs>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute left-2.5 top-2 size-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, project, tag..."
              className="pl-8 h-8 text-xs"
            />
          </div>

          <Select
            value={publicationFilter}
            onValueChange={(val) => {
              if (val) setPublicationFilter(val);
            }}
          >
            <SelectTrigger className="w-44 h-8 text-xs">
              <SelectValue>
                {publicationFilter === "all"
                  ? "All Publications"
                  : gitpressConfig.publications[publicationFilter as PublicationId]?.name}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Publications</SelectItem>
              {PUBLICATION_IDS.map((id) => (
                <SelectItem key={id} value={id}>
                  {gitpressConfig.publications[id].name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={statusFilter}
            onValueChange={(val) => {
              if (val) setStatusFilter(val as StatusFilter);
            }}
          >
            <SelectTrigger className="w-36 h-8 text-xs capitalize">
              <SelectValue>
                {statusFilter === "all" ? "All Statuses" : statusFilter}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              {CONTENT_STATUSES.map((st) => (
                <SelectItem key={st} value={st} className="capitalize">
                  {st}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card className="overflow-hidden py-0">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="bg-muted/30 hover:bg-muted/30">
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} className="text-xs h-9">
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {loadingItems ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-28 text-center text-xs text-muted-foreground"
                >
                  Loading Markdown content from Git...
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-28 text-center text-xs text-muted-foreground"
                >
                  No content matches your filters.
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  onClick={() => setSelectedItem(row.original)}
                  className="cursor-pointer"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="py-2.5">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
