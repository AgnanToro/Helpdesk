import React, { useState } from 'react';
import { User, Ticket } from '../../types';
import { BarChart3, Users, Clock, CheckCircle, AlertTriangle, TrendingUp, PieChart } from 'lucide-react';

interface AdminPanelProps {
  tickets: Ticket[];
  onUpdateTicket: (ticketId: string, updates: Partial<Ticket>) => void;
  users: User[];
  onAddUser: (user: Omit<User, 'id'>) => void;
  onDeleteUser: (id: string) => void;
  onEditUser: (id: string, updates: Partial<User>) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ tickets, onUpdateTicket, users, onAddUser, onDeleteUser, onEditUser }) => {
  // State untuk form tambah user
  const [newUser, setNewUser] = useState<Omit<User, 'id'>>({
    name: '', nrp: '', unit: '', role: 'user'
  });

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUser.name || !newUser.nrp || !newUser.unit) return;
    onAddUser(newUser);
    setNewUser({ name: '', nrp: '', unit: '', role: 'user' });
  };
  const [selectedPeriod, setSelectedPeriod] = useState('this_month');

  // Calculate statistics
  const stats = {
    total: tickets.length,
    open: tickets.filter(t => t.status === 'open').length,
    inProgress: tickets.filter(t => t.status === 'in_progress').length,
    resolved: tickets.filter(t => t.status === 'resolved').length,
    closed: tickets.filter(t => t.status === 'closed').length,
    urgent: tickets.filter(t => t.priority === 'urgent').length,
    high: tickets.filter(t => t.priority === 'high').length
  };

  // Category breakdown
  const categoryStats = tickets.reduce((acc, ticket) => {
    acc[ticket.category] = (acc[ticket.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Unit breakdown
  const unitStats = tickets.reduce((acc, ticket) => {
    acc[ticket.unit] = (acc[ticket.unit] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Recent activity
  const recentTickets = tickets
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 10);

  const statCards = [
    { title: 'Total Tickets', value: stats.total, icon: BarChart3, color: 'bg-blue-500', change: '+12%' },
    { title: 'Open Tickets', value: stats.open, icon: Clock, color: 'bg-yellow-500', change: '-5%' },
    { title: 'In Progress', value: stats.inProgress, icon: AlertTriangle, color: 'bg-orange-500', change: '+8%' },
    { title: 'Resolved', value: stats.resolved, icon: CheckCircle, color: 'bg-green-500', change: '+15%' },
    { title: 'Urgent Priority', value: stats.urgent, icon: AlertTriangle, color: 'bg-red-500', change: '+3%' },
    { title: 'Resolution Rate', value: `${Math.round((stats.resolved / stats.total) * 100)}%`, icon: TrendingUp, color: 'bg-purple-500', change: '+2%' }
  ];

  const assignTicket = (ticketId: string, assignedTo: string) => {
    onUpdateTicket(ticketId, { assignedTo, status: 'in_progress' });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white rounded-xl p-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold mb-2">Admin Panel</h1>
            <p className="text-blue-100 text-lg">
              Dashboard Monitoring & Management Sistem Helpdesk
            </p>
          </div>
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="bg-white/20 text-white border border-white/30 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-white/50"
          >
            <option value="today">Hari Ini</option>
            <option value="this_week">Minggu Ini</option>
            <option value="this_month">Bulan Ini</option>
            <option value="this_year">Tahun Ini</option>
          </select>
        </div>
      </div>

      {/* Statistics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div key={index} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className={`${card.color} p-3 rounded-lg`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <div className={`text-sm font-medium px-2 py-1 rounded-full ${
                  card.change.startsWith('+') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {card.change}
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">{card.title}</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{card.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Category Breakdown */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
            <PieChart className="h-5 w-5 mr-2 text-blue-600" />
            Breakdown by Category
          </h2>
          <div className="space-y-3">
            {Object.entries(categoryStats).map(([category, count]) => {
              const percentage = Math.round((count / stats.total) * 100);
              return (
                <div key={category} className="flex items-center justify-between">
                  <span className="text-gray-700">{category}</span>
                  <div className="flex items-center space-x-3">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="text-sm text-gray-600 w-8">{count}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Unit Breakdown */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
            <Users className="h-5 w-5 mr-2 text-green-600" />
            Breakdown by Unit
          </h2>
          <div className="space-y-3">
            {Object.entries(unitStats).map(([unit, count]) => {
              const percentage = Math.round((count / stats.total) * 100);
              return (
                <div key={unit} className="flex items-center justify-between">
                  <span className="text-gray-700">{unit}</span>
                  <div className="flex items-center space-x-3">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-600 h-2 rounded-full"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="text-sm text-gray-600 w-8">{count}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Recent Activity</h2>
        <div className="space-y-4">
          {recentTickets.map(ticket => (
            <div key={ticket.id} className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors">
              <div className="flex justify-between items-start mb-2">
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900">{ticket.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {ticket.submittedBy} ({ticket.unit}) • {ticket.category}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <select
                    value={ticket.status}
                    onChange={(e) => onUpdateTicket(ticket.id, { status: e.target.value as any })}
                    className="text-sm border border-gray-300 rounded px-2 py-1 focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                  <select
                    value={ticket.assignedTo || ''}
                    onChange={(e) => assignTicket(ticket.id, e.target.value)}
                    className="text-sm border border-gray-300 rounded px-2 py-1 focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Unassigned</option>
                    <option value="IT Support Team">IT Support Team</option>
                    <option value="Network Team">Network Team</option>
                    <option value="Hardware Team">Hardware Team</option>
                    <option value="Software Team">Software Team</option>
                  </select>
                </div>
              </div>
              <div className="flex items-center space-x-4 text-xs text-gray-500">
                <span className={`px-2 py-1 rounded-full ${
                  ticket.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                  ticket.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                  ticket.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-green-100 text-green-800'
                }`}>
                  {ticket.priority.toUpperCase()}
                </span>
                <span>Updated: {new Date(ticket.updatedAt).toLocaleDateString('id-ID')}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
  </div>
  );
};