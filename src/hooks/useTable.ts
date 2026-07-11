// Generic data hook built on TanStack Query + Supabase.
// Because Row Level Security already restricts every table to the signed-in
// student, we can simply select "*" and the database returns only their rows.
// On insert we automatically attach the current user_id.
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";

// The set of tables the UI can talk to.
export type TableName =
  | "profiles"
  | "subjects"
  | "assignments"
  | "notes"
  | "timetable"
  | "exams"
  | "todos"
  | "grades"
  | "notifications";

// Fetch all rows of a table (ordered newest-first by default).
export function useTable<T = Record<string, unknown>>(
  table: TableName,
  orderBy: { column: string; ascending?: boolean } = {
    column: "created_at",
    ascending: false,
  },
) {
  return useQuery({
    queryKey: [table],
    queryFn: async (): Promise<T[]> => {
      const { data, error } = await supabase
        .from(table)
        .select("*")
        .order(orderBy.column, { ascending: orderBy.ascending ?? false });
      if (error) throw error;
      return (data ?? []) as T[];
    },
  });
}

// Insert / update / delete mutations for a table, with cache invalidation.
export function useTableMutations(table: TableName) {
  const qc = useQueryClient();
  const { user } = useAuth();

  const invalidate = () => qc.invalidateQueries({ queryKey: [table] });

  const insert = useMutation({
    mutationFn: async (values: Record<string, unknown>) => {
      const payload =
        table === "profiles" ? values : { ...values, user_id: user?.id };
      const { data, error } = await supabase
        .from(table)
        .insert(payload as never)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: async ({
      id,
      values,
    }: {
      id: string;
      values: Record<string, unknown>;
    }) => {
      const { data, error } = await supabase
        .from(table)
        .update(values as never)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from(table).delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });

  return { insert, update, remove };
}
