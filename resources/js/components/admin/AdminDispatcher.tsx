import React, { useState, useEffect } from 'react';
import { User, Ticket } from '../../types';
import { TicketDetail } from '../shared/TicketDetail';
import { 
  Eye, 
  UserCheck, 
  AlertTriangle, 
  Clock, 
  CheckCircle, 
  XCircle,
  Filter,
  Search,
  Users,
  Activity,
  Cpu,
  Wifi,
  Code,
  Headphones,
  Folder,
  Shield
} from 'lucide-react';


interface AdminDispatcherProps {
  user: User;
  onLogout: () => void;
}

interface PendingTicket extends Ticket {
  needsReview: boolean;
  technicianId?: number;
  technicianName?: string;
  dispatchNotes?: string;
}

interface Technician {
  id: number;
  name: string;
  email: string;
  specialties: string[]; // will be replaced with team info
  team_name?: string;
  team_color?: string;
  currentLoad: number;
  maxLoad: number;
  isOnline: boolean;
}

interface SpecialistTeam {
  team_id: number;
  nama_team: string;
  deskripsi?: string;
  color: string;
  is_active: boolean;
}

export const AdminDispatcher: React.FC<AdminDispatcherProps> = ({ user, onLogout }) => {
  console.log('AdminDispatcher component rendered');
  const [pendingTickets, setPendingTickets] = useState<PendingTicket[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [specialistTeams, setSpecialistTeams] = useState<SpecialistTeam[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<PendingTicket | null>(null);
  const [selectedTechnician, setSelectedTechnician] = useState<number | null>(null);
  const [dispatchNotes, setDispatchNotes] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('new');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [filterTeam, setFilterTeam] = useState<string>('all'); // Add team filter
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTicketDetail, setSelectedTicketDetail] = useState<number | null>(null);
  const [currentTicketPage, setCurrentTicketPage] = useState(1);
  const [ticketItemsPerPage] = useState(5);
  const [currentTechnicianPage, setCurrentTechnicianPage] = useState(1);
  const [technicianItemsPerPage] = useState(10);

  // Fetch pending tickets and technicians
  const fetchData = async () => {
    try {
      const [ticketsResponse, techniciansResponse, teamsResponse] = await Promise.all([
        fetch('/api/v1/aduans'),
        fetch('/api/v1/technicians'),
        fetch('/api/v1/specialist-teams')
      ]);

      const ticketsData = await ticketsResponse.json();
      const techniciansData = await techniciansResponse.json();
      const teamsData = await teamsResponse.json();

      if (ticketsData.success) {
        setPendingTickets(ticketsData.data);
      }
      if (techniciansData.success) setTechnicians(techniciansData.data);
      if (teamsData.success) setSpecialistTeams(teamsData.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Auto-refresh data every 30 seconds to sync with other components
  useEffect(() => {
    const interval = setInterval(() => {
      fetchData();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // Reset technician pagination when filter changes
  useEffect(() => {
    setCurrentTechnicianPage(1);
  }, [filterTeam]);

  // Validate and categorize ticket
  const handleValidateTicket = async (ticketId: number, isValid: boolean, notes?: string) => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/v1/aduans/${ticketId}/validate`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          is_valid: isValid,
          admin_notes: notes,
          validated_by: user.id,
          status: isValid ? 'validated' : 'rejected'
        })
      });

      const result = await response.json();
      if (response.ok) {
        // Refresh data from server to ensure consistency
        await fetchData();
        
        console.log('After fetchData, pendingTickets:', pendingTickets.map(t => ({id: t.id, status: t.status})));
        
        // Show success message
        alert(result.message || (isValid ? 'Tiket berhasil diverifikasi' : 'Tiket ditolak'));
      } else {
        throw new Error(result.message || 'Gagal memvalidasi tiket');
      }
    } catch (error) {
      console.error('Error validating ticket:', error);
    }
  };

  // Assign ticket to technician
  const handleAssignTicket = async (ticketId: number, technicianId: number, notes: string) => {
    try {
      const response = await fetch(`/api/v1/aduans/${ticketId}/assign`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          technician_id: technicianId,
          admin_notes: notes,
          assigned_by: user.id,
          status: 'assigned',
          assigned_at: new Date().toISOString()
        })
      });

      const result = await response.json();
      if (response.ok) {
        // Refresh data from server to ensure consistency
        await fetchData();
        
        setSelectedTicket(null);
        setSelectedTechnician(null);
        setDispatchNotes('');
        alert(result.message || 'Tiket berhasil ditugaskan');
      } else {
        throw new Error(result.message || 'Gagal menugaskan tiket');
      }
    } catch (error) {
      console.error('Error assigning ticket:', error);
    }
  };

  // Auto-assign ticket to best available technician
  const handleAutoAssignTicket = async (ticketId: number) => {
    try {
      const response = await fetch(`/api/v1/aduans/${ticketId}/auto-assign`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          assigned_by: user.id
        })
      });

      const result = await response.json();

      if (response.ok) {
        const assignedTech = result.data.assigned_to;
        setPendingTickets(prev => 
          prev.map(ticket => 
            ticket.id === ticketId.toString() 
              ? { 
                  ...ticket, 
                  status: 'assigned' as any,
                  technicianId: assignedTech.id,
                  technicianName: assignedTech.name,
                  dispatchNotes: 'Auto-assigned based on specialty matching'
                }
              : ticket
          )
        );
        setSelectedTicket(null);
        
        // Show success message with assignment details
        const specialties = Array.isArray(assignedTech.specialties) ? assignedTech.specialties.join(', ') : 'N/A';
        alert(`Tiket berhasil ditugaskan ke ${assignedTech.name}\nSpesialisasi: ${specialties}\nBeban kerja: ${assignedTech.workload || assignedTech.current_tickets || 0} tiket`);
      } else {
        // Show alternatives if auto-assignment failed
        if (result.alternatives && result.alternatives.length > 0) {
          alert(`Auto-assignment failed: ${result.message}\n\nSuggested alternatives:\n${
            result.alternatives.map((tech: any) => 
              `- ${tech.name} (${tech.specialties.join(', ')}) - ${tech.workload_percentage}% workload`
            ).join('\n')
          }`);
        } else {
          alert(`Auto-assignment failed: ${result.message}`);
        }
      }
    } catch (error) {
      console.error('Error auto-assigning ticket:', error);
      alert('Error occurred during auto-assignment');
    }
  };

  // Get suggested technicians for a ticket
  const getSuggestedTechnicians = async (ticketId: number) => {
    try {
      const response = await fetch(`/api/v1/aduans/${ticketId}/suggested-technicians`);
      const result = await response.json();
      
      if (response.ok) {
        return result.data;
      }
    } catch (error) {
      console.error('Error getting suggested technicians:', error);
    }
    return [];
  };

  // Update ticket priority
  const handlePriorityChange = async (ticketId: number, newPriority: string, reason: string) => {
    try {
      const response = await fetch(`/api/v1/aduans/${ticketId}/priority`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          priority: newPriority,
          priority_reason: reason,
          updated_by: user.id
        })
      });

      if (response.ok) {
        // Refresh data from server to ensure consistency
        await fetchData();
      }
    } catch (error) {
      console.error('Error updating priority:', error);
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
      case 'new': return 'text-red-600 bg-red-50 border-red-200';
      case 'pending': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'validated': return 'text-green-600 bg-green-50 border-green-200';
      case 'assigned': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'in_progress': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'completed': return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'closed': return 'text-green-700 bg-green-100 border-green-300';
      case 'rejected': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status.toLowerCase()) {
      case 'new': return 'BARU';
      case 'pending': return 'MENUNGGU';
      case 'validated': return 'TERVERIFIKASI';
      case 'assigned': return 'DITUGASKAN';
      case 'in_progress': return 'DIKERJAKAN';
      case 'completed': return 'MENUNGGU VALIDASI USER';
      case 'closed': return 'DITUTUP';
      case 'rejected': return 'DITOLAK';
      default: return status.replace('_', ' ').toUpperCase();
    }
  };

  // Helper function to get team icon dynamically
  const getTeamIcon = (teamName: string) => {
    const iconMap: Record<string, React.ComponentType<any>> = {
      'Hardware Team': Cpu,
      'Network Team': Wifi,
      'Software Team': Code,
      'IT Support Team': Headphones,
      'General Team': Folder,
    };
    
    // Return matched icon or default to Folder
    return iconMap[teamName] || Folder;
  };

  // Helper function to get team color from database or fallback
  const getTeamColor = (teamName: string): string => {
    const team = specialistTeams.find(t => t.nama_team === teamName);
    return team?.color || '#6B7280'; // Default gray if not found
  };

  // Auto-suggest technician based on category and workload
  const suggestTechnician = (ticket: PendingTicket): Technician | null => {
    const availableTechs = technicians.filter(tech => 
      tech.currentLoad < tech.maxLoad && tech.isOnline
    );

    // Map category to team specialty (updated to match database specialist teams)
    const categoryToTeam = {
      // Hardware Team
      'hardware': 'Hardware Team',
      'komputer': 'Hardware Team',
      'printer': 'Hardware Team',
      'server': 'Hardware Team',
      'proyektor': 'Hardware Team',
      'scanner': 'Hardware Team',
      'pc': 'Hardware Team',
      'laptop': 'Hardware Team',
      
      // Network Team  
      'network': 'Network Team',
      'jaringan': 'Network Team',
      'internet': 'Internet Team',
      'wifi': 'Network Team',
      'koneksi': 'Network Team',
      'router': 'Network Team',
      'switch': 'Network Team',
      
      // Software Team
      'software': 'Software Team',
      'aplikasi': 'Software Team',
      'sistem': 'Software Team',
      'email': 'Software Team',
      'database': 'Software Team',
      'program': 'Software Team',
      
      // IT Support Team (general issues)
      'akun': 'IT Support Team',
      'password': 'IT Support Team',
      'login': 'IT Support Team',
      'user': 'IT Support Team',
      'bantuan': 'IT Support Team'
    };

    // Find matching team based on category
    const categoryLower = ticket.category.toLowerCase();
    let targetTeam = 'IT Support Team'; // Default fallback
    
    for (const [keyword, team] of Object.entries(categoryToTeam)) {
      if (categoryLower.includes(keyword)) {
        targetTeam = team;
        break;
      }
    }

    // Find technician with matching team specialty
    const specialistTech = availableTechs.find(tech => 
      tech.team_name === targetTeam || tech.specialties.includes(targetTeam)
    );

    if (specialistTech) return specialistTech;

    // Fallback to least loaded technician
    if (availableTechs.length > 0) {
      return availableTechs.reduce((prev, current) => 
        prev.currentLoad < current.currentLoad ? prev : current
      );
    }

    return null;
  };

  // Filter tickets
  const filteredTickets = pendingTickets.filter(ticket => {
    const matchesSearch = ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || ticket.status === filterStatus;
    const matchesPriority = filterPriority === 'all' || ticket.priority.toLowerCase() === filterPriority;
    
    return matchesSearch && matchesStatus && matchesPriority;
  });

  // Pagination for tickets
  const indexOfLastTicket = currentTicketPage * ticketItemsPerPage;
  const indexOfFirstTicket = indexOfLastTicket - ticketItemsPerPage;
  const currentTickets = filteredTickets.slice(indexOfFirstTicket, indexOfLastTicket);
  const totalTicketPages = Math.ceil(filteredTickets.length / ticketItemsPerPage);

  const handleTicketPageChange = (pageNumber: number) => {
    setCurrentTicketPage(pageNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Admin Dispatcher Dashboard
          </h1>
          <p className="text-gray-600 mt-2">
          Meninjau, memvalidasi, dan menetapkan tiket kepada teknisi.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-4 md:p-6">
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="p-3 bg-red-100 rounded-full">
                <AlertTriangle className="h-6 w-6 md:h-8 md:w-8 text-red-600" />
              </div>
              <div>
                <p className="text-xs md:text-sm font-medium text-gray-600">Laporan Baru</p>
                <p className="text-xl md:text-2xl font-bold text-gray-900">
                  {pendingTickets.filter(t => t.status === 'new').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4 md:p-6">
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="p-3 bg-green-100 rounded-full">
                <CheckCircle className="h-6 w-6 md:h-8 md:w-8 text-green-600" />
              </div>
              <div>
                <p className="text-xs md:text-sm font-medium text-gray-600">Terverifikasi</p>
                <p className="text-xl md:text-2xl font-bold text-gray-900">
                  {pendingTickets.filter(t => t.status === 'validated').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4 md:p-6">
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="p-3 bg-blue-100 rounded-full">
                <UserCheck className="h-6 w-6 md:h-8 md:w-8 text-blue-600" />
              </div>
              <div>
                <p className="text-xs md:text-sm font-medium text-gray-600">Ditugaskan</p>
                <p className="text-xl md:text-2xl font-bold text-gray-900">
                  {pendingTickets.filter(t => t.status === 'assigned').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4 md:p-6">
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="p-3 bg-yellow-100 rounded-full">
                <Clock className="h-6 w-6 md:h-8 md:w-8 text-yellow-600" />
              </div>
              <div>
                <p className="text-xs md:text-sm font-medium text-gray-600">Dikerjakan</p>
                <p className="text-xl md:text-2xl font-bold text-gray-900">
                  {pendingTickets.filter(t => t.status === 'in_progress').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4 md:p-6 col-span-2 md:col-span-1">
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="p-3 bg-purple-100 rounded-full">
                <Users className="h-6 w-6 md:h-8 md:w-8 text-purple-600" />
              </div>
              <div>
                <p className="text-xs md:text-sm font-medium text-gray-600">Teknisi Ready</p>
                <p className="text-xl md:text-2xl font-bold text-gray-900">
                  {technicians.filter(t => t.isOnline && t.currentLoad < t.maxLoad).length}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Tickets List */}
          <div className="lg:col-span-2">
            {/* Filters */}
            <div className="bg-white rounded-lg shadow mb-6 p-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <input
                      type="text"
                      placeholder="Search tickets..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">Semua Status</option>
                  <option value="new">Laporan Baru</option>
                  <option value="validated">Terverifikasi</option>
                  <option value="assigned">Ditugaskan</option>
                  <option value="in_progress">Dikerjakan</option>
                  <option value="rejected">Ditolak</option>
                </select>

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

            {/* Tickets */}
            <div className="space-y-4">
              {currentTickets.map((ticket) => (
                <div 
                  key={ticket.id} 
                  className={`bg-white rounded-lg shadow hover:shadow-md transition-shadow cursor-pointer ${
                    selectedTicket?.id === ticket.id ? 'ring-2 ring-blue-500' : ''
                  }`}
                  onClick={() => setSelectedTicket(ticket)}
                >
                  <div className="p-4 md:p-6">
                    {/* Header: Title & Badges */}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-3">
                      <h3 className="text-base md:text-lg font-semibold text-gray-900 break-words">{ticket.title}</h3>
                      <div className="flex flex-wrap gap-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium border whitespace-nowrap ${getPriorityColor(ticket.priority)}`}>
                          {ticket.priority.toUpperCase()}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium border whitespace-nowrap ${getStatusColor(ticket.status)}`}>
                          {getStatusLabel(ticket.status)}
                        </span>
                      </div>
                    </div>
                    
                    {/* Description */}
                    <p className="text-sm md:text-base text-gray-600 mb-3 line-clamp-2 break-words">{ticket.description}</p>
                    
                    {/* Info Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs md:text-sm text-gray-500 mb-4">
                      <p className="truncate"><strong>Category:</strong> {ticket.category}</p>
                      <p className="truncate" title={`${ticket.submittedBy} (${ticket.unit})`}><strong>Submitted by:</strong> {ticket.submittedBy} ({ticket.unit})</p>
                      <p><strong>Created:</strong> {new Date(ticket.createdAt).toLocaleDateString()}</p>
                      {ticket.technicianName && <p className="truncate" title={ticket.technicianName}><strong>Assigned to:</strong> {ticket.technicianName}</p>}
                    </div>

                    {/* Action Buttons - Responsive Layout */}
                    <div className="flex flex-col sm:flex-row flex-wrap gap-2 pt-3 border-t border-gray-100">
                      {/* View Detail Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedTicketDetail(parseInt(ticket.id));
                        }}
                        className="sm:flex-1 px-3 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                        title="Lihat detail lengkap ticket"
                      >
                        <Eye className="h-4 w-4 flex-shrink-0" />
                        <span className="hidden sm:inline">Lihat Detail</span>
                        <span className="sm:hidden">Detail</span>
                      </button>

                      {/* Workflow Actions */}
                      {ticket.status === 'new' && (
                        <>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleValidateTicket(parseInt(ticket.id), true);
                            }}
                            className="sm:flex-1 px-3 py-2 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                            title="Verifikasi laporan sebagai valid"
                          >
                            <CheckCircle className="h-4 w-4 flex-shrink-0" />
                            <span>Verifikasi</span>
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleValidateTicket(parseInt(ticket.id), false, 'Rejected by admin');
                            }}
                            className="sm:flex-1 px-3 py-2 bg-red-600 text-white text-sm rounded hover:bg-red-700 transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                            title="Tolak laporan"
                          >
                            <XCircle className="h-4 w-4 flex-shrink-0" />
                            <span>Tolak</span>
                          </button>
                        </>
                      )}
                      
                      {ticket.status === 'validated' && (
                        <div className="flex-1 text-xs md:text-sm text-green-600 font-medium flex items-center px-2">
                          ✓ Siap untuk ditugaskan
                        </div>
                      )}
                      
                      {ticket.status === 'assigned' && ticket.technicianName && (
                        <div className="flex-1 text-xs md:text-sm text-blue-600 font-medium flex items-center px-2 truncate" title={`Ditugaskan ke: ${ticket.technicianName}`}>
                          → Ditugaskan: {ticket.technicianName}
                        </div>
                      )}
                      
                      {/* Priority Selector */}
                      <select
                        value={ticket.priority?.toLowerCase() || 'low'}
                        onChange={(e) => handlePriorityChange(parseInt(ticket.id), e.target.value, 'Priority adjusted by admin')}
                        onClick={(e) => e.stopPropagation()}
                        className="w-full sm:w-auto px-3 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white cursor-pointer"
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="urgent">Urgent</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination for Tickets */}
            {filteredTickets.length > ticketItemsPerPage && (
              <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6 mt-4 rounded-b-lg">
                <div className="flex-1 flex justify-between sm:hidden">
                  <button
                    onClick={() => handleTicketPageChange(currentTicketPage - 1)}
                    disabled={currentTicketPage === 1}
                    className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Sebelumnya
                  </button>
                  <button
                    onClick={() => handleTicketPageChange(currentTicketPage + 1)}
                    disabled={currentTicketPage === totalTicketPages}
                    className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Berikutnya
                  </button>
                </div>
                <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm text-gray-700">
                      Menampilkan <span className="font-medium">{indexOfFirstTicket + 1}</span> sampai{' '}
                      <span className="font-medium">{Math.min(indexOfLastTicket, filteredTickets.length)}</span> dari{' '}
                      <span className="font-medium">{filteredTickets.length}</span> tiket
                    </p>
                  </div>
                  <div>
                    <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                      <button
                        onClick={() => handleTicketPageChange(currentTicketPage - 1)}
                        disabled={currentTicketPage === 1}
                        className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Sebelumnya
                      </button>
                      {Array.from({ length: totalTicketPages }, (_, i) => i + 1).map((page) => (
                        <button
                          key={page}
                          onClick={() => handleTicketPageChange(page)}
                          className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                            page === currentTicketPage
                              ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                              : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                          }`}
                        >
                          {page}
                        </button>
                      ))}
                      <button
                        onClick={() => handleTicketPageChange(currentTicketPage + 1)}
                        disabled={currentTicketPage === totalTicketPages}
                        className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Berikutnya
                      </button>
                    </nav>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Assignment Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow sticky top-8">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">
                  {selectedTicket ? 'Tugaskan Tiket' : 'Pilih Tiket'}
                </h3>
                {selectedTicket && (
                  <div className="mt-2">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <span>Status:</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(selectedTicket.status)}`}>
                        {getStatusLabel(selectedTicket.status)}
                      </span>
                    </div>
                    {selectedTicket.status === 'new' && (
                      <p className="text-xs text-red-600 mt-1">⚠️ Tiket perlu diverifikasi terlebih dahulu</p>
                    )}
                    {selectedTicket.status === 'validated' && (
                      <p className="text-xs text-green-600 mt-1">✅ Siap untuk ditugaskan ke teknisi</p>
                    )}
                  </div>
                )}
              </div>

              {selectedTicket ? (
                <div className="p-6">
                  <div className="mb-6">
                    <h4 className="font-medium text-gray-900 mb-2">{selectedTicket.title}</h4>
                    <p className="text-sm text-gray-600 mb-4">{selectedTicket.description}</p>
                    
                    {/* Category Analysis & Suggested Technician */}
                    <div className="mb-4">
                      {/* Category Detection */}
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-3">
                        <p className="text-sm font-medium text-gray-700">Kategori: {selectedTicket.category}</p>
                        {(() => {
                          const categoryLower = selectedTicket.category.toLowerCase();
                          let detectedTeam = 'IT Support Team'; // Default
                          const categoryToTeam = {
                            'hardware': 'Hardware Team', 'komputer': 'Hardware Team', 'printer': 'Hardware Team',
                            'network': 'Network Team', 'jaringan': 'Network Team', 'internet': 'Network Team',
                            'software': 'Software Team', 'aplikasi': 'Software Team', 'sistem': 'Software Team',
                           
                          };
                          
                          for (const [keyword, team] of Object.entries(categoryToTeam)) {
                            if (categoryLower.includes(keyword)) {
                              detectedTeam = team;
                              break;
                            }
                          }
                          
                          const detectedColor = getTeamColor(detectedTeam);
                          
                          return (
                            <div className="flex items-center gap-2 mt-1">
                              <div 
                                className="w-3 h-3 rounded-full" 
                                style={{ backgroundColor: detectedColor }}
                              ></div>
                              <span className="text-xs text-gray-600">Cocok untuk: {detectedTeam}</span>
                            </div>
                          );
                        })()}
                      </div>
                      
                      {/* Suggested Technician */}
                      {(() => {
                        const suggested = suggestTechnician(selectedTicket);
                        return suggested ? (
                          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                            <p className="text-sm font-medium text-green-900">Rekomendasi Teknisi:</p>
                            <div className="flex items-center gap-2 mt-1">
                              {suggested.team_color && (
                                <div 
                                  className="w-3 h-3 rounded-full" 
                                  style={{ backgroundColor: suggested.team_color }}
                                ></div>
                              )}
                              <p className="text-sm text-green-700 font-medium">{suggested.name}</p>
                            </div>
                            <p className="text-xs text-green-600 mt-1">
                              {suggested.team_name || suggested.specialties.join(', ')} | Beban: {suggested.currentLoad}/{suggested.maxLoad} tiket
                            </p>
                            <div className="mt-2">
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div 
                                  className="bg-green-600 h-2 rounded-full" 
                                  style={{ width: `${(suggested.currentLoad / suggested.maxLoad) * 100}%` }}
                                ></div>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                            <p className="text-sm font-medium text-yellow-800">Tidak ada teknisi yang tersedia saat ini</p>
                            <p className="text-xs text-yellow-600 mt-1">Semua teknisi sedang penuh atau offline</p>
                          </div>
                        );
                      })()}
                    </div>
                  </div>

                  {/* Technician Selection by Team */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Pilih Teknisi (berdasarkan team)
                    </label>
                    
                    {/* Team Filter Dropdown */}
                    <div className="mb-3">
                      <select
                        value={filterTeam}
                        onChange={(e) => setFilterTeam(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      >
                        <option value="all">Tampilkan Semua Team</option>
                        {specialistTeams.map(team => (
                          <option key={team.team_id} value={team.nama_team}>
                            {team.nama_team}
                          </option>
                        ))}
                        <option value="General">General / Lainnya</option>
                      </select>
                    </div>
                    
                    {/* Group technicians by team */}
                    {(() => {
                      // Filter technicians based on selected team filter
                      const filteredTechs = filterTeam === 'all' 
                        ? technicians 
                        : technicians.filter(tech => tech.team_name === filterTeam);
                      
                      // Pagination for technicians
                      const indexOfLastTech = currentTechnicianPage * technicianItemsPerPage;
                      const indexOfFirstTech = indexOfLastTech - technicianItemsPerPage;
                      const currentTechs = filteredTechs.slice(indexOfFirstTech, indexOfLastTech);
                      const totalTechPages = Math.ceil(filteredTechs.length / technicianItemsPerPage);
                      
                      const handleTechPageChange = (pageNumber: number) => {
                        setCurrentTechnicianPage(pageNumber);
                      };
                      
                      // Group by team
                      const techsByTeam = currentTechs.reduce((acc, tech) => {
                          const team = tech.team_name || 'General';
                          if (!acc[team]) acc[team] = [];
                          acc[team].push(tech);
                          return acc;
                        }, {} as Record<string, typeof technicians>);
                      
                      if (Object.keys(techsByTeam).length === 0) {
                        return (
                          <div className="text-center py-4 text-gray-500 bg-gray-50 rounded-lg border border-gray-200">
                            <Users className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                            <p className="text-sm">Tidak ada teknisi di team ini</p>
                          </div>
                        );
                      }
                      
                      return (
                        <>
                          {Object.entries(techsByTeam).map(([team, techs]) => {
                            const availableCount = techs.filter(t => t.isOnline && t.currentLoad < t.maxLoad).length;
                            const TeamIcon = getTeamIcon(team);
                            const teamColor = getTeamColor(team);
                            
                            return (
                              <div key={team} className="mb-4">
                                <div className="flex flex-wrap items-center gap-2 mb-2 bg-gray-50 p-2 rounded-lg">
                                  <TeamIcon className="h-4 w-4 flex-shrink-0" style={{ color: teamColor }} />
                                  <div 
                                    className="w-3 h-3 rounded-full flex-shrink-0" 
                                    style={{ backgroundColor: teamColor }}
                                  ></div>
                                  <span className="text-sm font-semibold text-gray-800 truncate">{team}</span>
                                  <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium whitespace-nowrap flex-shrink-0">
                                    {availableCount} tersedia
                                  </span>
                                  <span className="text-xs text-gray-500 whitespace-nowrap flex-shrink-0">
                                    / {techs.length} total
                                  </span>
                                </div>
                                <div className="grid gap-2">
                                  {techs.map(tech => {
                                    const isAvailable = tech.isOnline && tech.currentLoad < tech.maxLoad;
                                    const loadPercentage = (tech.currentLoad / tech.maxLoad) * 100;
                                    
                                    return (
                                      <button
                                        key={tech.id}
                                        onClick={() => setSelectedTechnician(tech.id)}
                                        disabled={!isAvailable}
                                        className={`w-full p-3 text-left border rounded-lg transition-all ${
                                          selectedTechnician === tech.id 
                                            ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200' 
                                            : isAvailable
                                            ? 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                                            : 'border-gray-200 bg-gray-50 opacity-60 cursor-not-allowed'
                                        }`}
                                      >
                                        <div className="grid grid-cols-[1fr_auto] gap-3 items-start">
                                          {/* Left: Name, Email & Badges */}
                                          <div className="min-w-0">
                                            <p className="font-medium text-gray-900 text-sm truncate mb-0.5">{tech.name}</p>
                                            <p className="text-xs text-gray-500 break-all mb-1.5" style={{ wordBreak: 'break-word' }}>
                                              {tech.email}
                                            </p>
                                            
                                            {/* Status Badges */}
                                            <div className="flex flex-wrap gap-1">
                                              {!tech.isOnline && (
                                                <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full whitespace-nowrap">
                                                  Offline
                                                </span>
                                              )}
                                              {tech.isOnline && tech.currentLoad >= tech.maxLoad && (
                                                <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full whitespace-nowrap">
                                                  Penuh
                                                </span>
                                              )}
                                              {isAvailable && (
                                                <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full whitespace-nowrap">
                                                  ✓ Tersedia
                                                </span>
                                              )}
                                            </div>
                                          </div>
                                          
                                          {/* Right: Load Count & Progress Bar */}
                                          <div className="flex flex-col items-end flex-shrink-0 min-w-[64px]">
                                            <p className="text-sm font-semibold text-gray-700 whitespace-nowrap mb-1">
                                              {tech.currentLoad}/{tech.maxLoad}
                                            </p>
                                            <div className="w-16 bg-gray-200 rounded-full h-2">
                                              <div 
                                                className={`h-2 rounded-full transition-all ${
                                                  loadPercentage >= 100 ? 'bg-red-500' :
                                                  loadPercentage >= 80 ? 'bg-yellow-500' :
                                                  'bg-green-500'
                                                }`}
                                                style={{ width: `${Math.min(loadPercentage, 100)}%` }}
                                              ></div>
                                            </div>
                                          </div>
                                        </div>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                          
                          {/* Pagination for Technicians */}
                          {filteredTechs.length > technicianItemsPerPage && (
                            <div className="mt-4 flex items-center justify-between border-t border-gray-200 pt-3">
                              <div>
                                <p className="text-xs text-gray-600">
                                  Showing <span className="font-medium">{indexOfFirstTech + 1}</span> to{' '}
                                  <span className="font-medium">{Math.min(indexOfLastTech, filteredTechs.length)}</span> of{' '}
                                  <span className="font-medium">{filteredTechs.length}</span> technicians
                                </p>
                              </div>
                              <div className="flex gap-1">
                                <button
                                  onClick={() => handleTechPageChange(currentTechnicianPage - 1)}
                                  disabled={currentTechnicianPage === 1}
                                  className="px-2 py-1 text-xs border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  Prev
                                </button>
                                {Array.from({ length: totalTechPages }, (_, i) => i + 1).map((page) => (
                                  <button
                                    key={page}
                                    onClick={() => handleTechPageChange(page)}
                                    className={`px-2 py-1 text-xs border rounded ${
                                      page === currentTechnicianPage
                                        ? 'bg-blue-500 text-white border-blue-500'
                                        : 'border-gray-300 hover:bg-gray-50'
                                    }`}
                                  >
                                    {page}
                                  </button>
                                ))}
                                <button
                                  onClick={() => handleTechPageChange(currentTechnicianPage + 1)}
                                  disabled={currentTechnicianPage === totalTechPages}
                                  className="px-2 py-1 text-xs border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  Next
                                </button>
                              </div>
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </div>

                  {/* Dispatch Notes */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Catatan (Opsional)
                    </label>
                    <textarea
                      value={dispatchNotes}
                      onChange={(e) => setDispatchNotes(e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Add any notes for the technician..."
                    />
                  </div>

                  {/* Assignment Actions - Only show if ticket is validated */}
                  {selectedTicket.status === 'validated' ? (
                    <>
                      {/* Auto Assign Button */}
                      <div className="mb-4">
                        <button
                          onClick={() => handleAutoAssignTicket(Number(selectedTicket.id))}
                          className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                        >
                          Auto-Assign (Smart)
                        </button>
                        <p className="text-xs text-gray-500 text-center mt-1">
                          Otomatis menugaskan ke teknisi terbaik berdasarkan spesialisasi dan beban kerja
                        </p>
                      </div>

                      <div className="relative mb-4">
                        <div className="absolute inset-0 flex items-center">
                          <div className="w-full border-t border-gray-300" />
                        </div>
                        <div className="relative flex justify-center text-sm">
                          <span className="px-2 bg-white text-gray-500">atau tugaskan manual</span>
                        </div>
                      </div>

                      {/* Manual Assign Button */}
                      <button
                        onClick={() => selectedTechnician && handleAssignTicket(Number(selectedTicket.id), selectedTechnician, dispatchNotes)}
                        disabled={!selectedTechnician}
                        className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                      >
                        Tugaskan Manual
                      </button>
                    </>
                  ) : (
                    <div className="text-center py-8">
                      <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-yellow-400" />
                      <p className="text-gray-600 mb-2">Tiket perlu diverifikasi terlebih dahulu</p>
                      <p className="text-sm text-gray-500">Klik tombol "Verifikasi" pada tiket untuk melanjutkan</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-6 text-center text-gray-500">
                  <UserCheck className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p>Click on a ticket to assign it to a technician</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Ticket Detail Modal */}
      {selectedTicketDetail && (
        <TicketDetail
          ticketId={selectedTicketDetail}
          isOpen={true}
          onClose={() => setSelectedTicketDetail(null)}
          currentUserRole="admin"
          currentUser={user}
          onLogout={onLogout}
        />
      )}
    </div>
  );
};