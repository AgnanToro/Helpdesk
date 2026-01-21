import React, { useState, useEffect } from 'react';
import { User, Ticket } from '../../types';
import { Clock, AlertCircle, CheckCircle, Settings, Filter, Search, ChevronDown, ChevronUp, FileText, Eye, ChevronLeft, ChevronRight } from 'lucide-react';
import { ProgressReport } from './ProgressReport';
import { TicketDetail } from '../shared/TicketDetail';

interface TechnicianDashboardProps {
  user: User;
  onLogout: () => void;
}

interface AssignedTicket extends Ticket {
  assignedAt: string;
  adminNotes?: string;
  estimatedTime?: string;
}

export const TechnicianDashboard: React.FC<TechnicianDashboardProps> = ({ user, onLogout }) => {
  const [assignedTickets, setAssignedTickets] = useState<AssignedTicket[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [expandedTickets, setExpandedTickets] = useState<Set<string>>(new Set());
  const [selectedTicketDetail, setSelectedTicketDetail] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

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

  // Fetch assigned tickets for this technician
  useEffect(() => {
    const fetchAssignedTickets = async () => {
      try {
        const response = await fetch(`/api/v1/technicians/${user.id}/tickets`);
        const data = await response.json();
        if (data.success) {
          setAssignedTickets(data.data);
        }
      } catch (error) {
        console.error('Error fetching assigned tickets:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAssignedTickets();
  }, [user.id]);

  const handleStatusUpdate = async (ticketId: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/v1/aduans/${ticketId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          status: newStatus,
          technician_id: user.id
        })
      });

      if (response.ok) {
        // Update local state
        setAssignedTickets(prev => 
          prev.map(ticket => 
            ticket.id === ticketId 
              ? { ...ticket, status: newStatus as any }
              : ticket
          )
        );
      }
    } catch (error) {
      console.error('Error updating ticket status:', error);
    }
  };

  const handlePriorityUpdate = async (ticketId: string, newPriority: string) => {
    try {
      const response = await fetch(`/api/v1/aduans/${ticketId}/priority`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          priority: newPriority,
          technician_id: user.id,
          reason: 'Priority adjustment by technician'
        })
      });

      if (response.ok) {
        setAssignedTickets(prev => 
          prev.map(ticket => 
            ticket.id === ticketId 
              ? { ...ticket, priority: newPriority as any }
              : ticket
          )
        );
      }
    } catch (error) {
      console.error('Error updating ticket priority:', error);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'urgent': return 'text-red-600 bg-red-50 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'assigned': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'in_progress': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'completed': return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'closed': return 'text-green-600 bg-green-50 border-green-200';
      case 'open': return 'text-blue-600 bg-blue-50 border-blue-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status.toLowerCase()) {
      case 'assigned': return 'DITUGASKAN';
      case 'in_progress': return 'DIKERJAKAN';
      case 'completed': return 'MENUNGGU VALIDASI USER';
      case 'closed': return 'DITUTUP';
      case 'open': return 'TERBUKA';
      default: return status.replace('_', ' ').toUpperCase();
    }
  };

  // Filter tickets based on search and filters
  const filteredTickets = assignedTickets.filter(ticket => {
    const matchesSearch = ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || ticket.status === filterStatus;
    const matchesPriority = filterPriority === 'all' || ticket.priority.toLowerCase() === filterPriority;
    
    return matchesSearch && matchesStatus && matchesPriority;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredTickets.length / itemsPerPage);
  const paginatedTickets = filteredTickets.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filterStatus, filterPriority, searchTerm]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading assigned tickets...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Technician Dashboard
          </h1>
          <p className="text-gray-600 mt-2">
            Welcome back, {user.name}. You have {filteredTickets.length} assigned tickets.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Assigned</p>
                <p className="text-2xl font-bold text-gray-900">
                  {assignedTickets.filter(t => t.status.toLowerCase() === 'assigned').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <Settings className="h-8 w-8 text-yellow-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">In Progress</p>
                <p className="text-2xl font-bold text-gray-900">
                  {assignedTickets.filter(t => t.status.toLowerCase() === 'in_progress').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Completed Today</p>
                <p className="text-2xl font-bold text-gray-900">
                  {assignedTickets.filter(t => t.status.toLowerCase() === 'completed' && 
                    new Date(t.updatedAt || '').toDateString() === new Date().toDateString()).length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <AlertCircle className="h-8 w-8 text-red-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Urgent</p>
                <p className="text-2xl font-bold text-gray-900">
                  {assignedTickets.filter(t => t.priority.toLowerCase() === 'urgent').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="p-6 border-b border-gray-200">
            <div className="flex flex-col sm:flex-row gap-4">
              {/* Search */}
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <input
                    type="text"
                    placeholder="Cari tiket..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Status Filter */}
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">Semua Status</option>
                <option value="assigned">Ditugaskan</option>
                <option value="in_progress">Dikerjakan</option>
                <option value="completed">Menunggu Validasi</option>
                <option value="closed">Ditutup</option>
              </select>

              {/* Priority Filter */}
              <select
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">Semua Prioritas</option>
                <option value="urgent">Urgent</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Tickets List */}
        <div className="space-y-4">
          {filteredTickets.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No tickets found</h3>
              <p className="text-gray-600">
                {assignedTickets.length === 0 
                  ? "You don't have any assigned tickets yet." 
                  : "No tickets match your current filters."}
              </p>
            </div>
          ) : (
            <>
              {paginatedTickets.map((ticket) => (
                <div key={ticket.id} className="bg-white rounded-lg shadow hover:shadow-md transition-shadow">
                  <div className="p-4 md:p-6">
                    <div className="flex flex-col gap-4">
                      {/* Header: Title & Badges */}
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <h3 className="text-base md:text-lg font-semibold text-gray-900 mb-2 break-words">
                            {ticket.title}
                          </h3>
                          <div className="flex flex-wrap gap-2">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium border whitespace-nowrap ${getPriorityColor(ticket.priority)}`}>
                              {ticket.priority.toUpperCase()}
                            </span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium border whitespace-nowrap ${getStatusColor(ticket.status)}`}>
                              {getStatusLabel(ticket.status)}
                            </span>
                          </div>
                        </div>
                        
                        {/* Action Buttons - Desktop */}
                        <div className="hidden sm:flex flex-col gap-2 flex-shrink-0">
                          <button
                            onClick={() => setSelectedTicketDetail(parseInt(ticket.id))}
                            className="flex items-center justify-center gap-1 px-3 py-1.5 text-sm bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors whitespace-nowrap"
                          >
                            <Eye className="h-4 w-4" />
                            Lihat Detail
                          </button>
                          
                          <button
                            onClick={() => toggleTicketExpansion(ticket.id)}
                            className="flex items-center justify-center gap-1 px-3 py-1.5 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors whitespace-nowrap"
                          >
                            <FileText className="h-4 w-4" />
                            Update Progress
                            {expandedTickets.has(ticket.id) ? (
                              <ChevronUp className="h-4 w-4" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>
                      
                      {/* Description */}
                      <p className="text-sm md:text-base text-gray-600 break-words line-clamp-2">
                        {ticket.description}
                      </p>
                      
                      {/* Info Grid */}
                      <div className="text-xs md:text-sm text-gray-500 space-y-1">
                        <p className="truncate"><strong>Category:</strong> {ticket.category}</p>
                        <p className="truncate" title={`${ticket.submittedBy} (${ticket.unit})`}>
                          <strong>Submitted by:</strong> {ticket.submittedBy} ({ticket.unit})
                        </p>
                        <p><strong>Assigned:</strong> {new Date(ticket.assignedAt).toLocaleDateString()}</p>
                        {ticket.adminNotes && (
                          <p className="break-words"><strong>Admin Notes:</strong> {ticket.adminNotes}</p>
                        )}
                      </div>

                      {/* Action Buttons - Mobile */}
                      <div className="flex sm:hidden flex-col gap-2 pt-2 border-t border-gray-100">
                        <button
                          onClick={() => setSelectedTicketDetail(parseInt(ticket.id))}
                          className="flex items-center justify-center gap-2 px-4 py-2 text-sm bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
                        >
                          <Eye className="h-4 w-4" />
                          Lihat Detail
                        </button>
                        
                        <button
                          onClick={() => toggleTicketExpansion(ticket.id)}
                          className="flex items-center justify-center gap-2 px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                        >
                          <FileText className="h-4 w-4" />
                          Update Progress
                          {expandedTickets.has(ticket.id) ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Progress Report Section */}
                  {expandedTickets.has(ticket.id) && (
                    <div className="border-t border-gray-200 bg-gray-50">
                      <div className="p-6">
                        <h4 className="text-lg font-semibold text-gray-900 mb-4">Laporan Progress</h4>
                        <ProgressReport 
                          ticketId={parseInt(ticket.id)} 
                          technicianId={user.id}
                          onReportSubmit={() => {
                            // Optionally refresh ticket data or show success message
                            console.log('Progress report submitted for ticket:', ticket.id);
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="bg-white rounded-lg shadow p-4">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                    <p className="text-xs sm:text-sm text-gray-600 text-center sm:text-left">
                      Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredTickets.length)} of {filteredTickets.length} tickets
                    </p>
                    <div className="flex items-center gap-2">
                      <span className="text-xs sm:text-sm text-gray-600">
                        Page {currentPage} of {totalPages}
                      </span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                          disabled={currentPage === 1}
                          className="px-3 py-1.5 rounded border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 transition-colors text-sm"
                        >
                          <ChevronLeft className="h-4 w-4" />
                          <span className="hidden sm:inline">Prev</span>
                        </button>
                        <button
                          onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                          disabled={currentPage === totalPages}
                          className="px-3 py-1.5 rounded border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 transition-colors text-sm"
                        >
                          <span className="hidden sm:inline">Next</span>
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Ticket Detail Modal */}
      {selectedTicketDetail && (
        <TicketDetail
          ticketId={selectedTicketDetail}
          isOpen={true}
          onClose={() => setSelectedTicketDetail(null)}
          currentUserRole="technician"
          currentUser={user}
          onLogout={onLogout}
        />
      )}
    </div>
  );
};