export interface User {
  id: string;
  name: string;
  email?: string;
  nrp: string;
  unit: string;
  display_unit?: string;
  role: 'user' | 'admin' | 'technician' | 'pelapor';
  no_telp?: string;
  specialist_team_id?: number;
  specialist_team_name?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  submittedBy: string;
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
  unit: string;
  contactInfo: string;
}