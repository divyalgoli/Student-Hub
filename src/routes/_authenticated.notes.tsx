import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2, Search, FileText, Download } from "lucide-react";

import { PageHeader } from "@/components/PageHeader";
import { useTable, useTableMutations } from "@/hooks/useTable";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import type { Note } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/_authenticated/notes")({
  component: NotesPage,
});

function NotesPage() {
  const { user } = useAuth();
  const { data: notes = [] } = useTable<Note>("notes");
  const { insert, remove } = useTableMutations("notes");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const filtered = useMemo(
    () =>
      notes.filter(
        (n) =>
          n.title.toLowerCase().includes(search.toLowerCase()) ||
          (n.subject ?? "").toLowerCase().includes(search.toLowerCase()) ||
          (n.content ?? "").toLowerCase().includes(search.toLowerCase()),
      ),
    [notes, search],
  );

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const file = form.get("file") as File | null;
    setBusy(true);
    try {
      let file_url: string | null = null;
      let file_name: string | null = null;
      if (file && file.size > 0) {
        const path = `${user?.id}/${Date.now()}-${file.name}`;
        const { error: upErr } = await supabase.storage
          .from("student-files")
          .upload(path, file);
        if (upErr) throw upErr;
        file_url = path;
        file_name = file.name;
      }
      await insert.mutateAsync({
        title: String(form.get("title")),
        subject: String(form.get("subject")),
        content: String(form.get("content")),
        file_url,
        file_name,
      });
      toast.success("Note saved");
      setOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  // Files are in a private bucket, so create a temporary signed link to open them.
  async function openFile(path: string) {
    const { data, error } = await supabase.storage
      .from("student-files")
      .createSignedUrl(path, 3600);
    if (error || !data) return toast.error("Could not open file");
    window.open(data.signedUrl, "_blank");
  }

  async function del(n: Note) {
    if (n.file_url) {
      await supabase.storage.from("student-files").remove([n.file_url]);
    }
    remove.mutate(n.id);
    toast.success("Note deleted");
  }

  return (
    <div>
      <PageHeader
        title="Notes"
        subtitle="Write notes and upload PDFs, organized by subject."
        action={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" /> Add note
          </Button>
        }
      />

      <div className="relative mb-5 max-w-sm">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search notes…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
          No notes yet.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((n) => (
            <Card key={n.id} className="flex flex-col p-5">
              <div className="flex items-start justify-between">
                <h3 className="font-semibold">{n.title}</h3>
                <button
                  onClick={() => del(n)}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              {n.subject && (
                <Badge variant="secondary" className="mt-1 w-fit">
                  {n.subject}
                </Badge>
              )}
              {n.content && (
                <p className="mt-3 line-clamp-4 flex-1 text-sm text-muted-foreground">
                  {n.content}
                </p>
              )}
              {n.file_url && (
                <button
                  onClick={() => openFile(n.file_url!)}
                  className="mt-3 flex items-center gap-2 text-sm font-medium text-primary hover:underline"
                >
                  <FileText className="h-4 w-4" />
                  {n.file_name}
                  <Download className="h-3.5 w-3.5" />
                </button>
              )}
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add note</DialogTitle>
          </DialogHeader>
          <form onSubmit={save} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Input id="subject" name="subject" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="content">Content</Label>
              <Textarea id="content" name="content" rows={4} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="file">Attach PDF (optional)</Label>
              <Input id="file" name="file" type="file" accept="application/pdf" />
            </div>
            <DialogFooter>
              <Button type="submit" disabled={busy}>
                {busy ? "Saving…" : "Save note"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
