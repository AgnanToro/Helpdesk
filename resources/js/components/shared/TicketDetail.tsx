import React, { useState, useEffect } from 'react';
import { 
  X, 
  User, 
  Calendar, 
  Phone, 
  Tag, 
  AlertTriangle,
  CheckCircle,
  Clock,
  Camera,
  Package,
  DollarSign,
  FileText,
  Home,
  ChevronRight,
  Download
} from 'lucide-react';
import Header from '../layout/Header';
import { TicketPrintView, generateTicketPDF } from './TicketPrintView';

interface User {
  name: string;
  nrp: string;
  unit: string;
  role: string;
}

interface TicketDetailProps {
  ticketId: number;
  isOpen: boolean;
  onClose: () => void;
  currentUserRole?: 'admin' | 'technician' | 'user';
  currentUser?: User;
  onLogout: () => void;
}

interface TicketInfo {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  submittedBy: string;
  unit: string;
  contactInfo: string;
  ticketContactInfo?: string; // Kontak yang diinput saat submit tiket
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
  photo_path?: string;
  photo_url?: string;
  admin_notes?: string;
  dispatch_notes?: string;
}

interface ProgressReportDetail {
  id: number;
  type: 'status' | 'photo' | 'part_order' | 'estimation';
  status?: string;
  description: string;
  photo_path?: string;
  photo_url?: string; // Tambahan untuk URL foto dari backend
  part_name?: string;
  estimated_date?: string; // Estimasi tanggal selesai
  part_estimated_arrival?: string; // Estimasi kedatangan part
  completed_date?: string; // Tanggal selesai aktual
  cost?: number;
  technician_id?: number;
  technician_name?: string;
  technician_nrp?: string;
  technician_role?: string;
  type_label?: string;
  created_at: string;
  updated_at: string;
}

export const TicketDetail: React.FC<TicketDetailProps> = ({ 
  ticketId, 
  isOpen, 
  onClose, 
  currentUserRole = 'user',
  currentUser,
  onLogout
}) => {
  const [ticketInfo, setTicketInfo] = useState<TicketInfo | null>(null);
  const [progressReports, setProgressReports] = useState<ProgressReportDetail[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  // Helper function to check if file is video based on URL
  const isVideoFile = (url: string): boolean => {
    const videoExtensions = ['.mp4', '.mov', '.avi', '.mkv', '.webm', '.m4v'];
    return videoExtensions.some(ext => url.toLowerCase().includes(ext));
  };

  // Calculate progress percentage based on ticket status
  const getProgressPercentage = (status: string): number => {
    const statusUpper = status.toUpperCase().replace(/ /g, '_');
    const progressMap: { [key: string]: number } = {
      // Database status (English)
      'NEW': 0,
      'PENDING': 10,
      'REJECTED': 0,
      'VALIDATED': 20,
      'ASSIGNED': 40,
      'IN_PROGRESS': 60,
      'COMPLETED': 100,
      'CLOSED': 100,
      // Indonesian status (for compatibility)
      'BARU': 0,
      'TERVERIFIKASI': 20,
      'DITUGASKAN': 40,
      'DIKERJAKAN': 60,
      'MENUNGGU_VALIDASI_USER': 80,
      'MENUNGGU_VALIDASI': 80
    };
    return progressMap[statusUpper] || 0;
  };

  // Get progress color based on percentage
  const getProgressColor = (percentage: number): string => {
    if (percentage === 100) return 'bg-green-600';
    if (percentage >= 60) return 'bg-blue-600';
    if (percentage >= 40) return 'bg-yellow-500';
    if (percentage >= 20) return 'bg-orange-500';
    return 'bg-red-500';
  };

  // Function to export to PDF
  const handleExportPDF = async () => {
    setIsGeneratingPDF(true);
    try {
      await generateTicketPDF(ticketId.toString());
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Gagal membuat PDF: ' + (error instanceof Error ? error.message : 'Silakan coba lagi.'));
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchTicketDetails();
      fetchProgressReports();
    }
  }, [isOpen, ticketId]);

  const fetchTicketDetails = async () => {
    try {
      const response = await fetch(`/api/v1/aduans/${ticketId}`);
      if (response.ok) {
        const data = await response.json();
        console.log('Ticket Info:', data.data); // Debug log
        console.log('Status from API:', data.data.status); // Debug status
        setTicketInfo(data.data);
      }
    } catch (error) {
      console.error('Error fetching ticket details:', error);
    }
  };

  const fetchProgressReports = async () => {
    try {
      const response = await fetch(`/api/v1/tickets/${ticketId}/progress-reports`);
      if (response.ok) {
        const data = await response.json();
        // Tampilkan semua progress reports, urutkan dari terbaru
        const sortedReports = data.data?.sort((a: ProgressReportDetail, b: ProgressReportDetail) => 
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        ) || [];
        
        console.log('All progress reports:', sortedReports); // Debug log
        
        // Debug log untuk field tertentu
        sortedReports.forEach((report: ProgressReportDetail) => {
          console.log(`Report ID ${report.id}:`, {
            type: report.type,
            part_name: report.part_name,
            part_estimated_arrival: report.part_estimated_arrival,
            estimated_date: report.estimated_date,
            completed_date: report.completed_date
          });
        });
        
        setProgressReports(sortedReports);
      }
    } catch (error) {
      console.error('Error fetching progress reports:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case 'urgent': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'new': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'validated': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'assigned': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'in_progress': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'closed': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
      // Legacy support
      case 'open': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'resolved': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'status': return <CheckCircle className="h-5 w-5" />;
      case 'photo': return <Camera className="h-5 w-5" />;
      case 'part_order': return <Package className="h-5 w-5" />;
      case 'estimation': return <Clock className="h-5 w-5" />;
      default: return <FileText className="h-5 w-5" />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'status': return 'Status Update';
      case 'photo': return 'Photo Evidence';
      case 'part_order': return 'Part Request';
      case 'estimation': return 'Time Estimation';
      default: return type;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'status': return 'bg-green-100 text-green-800';
      case 'photo': return 'bg-blue-100 text-blue-800';
      case 'part_order': return 'bg-orange-100 text-orange-800';
      case 'estimation': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (!isOpen) return null;

  // Gunakan data user asli atau default jika tidak ada
  const userForHeader = currentUser || {
    name: 'Guest User',
    nrp: '000000',
    unit: 'Unknown Unit',
    role: currentUserRole || 'user'
  };

  return (
    <div className="fixed inset-0 bg-gray-50 z-50 overflow-y-auto">
      {/* Print View Component - Hidden on screen, visible on print */}
      <TicketPrintView 
        ticketId={ticketId}
        ticketInfo={ticketInfo}
        progressReports={progressReports}
      />
      
      <div className="min-h-screen">
        {/* Header menggunakan component yang sudah ada */}
        <Header 
          user={userForHeader} 
          onLogout={() => {
            onClose(); // Close modal first
            onLogout(); // Then call actual logout
          }}
        />

        {/* Navigation/Breadcrumb di bawah header */}
        <div className="bg-white border-b border-gray-200 shadow-sm">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              {/* Breadcrumb Navigation */}
              <nav className="flex items-center space-x-2 overflow-x-auto">
                <button 
                  onClick={onClose}
                  className="flex items-center gap-1.5 text-blue-600 hover:text-blue-800 font-medium text-sm sm:text-base whitespace-nowrap"
                >
                  <Home className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
                  <span className="hidden sm:inline">Dashboard</span>
                  <span className="sm:hidden">Home</span>
                </button>
                <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-gray-400 flex-shrink-0" />
                {currentUserRole === 'technician' && (
                  <>
                    <span className="text-gray-600 text-sm sm:text-base whitespace-nowrap">My Assignments</span>
                    <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-gray-400 flex-shrink-0" />
                  </>
                )}
                <span className="text-gray-900 font-medium text-sm sm:text-base whitespace-nowrap">Detail Ticket #{ticketId}</span>
              </nav>
              
              {/* Title - Hidden on mobile, shown on desktop */}
              <div className="hidden lg:block text-right">
                <h2 className="text-lg xl:text-xl font-bold text-gray-900">Detail Ticket</h2>
                <p className="text-xs xl:text-sm text-gray-600">Informasi lengkap aduan dan progress laporan</p>
              </div>
            </div>
          </div>
        </div>



        {/* Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              <p className="ml-4 text-gray-600">Loading ticket details...</p>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Ticket Information */}
              {ticketInfo && (
                <div className="bg-white rounded-lg shadow-lg p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Informasi Aduan
                  </h3>
                  
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-lg font-medium text-gray-900">{ticketInfo.title}</h4>
                      <p className="text-gray-700 mt-2 leading-relaxed">{ticketInfo.description}</p>
                    </div>

                    {/* Foto/Video Tiket */}
                    {ticketInfo.photo_url && (
                      <div className="border-t border-gray-200 pt-4">
                        <p className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                          <Camera className="h-4 w-4" />
                          {isVideoFile(ticketInfo.photo_url) ? 'Bukti Video:' : 'Bukti Foto:'}
                        </p>
                        <div className="relative inline-block">
                          {isVideoFile(ticketInfo.photo_url) ? (
                            <video 
                              src={ticketInfo.photo_url}
                              controls
                              className="max-w-full h-auto max-h-64 rounded-lg shadow-md"
                              onLoadStart={() => console.log('Video loading started:', ticketInfo.photo_url)}
                              onError={(e) => {
                                console.error('Error loading video:', ticketInfo.photo_url);
                                const target = e.currentTarget as HTMLVideoElement;
                                target.style.display = 'none';
                                
                                const errorDiv = document.createElement('div');
                                errorDiv.className = 'flex items-center gap-2 text-gray-500 text-sm p-3 bg-gray-50 rounded-lg border';
                                errorDiv.innerHTML = '<svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"></path></svg>Gagal memuat video';
                                target.parentNode?.replaceChild(errorDiv, target);
                              }}
                            />
                          ) : (
                            <>
                              <img 
                                src={ticketInfo.photo_url}
                                alt="Bukti foto tiket"
                                className="max-w-full h-auto max-h-64 rounded-lg shadow-md cursor-pointer hover:shadow-lg transition-shadow duration-200"
                                onClick={() => setSelectedPhoto(ticketInfo.photo_url!)}
                                onLoad={() => console.log('Ticket photo loaded successfully:', ticketInfo.photo_url)}
                                onError={(e) => {
                                  console.error('Error loading ticket photo:', ticketInfo.photo_url);
                                  const target = e.currentTarget as HTMLImageElement;
                                  target.style.display = 'none';
                                  
                                  const errorDiv = document.createElement('div');
                                  errorDiv.className = 'flex items-center gap-2 text-gray-500 text-sm p-3 bg-gray-50 rounded-lg border';
                                  errorDiv.innerHTML = '<svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"></path></svg>Gagal memuat foto';
                                  target.parentNode?.replaceChild(errorDiv, target);
                                }}
                              />
                              <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-xs">
                                Klik untuk memperbesar
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Admin Notes */}
                    {ticketInfo.admin_notes && (
                      <div className="border-t border-gray-200 pt-4">
                        <p className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                          <FileText className="h-4 w-4" />
                          Catatan Admin:
                        </p>
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                          <p className="text-sm text-yellow-900 leading-relaxed">{ticketInfo.admin_notes}</p>
                        </div>
                      </div>
                    )}

                    {/* Dispatch Notes */}
                    {ticketInfo.dispatch_notes && (
                      <div className="border-t border-gray-200 pt-4">
                        <p className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                          <FileText className="h-4 w-4" />
                          Catatan Dispatcher:
                        </p>
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                          <p className="text-sm text-blue-900 leading-relaxed">{ticketInfo.dispatch_notes}</p>
                        </div>
                      </div>
                    )}

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-gray-500" />
                          <span className="text-sm text-gray-600">Pelapor:</span>
                          <span className="font-medium">{ticketInfo.submittedBy}</span>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Tag className="h-4 w-4 text-gray-500" />
                          <span className="text-sm text-gray-600">Unit:</span>
                          <span className="font-medium">{ticketInfo.unit}</span>
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4 text-gray-500" />
                            <span className="text-sm text-gray-600">Kontak User:</span>
                            <span className="font-medium text-gray-800">{ticketInfo.contactInfo}</span>
                          </div>
                          {ticketInfo.ticketContactInfo && (
                            <div className="flex items-center gap-2">
                              <Phone className="h-4 w-4 text-gray-500" />
                              <span className="text-sm text-gray-600">Kontak Tiket:</span>
                              <span className="font-medium text-gray-800">{ticketInfo.ticketContactInfo}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <Tag className="h-4 w-4 text-gray-500" />
                          <span className="text-sm text-gray-600">Kategori:</span>
                          <span className="font-medium">{ticketInfo.category}</span>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4 text-gray-500" />
                          <span className="text-sm text-gray-600">Prioritas:</span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getPriorityColor(ticketInfo.priority)}`}>
                            {ticketInfo.priority?.toUpperCase()}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-gray-500" />
                          <span className="text-sm text-gray-600">Status:</span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(ticketInfo.status)}`}>
                            {ticketInfo.status?.replace('_', ' ').toUpperCase()}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 pt-3 border-t border-gray-200">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-gray-500" />
                        <span className="text-sm text-gray-600">Dibuat:</span>
                        <span className="font-medium">
                          {new Date(ticketInfo.createdAt).toLocaleDateString('id-ID', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                      
                      {ticketInfo.assignedTo && (
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-gray-500" />
                          <span className="text-sm text-gray-600">Ditangani oleh:</span>
                          <span className="font-medium text-blue-600">{ticketInfo.assignedTo}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Progress Reports */}
              <div className="bg-white rounded-lg shadow-lg">
                <div className="p-4 sm:p-6 border-b border-gray-200">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <h3 className="text-lg sm:text-xl font-semibold text-gray-900 flex items-center gap-2">
                        <Clock className="h-5 w-5 flex-shrink-0" />
                        <span className="truncate">Laporan Progress Teknisi</span>
                      </h3>
                    </div>
                    
                    {/* Action Buttons */}
                    <div className="flex gap-2 w-full sm:w-auto">
                      <button
                        onClick={handleExportPDF}
                        disabled={isGeneratingPDF}
                        className={`flex-1 sm:flex-initial px-3 sm:px-4 py-2 ${isGeneratingPDF ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'} text-white rounded-lg transition-colors flex items-center justify-center gap-2 shadow-sm text-sm whitespace-nowrap`}
                      >
                        <Download className={`h-4 w-4 flex-shrink-0 ${isGeneratingPDF ? 'animate-bounce' : ''}`} />
                        <span className="hidden sm:inline">{isGeneratingPDF ? 'Membuat PDF...' : 'Export PDF'}</span>
                        <span className="sm:hidden">PDF</span>
                      </button>
                      <button
                        onClick={onClose}
                        className="flex-1 sm:flex-initial px-3 sm:px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center justify-center gap-2 shadow-sm text-sm whitespace-nowrap"
                      >
                        <X className="h-4 w-4 flex-shrink-0" />
                        <span>Tutup</span>
                      </button>
                    </div>
                  </div>
                </div>
                
                <div className="p-6">
                  {progressReports.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <Clock className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <h4 className="text-lg font-medium text-gray-900 mb-2">Belum Ada Laporan Progress</h4>
                      <p>Teknisi belum memberikan update untuk ticket ini.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {progressReports.map((report, index) => (
                        <div key={report.id} className="border-l-4 border-blue-500 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden">
                          <div className="p-4 sm:p-6">
                            {/* Header */}
                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
                              <div className="flex items-start gap-3 min-w-0 flex-1">
                                <div className={`p-2 rounded-full flex-shrink-0 ${getTypeColor(report.type)}`}>
                                  {getTypeIcon(report.type)}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <h4 className="font-semibold text-gray-900 text-base sm:text-lg flex flex-wrap items-center gap-2">
                                    <span className="truncate">{getTypeLabel(report.type)}</span>
                                    {index === 0 && (
                                      <span className="flex-shrink-0 px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full whitespace-nowrap">
                                        Terbaru
                                      </span>
                                    )}
                                  </h4>
                                  <p className="text-xs sm:text-sm text-gray-500 mt-1">
                                    {new Date(report.created_at).toLocaleDateString('id-ID', {
                                      year: 'numeric',
                                      month: 'long',
                                      day: 'numeric',
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    })}
                                  </p>
                                </div>
                              </div>
                            </div>

                            {/* Description */}
                            <div className="mb-4">
                              <p className="text-sm sm:text-base text-gray-700 leading-relaxed break-words">{report.description}</p>
                            </div>

                            {/* Technician Info */}
                            {report.technician_name && (
                              <div className="mb-4 p-3 bg-blue-50 rounded-lg overflow-hidden">
                                <div className="flex flex-wrap items-center gap-2">
                                  <User className="h-4 w-4 text-blue-600 flex-shrink-0" />
                                  <span className="text-sm font-medium text-blue-900 truncate">
                                    Teknisi: {report.technician_name}
                                  </span>
                                  {report.technician_nrp && (
                                    <span className="text-sm text-blue-700 whitespace-nowrap">
                                      (NRP: {report.technician_nrp})
                                    </span>
                                  )}
                                </div>
                              </div>
                            )}

                            {/* Additional Details - Gabung semua info dari berbagai report */}
                            {(() => {
                              // Cari data lengkap dari semua report berdasarkan ketersediaan field
                              const reportWithPartName = progressReports.find(r => r.part_name);
                              const reportWithPartArrival = progressReports.find(r => r.part_estimated_arrival);
                              const reportWithEstimation = progressReports.find(r => r.estimated_date);
                              const reportWithCost = progressReports.find(r => r.cost);
                              const reportWithCompletedDate = progressReports.find(r => r.completed_date);
                              
                              return (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-4">
                                  {/* Part yang dibutuhkan */}
                                  {(report.part_name || reportWithPartName?.part_name) && (
                                    <div className="flex items-start gap-2 p-3 bg-orange-50 rounded-lg overflow-hidden">
                                      <Package className="h-4 w-4 text-orange-500 flex-shrink-0 mt-0.5" />
                                      <div className="min-w-0 flex-1">
                                        <span className="text-xs sm:text-sm text-gray-600 block">Part yang dibutuhkan:</span>
                                        <p className="font-medium text-sm sm:text-base break-words">{report.part_name || reportWithPartName?.part_name}</p>
                                      </div>
                                    </div>
                                  )}
                                  
                                  {/* Estimasi kedatangan part */}
                                  {(report.part_estimated_arrival || reportWithPartArrival?.part_estimated_arrival) && (
                                    <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg overflow-hidden">
                                      <Calendar className="h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5" />
                                      <div className="min-w-0 flex-1">
                                        <span className="text-xs sm:text-sm text-gray-600 block">Estimasi kedatangan part:</span>
                                        <p className="font-medium text-sm sm:text-base">
                                          {new Date(report.part_estimated_arrival || reportWithPartArrival?.part_estimated_arrival || '').toLocaleDateString('id-ID', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                          })}
                                        </p>
                                      </div>
                                    </div>
                                  )}
                                  
                                  {/* Estimasi tanggal selesai */}
                                  {(report.estimated_date || reportWithEstimation?.estimated_date) && (
                                    <div className="flex items-start gap-2 p-3 bg-purple-50 rounded-lg overflow-hidden">
                                      <Clock className="h-4 w-4 text-purple-500 flex-shrink-0 mt-0.5" />
                                      <div className="min-w-0 flex-1">
                                        <span className="text-xs sm:text-sm text-gray-600 block">Estimasi tanggal selesai:</span>
                                        <p className="font-medium text-sm sm:text-base">
                                          {new Date(report.estimated_date || reportWithEstimation?.estimated_date || '').toLocaleDateString('id-ID', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                          })}
                                        </p>
                                      </div>
                                    </div>
                                  )}
                                  
                                  {/* Estimasi biaya */}
                                  {(report.cost || reportWithCost?.cost) && (
                                    <div className="flex items-start gap-2 p-3 bg-green-50 rounded-lg overflow-hidden">
                                      <DollarSign className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                                      <div className="min-w-0 flex-1">
                                        <span className="text-xs sm:text-sm text-gray-600 block">Estimasi biaya:</span>
                                        <p className="font-medium text-green-600 text-sm sm:text-base break-all">
                                          Rp {(report.cost || reportWithCost?.cost || 0).toLocaleString('id-ID')}
                                        </p>
                                      </div>
                                    </div>
                                  )}
                                  
                                  {/* Tanggal selesai aktual (jika Completed) */}
                                  {(report.completed_date || reportWithCompletedDate?.completed_date) && (
                                    <div className="flex items-start gap-2 p-3 bg-green-50 rounded-lg overflow-hidden">
                                      <Calendar className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                                      <div className="min-w-0 flex-1">
                                        <span className="text-xs sm:text-sm text-gray-600 block">Tanggal selesai:</span>
                                        <p className="font-medium text-sm sm:text-base">
                                          {new Date(report.completed_date || reportWithCompletedDate?.completed_date || '').toLocaleDateString('id-ID', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                          })}
                                        </p>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })()}

                            {/* Photo/Video Evidence */}
                            {(report.photo_url || report.photo_path) && (
                              <div className="mt-4">
                                {(() => {
                                  const mediaUrl = report.photo_url || `/foto/${report.photo_path}`;
                                  const isVideo = isVideoFile(mediaUrl);
                                  return (
                                    <>
                                      <p className="text-sm font-medium text-gray-700 mb-3">
                                        {isVideo ? 'Bukti video:' : 'Bukti foto:'}
                                      </p>
                                      <div className="relative inline-block">
                                        {isVideo ? (
                                          <video 
                                            src={mediaUrl}
                                            controls
                                            className="w-64 h-48 rounded-lg border shadow-sm"
                                            onLoadStart={() => console.log('Video loading started:', mediaUrl)}
                                            onError={(e) => {
                                              console.error('Error loading video:', mediaUrl);
                                              const target = e.currentTarget as HTMLVideoElement;
                                              target.style.display = 'none';
                                              const parent = target.parentElement;
                                              if (parent) {
                                                const errorDiv = document.createElement('div');
                                                errorDiv.className = 'w-64 h-48 bg-gray-100 rounded-lg border flex items-center justify-center text-gray-500 text-sm';
                                                errorDiv.textContent = 'Gagal memuat video';
                                                parent.appendChild(errorDiv);
                                              }
                                            }}
                                          />
                                        ) : (
                                          <img 
                                            src={mediaUrl} 
                                            alt="Progress photo" 
                                            className="w-64 h-48 object-cover rounded-lg border shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                                            onClick={() => setSelectedPhoto(mediaUrl)}
                                            onLoad={() => console.log('Image loaded successfully:', mediaUrl)}
                                            onError={(e) => {
                                              console.error('Error loading image:', mediaUrl);
                                              const target = e.currentTarget as HTMLImageElement;
                                              target.style.display = 'none';
                                              const parent = target.parentElement;
                                              if (parent) {
                                                const errorDiv = document.createElement('div');
                                                errorDiv.className = 'w-64 h-48 bg-gray-100 rounded-lg border flex items-center justify-center text-gray-500 text-sm';
                                                errorDiv.textContent = 'Gagal memuat foto';
                                                parent.appendChild(errorDiv);
                                              }
                                            }}
                                          />
                                        )}
                                        <p className="text-xs text-gray-500 mt-2">
                                          {isVideo ? 'Video bukti progress' : 'Klik untuk memperbesar'}
                                        </p>
                                      </div>
                                    </>
                                  );
                                })()}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}

                      {/* Progress Summary */}
                      {progressReports.length > 0 && ticketInfo && (
                        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                          <h4 className="font-semibold text-gray-900 mb-3">Status Progress Keseluruhan</h4>
                          <div className="space-y-3">
                            <div>
                              <div className="flex justify-between text-sm mb-1">
                                <span className="text-gray-600">Progress Penyelesaian</span>
                                <span className="font-medium">{getProgressPercentage(ticketInfo.status)}%</span>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div 
                                  className={`h-2 rounded-full transition-all duration-500 ${getProgressColor(getProgressPercentage(ticketInfo.status))}`} 
                                  style={{ width: `${getProgressPercentage(ticketInfo.status)}%` }}
                                ></div>
                              </div>
                            </div>
                            <div className="text-sm text-gray-600">
                              <span>Status: </span>
                              <span className="font-medium">{ticketInfo.status.replace(/_/g, ' ')}</span>
                            </div>
                            {(() => {
                              const statusLower = ticketInfo.status.toLowerCase();
                              const isCompleted = statusLower === 'completed' || statusLower === 'closed';
                              
                              if (isCompleted) {
                                // Jika Completed, cari tanggal selesai aktual
                                const completedReport = progressReports.find(r => 
                                  r.status?.toLowerCase() === 'completed' && r.completed_date
                                );
                                if (completedReport?.completed_date) {
                                  return (
                                    <div className="text-sm text-gray-600">
                                      <span>Tanggal selesai: </span>
                                      <span className="font-medium">
                                        {new Date(completedReport.completed_date).toLocaleDateString('id-ID', {
                                          year: 'numeric',
                                          month: 'long',
                                          day: 'numeric'
                                        })}
                                      </span>
                                    </div>
                                  );
                                }
                              }
                              
                              // Jika belum selesai, tampilkan estimasi yang ada
                              const reportWithPartArrival = progressReports.find(r => r.part_estimated_arrival);
                              const reportWithEstimation = progressReports.find(r => r.estimated_date);
                              
                              return (
                                <>
                                  {reportWithPartArrival?.part_estimated_arrival && (
                                    <div className="text-sm text-gray-600">
                                      <span>Estimasi kedatangan part: </span>
                                      <span className="font-medium">
                                        {new Date(reportWithPartArrival.part_estimated_arrival).toLocaleDateString('id-ID', {
                                          year: 'numeric',
                                          month: 'long',
                                          day: 'numeric'
                                        })}
                                      </span>
                                    </div>
                                  )}
                                  {reportWithEstimation?.estimated_date && (
                                    <div className="text-sm text-gray-600">
                                      <span>Estimasi tanggal selesai: </span>
                                      <span className="font-medium">
                                        {new Date(reportWithEstimation.estimated_date).toLocaleDateString('id-ID', {
                                          year: 'numeric',
                                          month: 'long',
                                          day: 'numeric'
                                        })}
                                      </span>
                                    </div>
                                  )}
                                </>
                              );
                            })()}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Photo Modal */}
      {selectedPhoto && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-60 p-4"
          onClick={() => setSelectedPhoto(null)}
        >
          <div className="relative max-w-4xl max-h-full">
            <img 
              src={selectedPhoto} 
              alt="Full size photo" 
              className="max-w-full max-h-full object-contain rounded-lg"
            />
            <button
              onClick={() => setSelectedPhoto(null)}
              className="absolute top-4 right-4 text-white bg-black bg-opacity-50 hover:bg-opacity-75 rounded-full p-2 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};