import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2, Minus, AlertTriangle } from "lucide-react";

import { PageHeader } from "@/components/PageHeader";
import { useTable, useTableMutations } from "@/hooks/useTable";
import { attendancePct, SUBJECT_COLORS, type Subject } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/_authenticated/attendance")({
  component: AttendancePage,
});

function AttendancePage() {
  const { data: subjects = [], isLoading } = useTable<Subject>("subjects");
  const { insert, update, remove } = useTableMutations("subjects");
  const [dialogOpen, setDialogOpen] = useState(false);

  async function addSubject(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const color =
      SUBJECT_COLORS[Math.floor(Math.random() * SUBJECT_COLORS.length)];
    await insert.mutateAsync({ name: String(form.get("name")), color });
    setDialogOpen(false);
    toast.success("Subject added");
  }

  // Mark a class as attended / missed by adjusting counters.
  function mark(s: Subject, attended: boolean) {
    update.mutate({
      id: s.id,
      values: {
        total_classes: s.total_classes + 1,
        attended_classes: s.attended_classes + (attended ? 1 : 0),
      },
    });
  }

  function undo(s: Subject) {
    if (s.total_classes === 0) return;
    update.mutate({
      id: s.id,
      values: {
        total_classes: s.total_classes - 1,
        attended_classes: Math.max(0, s.attended_classes - 1),
      },
    });
  }

  return (
    <div>
      <PageHeader
        title="Attendance"
        subtitle="Track each subject. Aim to stay above 75%."
        action={
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4" /> Add subject
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add subject</DialogTitle>
              </DialogHeader>
              <form onSubmit={addSubject} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Subject name</Label>
                  <Input id="name" name="name" required placeholder="Mathematics" />
                </div>
                <DialogFooter>
                  <Button type="submit">Add</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      {isLoading ? (
        <p className="text-muted-foreground">Loading…</p>
      ) : subjects.length === 0 ? (
        <EmptyMsg />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((s) => {
            const pct = attendancePct(s.attended_classes, s.total_classes);
            const low = s.total_classes > 0 && pct < 75;
            return (
              <Card key={s.id} className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: s.color }}
                    />
                    <h3 className="font-semibold">{s.name}</h3>
                  </div>
                  <button
                    onClick={() => {
                      remove.mutate(s.id);
                      toast.success("Subject removed");
                    }}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 flex items-end justify-between">
                  <span className="text-3xl font-bold">{pct}%</span>
                  <span className="text-sm text-muted-foreground">
                    {s.attended_classes}/{s.total_classes} classes
                  </span>
                </div>

                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: low ? "var(--destructive)" : s.color,
                    }}
                  />
                </div>

                {low && (
                  <p className="mt-2 flex items-center gap-1 text-xs font-medium text-destructive">
                    <AlertTriangle className="h-3.5 w-3.5" /> Below 75% — attend
                    more classes!
                  </p>
                )}

                <div className="mt-4 flex gap-2">
                  <Button
                    size="sm"
                    className="flex-1"
                    onClick={() => mark(s, true)}
                  >
                    Present
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() => mark(s, false)}
                  >
                    Absent
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => undo(s)}
                    title="Undo last"
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function EmptyMsg() {
  return (
    <div className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
      No subjects yet. Add your first subject to start tracking attendance.
    </div>
  );
}
