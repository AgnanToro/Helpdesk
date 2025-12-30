import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { User, Ticket } from '../../types';
import { FileText, Clock, CheckCircle, AlertTriangle, Plus, TrendingUp, Bell, AlertCircle, Zap, ChevronLeft, ChevronRight } from 'lucide-react';

interface DashboardProps {
  user: User;
  tickets: Ticket[];
}

export const Dashboard: React.FC<DashboardProps> = ({ user, tickets }) => {
  // Pagination states
  const [urgentPage, setUrgentPage] = useState(1);
  const [assignedPage, setAssignedPage] = useState(1);
  const itemsPerPage = 5;

  // Helper function to get Indonesian status labels
  const getStatusLabel = (status: string): string => {
    const statusMap: Record<string, string> = {
      'new': 'BARU',
      'pending': 'MENUNGGU',
      'validated': 'TERVERIFIKASI',
      'assigned': 'DITUGASKAN',
      'in_progress': 'DIKERJAKAN',
      'completed': 'MENUNGGU VALIDASI',
      'closed': 'DITUTUP',
      'rejected': 'DITOLAK'
    };
    return statusMap[status.toLowerCase()] || status.toUpperCase();
  };

  // For admin: show all tickets
  // For technician: tickets already filtered by backend to show only assigned ones
  // For regular user: tickets already filtered by backend to show only their submissions
  const userTickets = tickets;
  const allTickets = tickets;

  const stats = {
    total: userTickets.length,
    open: userTickets.filter(t => ['new', 'pending', 'validated'].includes(t.status.toLowerCase())).length,
    inProgress: userTickets.filter(t => ['assigned', 'in_progress'].includes(t.status.toLowerCase())).length,
    resolved: userTickets.filter(t => ['completed', 'closed'].includes(t.status.toLowerCase())).length
  };

  // Get urgent tickets for technician
  const urgentTickets = user.role === 'technician' 
    ? userTickets.filter(t => t.priority.toLowerCase() === 'urgent' && !['completed', 'closed'].includes(t.status.toLowerCase()))
    : [];

  // Pagination for urgent tickets
  const totalUrgentPages = Math.ceil(urgentTickets.length / itemsPerPage);
  const paginatedUrgentTickets = urgentTickets.slice(
    (urgentPage - 1) * itemsPerPage,
    urgentPage * itemsPerPage
  );

  // For technician, show ALL assigned tickets (not just 5)
  // For others, show recent 5 tickets
  const recentTickets = user.role === 'technician'
    ? [...userTickets].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    : [...(user.role === 'admin' ? allTickets : userTickets)]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Pagination for assigned tickets
  const totalAssignedPages = Math.ceil(recentTickets.length / itemsPerPage);
  const paginatedAssignedTickets = recentTickets.slice(
    (assignedPage - 1) * itemsPerPage,
    assignedPage * itemsPerPage
  );

  const statCards = [
    { title: 'Total Tiket', value: stats.total, icon: FileText, color: 'bg-blue-500' },
    { title: 'Laporan Baru', value: stats.open, icon: Clock, color: 'bg-yellow-500' },
    { title: 'Sedang dikerjakan', value: stats.inProgress, icon: AlertTriangle, color: 'bg-orange-500' },
    { title: 'Selesai', value: stats.resolved, icon: CheckCircle, color: 'bg-green-500' }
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
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white rounded-xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
          <div className="flex-1">
            <h1 className="text-2xl sm:text-3xl font-bold mb-2 break-words">
              Selamat Datang, {user.name}
            </h1>
            <p className="text-blue-100 text-base sm:text-lg mb-1">
              {user.role === 'admin' 
                ? 'Administrator Sistem' 
                : user.role === 'technician'
                ? 'Pengguna Sistem | IT Support Team'
                : 'Pengguna Sistem'} {user.role !== 'technician' && `| ${user.unit}`}
            </p>
            <p className="text-blue-200 text-sm sm:text-base leading-relaxed">
              Kelola dan pantau layanan TIK dengan mudah melalui sistem helpdesk terintegrasi
            </p>
          </div>
          {user.role !== 'admin' && user.role !== 'technician' && (
            <Link
              to="/tickets/submit"
              className="w-full sm:w-auto bg-yellow-400 hover:bg-yellow-500 text-blue-900 font-bold py-3 px-6 rounded-lg transition-all shadow-lg text-center whitespace-nowrap flex-shrink-0"
            >
              Submit Ticket Baru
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

      {/* Urgent Alert Banner for Technicians */}
      {user.role === 'technician' && urgentTickets.length > 0 && (
        <div className="bg-white border-l-4 border-red-500 rounded-lg shadow-lg p-5">
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0">
              <div className="bg-red-100 rounded-full p-3">
                <AlertCircle className="h-6 w-6 text-red-600" />
              </div>
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900">
                Urgent Ticket Alert
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                Anda memiliki <span className="font-bold text-red-600">{urgentTickets.length} tiket urgent</span> yang memerlukan penanganan segera
              </p>
            </div>
            <div className="flex-shrink-0">
              <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold bg-red-100 text-red-800">
                {urgentTickets.length} Urgent
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
    <div className="grid md:grid-cols-2 gap-6">
  <div className="bg-white rounded-xl shadow-lg p-6 flex flex-col min-h-[560px]">
          {user.role === 'technician' ? (
            // Urgent Alerts for Technician
            <>
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                Urgent Tickets
                {urgentTickets.length > 0 && (
                  <span className="ml-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full animate-pulse">
                    {urgentTickets.length}
                  </span>
                )}
              </h2>
              <div className="space-y-3 flex-1">
                {urgentTickets.length > 0 ? (
                  <>
                    {paginatedUrgentTickets.map(ticket => (
                      <div 
                        key={ticket.id}
                        className="w-full text-left p-3 sm:p-4 rounded-lg border-2 border-red-300 bg-red-50 hover:bg-red-100 transition-colors flex flex-col min-h-[120px]"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-2">
                          <h3 className="font-bold text-red-900 flex items-center gap-2 text-sm sm:text-base break-words pr-2">
                            <AlertCircle className="h-4 w-4 text-red-600 flex-shrink-0" />
                            <span className="break-words">{ticket.title}</span>
                          </h3>
                          <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-red-600 text-white whitespace-nowrap self-start">
                            URGENT
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-red-800 mb-2 flex-1 line-clamp-2 break-words">{ticket.description.substring(0, 80)}...</p>
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mt-auto">
                          <p className="text-xs text-red-700 truncate" title={`${ticket.unit} • ${new Date(ticket.createdAt).toLocaleDateString('id-ID')}`}>
                            📍 {ticket.unit} • 📅 {new Date(ticket.createdAt).toLocaleDateString('id-ID')}
                          </p>
                          <span className="text-xs font-medium text-red-900 bg-red-200 px-2 py-1 rounded whitespace-nowrap self-start">
                            {ticket.status.replace('_', ' ').toUpperCase()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </>
                ) : (
                  <div className="text-center text-gray-500 py-8 border-2 border-dashed border-gray-300 rounded-lg">
                    <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-400" />
                    <p className="font-medium text-gray-700">Tidak ada tiket urgent!</p>
                    <p className="text-sm text-gray-500 mt-1">Semua tiket prioritas tinggi sudah ditangani.</p>
                  </div>
                )}
              </div>

              {/* Pagination for Urgent Tickets (fixed at bottom of card) */}
              {totalUrgentPages > 1 && (
                <div className="flex items-center justify-between pt-4 border-t border-gray-200 mt-auto">
                  <p className="text-sm text-gray-600">
                    Page {urgentPage} of {totalUrgentPages}
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setUrgentPage(prev => Math.max(1, prev - 1))}
                      disabled={urgentPage === 1}
                      className="px-3 py-1 rounded border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Prev
                    </button>
                    <button
                      onClick={() => setUrgentPage(prev => Math.min(totalUrgentPages, prev + 1))}
                      disabled={urgentPage === totalUrgentPages}
                      className="px-3 py-1 rounded border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            // Quick Actions for Regular User/Admin
            <>
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                <TrendingUp className="h-5 w-5 mr-2 text-blue-600" />
                Quick Actions
              </h2>
              <div className="space-y-3">
                {user.role !== 'admin' && (
                  <Link
                    to="/tickets/submit"
                    className="block w-full text-left p-3 sm:p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
                  >
                    <h3 className="font-medium text-gray-900 text-sm sm:text-base">Submit New Ticket</h3>
                    <p className="text-xs sm:text-sm text-gray-600 mt-1">Laporkan masalah atau request layanan TIK</p>
                  </Link>
                )}
                <Link
                  to="/tickets"
                  className="block w-full text-left p-3 sm:p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
                >
                  <h3 className="font-medium text-gray-900 text-sm sm:text-base">View My Tickets</h3>
                  <p className="text-xs sm:text-sm text-gray-600 mt-1">Lihat status dan history ticket Anda</p>
                </Link>
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="block w-full text-left p-3 sm:p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
                  >
                    <h3 className="font-medium text-gray-900 text-sm sm:text-base">Admin Panel</h3>
                    <p className="text-xs sm:text-sm text-gray-600 mt-1">Kelola semua ticket dan analitik sistem</p>
                  </Link>
                )}
              </div>
            </>
          )}
        </div>

    {/* Recent Tickets */}
  <div className="bg-white rounded-xl shadow-lg p-6 flex flex-col min-h-[560px]">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            {user.role === 'admin' 
              ? 'Tiket Terbaru' 
              : user.role === 'technician'
              ? 'Tiket Saya'
              : 'Tiket Saya'}
          </h2>
          <div className="space-y-3 flex-1">
            {recentTickets.length > 0 ? (
              <>
                {paginatedAssignedTickets.map(ticket => (
                  <div key={ticket.id} className="border border-gray-200 rounded-lg p-3 sm:p-4 hover:border-gray-300 transition-colors flex flex-col min-h-[120px]">
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 mb-2">
                      <h3 className="font-medium text-gray-900 text-sm sm:text-base break-words pr-2">{ticket.title}</h3>
                      <div className="flex flex-wrap gap-1.5 flex-shrink-0">
                        <span className={`px-2 py-0.5 text-xs font-medium rounded-full whitespace-nowrap ${getPriorityColor(ticket.priority)}`}>
                          {ticket.priority.toUpperCase()}
                        </span>
                        <span className={`px-2 py-0.5 text-xs font-medium rounded-full whitespace-nowrap ${getStatusColor(ticket.status)}`}>
                          {getStatusLabel(ticket.status)}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm text-gray-600 mb-2 flex-1 line-clamp-2 break-words">{ticket.description.substring(0, 80)}...</p>
                    <div className="text-xs text-gray-500 mt-auto truncate" title={`${ticket.unit} • ${new Date(ticket.createdAt).toLocaleDateString('id-ID')}`}>
                      {ticket.unit} • {new Date(ticket.createdAt).toLocaleDateString('id-ID')}
                    </div>
                  </div>
                ))}
              </>
            ) : (
              <div className="text-center text-gray-500 py-8">
                <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>Belum ada ticket yang dibuat</p>
              </div>
            )}
          </div>

          {/* Pagination for Assigned Tickets (fixed at bottom of card) */}
          {totalAssignedPages > 1 && (
            <div className="flex items-center justify-between pt-4 border-t border-gray-200 mt-auto">
              <p className="text-sm text-gray-600">
                Page {assignedPage} of {totalAssignedPages}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setAssignedPage(prev => Math.max(1, prev - 1))}
                  disabled={assignedPage === 1}
                  className="px-3 py-1 rounded border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Prev
                </button>
                <button
                  onClick={() => setAssignedPage(prev => Math.min(totalAssignedPages, prev + 1))}
                  disabled={assignedPage === totalAssignedPages}
                  className="px-3 py-1 rounded border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};