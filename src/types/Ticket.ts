export interface Ticket {
  id: number;
  key: string;
  title: string;
  status: string;
  department: string;
  priority: number;
  category: string;

  assignee: string;
  assignedAt: string | null;

  requester: string;
  requesterEmail: string;
  createdAt: string | null;

  lastEditor: string;
  updatedAt: string | null;

  replies: number;
  notes: string;
}
