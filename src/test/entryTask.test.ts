import { describe, expect, it } from "vitest";
import { hasMeaningfulTaskContent, prepareTasksForSave } from "@/lib/entryTask";
import { TaskItem } from "@/lib/types";

const baseTask = (): TaskItem => ({
  id: "t1",
  text: "",
  completed: false,
  work_entries: [],
  subtasks: [],
  priority: "",
});

describe("entry task preparation", () => {
  it("treats empty task as not meaningful", () => {
    expect(hasMeaningfulTaskContent(baseTask())).toBe(false);
  });

  it("treats work entry only task as meaningful", () => {
    const task: TaskItem = {
      ...baseTask(),
      work_entries: [{ date: "2026-05-28", start_time: "09:00", end_time: "10:00" }],
    };
    expect(hasMeaningfulTaskContent(task)).toBe(true);
  });

  it("keeps meaningful task and auto-fills missing title", () => {
    const tasks: TaskItem[] = [
      {
        ...baseTask(),
        work_entries: [{ date: "2026-05-28", start_time: "09:00", end_time: "10:00" }],
      },
    ];
    const prepared = prepareTasksForSave(tasks);
    expect(prepared).toHaveLength(1);
    expect(prepared[0].text).toBe("Untitled Task 1");
  });

  it("drops empty subtasks while keeping valid ones", () => {
    const tasks: TaskItem[] = [
      {
        ...baseTask(),
        text: "Task 1",
        subtasks: [
          { id: "s1", text: "", completed: false },
          { id: "s2", text: "Valid", completed: false },
        ],
      },
    ];
    const prepared = prepareTasksForSave(tasks);
    expect(prepared[0].subtasks).toHaveLength(1);
    expect(prepared[0].subtasks?.[0].text).toBe("Valid");
  });
});

