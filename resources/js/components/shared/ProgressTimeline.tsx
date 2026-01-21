import React, { useState, useEffect } from 'react';
import { Camera, Clock, Package, CheckCircle, Calendar, DollarSign, Eye, X } from 'lucide-react';

interface ProgressTimelineProps {
  ticketId: number;
  isReadOnly?: boolean; // For admin/user view
}

interface ProgressReportHistory {
  id: number;
  type: 'status' | 'photo' | 'part_order' | 'estimation';
  status?: string;
  description: string;
  photo_path?: string;
  part_name?: string;
  estimated_date?: string;
  cost?: number;
  created_at: string;
  updated_at: string;
}

export const ProgressTimeline: React.FC<ProgressTimelineProps> = ({ 
  ticketId, 
  isReadOnly = false 
}) => {
  const [progressHistory, setProgressHistory] = useState<ProgressReportHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<ProgressReportHistory | null>(null);

  useEffect(() => {
    fetchProgressHistory();
  }, [ticketId]);

  const fetchProgressHistory = async () => {
    try {
      const response = await fetch(`/api/v1/tickets/${ticketId}/progress-reports`);
      if (response.ok) {
        const data = await response.json();
        console.log('Raw API data:', data);
        
        // Remove duplicates by id and sort by created_at descending (newest first)
        const uniqueReports = data.data?.filter((report: ProgressReportHistory, index: number, self: ProgressReportHistory[]) => 
          index === self.findIndex(r => r.id === report.id)
        ).sort((a: ProgressReportHistory, b: ProgressReportHistory) => 
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        ) || [];
        
        console.log('Filtered unique reports:', uniqueReports);
        setProgressHistory(uniqueReports);
      }
    } catch (error) {
      console.error('Error fetching progress history:', error);
    } finally {
      setIsLoading(false);
    }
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

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'status': return 'Status Update';
      case 'photo': return 'Photo Evidence';
      case 'part_order': return 'Part Order';
      case 'estimation': return 'Time Estimation';
      default: return type;
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <div className="p-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">
          {isReadOnly ? 'Progress Updates' : 'Progress Timeline'}
        </h3>
        <p className="text-sm text-gray-500 mt-1">
          Track the progress of this ticket
        </p>
      </div>
      
      <div className="p-4">
        {isLoading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-sm text-gray-500 mt-2">Loading progress updates...</p>
          </div>
        ) : progressHistory.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <Clock className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <h4 className="text-lg font-medium text-gray-900 mb-2">No Progress Updates Yet</h4>
            {isReadOnly ? (
              <p>The technician hasn't provided any updates for this ticket.</p>
            ) : (
              <p>No progress reports have been submitted yet.</p>
            )}
          </div>
        ) : (
          <div className="flow-root">
            <ul className="-mb-8">
              {progressHistory.map((historyItem, index) => (
                <li key={historyItem.id}>
                  <div className="relative pb-8">
                    {index !== progressHistory.length - 1 && (
                      <span
                        className="absolute top-5 left-5 -ml-px h-full w-0.5 bg-gray-200"
                        aria-hidden="true"
                      />
                    )}
                    <div className="relative flex items-start space-x-3">
                      <div className={`relative px-1 ${getTypeColor(historyItem.type)} rounded-full flex h-8 w-8 items-center justify-center ring-8 ring-white`}>
                        {getTypeIcon(historyItem.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <div>
                            <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getTypeColor(historyItem.type)}`}>
                              {getTypeLabel(historyItem.type)}
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="text-sm text-gray-500">
                              {new Date(historyItem.created_at).toLocaleString('id-ID', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </div>
                            <button
                              onClick={() => setSelectedReport(historyItem)}
                              className="flex items-center gap-1 px-2 py-1 text-xs bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-md transition-colors"
                            >
                              <Eye className="h-3 w-3" />
                              Detail
                            </button>
                          </div>
                        </div>
                        
                        <div className="mt-2">
                          <p className="text-gray-700 text-sm">
                            {historyItem.description}
                          </p>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {historyItem.status && (
                              <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                                Status: {historyItem.status}
                              </span>
                            )}
                            {historyItem.part_name && (
                              <span className="px-2 py-1 bg-orange-100 text-orange-800 rounded-full text-xs font-medium">
                                Part: {historyItem.part_name}
                              </span>
                            )}
                            {historyItem.cost && (
                              <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                                Rp {historyItem.cost.toLocaleString('id-ID')}
                              </span>
                            )}
                            {historyItem.photo_path && (
                              <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs font-medium">
                                📷 Photo
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedReport && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Progress Report Detail
                </h3>
                <button
                  onClick={() => setSelectedReport(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center ${getTypeColor(selectedReport.type)}`}>
                    {getTypeIcon(selectedReport.type)}
                  </div>
                  <span className="font-medium text-gray-900">
                    {getTypeLabel(selectedReport.type)} Report
                  </span>
                  <span className="text-sm text-gray-500">
                    {new Date(selectedReport.created_at).toLocaleString('id-ID')}
                  </span>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Description</h4>
                  <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">
                    {selectedReport.description}
                  </p>
                </div>

                {selectedReport.status && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Status Update</h4>
                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                      {selectedReport.status}
                    </span>
                  </div>
                )}

                {selectedReport.part_name && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Part Required</h4>
                    <p className="text-gray-700">{selectedReport.part_name}</p>
                  </div>
                )}

                {selectedReport.estimated_date && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Estimated Completion</h4>
                    <p className="text-gray-700">
                      {new Date(selectedReport.estimated_date).toLocaleDateString('id-ID')}
                    </p>
                  </div>
                )}

                {selectedReport.cost && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Cost Estimate</h4>
                    <p className="text-gray-700 font-medium">
                      Rp {selectedReport.cost.toLocaleString('id-ID')}
                    </p>
                  </div>
                )}

                {selectedReport.photo_path && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Photo Evidence</h4>
                    <img 
                      src={`/foto/${selectedReport.photo_path}`} 
                      alt="Progress photo" 
                      className="w-full max-w-md h-64 object-contain rounded-lg border shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => window.open(`/foto/${selectedReport.photo_path}`, '_blank')}
                    />
                    <p className="text-xs text-gray-500 mt-1">Click to view full size</p>
                  </div>
                )}
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setSelectedReport(null)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};