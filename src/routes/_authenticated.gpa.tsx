import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from "recharts";

import { PageHeader } from "@/components/PageHeader";
import { useTable, useTableMutations } from "@/hooks/useTable";
import type { Grade } from "@/lib/types";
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

export const Route = createFileRoute("/_authenticated/gpa")({
  component: GpaPage,
});

// Convert a percentage into a 10-point grade point (common Indian scheme).
function gradePoint(pct: number): number {
  if (pct >= 90) return 10;
  if (pct >= 80) return 9;
  if (pct >= 70) return 8;
  if (pct >= 60) return 7;
  if (pct >= 50) return 6;
  if (pct >= 40) return 5;
  return 0;
}

function GpaPage() {
  const { data: grades = [] } = useTable<Grade>("grades", {
    column: "created_at",
    ascending: true,
  });
  const { insert, remove } = useTableMutations("grades");
  const [open, setOpen] = useState(false);

  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    await insert.mutateAsync({
      subject: String(form.get("subject")),
      marks: Number(form.get("marks")),
      max_marks: Number(form.get("max_marks")),
      credits: Number(form.get("credits")),
    });
    toast.success("Grade added");
    setOpen(false);
  }

  // Overall percentage and weighted GPA.
  const totalMarks = grades.reduce((s, g) => s + g.marks, 0);
  const totalMax = grades.reduce((s, g) => s + g.max_marks, 0);
  const overallPct = totalMax ? (totalMarks / totalMax) * 100 : 0;

  const totalCredits = grades.reduce((s, g) => s + g.credits, 0);
  const weightedPoints = grades.reduce(
    (s, g) => s + gradePoint((g.marks / g.max_marks) * 100) * g.credits,
    0,
  );
  const gpa = totalCredits ? weightedPoints / totalCredits : 0;

  const chartData = grades.map((g) => ({
    name: g.subject,
    pct: Math.round((g.marks / g.max_marks) * 100),
  }));

  return (
    <div>
      <PageHeader
        title="GPA / Percentage Calculator"
        subtitle="Enter your marks to see your percentage and GPA."
        action={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" /> Add grade
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <Card className="p-6 text-center">
          <p className="text-sm text-muted-foreground">Overall Percentage</p>
          <p className="mt-2 text-4xl font-bold text-primary">
            {overallPct.toFixed(1)}%
          </p>
        </Card>
        <Card className="p-6 text-center">
          <p className="text-sm text-muted-foreground">GPA (out of 10)</p>
          <p className="mt-2 text-4xl font-bold text-primary">
            {gpa.toFixed(2)}
          </p>
        </Card>
      </div>

      {chartData.length > 0 && (
        <Card className="mb-6 p-5">
          <h3 className="mb-4 font-semibold">Subject performance</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="pct" radius={[6, 6, 0, 0]}>
                  {chartData.map((_, i) => (
                    <Cell key={i} fill="var(--primary)" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {grades.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
          Add your subject marks to calculate GPA.
        </div>
      ) : (
        <div className="space-y-2">
          {grades.map((g) => (
            <Card key={g.id} className="flex items-center gap-4 p-3">
              <span className="flex-1 font-medium">{g.subject}</span>
              <span className="text-sm text-muted-foreground">
                {g.marks}/{g.max_marks} • {g.credits} credits
              </span>
              <span className="font-semibold text-primary">
                {Math.round((g.marks / g.max_marks) * 100)}%
              </span>
              <button
                onClick={() => remove.mutate(g.id)}
                className="text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add grade</DialogTitle>
          </DialogHeader>
          <form onSubmit={add} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Input id="subject" name="subject" required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="marks">Marks obtained</Label>
                <Input id="marks" name="marks" type="number" step="0.01" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="max_marks">Out of</Label>
                <Input
                  id="max_marks"
                  name="max_marks"
                  type="number"
                  step="0.01"
                  defaultValue={100}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="credits">Credits</Label>
              <Input
                id="credits"
                name="credits"
                type="number"
                step="0.5"
                defaultValue={3}
                required
              />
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
