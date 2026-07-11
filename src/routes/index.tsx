import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  GraduationCap,
  CalendarCheck,
  ClipboardList,
  FileText,
  CalendarClock,
  ListTodo,
  Calculator,
  Bot,
} from "lucide-react";

export const Route = createFileRoute("/")({
  component: Landing,
});

const features = [
  { icon: CalendarCheck, title: "Attendance", desc: "Track every subject and get warned below 75%." },
  { icon: ClipboardList, title: "Assignments", desc: "Never miss a due date again." },
  { icon: FileText, title: "Notes", desc: "Organize notes & upload PDFs by subject." },
  { icon: CalendarClock, title: "Exams", desc: "Countdown to every upcoming exam." },
  { icon: ListTodo, title: "To-Do & Timetable", desc: "Plan your day and your week." },
  { icon: Calculator, title: "GPA Calculator", desc: "Compute percentage & GPA instantly." },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
        <div className="flex items-center gap-2 font-bold text-lg">
          <GraduationCap className="h-6 w-6 text-primary" />
          StudentHub
        </div>
        <Button asChild>
          <Link to="/auth">Get Started</Link>
        </Button>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-4xl px-4 pt-16 pb-20 text-center">
        <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-4 py-1.5 text-sm text-secondary-foreground">
          <Bot className="h-4 w-4 text-primary" /> Now with an AI Study Assistant
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">
          Your entire academic life,
          <span className="text-primary"> in one place.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
          Manage attendance, assignments, notes, timetable, exams, to-dos and
          GPA — plus get instant help from an AI study assistant built for
          college students.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg">
            <Link to="/auth">Create free account</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/auth">Log in</Link>
          </Button>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 pb-24">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-border bg-card p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="mb-4 inline-flex rounded-xl bg-primary/10 p-3 text-primary">
                <f.icon className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold">{f.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} StudentHub. Built for students.
      </footer>
    </div>
  );
}
