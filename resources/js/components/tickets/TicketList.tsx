import React, { useState } from 'react';
import { User, Ticket } from '../../types';
import { Search, Filter, Clock, User as UserIcon, Phone, ChevronDown, ChevronUp, Activity, Eye, CheckCircle } from 'lucide-react';
import { ProgressTimeline } from '../shared/ProgressTimeline';
import { TicketDetail } from '../shared/TicketDetail';

interface TicketListProps {
  tickets: Ticket[];
  currentUser: User;
  onUpdateTicket: (ticketId: string, updates: Partial<Ticket>) => void;
  onLogout: () => void;
}

export const TicketList: React.FC<TicketListProps> = ({ tickets, currentUser, onUpdateTicket, onLogout }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [expandedTickets, setExpandedTickets] = useState<Set<string>>(new Set());
  const [selectedTicketDetail, setSelectedTicketDetail] = useState<number | null>(null);
  const [updatingTickets, setUpdatingTickets] = useState<Set<string>>(new Set());

  const handleTicketStatusUpdate = async (ticketId: string, newStatus: string) => {
    setUpdatingTickets(prev => new Set(prev).add(ticketId));
    try {
      await onUpdateTicket(ticketId, { status: newStatus });
    } finally {
      setUpdatingTickets(prev => {
        const newSet = new Set(prev);
        newSet.delete(ticketId);
        return newSet;
      });
    }
  };

  const toggleTicketExpansion = (ticketId: string) => {
    setExpandedTickets(prev => {
      const newSet = new Set(prev);
      if (newSet.has(ticketId)) {
        newSet.delete(ticketId);
      } else {
        newSet.add(ticketId);
      }
      return newSet;
    });
  };

  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || ticket.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || ticket.priority === priorityFilter;
    
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'new': return 'bg-red-100 text-red-800 border-red-200';
      case 'pending': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'validated': return 'bg-green-100 text-green-800 border-green-200';
      case 'assigned': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'open': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'in_progress': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'completed': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'closed': return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status.toLowerCase()) {
      case 'new': return 'BARU';
      case 'pending': return 'MENUNGGU';
      case 'validated': return 'TERVERIFIKASI';
      case 'assigned': return 'DITUGASKAN';
      case 'open': return 'TERBUKA';
      case 'in_progress': return 'DIKERJAKAN';
      case 'completed': return 'MENUNGGU VALIDASI';
      case 'closed': return 'DITUTUP';
      case 'rejected': return 'DITOLAK';
      default: return status.replace('_', ' ').toUpperCase();
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          {currentUser.role === 'admin' ? 'Semua Tickets' : 'My Tickets'}
        </h1>
        
        {/* Filters */}
        <div className="grid md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Cari tickets..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">Semua Status</option>
            <option value="new">Baru</option>
            <option value="pending">Menunggu</option>
            <option value="validated">Terverifikasi</option>
            <option value="assigned">Ditugaskan</option>
            <option value="in_progress">Dikerjakan</option>
            <option value="completed">Menunggu Validasi</option>
            <option value="closed">Ditutup</option>
            <option value="rejected">Ditolak</option>
          </select>
          
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">Semua Prioritas</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          
          <div className="flex items-center text-sm text-gray-600">
            <Filter className="h-4 w-4 mr-2" />
            {filteredTickets.length} dari {tickets.length} tickets
          </div>
        </div>
      </div>

      {/* Notification Banner for Completed Tickets */}
      {tickets.filter(t => t.status.toLowerCase() === 'completed' && t.submittedBy === currentUser.name).length > 0 && (
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-6">
          <div className="flex items-center">
            <CheckCircle className="h-5 w-5 text-purple-600 mr-3" />
            <div>
              <h3 className="text-sm font-medium text-purple-900">
                Ada {tickets.filter(t => t.status.toLowerCase() === 'completed' && t.submittedBy === currentUser.name).length} tiket menunggu validasi Anda
              </h3>
              <p className="text-sm text-purple-700 mt-1">
                Teknisi telah menyelesaikan pekerjaan. Silakan cek hasilnya dan validasi apakah sudah sesuai.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tickets List */}
      <div className="grid gap-4">
        {filteredTickets.length > 0 ? (
          filteredTickets.map(ticket => (
            <div key={ticket.id} className={`bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow ${
              ticket.status.toLowerCase() === 'completed' && ticket.submittedBy === currentUser.name 
                ? 'ring-2 ring-purple-300 bg-purple-50' 
                : ''
            }`}>
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      {ticket.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getPriorityColor(ticket.priority)}`}>
                        {ticket.priority.toUpperCase()}
                      </span>
                      <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getStatusColor(ticket.status)}`}>
                        {getStatusLabel(ticket.status)}
                      </span>
                      <span className="px-3 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800 border border-gray-200">
                        {ticket.category}
                      </span>
                    </div>
                  </div>
                  
                  {/* Validation buttons for completed tickets */}
                  {ticket.status.toLowerCase() === 'completed' && ticket.submittedBy === currentUser.name && (
                    <div className="ml-4 flex gap-2">
                      <button
                        onClick={() => handleTicketStatusUpdate(ticket.id, 'closed')}
                        disabled={updatingTickets.has(ticket.id)}
                        className={`px-3 py-1.5 text-white text-sm rounded transition-colors flex items-center gap-1 ${
                          updatingTickets.has(ticket.id) 
                            ? 'bg-gray-400 cursor-not-allowed' 
                            : 'bg-green-600 hover:bg-green-700'
                        }`}
                        title="Validasi hasil pekerjaan"
                      >
                        <CheckCircle className="h-4 w-4" />
                        <span>{updatingTickets.has(ticket.id) ? 'Memproses...' : 'Selesai'}</span>
                      </button>
                      <button
                        onClick={() => handleTicketStatusUpdate(ticket.id, 'in_progress')}
                        disabled={updatingTickets.has(ticket.id)}
                        className={`px-3 py-1.5 text-white text-sm rounded transition-colors flex items-center gap-1 ${
                          updatingTickets.has(ticket.id) 
                            ? 'bg-gray-400 cursor-not-allowed' 
                            : 'bg-yellow-600 hover:bg-yellow-700'
                        }`}
                        title="Minta perbaikan"
                      >
                        <Clock className="h-4 w-4" />
                        <span>{updatingTickets.has(ticket.id) ? 'Memproses...' : 'Perbaiki'}</span>
                      </button>
                    </div>
                  )}

                  {currentUser.role === 'admin' && (
                    <select
                      value={ticket.status}
                      onChange={(e) => onUpdateTicket(ticket.id, { status: e.target.value as any })}
                      className="ml-4 px-3 py-1 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="new">New</option>
                      <option value="pending">Pending</option>
                      <option value="validated">Validated</option>
                      <option value="assigned">Assigned</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                      <option value="closed">Closed</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  )}
                </div>

                <p className="text-gray-700 mb-4 leading-relaxed">
                  {ticket.description}
                </p>

                <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-600">
                  <div className="flex items-center">
                    <UserIcon className="h-4 w-4 mr-2" />
                    <span>{ticket.submittedBy} ({ticket.unit})</span>
                  </div>
                  <div className="flex items-center">
                    <Phone className="h-4 w-4 mr-2" />
                    <span>{ticket.contactInfo}</span>
                  </div>
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 mr-2" />
                    <span>Dibuat: {formatDate(ticket.createdAt)}</span>
                  </div>
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 mr-2" />
                    <span>Update: {formatDate(ticket.updatedAt)}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => setSelectedTicketDetail(parseInt(ticket.id))}
                    className="flex items-center gap-1 px-3 py-1 text-xs bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors"
                  >
                    <Eye className="h-3 w-3" />
                    Lihat Detail
                  </button>

                  {ticket.assignedTo && (
                    <button
                      onClick={() => toggleTicketExpansion(ticket.id)}
                      className="flex items-center gap-1 px-3 py-1 text-xs bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
                    >
                      <Activity className="h-3 w-3" />
                      Progress Updates
                      {expandedTickets.has(ticket.id) ? (
                        <ChevronUp className="h-3 w-3" />
                      ) : (
                        <ChevronDown className="h-3 w-3" />
                      )}
                    </button>
                  )}
                </div>

                {ticket.assignedTo && (
                  <div className="mt-2 p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <strong>Ditangani oleh:</strong> {ticket.assignedTo}
                    </p>
                  </div>
                )}

                {/* Progress Timeline */}
                {ticket.assignedTo && expandedTickets.has(ticket.id) && (
                  <div className="mt-4 border-t border-gray-200 pt-4">
                    <ProgressTimeline 
                      ticketId={parseInt(ticket.id)} 
                      isReadOnly={true}
                    />
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <div className="text-gray-400 mb-4">
              <Search className="h-16 w-16 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Tidak ada tickets ditemukan
            </h3>
            <p className="text-gray-600">
              Coba ubah filter pencarian atau buat ticket baru
            </p>
          </div>
        )}
      </div>

      {/* Ticket Detail Modal */}
      {selectedTicketDetail && (
        <TicketDetail
          ticketId={selectedTicketDetail}
          isOpen={true}
          onClose={() => setSelectedTicketDetail(null)}
          currentUserRole={currentUser.role}
          currentUser={currentUser}
          onLogout={onLogout}
        />
      )}
    </div>
  );
};