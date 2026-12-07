"use client";

import React, { useMemo, useState } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { ChevronLeft, ChevronRight, CalendarClock } from "lucide-react";
import type { ContentItem } from "@/lib/content-model";
import { useStudio } from "@/components/studio/studio-context";
import { FormatBadge, StatusBadge } from "@/components/studio/format-badges";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function EditorialCalendarPage() {
  const { items, setSelectedItem } = useStudio();
  const [currentMonth, setCurrentMonth] = useState<Date>(() => new Date());

  const calendarDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth));
    const end = endOfWeek(endOfMonth(currentMonth));
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  const scheduledItems = useMemo(() => {
    return items
      .filter((item) => Boolean(item.frontmatter.publish_date))
      .map((item) => ({
        item,
        date: new Date(item.frontmatter.publish_date),
      }))
      .filter(({ date }) => !Number.isNaN(date.getTime()))
      .sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [items]);

  const unscheduledItems = useMemo(
    () => items.filter((item) => !item.frontmatter.publish_date),
    [items]
  );

  function itemsForDay(day: Date): ContentItem[] {
    return scheduledItems
      .filter(({ date }) => isSameDay(date, day))
      .map(({ item }) => item);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            Editorial Calendar
          </h1>
          <p className="text-xs text-muted-foreground">
            Scheduled posts with <code className="font-mono">status: approved</code> are published automatically by GitHub Actions once their publish date passes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => setCurrentMonth((m) => subMonths(m, 1))}
            aria-label="Previous month"
          >
            <ChevronLeft className="size-4" />
          </Button>
          <span className="min-w-32 text-center text-sm font-medium">
            {format(currentMonth, "MMMM yyyy")}
          </span>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => setCurrentMonth((m) => addMonths(m, 1))}
            aria-label="Next month"
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden py-0">
        <div className="grid grid-cols-7 border-b border-border bg-muted/30 text-center text-[11px] font-medium text-muted-foreground">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div key={d} className="py-2 border-r last:border-r-0 border-border">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {calendarDays.map((day) => {
            const dayItems = itemsForDay(day);
            const inMonth = isSameMonth(day, currentMonth);
            const isToday = isSameDay(day, new Date());

            return (
              <div
                key={day.toISOString()}
                className={`min-h-28 border-r border-b border-border p-1.5 space-y-1 ${
                  inMonth ? "bg-background" : "bg-muted/20 text-muted-foreground/60"
                }`}
              >
                <div className="flex justify-end">
                  <span
                    className={`inline-flex size-6 items-center justify-center rounded-full text-xs font-mono ${
                      isToday
                        ? "bg-foreground text-background font-semibold"
                        : ""
                    }`}
                  >
                    {format(day, "d")}
                  </span>
                </div>

                <div className="space-y-1">
                  {dayItems.map((item) => (
                    <button
                      key={item.path}
                      type="button"
                      onClick={() => setSelectedItem(item)}
                      className="w-full text-left rounded border border-border bg-muted/40 hover:bg-muted px-1.5 py-1 transition-colors"
                    >
                      <div className="truncate text-[11px] font-medium text-foreground">
                        {item.frontmatter.title}
                      </div>
                      <div className="flex items-center gap-1 pt-0.5 text-[10px] text-muted-foreground font-mono">
                        <span>{item.frontmatter.format}</span>
                        <span>·</span>
                        <span>{item.frontmatter.status}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {unscheduledItems.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <CalendarClock className="size-4 text-muted-foreground" />
              Unscheduled Backlog ({unscheduledItems.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {unscheduledItems.map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => setSelectedItem(item)}
                className="flex w-full items-center justify-between gap-3 rounded-md border border-border px-3 py-2 text-left hover:bg-muted/40 transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate">
                    {item.frontmatter.title}
                  </div>
                  <div className="text-[11px] font-mono text-muted-foreground truncate">
                    {item.path}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <FormatBadge format={item.frontmatter.format} />
                  <StatusBadge status={item.frontmatter.status} />
                </div>
              </button>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
