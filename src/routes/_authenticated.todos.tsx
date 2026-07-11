import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";

import { PageHeader } from "@/components/PageHeader";
import { useTable, useTableMutations } from "@/hooks/useTable";
import type { Todo } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/_authenticated/todos")({
  component: TodosPage,
});

const priorityStyles: Record<string, string> = {
  high: "bg-destructive text-destructive-foreground",
  medium: "bg-warning text-white",
  low: "bg-success text-white",
};
const priorityRank: Record<string, number> = { high: 0, medium: 1, low: 2 };

function TodosPage() {
  const { data: todos = [] } = useTable<Todo>("todos");
  const { insert, update, remove } = useTableMutations("todos");
  const [priority, setPriority] = useState("medium");

  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const title = String(data.get("title")).trim();
    if (!title) return;
    await insert.mutateAsync({ title, priority });
    form.reset();
    setPriority("medium");
  }

  const sorted = [...todos].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return priorityRank[a.priority] - priorityRank[b.priority];
  });

  return (
    <div>
      <PageHeader title="To-Do List" subtitle="Your daily tasks, prioritized." />

      <form onSubmit={add} className="mb-6 flex flex-wrap gap-2">
        <Input
          name="title"
          placeholder="Add a task…"
          className="min-w-[200px] flex-1"
        />
        <Select value={priority} onValueChange={setPriority}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
        <Button type="submit">
          <Plus className="h-4 w-4" /> Add
        </Button>
      </form>

      {sorted.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
          Nothing to do yet. Add your first task above.
        </div>
      ) : (
        <div className="space-y-2">
          {sorted.map((t) => (
            <Card key={t.id} className="flex items-center gap-3 p-3">
              <Checkbox
                checked={t.completed}
                onCheckedChange={(v) =>
                  update.mutate({ id: t.id, values: { completed: !!v } })
                }
              />
              <span
                className={`flex-1 ${
                  t.completed ? "text-muted-foreground line-through" : ""
                }`}
              >
                {t.title}
              </span>
              <Badge className={priorityStyles[t.priority]}>{t.priority}</Badge>
              <button
                onClick={() => remove.mutate(t.id)}
                className="text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
