import { createFileRoute, Link } from "@tanstack/react-router";
import {
  CalendarCheck,
  ClipboardList,
  CalendarClock,
  ListTodo,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";

import { useTable } from "@/hooks/useTable";
import { useAuth } from "@/context/AuthContext";
import {
  attendancePct,
  type Subject,
  type Assignment,
  type Exam,
  type Todo,
  type TimetableEntry,
  type Profile,
  DAYS,
} from "@/lib/types";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: Dashboard,
});

function daysUntil(date: string) {
  return Math.round(
    (new Date(date).getTime() - new Date(new Date().toDateString()).getTime()) /
      86400000,
  );
}

function Dashboard() {
  const { user } = useAuth();
  const { data: profiles = [] } = useTable<Profile>("profiles");
  const { data: subjects = [] } = useTable<Subject>("subjects");
  const { data: assignments = [] } = useTable<Assignment>("assignments");
  const { data: exams = [] } = useTable<Exam>("exams", {
    column: "exam_date",
    ascending: true,
  });
  const { data: todos = [] } = useTable<Todo>("todos");
  const { data: timetable = [] } = useTable<TimetableEntry>("timetable", {
    column: "start_time",
    ascending: true,
  });

  const name =
    profiles[0]?.full_name?.split(" ")[0] || user?.email?.split("@")[0] || "Student";

  // Quick stats
  const pendingAssignments = assignments.filter(
    (a) => a.status !== "completed",
  ).length;
  const upcomingExams = exams.filter((e) => !e.completed).length;
  const openTodos = todos.filter((t) => !t.completed).length;

  const overallAttendance = subjects.length
    ? Math.round(
        subjects.reduce(
          (s, sub) => s + attendancePct(sub.attended_classes, sub.total_classes),
          0,
        ) / subjects.length,
      )
    : 0;

  const lowSubjects = subjects.filter(
    (s) => s.total_classes > 0 && attendancePct(s.attended_classes, s.total_classes) < 75,
  );

  const today = new Date().getDay();
  const todayClasses = timetable.filter((t) => t.day_of_week === today);

  const upcomingAssignments = [...assignments]
    .filter((a) => a.status !== "completed" && a.due_date)
    .sort((a, b) => (a.due_date! > b.due_date! ? 1 : -1))
    .slice(0, 4);

  const nextExams = exams.filter((e) => !e.completed).slice(0, 3);

  const stats = [
    { label: "Attendance", value: `${overallAttendance}%`, icon: CalendarCheck, to: "/attendance" },
    { label: "Pending assignments", value: pendingAssignments, icon: ClipboardList, to: "/assignments" },
    { label: "Upcoming exams", value: upcomingExams, icon: CalendarClock, to: "/exams" },
    { label: "Open to-dos", value: openTodos, icon: ListTodo, to: "/todos" },
  ] as const;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">
          Welcome back, {name} 👋
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Here's your academic snapshot for today.
        </p>
      </div>

      {/* Quick stats */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} to={s.to}>
            <Card className="p-5 transition-shadow hover:shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{s.label}</p>
                  <p className="mt-1 text-3xl font-bold">{s.value}</p>
                </div>
                <div className="rounded-xl bg-primary/10 p-3 text-primary">
                  <s.icon className="h-6 w-6" />
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>


      {/* Low attendance warning */}
      {lowSubjects.length > 0 && (
        <Card className="mb-6 flex items-start gap-3 border-destructive/40 bg-destructive/5 p-4">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
          <div>
            <p className="font-medium text-destructive">Low attendance alert</p>
            <p className="text-sm text-muted-foreground">
              {lowSubjects.map((s) => s.name).join(", ")} {lowSubjects.length === 1 ? "is" : "are"} below 75%.
            </p>
          </div>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Today's timetable */}
        <Card className="p-5">
          <SectionHeader title={`Today · ${DAYS[today]}`} to="/timetable" />
          {todayClasses.length === 0 ? (
            <p className="text-sm text-muted-foreground">No classes today. 🎉</p>
          ) : (
            <div className="space-y-2">
              {todayClasses.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center gap-3 rounded-lg border-l-4 bg-muted/40 p-2.5"
                  style={{ borderLeftColor: c.color }}
                >
                  <span className="flex-1 font-medium">{c.subject}</span>
                  <span className="text-xs text-muted-foreground">
                    {c.start_time}–{c.end_time}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Upcoming assignments */}
        <Card className="p-5">
          <SectionHeader title="Upcoming assignments" to="/assignments" />
          {upcomingAssignments.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nothing due. Great!</p>
          ) : (
            <div className="space-y-2">
              {upcomingAssignments.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between rounded-lg bg-muted/40 p-2.5"
                >
                  <span className="font-medium">{a.title}</span>
                  <Badge variant="secondary">{a.due_date}</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Upcoming exams */}
        <Card className="p-5">
          <SectionHeader title="Upcoming exams" to="/exams" />
          {nextExams.length === 0 ? (
            <p className="text-sm text-muted-foreground">No exams scheduled.</p>
          ) : (
            <div className="space-y-2">
              {nextExams.map((e) => {
                const d = daysUntil(e.exam_date);
                return (
                  <div
                    key={e.id}
                    className="flex items-center justify-between rounded-lg bg-muted/40 p-2.5"
                  >
                    <span className="font-medium">{e.subject}</span>
                    <Badge className="bg-primary text-primary-foreground">
                      {d <= 0 ? "Today" : `${d}d`}
                    </Badge>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* To-do preview */}
        <Card className="p-5">
          <SectionHeader title="To-do list" to="/todos" />
          {todos.filter((t) => !t.completed).length === 0 ? (
            <p className="text-sm text-muted-foreground">All caught up!</p>
          ) : (
            <div className="space-y-2">
              {todos
                .filter((t) => !t.completed)
                .slice(0, 5)
                .map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center gap-2 rounded-lg bg-muted/40 p-2.5"
                  >
                    <span className="h-2 w-2 rounded-full bg-primary" />
                    <span className="flex-1 text-sm">{t.title}</span>
                    <Badge variant="outline">{t.priority}</Badge>
                  </div>
                ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function SectionHeader({ title, to }: { title: string; to: string }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="font-semibold">{title}</h2>
      <Link
        to={to}
        className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary"
      >
        View all <ArrowRight className="h-3 w-3" />
      </Link>
    </div>
  );
}
