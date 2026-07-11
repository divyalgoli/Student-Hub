import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";

import { PageHeader } from "@/components/PageHeader";
import { useTable, useTableMutations } from "@/hooks/useTable";
import { DAYS, SUBJECT_COLORS, type TimetableEntry } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/_authenticated/timetable")({
  component: TimetablePage,
});

function TimetablePage() {
  const { data: entries = [] } = useTable<TimetableEntry>("timetable", {
    column: "start_time",
    ascending: true,
  });
  const { insert, remove } = useTableMutations("timetable");
  const [open, setOpen] = useState(false);
  const today = new Date().getDay();

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const color =
      SUBJECT_COLORS[Math.floor(Math.random() * SUBJECT_COLORS.length)];
    await insert.mutateAsync({
      day_of_week: Number(form.get("day")),
      subject: String(form.get("subject")),
      start_time: String(form.get("start_time")),
      end_time: String(form.get("end_time")),
      location: String(form.get("location")),
      color,
    });
    toast.success("Class added");
    setOpen(false);
  }

  return (
    <div>
      <PageHeader
        title="Timetable"
        subtitle="Your weekly schedule. Today is highlighted."
        action={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" /> Add class
          </Button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {DAYS.map((day, idx) => {
          const dayEntries = entries.filter((e) => e.day_of_week === idx);
          const isToday = idx === today;
          return (
            <div
              key={day}
              className={`rounded-xl border p-4 ${
                isToday
                  ? "border-primary bg-primary/5"
                  : "border-border bg-card"
              }`}
            >
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-semibold">{day}</h3>
                {isToday && (
                  <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
                    Today
                  </span>
                )}
              </div>
              {dayEntries.length === 0 ? (
                <p className="text-sm text-muted-foreground">No classes</p>
              ) : (
                <div className="space-y-2">
                  {dayEntries.map((e) => (
                    <div
                      key={e.id}
                      className="group rounded-lg border-l-4 bg-muted/40 p-2.5"
                      style={{ borderLeftColor: e.color }}
                    >
                      <div className="flex items-start justify-between">
                        <span className="font-medium">{e.subject}</span>
                        <button
                          onClick={() => {
                            remove.mutate(e.id);
                            toast.success("Removed");
                          }}
                          className="text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {e.start_time}–{e.end_time}
                        {e.location && ` • ${e.location}`}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add class</DialogTitle>
          </DialogHeader>
          <form onSubmit={save} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Input id="subject" name="subject" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="day">Day</Label>
              <Select name="day" defaultValue="1">
                <SelectTrigger id="day">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DAYS.map((d, i) => (
                    <SelectItem key={d} value={String(i)}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="start_time">Start</Label>
                <Input id="start_time" name="start_time" type="time" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end_time">End</Label>
                <Input id="end_time" name="end_time" type="time" required />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input id="location" name="location" placeholder="Room 204" />
            </div>
            <DialogFooter>
              <Button type="submit">Add</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
