import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Camera } from "lucide-react";

import { PageHeader } from "@/components/PageHeader";
import { useTable, useTableMutations } from "@/hooks/useTable";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import type { Profile } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export const Route = createFileRoute("/_authenticated/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  const { user } = useAuth();
  const { data: profiles = [] } = useTable<Profile>("profiles");
  const { update } = useTableMutations("profiles");
  const profile = profiles[0];
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Resolve a signed URL for the private avatar file so it can display.
  useEffect(() => {
    if (!profile?.avatar_url) return;
    supabase.storage
      .from("student-files")
      .createSignedUrl(profile.avatar_url, 3600)
      .then(({ data }) => setAvatarUrl(data?.signedUrl ?? null));
  }, [profile?.avatar_url]);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!profile) return;
    const form = new FormData(e.currentTarget);
    setBusy(true);
    await update.mutateAsync({
      id: profile.id,
      values: {
        full_name: String(form.get("full_name")),
        roll_number: String(form.get("roll_number")),
        department: String(form.get("department")),
        semester: String(form.get("semester")),
        college: String(form.get("college")),
      },
    });
    setBusy(false);
    toast.success("Profile updated");
  }

  async function uploadAvatar(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !profile) return;
    const path = `${user?.id}/avatar-${Date.now()}-${file.name}`;
    const { error } = await supabase.storage
      .from("student-files")
      .upload(path, file, { upsert: true });
    if (error) return toast.error(error.message);
    await update.mutateAsync({ id: profile.id, values: { avatar_url: path } });
    toast.success("Photo updated");
  }

  const initials = (profile?.full_name || user?.email || "S")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="max-w-2xl">
      <PageHeader title="Profile" subtitle="Your student details." />

      <Card className="p-6">
        <div className="mb-6 flex items-center gap-4">
          <div className="relative">
            <Avatar className="h-20 w-20">
              {avatarUrl && <AvatarImage src={avatarUrl} alt="Avatar" />}
              <AvatarFallback className="text-lg">{initials}</AvatarFallback>
            </Avatar>
            <label className="absolute -bottom-1 -right-1 cursor-pointer rounded-full bg-primary p-1.5 text-primary-foreground">
              <Camera className="h-3.5 w-3.5" />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={uploadAvatar}
              />
            </label>
          </div>
          <div>
            <p className="font-semibold">{profile?.full_name || "Student"}</p>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
          </div>
        </div>

        <form onSubmit={save} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="full_name">Full name</Label>
            <Input
              id="full_name"
              name="full_name"
              defaultValue={profile?.full_name ?? ""}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="roll_number">Roll number</Label>
              <Input
                id="roll_number"
                name="roll_number"
                defaultValue={profile?.roll_number ?? ""}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="semester">Semester</Label>
              <Input
                id="semester"
                name="semester"
                defaultValue={profile?.semester ?? ""}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="department">Department</Label>
              <Input
                id="department"
                name="department"
                defaultValue={profile?.department ?? ""}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="college">College</Label>
              <Input
                id="college"
                name="college"
                defaultValue={profile?.college ?? ""}
              />
            </div>
          </div>
          <Button type="submit" disabled={busy}>
            {busy ? "Saving…" : "Save changes"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
