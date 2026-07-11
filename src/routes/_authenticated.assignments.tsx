import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2, Pencil, Search } from "lucide-react";

import { PageHeader } from "@/components/PageHeader";
import { useTable, useTableMutations } from "@/hooks/useTable";
import type { Assignment } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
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

export const Route = createFileRoute("/_authenticated/assignments")({
  component: AssignmentsPage,
});

// Compute the effective status, marking past-due pending items as overdue.
function effectiveStatus(a: Assignment): string {
  if (a.status === "completed") return "completed";
  if (a.due_date && new Date(a.due_date) < new Date(new Date().toDateString()))
    return "overdue";
  return "pending";
}

const statusStyles: Record<string, string> = {
  completed: "bg-success text-white",
  overdue: "bg-destructive text-destructive-foreground",
  pending: "bg-warning text-white",
};

function AssignmentsPage() {
  const { data: assignments = [] } = useTable<Assignment>("assignments");
  const { insert, update, remove } = useTableMutations("assignments");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Assignment | null>(null);
  const [open, setOpen] = useState(false);

  const filtered = useMemo(
    () =>
      assignments.filter(
        (a) =>
          a.title.toLowerCase().includes(search.toLowerCase()) ||
          (a.subject ?? "").toLowerCase().includes(search.toLowerCase()),
      ),
    [assignments, search],
  );

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const values = {
      title: String(form.get("title")),
      subject: String(form.get("subject")),
      description: String(form.get("description")),
      due_date: String(form.get("due_date")) || null,
      status: String(form.get("status")),
    };
    if (editing) {
      await update.mutateAsync({ id: editing.id, values });
      toast.success("Assignment updated");
    } else {
      await insert.mutateAsync(values);
      toast.success("Assignment added");
    }
    setOpen(false);
    setEditing(null);
  }

  function openNew() {
    setEditing(null);
    setOpen(true);
  }
  function openEdit(a: Assignment) {
    setEditing(a);
    setOpen(true);
  }

  return (
    <div>
      <PageHeader
        title="Assignments"
        subtitle="Track everything you need to submit."
        action={
          <Button onClick={openNew}>
            <Plus className="h-4 w-4" /> Add assignment
          </Button>
        }
      />

      <div className="relative mb-5 max-w-sm">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search assignments…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
          No assignments found.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((a) => {
            const status = effectiveStatus(a);
            return (
              <Card key={a.id} className="flex items-center gap-4 p-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold">{a.title}</h3>
                    <Badge className={statusStyles[status]}>{status}</Badge>
                  </div>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {a.subject || "General"}
                    {a.due_date && ` • Due ${a.due_date}`}
                  </p>
                  {a.description && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      {a.description}
                    </p>
                  )}
                </div>
                {status !== "completed" && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      update.mutate({
                        id: a.id,
                        values: { status: "completed" },
                      })
                    }
                  >
                    Done
                  </Button>
                )}
                <button
                  onClick={() => openEdit(a)}
                  className="text-muted-foreground hover:text-primary"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => {
                    remove.mutate(a.id);
                    toast.success("Deleted");
                  }}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit assignment" : "Add assignment"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={save} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" defaultValue={editing?.title} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                name="subject"
                defaultValue={editing?.subject ?? ""}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="due_date">Due date</Label>
              <Input
                id="due_date"
                name="due_date"
                type="date"
                defaultValue={editing?.due_date ?? ""}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                defaultValue={editing?.description ?? ""}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select name="status" defaultValue={editing?.status ?? "pending"}>
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="submit">{editing ? "Save" : "Add"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
