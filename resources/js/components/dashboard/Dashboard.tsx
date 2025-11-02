import React from 'react';
import { Link } from 'react-router-dom';
import { User, Ticket } from '../../types';
import { FileText, Clock, CheckCircle, AlertTriangle, Plus, TrendingUp } from 'lucide-react';

interface DashboardProps {
  user: User;
  tickets: Ticket[];
}

export const Dashboard: React.FC<DashboardProps> = ({ user, tickets }) => {
  const userTickets = tickets.filter(t => t.submittedBy === user.name);
  const allTickets = tickets;

  const stats = {
    total: user.role === 'admin' ? allTickets.length : userTickets.length,
    open: user.role === 'admin' 
      ? allTickets.filter(t => ['new', 'pending', 'validated'].includes(t.status.toLowerCase())).length
      : userTickets.filter(t => ['new', 'pending', 'validated'].includes(t.status.toLowerCase())).length,
    inProgress: user.role === 'admin'
      ? allTickets.filter(t => ['assigned', 'in_progress'].includes(t.status.toLowerCase())).length
      : userTickets.filter(t => ['assigned', 'in_progress'].includes(t.status.toLowerCase())).length,
    resolved: user.role === 'admin'
      ? allTickets.filter(t => ['completed', 'closed'].includes(t.status.toLowerCase())).length
      : userTickets.filter(t => ['completed', 'closed'].includes(t.status.toLowerCase())).length
  };

  const recentTickets = (user.role === 'admin' ? allTickets : userTickets)
    .slice(0, 5)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const statCards = [
    { title: 'Total Tickets', value: stats.total, icon: FileText, color: 'bg-blue-500' },
    { title: 'Open', value: stats.open, icon: Clock, color: 'bg-yellow-500' },
    { title: 'In Progress', value: stats.inProgress, icon: AlertTriangle, color: 'bg-orange-500' },
    { title: 'Resolved', value: stats.resolved, icon: CheckCircle, color: 'bg-green-500' }
  ];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-blue-100 text-blue-800';
      case 'in_progress': return 'bg-yellow-100 text-yellow-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white rounded-xl p-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold mb-2">
              Selamat Datang, {user.name}
            </h1>
            <p className="text-blue-100 text-lg">
              {user.role === 'admin' ? 'Administrator Sistem' : 'Pengguna Sistem'} | {user.unit}
            </p>
            <p className="text-blue-200 mt-2">
              Kelola dan pantau layanan TIK dengan mudah melalui sistem helpdesk terintegrasi
            </p>
          </div>
          {user.role !== 'admin' && (
            <Link
              to="/tickets/submit"
              className="bg-yellow-400 text-blue-900 px-6 py-3 rounded-lg font-semibold hover:bg-yellow-300 transition-colors flex items-center space-x-2 shadow-lg"
            >
              <Plus className="h-5 w-5" />
              <span>Submit Ticket Baru</span>
            </Link>
          )}
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div key={index} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{card.title}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{card.value}</p>
                </div>
                <div className={`${card.color} p-3 rounded-lg`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
            <TrendingUp className="h-5 w-5 mr-2 text-blue-600" />
            Quick Actions
          </h2>
          <div className="space-y-3">
            <Link
              to="/tickets/submit"
              className="block w-full text-left p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
            >
              <h3 className="font-medium text-gray-900">Submit New Ticket</h3>
              <p className="text-sm text-gray-600">Laporkan masalah atau request layanan TIK</p>
            </Link>
            <Link
              to="/tickets"
              className="block w-full text-left p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
            >
              <h3 className="font-medium text-gray-900">View My Tickets</h3>
              <p className="text-sm text-gray-600">Lihat status dan history ticket Anda</p>
            </Link>
            {user.role === 'admin' && (
              <Link
                to="/admin"
                className="block w-full text-left p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
              >
                <h3 className="font-medium text-gray-900">Admin Panel</h3>
                <p className="text-sm text-gray-600">Kelola semua ticket dan analitik sistem</p>
              </Link>
            )}
          </div>
        </div>

        {/* Recent Tickets */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            {user.role === 'admin' ? 'Recent All Tickets' : 'My Recent Tickets'}
          </h2>
          <div className="space-y-4">
            {recentTickets.length > 0 ? (
              recentTickets.map(ticket => (
                <div key={ticket.id} className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-medium text-gray-900 truncate">{ticket.title}</h3>
                    <div className="flex space-x-2 ml-4">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(ticket.priority)}`}>
                        {ticket.priority.toUpperCase()}
                      </span>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(ticket.status)}`}>
                        {ticket.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{ticket.description.substring(0, 80)}...</p>
                  <div className="text-xs text-gray-500">
                    {ticket.unit} • {new Date(ticket.createdAt).toLocaleDateString('id-ID')}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-gray-500 py-8">
                <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>Belum ada ticket yang dibuat</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};