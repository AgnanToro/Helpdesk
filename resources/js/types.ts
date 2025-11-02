export interface User {
  id: string;
  name: string;
  nrp: string;
  unit: string;
  email: string;
  role: 'user' | 'admin' | 'technician' | 'pelapor';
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