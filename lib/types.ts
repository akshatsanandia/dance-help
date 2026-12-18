export type Batch = {
  id: string;
  name: string;
  days: string[];
  time: string;
  studentCount: number;
};

export type Student = {
  id: string;
  name: string;
  phone: string;
  batchId: string | null;
  batchName: string;
  classesPerCycle: number;
  classesAttended: number;
  status: "due" | "soon" | "ok";
  feeDue: boolean;
};

export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
