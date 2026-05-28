import { TaskItem } from "@/lib/types";

const hasValue = (value?: string) => !!value && value.trim().length > 0;

export const hasMeaningfulTaskContent = (task: TaskItem): boolean => {
  if (hasValue(task.text)) return true;
  if (hasValue(task.req_issue)) return true;
  if (hasValue(task.location)) return true;
  if (task.priority && task.priority.trim().length > 0) return true;
  if (hasValue(task.work_date)) return true;
  if (hasValue(task.start_date) || hasValue(task.end_date) || hasValue(task.start_time) || hasValue(task.end_time)) {
    return true;
  }

  if (task.work_entries?.some((entry) => hasValue(entry.date) || hasValue(entry.start_time) || hasValue(entry.end_time))) {
    return true;
  }

  if (task.subtasks?.some((subtask) => hasValue(subtask.text))) {
    return true;
  }

  return false;
};

export const normalizeTaskForSave = (task: TaskItem, index: number): TaskItem => {
  const normalizedText = task.text.trim() || `Untitled Task ${index + 1}`;
  const normalizedSubtasks = (task.subtasks ?? []).filter((subtask) => subtask.text.trim() !== "");
  const normalizedWorkEntries = (task.work_entries ?? []).filter(
    (entry) => entry.date.trim() !== "" || entry.start_time.trim() !== "" || entry.end_time.trim() !== ""
  );

  return {
    ...task,
    text: normalizedText,
    subtasks: normalizedSubtasks,
    work_entries: normalizedWorkEntries,
  };
};

export const prepareTasksForSave = (tasks: TaskItem[]): TaskItem[] => {
  return tasks
    .filter(hasMeaningfulTaskContent)
    .map((task, index) => normalizeTaskForSave(task, index));
};

