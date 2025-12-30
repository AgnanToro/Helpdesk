import React, { useState, useEffect } from 'react';
import { User, Ticket } from '../../types';
import { BarChart3, Users, Clock, CheckCircle, AlertTriangle, TrendingUp, PieChart } from 'lucide-react';

interface AdminPanelProps {
  tickets: Ticket[];
  onUpdateTicket: (ticketId: string, updates: Partial<Ticket>) => void;
  currentUser: User;
  onLogout: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ tickets, onUpdateTicket, currentUser, onLogout }) => {
  const [selectedPeriod, setSelectedPeriod] = useState('this_month');
  const [realTimeTickets, setRealTimeTickets] = useState<Ticket[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch real-time data from database
  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const response = await fetch('/api/v1/aduans');
        const data = await response.json();
        if (data.success) {
          setRealTimeTickets(data.data);
        }
      } catch (error) {
        console.error('Error fetching tickets:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTickets();
    // Refresh every 30 seconds
    const interval = setInterval(fetchTickets, 30000);
    return () => clearInterval(interval);
  }, []);

  // Use real-time data if available, fallback to props
  const activeTickets = realTimeTickets.length > 0 ? realTimeTickets : tickets;

  // Filter tickets based on selected period
  const getFilteredTickets = () => {
    const now = new Date();
    
    return activeTickets.filter(ticket => {
      const ticketDate = new Date(ticket.createdAt);
      
      switch (selectedPeriod) {
        case 'today':
          return ticketDate.toDateString() === now.toDateString();
        
        case 'this_week':
          const weekStart = new Date(now);
          weekStart.setDate(now.getDate() - now.getDay()); // Start of week (Sunday)
          weekStart.setHours(0, 0, 0, 0);
          return ticketDate >= weekStart;
        
        case 'this_month':
          return ticketDate.getMonth() === now.getMonth() && 
                 ticketDate.getFullYear() === now.getFullYear();
        
        case 'this_year':
          return ticketDate.getFullYear() === now.getFullYear();
        
        default:
          return true;
      }
    });
  };

  const filteredTickets = getFilteredTickets();

  // Calculate statistics from filtered data
  const stats = {
    total: filteredTickets.length,
    new: filteredTickets.filter(t => ['new', 'pending', 'validated'].includes(t.status.toLowerCase())).length,
    inProgress: filteredTickets.filter(t => ['assigned', 'in_progress'].includes(t.status.toLowerCase())).length,
    closed: filteredTickets.filter(t => ['completed', 'closed'].includes(t.status.toLowerCase())).length,
    rejected: filteredTickets.filter(t => t.status.toLowerCase() === 'rejected').length,
    urgent: filteredTickets.filter(t => t.priority.toLowerCase() === 'urgent').length,
    high: filteredTickets.filter(t => t.priority.toLowerCase() === 'high').length
  };

  // Category breakdown
  const categoryStats = filteredTickets.reduce((acc, ticket) => {
    acc[ticket.category] = (acc[ticket.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Unit breakdown
  const unitStats = filteredTickets.reduce((acc, ticket) => {
    acc[ticket.unit] = (acc[ticket.unit] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Calculate resolution rate (closed tickets / total tickets)
  const resolutionRate = stats.total > 0 ? Math.round((stats.closed / stats.total) * 100) : 0;

  const statCards = [
    { title: 'Total Tiket', value: stats.total, icon: BarChart3, color: 'bg-blue-500' },
    { title: 'Laporan Baru', value: stats.new, icon: AlertTriangle, color: 'bg-red-500' },
    { title: 'Sedang Dikerjakan', value: stats.inProgress, icon: Clock, color: 'bg-orange-500' },
    { title: 'Selesai', value: stats.closed, icon: CheckCircle, color: 'bg-green-500' },
    { title: 'Prioritas Urgent', value: stats.urgent, icon: AlertTriangle, color: 'bg-red-600' },
    { title: 'Tingkat Penyelesaian', value: `${resolutionRate}%`, icon: TrendingUp, color: 'bg-purple-500' }
  ];





  // Get period label
  const getPeriodLabel = () => {
    switch (selectedPeriod) {
      case 'today': return 'Hari Ini';
      case 'this_week': return 'Minggu Ini';
      case 'this_month': return 'Bulan Ini';
      case 'this_year': return 'Tahun Ini';
      default: return 'Bulan Ini';
    }
  };

  return (
    <div className="space-y-8">
      {/* Header with Tabs */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white rounded-xl p-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">Admin Panel</h1>
            <p className="text-blue-100 text-lg">
              Dashboard Monitoring & Management Sistem Helpdesk
            </p>
            <p className="text-blue-200 text-sm mt-2">
              Menampilkan data: <span className="font-semibold">{getPeriodLabel()}</span>
            </p>
          </div>
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="bg-white text-gray-900 border border-white/30 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-white/50 hover:bg-gray-50"
          >
            <option value="today" className="bg-white text-gray-900">Hari Ini</option>
            <option value="this_week" className="bg-white text-gray-900">Minggu Ini</option>
            <option value="this_month" className="bg-white text-gray-900">Bulan Ini</option>
            <option value="this_year" className="bg-white text-gray-900">Tahun Ini</option>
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
    </div>
  );
};