import React, { useState, useEffect } from 'react';
import { Camera, Clock, Package, CheckCircle, AlertTriangle, Upload, Edit2, Calendar, DollarSign } from 'lucide-react';

interface ProgressReportProps {
  ticketId: number;
  technicianId: string;
  onReportSubmit: () => void;
}

interface ProgressReport {
  type: 'status' | 'photo' | 'part_order' | 'estimation';
  status?: string;
  description: string;
  photo?: File;
  partName?: string;
  partEstimatedArrival?: string; // Estimasi kedatangan part (part_order)
  estimatedDate?: string; // Estimasi tanggal selesai (estimation)
  completedDate?: string; // Tanggal selesai aktual (status Completed)
  cost?: number;
}

interface ProgressReportHistory {
  id: number;
  type: 'status' | 'photo' | 'part_order' | 'estimation';
  status?: string;
  description: string;
  photo_path?: string;
  part_name?: string;
  estimated_date?: string;
  part_estimated_arrival?: string;
  completed_date?: string;
  cost?: number;
  created_at: string;
  updated_at: string;
}

export const ProgressReport: React.FC<ProgressReportProps> = ({ 
  ticketId, 
  technicianId, 
  onReportSubmit 
}) => {
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportType, setReportType] = useState<'status' | 'photo' | 'part_order' | 'estimation'>('status');
  const [report, setReport] = useState<ProgressReport>({
    type: 'status',
    description: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [progressHistory, setProgressHistory] = useState<ProgressReportHistory[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [editingReport, setEditingReport] = useState<ProgressReportHistory | null>(null);

  // Fetch progress history
  useEffect(() => {
    fetchProgressHistory();
  }, [ticketId]);

  const fetchProgressHistory = async () => {
    try {
      const response = await fetch(`/api/v1/tickets/${ticketId}/progress-reports`);
      if (response.ok) {
        const data = await response.json();
        setProgressHistory(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching progress history:', error);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setReport(prev => ({ ...prev, photo: file }));
    }
  };

  const handleSubmitReport = async () => {
    setIsSubmitting(true);
    
    try {
      // Validasi cost sebelum submit
      if (report.cost && report.cost > 9999999999.99) {
        alert('Estimasi biaya terlalu besar! Maksimal Rp 9.999.999.999,99');
        setIsSubmitting(false);
        return;
      }

      const formData = new FormData();
      formData.append('ticket_id', ticketId.toString());
      formData.append('technician_id', technicianId);
      formData.append('type', report.type);
      formData.append('description', report.description);
      
      // Kirim field yang relevan
      formData.append('status', report.status || '');
      if (report.photo) formData.append('photo', report.photo);
      formData.append('part_name', report.partName || '');
      
      // 3 field tanggal terpisah
      formData.append('part_estimated_arrival', report.partEstimatedArrival || ''); // Kedatangan part
      formData.append('estimated_date', report.estimatedDate || ''); // Estimasi selesai  
      
      // completed_date hanya jika status Completed
      if (report.status === 'Completed') {
        formData.append('completed_date', report.completedDate || new Date().toISOString().split('T')[0]);
      }
      
      formData.append('cost', report.cost ? report.cost.toString() : '0');

      const response = await fetch(`/api/v1/tickets/${ticketId}/progress-reports`, {
        method: 'POST',
        body: formData
      });

      if (response.ok) {
        alert('Laporan progress berhasil dikirim!');
        setShowReportForm(false);
        setReport({ type: 'status', description: '' });
        fetchProgressHistory(); // Refresh history
        onReportSubmit();
      } else {
        const errorData = await response.text();
        console.error('API Error:', response.status, errorData);
        throw new Error(`Gagal mengirim laporan: ${response.status} - ${errorData}`);
      }
    } catch (error) {
      console.error('Error submitting report:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      alert(`Terjadi kesalahan saat mengirim laporan: ${errorMessage}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditReport = (reportToEdit: ProgressReportHistory) => {
    setEditingReport(reportToEdit);
    setReport({
      type: reportToEdit.type,
      description: reportToEdit.description,
      status: reportToEdit.status,
      partName: reportToEdit.part_name,
      partEstimatedArrival: reportToEdit.part_estimated_arrival,
      estimatedDate: reportToEdit.estimated_date,
      completedDate: reportToEdit.completed_date,
      cost: reportToEdit.cost
    });
    setReportType(reportToEdit.type);
    setShowReportForm(true);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'status': return <CheckCircle className="h-4 w-4" />;
      case 'photo': return <Camera className="h-4 w-4" />;
      case 'part_order': return <Package className="h-4 w-4" />;
      case 'estimation': return <Clock className="h-4 w-4" />;
      default: return <CheckCircle className="h-4 w-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'status': return 'bg-blue-100 text-blue-800';
      case 'photo': return 'bg-green-100 text-green-800';
      case 'part_order': return 'bg-orange-100 text-orange-800';
      case 'estimation': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (!showReportForm) {
    return (
      <div className="space-y-4">
        {/* Add New Report Button */}
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setShowReportForm(true)}
            className="px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <CheckCircle className="h-4 w-4" />
            Lapor Progress
          </button>
        </div>

        {/* Progress History */}
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Progress Timeline</h3>
          </div>
          
          <div className="p-4">
            {isLoadingHistory ? (
              <div className="text-center py-4">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-sm text-gray-500 mt-2">Loading progress history...</p>
              </div>
            ) : progressHistory.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Clock className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                <p>No progress reports yet</p>
                <p className="text-sm">Add your first progress update above</p>
              </div>
            ) : (
              <div className="space-y-4">
                {progressHistory.map((historyItem) => (
                  <div key={historyItem.id} className="flex gap-4 p-4 bg-gray-50 rounded-lg">
                    <div className={`flex-shrink-0 p-2 rounded-full ${getTypeColor(historyItem.type)}`}>
                      {getTypeIcon(historyItem.type)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-2">
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getTypeColor(historyItem.type)}`}>
                          {historyItem.type.replace('_', ' ').toUpperCase()}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500">
                            {new Date(historyItem.created_at).toLocaleString()}
                          </span>
                          <button
                            onClick={() => handleEditReport(historyItem)}
                            className="text-blue-600 hover:text-blue-800"
                            title="Edit report"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      
                      <p className="text-gray-900 mb-2">{historyItem.description}</p>
                      
                      {/* Additional Info Based on Type */}
                      <div className="text-sm text-gray-600 space-y-1">
                        {historyItem.status && (
                          <div className="flex items-center gap-2">
                            <CheckCircle className="h-3 w-3" />
                            <span>Status: {historyItem.status}</span>
                          </div>
                        )}
                        {historyItem.part_name && (
                          <div className="flex items-center gap-2">
                            <Package className="h-3 w-3" />
                            <span>Part: {historyItem.part_name}</span>
                          </div>
                        )}
                        {historyItem.part_estimated_arrival && (
                          <div className="flex items-center gap-2">
                            <Calendar className="h-3 w-3" />
                            <span>Estimasi Kedatangan Part: {new Date(historyItem.part_estimated_arrival).toLocaleDateString()}</span>
                          </div>
                        )}
                        {historyItem.estimated_date && (
                          <div className="flex items-center gap-2">
                            <Calendar className="h-3 w-3" />
                            <span>Estimasi Selesai: {new Date(historyItem.estimated_date).toLocaleDateString()}</span>
                          </div>
                        )}
                        {historyItem.completed_date && (
                          <div className="flex items-center gap-2">
                            <CheckCircle className="h-3 w-3" />
                            <span>Tanggal Selesai: {new Date(historyItem.completed_date).toLocaleDateString()}</span>
                          </div>
                        )}
                        {historyItem.cost && (
                          <div className="flex items-center gap-2">
                            <DollarSign className="h-3 w-3" />
                            <span>Cost: Rp {historyItem.cost.toLocaleString()}</span>
                          </div>
                        )}
                        {historyItem.photo_path && (
                          <div className="mt-2">
                            <img 
                              src={`/foto/${historyItem.photo_path}`} 
                              alt="Progress photo" 
                              className="w-32 h-24 object-cover rounded border"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg border border-gray-200 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Laporan Progress</h3>
        <button
          onClick={() => setShowReportForm(false)}
          className="text-gray-400 hover:text-gray-600"
        >
          ✕
        </button>
      </div>

      {/* Report Type Selection */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        <button
          onClick={() => setReportType('status')}
          className={`p-3 rounded-lg border-2 transition-colors flex flex-col items-center gap-2 ${
            reportType === 'status' 
              ? 'border-blue-500 bg-blue-50 text-blue-700' 
              : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <CheckCircle className="h-5 w-5" />
          <span className="text-sm font-medium">Perbarui Status</span>
        </button>

        <button
          onClick={() => setReportType('photo')}
          className={`p-3 rounded-lg border-2 transition-colors flex flex-col items-center gap-2 ${
            reportType === 'photo' 
              ? 'border-green-500 bg-green-50 text-green-700' 
              : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <Camera className="h-5 w-5" />
          <span className="text-sm font-medium">Bukti Foto</span>
        </button>

        <button
          onClick={() => setReportType('part_order')}
          className={`p-3 rounded-lg border-2 transition-colors flex flex-col items-center gap-2 ${
            reportType === 'part_order' 
              ? 'border-orange-500 bg-orange-50 text-orange-700' 
              : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <Package className="h-5 w-5" />
          <span className="text-sm font-medium">Pemesanan Barang</span>
        </button>

        <button
          onClick={() => setReportType('estimation')}
          className={`p-3 rounded-lg border-2 transition-colors flex flex-col items-center gap-2 ${
            reportType === 'estimation' 
              ? 'border-purple-500 bg-purple-50 text-purple-700' 
              : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <Clock className="h-5 w-5" />
          <span className="text-sm font-medium">Estimasi Selesai</span>
        </button>
      </div>

      {/* Form Fields Based on Type */}
      <div className="space-y-4">
        {reportType === 'status' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status Baru
            </label>
            <select
              value={report.status || ''}
              onChange={(e) => {
                const newStatus = e.target.value;
                setReport(prev => ({ 
                  ...prev, 
                  status: newStatus,
                  // Auto-fill tanggal selesai jika pilih Completed
                  completedDate: newStatus === 'Completed' 
                    ? new Date().toISOString().split('T')[0] 
                    : prev.completedDate
                }));
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Pilih Status</option>
              <option value="In_Progress">Sedang Dikerjakan</option>
              <option value="Completed">Selesai</option>
              <option value="Assigned">Butuh Bantuan</option>
            </select>
            
            {/* Input Tanggal Selesai - HANYA muncul saat pilih Completed */}
            {report.status === 'Completed' && (
              <div className="mt-3">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tanggal Selesai
                </label>
                <input
                  type="date"
                  value={report.completedDate || ''}
                  onChange={(e) => setReport(prev => ({ ...prev, completedDate: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">Otomatis terisi tanggal hari ini, bisa diubah jika perlu</p>
              </div>
            )}
          </div>
        )}

        {reportType === 'photo' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload Foto Bukti
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
              <div className="text-center">
                <Upload className="mx-auto h-12 w-12 text-gray-400" />
                <div className="mt-4">
                  <label className="cursor-pointer bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                    Pilih Foto
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                {report.photo && (
                  <p className="mt-2 text-sm text-gray-600">
                    File: {report.photo.name}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {reportType === 'part_order' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nama Part/Komponen
              </label>
              <input
                type="text"
                value={report.partName || ''}
                onChange={(e) => setReport(prev => ({ ...prev, partName: e.target.value }))}
                placeholder="Contoh: Motherboard ASUS B450M"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Estimasi Biaya (Rp)
              </label>
              <input
                type="number"
                value={report.cost || ''}
                onChange={(e) => {
                  const value = parseFloat(e.target.value);
                  // Validasi maksimal 9999999999.99 (sesuai decimal(12,2))
                  if (!isNaN(value) && value <= 9999999999.99) {
                    setReport(prev => ({ ...prev, cost: value }));
                  } else if (e.target.value === '') {
                    setReport(prev => ({ ...prev, cost: undefined }));
                  }
                }}
                placeholder="500000"
                max="9999999999.99"
                step="0.01"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-500 mt-1">
                Maksimal Rp 9.999.999.999,99
              </p>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Estimasi Kedatangan Part
              </label>
              <input
                type="date"
                value={report.partEstimatedArrival || ''}
                onChange={(e) => setReport(prev => ({ ...prev, partEstimatedArrival: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        )}

        {reportType === 'estimation' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Estimasi Tanggal Selesai
            </label>
            <input
              type="date"
              value={report.estimatedDate || ''}
              onChange={(e) => setReport(prev => ({ ...prev, estimatedDate: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        )}

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Keterangan
          </label>
          <textarea
            value={report.description}
            onChange={(e) => setReport(prev => ({ ...prev, description: e.target.value }))}
            rows={3}
            placeholder={
              reportType === 'status' ? 'Jelaskan progress yang sudah dicapai...' :
              reportType === 'photo' ? 'Jelaskan foto yang diupload...' :
              reportType === 'part_order' ? 'Jelaskan mengapa part ini dibutuhkan...' :
              'Jelaskan estimasi waktu dan alasannya...'
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Submit Button */}
      <div className="flex gap-3 pt-4">
        <button
          onClick={handleSubmitReport}
          disabled={isSubmitting || !report.description}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
        >
          {isSubmitting ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              Mengirim...
            </>
          ) : (
            'Kirim Laporan'
          )}
        </button>
        
        <button
          onClick={() => setShowReportForm(false)}
          className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Batal
        </button>
      </div>
    </div>
  );
};