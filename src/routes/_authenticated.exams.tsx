import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2, CheckCircle2 } from "lucide-react";

import { PageHeader } from "@/components/PageHeader";
import { useTable, useTableMutations } from "@/hooks/useTable";
import type { Exam } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/_authenticated/exams")({
  component: ExamsPage,
});

// Days until an exam (negative = past).
function daysUntil(date: string) {
  const diff = new Date(date).getTime() - new Date(new Date().toDateString()).getTime();
  return Math.round(diff / 86400000);
}

function ExamsPage() {
  const { data: exams = [] } = useTable<Exam>("exams", {
    column: "exam_date",
    ascending: true,
  });
  const { insert, update, remove } = useTableMutations("exams");
  const [open, setOpen] = useState(false);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    await insert.mutateAsync({
      subject: String(form.get("subject")),
      exam_date: String(form.get("exam_date")),
      exam_time: String(form.get("exam_time")),
      location: String(form.get("location")),
    });
    toast.success("Exam added");
    setOpen(false);
  }

  const upcoming = exams.filter((e) => !e.completed);
  const done = exams.filter((e) => e.completed);

  return (
    <div>
      <PageHeader
        title="Exam Planner"
        subtitle="Count down to every exam and mark them off."
        action={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" /> Add exam
          </Button>
        }
      />

      {exams.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
          No exams scheduled yet.
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((e) => {
              const d = daysUntil(e.exam_date);
              return (
                <Card key={e.id} className="p-5">
                  <div className="flex items-start justify-between">
                    <h3 className="text-lg font-semibold">{e.subject}</h3>
                    <button
                      onClick={() => {
                        remove.mutate(e.id);
                        toast.success("Removed");
                      }}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {e.exam_date}
                    {e.exam_time && ` • ${e.exam_time}`}
                    {e.location && ` • ${e.location}`}
                  </p>
                  <div className="mt-4 rounded-lg bg-primary/10 p-3 text-center">
                    <span className="text-2xl font-bold text-primary">
                      {d < 0 ? "Past due" : d === 0 ? "Today!" : `${d} days`}
                    </span>
                    {d > 0 && (
                      <p className="text-xs text-muted-foreground">to go</p>
                    )}
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-4 w-full"
                    onClick={() =>
                      update.mutate({ id: e.id, values: { completed: true } })
                    }
                  >
                    <CheckCircle2 className="h-4 w-4" /> Mark completed
                  </Button>
                </Card>
              );
            })}
          </div>

          {done.length > 0 && (
            <div>
              <h2 className="mb-3 text-sm font-semibold text-muted-foreground">
                Completed
              </h2>
              <div className="space-y-2">
                {done.map((e) => (
                  <Card
                    key={e.id}
                    className="flex items-center justify-between p-3 opacity-70"
                  >
                    <span className="font-medium line-through">
                      {e.subject} — {e.exam_date}
                    </span>
                    <button
                      onClick={() => remove.mutate(e.id)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add exam</DialogTitle>
          </DialogHeader>
          <form onSubmit={save} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Input id="subject" name="subject" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="exam_date">Date</Label>
              <Input id="exam_date" name="exam_date" type="date" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="exam_time">Time</Label>
              <Input id="exam_time" name="exam_time" type="time" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input id="location" name="location" />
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
