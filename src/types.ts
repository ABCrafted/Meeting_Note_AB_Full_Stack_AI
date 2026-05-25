export interface TalkingPoint {
  id: string;
  title: string;
  description: string;
}

export interface Risk {
  id: string;
  title: string;
  description: string;
  severity: "high" | "medium" | "low";
}

export interface NextStep {
  id: string;
  title: string;
  assignee: string;
  dueDate: string;
  status: "Pending" | "Completed";
  avatarUrl?: string;
}

export interface Briefing {
  id: string;
  title: string;
  date: string;
  time: string;
  overview: string;
  talkingPoints: TalkingPoint[];
  risks: Risk[];
  nextSteps: NextStep[];
  coverImageUrl?: string;
  isActive?: boolean;
}
