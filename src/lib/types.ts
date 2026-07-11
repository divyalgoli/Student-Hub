// Shared row types matching our database tables (kept simple and readable).
export interface Subject {
  id: string;
  name: string;
  color: string;
  total_classes: number;
  attended_classes: number;
}

export interface Assignment {
  id: string;
  title: string;
  subject: string | null;
  description: string | null;
  due_date: string | null;
  status: string; // pending | completed | overdue
}

export interface Note {
  id: string;
  title: string;
  subject: string | null;
  content: string | null;
  file_url: string | null;
  file_name: string | null;
}

export interface TimetableEntry {
  id: string;
  day_of_week: number;
  subject: string;
  start_time: string;
  end_time: string;
  location: string | null;
  color: string;
}

export interface Exam {
  id: string;
  subject: string;
  exam_date: string;
  exam_time: string | null;
  location: string | null;
  completed: boolean;
}

export interface Todo {
  id: string;
  title: string;
  priority: string; // high | medium | low
  completed: boolean;
}

export interface Grade {
  id: string;
  subject: string;
  marks: number;
  max_marks: number;
  credits: number;
}

export interface Profile {
  id: string;
  full_name: string | null;
  roll_number: string | null;
  department: string | null;
  semester: string | null;
  college: string | null;
  avatar_url: string | null;
}

export const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export const SUBJECT_COLORS = [
  "#6366f1",
  "#0ea5e9",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#ec4899",
  "#8b5cf6",
  "#14b8a6",
];

// Attendance percentage helper.
export function attendancePct(attended: number, total: number) {
  if (!total) return 0;
  return Math.round((attended / total) * 100);
}
