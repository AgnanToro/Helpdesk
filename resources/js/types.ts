export interface User {
  id: string;
  name: string;
  nrp: string;
  unit: string;
  display_unit?: string;
  email: string;
  role: 'user' | 'admin' | 'technician' | 'pelapor';
  is_online?: boolean;
  max_concurrent_tickets?: number;
  specialist_team_id?: number;
  team_name?: string;
  team_color?: string;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'resolved' | 'closed' | 'new' | 'validated' | 'assigned' | 'rejected' | 'pending' | 'completed';
  submittedBy: string;
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
  unit: string;
  contactInfo: string;
}