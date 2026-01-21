import React from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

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
  ticketContactInfo?: string;
  createdAt: string;
  photo_url?: string;
}

interface ProgressReportDetail {
  id: number;
  type: 'status' | 'photo' | 'part_order' | 'estimation';
  description: string;
  photo_path?: string;
  photo_url?: string;
  part_name?: string;
  estimated_date?: string;
  part_estimated_arrival?: string;
  completed_date?: string;
  cost?: number;
  technician_name?: string;
  technician_nrp?: string;
  created_at: string;
}

interface TicketPrintViewProps {
  ticketId: number;
  ticketInfo: TicketInfo | null;
  progressReports: ProgressReportDetail[];
}

// Function to generate and download PDF
export const generateTicketPDF = async (ticketId: string) => {
  const element = document.getElementById('print-content');
  if (!element) {
    console.error('Print content not found');
    alert('Konten PDF tidak ditemukan');
    return;
  }

  try {
    // Show the element temporarily and ensure it's ready
    element.style.display = 'block';
    element.style.position = 'absolute';
    element.style.left = '-9999px';
    element.style.top = '0';
    
    // Wait a bit for images to load
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Generate canvas from HTML
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      logging: false,
      backgroundColor: '#ffffff',
      windowWidth: element.scrollWidth,
      windowHeight: element.scrollHeight
    });

    // Hide the element again
    element.style.display = 'none';
    element.style.position = '';
    element.style.left = '';
    element.style.top = '';

    // Calculate PDF dimensions
    const imgWidth = 210; // A4 width in mm
    const pageHeight = 297; // A4 height in mm
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    
    // Create PDF
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgData = canvas.toDataURL('image/png');
    
    let heightLeft = imgHeight;
    let position = 0;
    
    // Add first page
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;
    
    // Add additional pages if needed
    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }
    
    // Download the PDF
    const date = new Date().toISOString().split('T')[0];
    const filename = `Laporan_Ticket_${ticketId}_${date}.pdf`;
    pdf.save(filename);
    
    console.log('PDF generated successfully:', filename);
    
  } catch (error) {
    console.error('Error generating PDF:', error);
    alert('Gagal membuat PDF: ' + (error instanceof Error ? error.message : 'Unknown error'));
    
    // Make sure element is hidden again
    element.style.display = 'none';
    element.style.position = '';
    element.style.left = '';
    element.style.top = '';
  }
};

export const TicketPrintView: React.FC<TicketPrintViewProps> = ({
  ticketId,
  ticketInfo,
  progressReports
}) => {
  const getTypeLabel = (type: string): string => {
    switch (type) {
      case 'status': return 'Status Update';
      case 'photo': return 'Bukti Foto';
      case 'part_order': return 'Permintaan Part';
      case 'estimation': return 'Estimasi';
      default: return 'Update';
    }
  };

  const getPriorityBadge = (priority: string) => {
    const styles = {
      'HIGH': 'bg-red-100 text-red-800 border-red-300',
      'MEDIUM': 'bg-yellow-100 text-yellow-800 border-yellow-300',
      'LOW': 'bg-green-100 text-green-800 border-green-300',
      'URGENT': 'bg-purple-100 text-purple-800 border-purple-300'
    };
    return styles[priority as keyof typeof styles] || 'bg-gray-100 text-gray-800 border-gray-300';
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      'BARU': 'bg-blue-100 text-blue-800 border-blue-300',
      'TERVERIFIKASI': 'bg-indigo-100 text-indigo-800 border-indigo-300',
      'DITUGASKAN': 'bg-purple-100 text-purple-800 border-purple-300',
      'DIKERJAKAN': 'bg-yellow-100 text-yellow-800 border-yellow-300',
      'MENUNGGU_VALIDASI_USER': 'bg-orange-100 text-orange-800 border-orange-300',
      'COMPLETED': 'bg-green-100 text-green-800 border-green-300',
      'REJECTED': 'bg-red-100 text-red-800 border-red-300'
    };
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800 border-gray-300';
  };

  if (!ticketInfo) return null;

  return (
    <div id="print-content" style={{ display: 'none' }}>
      <style>{`
        #print-content * {
          color: rgb(0, 0, 0) !important;
        }
        #print-content .bg-white { background-color: #ffffff !important; }
        #print-content .bg-blue-600 { background-color: #2563eb !important; }
        #print-content .bg-blue-50 { background-color: #eff6ff !important; }
        #print-content .bg-green-50 { background-color: #f0fdf4 !important; }
        #print-content .bg-green-600 { background-color: #16a34a !important; }
        #print-content .bg-gray-50 { background-color: #f9fafb !important; }
        #print-content .bg-gray-100 { background-color: #f3f4f6 !important; }
        #print-content .text-gray-900 { color: #111827 !important; }
        #print-content .text-gray-700 { color: #374151 !important; }
        #print-content .text-gray-600 { color: #4b5563 !important; }
        #print-content .text-gray-500 { color: #6b7280 !important; }
        #print-content .text-blue-600 { color: #2563eb !important; }
        #print-content .text-blue-700 { color: #1d4ed8 !important; }
        #print-content .text-blue-900 { color: #1e3a8a !important; }
        #print-content .text-green-700 { color: #15803d !important; }
        #print-content .text-green-900 { color: #14532d !important; }
        #print-content .border-gray-300 { border-color: #d1d5db !important; }
        #print-content .border-gray-400 { border-color: #9ca3af !important; }
        #print-content .border-blue-600 { border-color: #2563eb !important; }
        #print-content .border-green-600 { border-color: #16a34a !important; }
        
        /* Priority badges */
        #print-content .bg-red-100 { background-color: #fee2e2 !important; }
        #print-content .text-red-800 { color: #991b1b !important; }
        #print-content .border-red-300 { border-color: #fca5a5 !important; }
        #print-content .bg-yellow-100 { background-color: #fef3c7 !important; }
        #print-content .text-yellow-800 { color: #854d0e !important; }
        #print-content .border-yellow-300 { border-color: #fde047 !important; }
        #print-content .bg-green-100 { background-color: #dcfce7 !important; }
        #print-content .text-green-800 { color: #166534 !important; }
        #print-content .border-green-300 { border-color: #86efac !important; }
        #print-content .bg-purple-100 { background-color: #f3e8ff !important; }
        #print-content .text-purple-800 { color: #6b21a8 !important; }
        #print-content .border-purple-300 { border-color: #d8b4fe !important; }
        
        /* Status badges */
        #print-content .bg-blue-100 { background-color: #dbeafe !important; }
        #print-content .text-blue-800 { color: #1e40af !important; }
        #print-content .border-blue-300 { border-color: #93c5fd !important; }
        #print-content .bg-indigo-100 { background-color: #e0e7ff !important; }
        #print-content .text-indigo-800 { color: #3730a3 !important; }
        #print-content .border-indigo-300 { border-color: #a5b4fc !important; }
        #print-content .bg-orange-100 { background-color: #ffedd5 !important; }
        #print-content .text-orange-800 { color: #9a3412 !important; }
        #print-content .border-orange-300 { border-color: #fdba74 !important; }
        
        /* Prevent page breaks inside important elements */
        #print-content table,
        #print-content .border-2 {
          page-break-inside: avoid !important;
        }
      `}</style>
      <div className="p-8 bg-white max-w-[210mm]" style={{ fontFamily: 'Arial, sans-serif' }}>
        {/* Kop Surat / Header */}
        <div className="border-b-4 border-blue-600 pb-6 mb-8">
          <div className="flex items-start justify-between">
            {/* Logo & Identitas */}
            <div className="flex items-center gap-4">
              <img 
                src="/foto/polda.png" 
                alt="Logo Polda Jateng"
                crossOrigin="anonymous"
                style={{ width: '80px', height: '80px', objectFit: 'contain' }}
                onError={(e) => {
                  const target = e.currentTarget;
                  target.style.display = 'none';
                }}
              />
              <div>
                <h1 className="text-2xl font-bold text-gray-900 uppercase">KEPOLISIAN DAERAH JAWA TENGAH</h1>
                <h2 className="text-lg font-semibold text-blue-700">DIVISI TEKNOLOGI INFORMASI DAN KOMUNIKASI</h2>
                <p className="text-sm text-gray-600 mt-1">Jl. Pahlawan No.1, Semarang - Jawa Tengah</p>
                <p className="text-sm text-gray-600">Telp: (024) 123456 | Email: helpdesk@polda-jateng.go.id</p>
              </div>
            </div>
            
            {/* QR Code / Barcode placeholder */}
            <div className="text-right">
              <div className="border-2 border-gray-300 px-4 py-2 inline-block">
                <p className="text-xs text-gray-600">Nomor Tiket</p>
                <p className="text-2xl font-bold text-blue-600">#{String(ticketId).padStart(5, '0')}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Judul Dokumen */}
        <div className="text-center mb-8">
          <h3 className="text-2xl font-bold text-gray-900 uppercase mb-2">LAPORAN PROGRESS TEKNISI</h3>
          <p className="text-sm text-gray-600">
            Dicetak pada: {new Date().toLocaleDateString('id-ID', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })} WIB
          </p>
        </div>

        {/* Informasi Aduan */}
        <div className="mb-8 page-break-inside-avoid">
          <div className="bg-blue-50 border-l-4 border-blue-600 p-4 mb-4">
            <h3 className="text-lg font-bold text-blue-900 uppercase">I. INFORMASI ADUAN</h3>
          </div>
          
          <div className="mb-6">
            <table className="w-full">
              <tbody>
                <tr className="border-b">
                  <td className="py-3 px-4 bg-gray-50 font-semibold text-gray-700 w-1/4">Judul Aduan</td>
                  <td className="py-3 px-4 text-gray-900">{ticketInfo.title}</td>
                </tr>
                <tr className="border-b">
                  <td className="py-3 px-4 bg-gray-50 font-semibold text-gray-700 align-top">Deskripsi</td>
                  <td className="py-3 px-4 text-gray-900">{ticketInfo.description}</td>
                </tr>
                <tr className="border-b">
                  <td className="py-3 px-4 bg-gray-50 font-semibold text-gray-700">Pelapor</td>
                  <td className="py-3 px-4 text-gray-900">{ticketInfo.submittedBy}</td>
                </tr>
                <tr className="border-b">
                  <td className="py-3 px-4 bg-gray-50 font-semibold text-gray-700">Unit Kerja</td>
                  <td className="py-3 px-4 text-gray-900">{ticketInfo.unit}</td>
                </tr>
                <tr className="border-b">
                  <td className="py-3 px-4 bg-gray-50 font-semibold text-gray-700">Kontak</td>
                  <td className="py-3 px-4 text-gray-900">{ticketInfo.ticketContactInfo || ticketInfo.contactInfo}</td>
                </tr>
                <tr className="border-b">
                  <td className="py-3 px-4 bg-gray-50 font-semibold text-gray-700">Kategori</td>
                  <td className="py-3 px-4 text-gray-900">{ticketInfo.category}</td>
                </tr>
                <tr className="border-b">
                  <td className="py-3 px-4 bg-gray-50 font-semibold text-gray-700">Prioritas</td>
                  <td className="py-3 px-4">
                    <span className={`inline-block px-3 py-1 rounded text-sm font-medium border ${getPriorityBadge(ticketInfo.priority)}`}>
                      {ticketInfo.priority}
                    </span>
                  </td>
                </tr>
                <tr className="border-b">
                  <td className="py-3 px-4 bg-gray-50 font-semibold text-gray-700">Status</td>
                  <td className="py-3 px-4">
                    <span className={`inline-block px-3 py-1 rounded text-sm font-medium border ${getStatusBadge(ticketInfo.status)}`}>
                      {ticketInfo.status}
                    </span>
                  </td>
                </tr>
                <tr className="border-b">
                  <td className="py-3 px-4 bg-gray-50 font-semibold text-gray-700">Tanggal Dibuat</td>
                  <td className="py-3 px-4 text-gray-900">
                    {new Date(ticketInfo.createdAt).toLocaleDateString('id-ID', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })} WIB
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {ticketInfo.photo_url && (
            <div className="mt-4">
              <p className="text-sm font-semibold text-gray-700 mb-2">
                {ticketInfo.photo_url.match(/\.(mp4|mov|avi|mkv|webm|m4v)$/i) ? 'Bukti Video:' : 'Bukti Foto:'}
              </p>
              <div className="border-2 border-gray-300 p-2 inline-block">
                {ticketInfo.photo_url.match(/\.(mp4|mov|avi|mkv|webm|m4v)$/i) ? (
                  <div className="text-center p-8 bg-gray-100" style={{ width: '500px' }}>
                    <div className="mb-4">
                      <svg className="mx-auto h-24 w-24 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <p className="text-gray-700 font-semibold mb-2">📹 File Video Terlampir</p>
                    <p className="text-sm text-gray-600 break-all">{ticketInfo.photo_url}</p>
                    <p className="text-xs text-gray-500 mt-2 italic">*Video tidak dapat ditampilkan di PDF. Silakan akses melalui sistem untuk melihat video.</p>
                  </div>
                ) : (
                  <img 
                    src={ticketInfo.photo_url}
                    alt="Bukti foto aduan"
                    crossOrigin="anonymous"
                    style={{ maxWidth: '500px', maxHeight: '350px', width: 'auto', height: 'auto' }}
                  />
                )}
              </div>
            </div>
          )}
        </div>

        {/* Laporan Progress */}
        <div style={{ pageBreakBefore: 'always', marginTop: '20px' }}>
          <div className="bg-green-50 border-l-4 border-green-600 p-4 mb-4">
            <h3 className="text-lg font-bold text-green-900 uppercase">II. LAPORAN PROGRESS TEKNISI</h3>
          </div>

          {progressReports.length === 0 ? (
            <div className="border-2 border-gray-300 p-6 text-center">
              <p className="text-gray-500 italic">Belum ada laporan progress</p>
            </div>
          ) : (
            <div className="space-y-6">
              {progressReports.map((report, index) => (
                <div key={report.id} className="border-2 border-gray-300" style={{ pageBreakInside: 'avoid' }}>
                  {/* Header Progress */}
                  <div className="bg-gray-100 px-4 py-3 border-b-2 border-gray-300">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-gray-900">
                        Progress #{index + 1} - {getTypeLabel(report.type)}
                      </span>
                      <span className="text-sm text-gray-600">
                        {new Date(report.created_at).toLocaleDateString('id-ID', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })} WIB
                      </span>
                    </div>
                  </div>

                  {/* Body Progress */}
                  <div className="p-4">
                    <table className="w-full mb-4">
                      <tbody>
                        {report.technician_name && (
                          <tr className="border-b">
                            <td className="py-2 px-3 bg-gray-50 font-semibold text-gray-700 w-1/4">Teknisi</td>
                            <td className="py-2 px-3 text-gray-900">
                              {report.technician_name}
                              {report.technician_nrp && ` (NRP: ${report.technician_nrp})`}
                            </td>
                          </tr>
                        )}
                        <tr className="border-b">
                          <td className="py-2 px-3 bg-gray-50 font-semibold text-gray-700 align-top">Deskripsi</td>
                          <td className="py-2 px-3 text-gray-900">{report.description}</td>
                        </tr>
                        {report.part_name && (
                          <tr className="border-b">
                            <td className="py-2 px-3 bg-gray-50 font-semibold text-gray-700">Part Dibutuhkan</td>
                            <td className="py-2 px-3 text-gray-900">{report.part_name}</td>
                          </tr>
                        )}
                        {report.part_estimated_arrival && (
                          <tr className="border-b">
                            <td className="py-2 px-3 bg-gray-50 font-semibold text-gray-700">Estimasi Kedatangan Part</td>
                            <td className="py-2 px-3 text-gray-900">
                              {new Date(report.part_estimated_arrival).toLocaleDateString('id-ID', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                              })}
                            </td>
                          </tr>
                        )}
                        {report.estimated_date && (
                          <tr className="border-b">
                            <td className="py-2 px-3 bg-gray-50 font-semibold text-gray-700">Estimasi Tanggal Selesai</td>
                            <td className="py-2 px-3 text-gray-900">
                              {new Date(report.estimated_date).toLocaleDateString('id-ID', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                              })}
                            </td>
                          </tr>
                        )}
                        {report.completed_date && (
                          <tr className="border-b">
                            <td className="py-2 px-3 bg-gray-50 font-semibold text-gray-700">Tanggal Selesai</td>
                            <td className="py-2 px-3 text-gray-900">
                              {new Date(report.completed_date).toLocaleDateString('id-ID', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                              })}
                            </td>
                          </tr>
                        )}
                        {report.cost && (
                          <tr className="border-b">
                            <td className="py-2 px-3 bg-gray-50 font-semibold text-gray-700">Estimasi Biaya</td>
                            <td className="py-2 px-3 text-green-700 font-semibold">
                              Rp {report.cost.toLocaleString('id-ID')}
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>

                    {/* Foto/Video Bukti */}
                    {(report.photo_url || report.photo_path) && (() => {
                      const mediaUrl = report.photo_url || `/foto/${report.photo_path}`;
                      const isVideo = mediaUrl.match(/\.(mp4|mov|avi|mkv|webm|m4v)$/i);
                      
                      return (
                        <div className="mt-4">
                          <p className="text-sm font-semibold text-gray-700 mb-2">
                            {isVideo ? 'Bukti Video Progress:' : 'Bukti Foto Progress:'}
                          </p>
                          <div className="border-2 border-gray-300 p-2 inline-block">
                            {isVideo ? (
                              <div className="text-center p-6 bg-gray-100" style={{ width: '450px' }}>
                                <div className="mb-3">
                                  <svg className="mx-auto h-16 w-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                  </svg>
                                </div>
                                <p className="text-gray-700 font-semibold mb-2">📹 File Video Terlampir</p>
                                <p className="text-xs text-gray-600 break-all">{mediaUrl}</p>
                                <p className="text-xs text-gray-500 mt-2 italic">*Video tidak dapat ditampilkan di PDF</p>
                              </div>
                            ) : (
                              <img
                                src={mediaUrl}
                                alt={`Foto progress ${index + 1}`}
                                crossOrigin="anonymous"
                                style={{ maxWidth: '450px', maxHeight: '300px', width: 'auto', height: 'auto' }}
                              />
                            )}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-8 pt-6 border-t-2 border-gray-400">
          <div className="text-right">
            <p className="text-sm text-gray-600 mb-1">Dicetak pada:</p>
            <p className="text-sm font-medium text-gray-900">
              {new Date().toLocaleDateString('id-ID', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })} WIB
            </p>
          </div>
          <div className="mt-8 text-center">
            <p className="text-xs text-gray-500">
              Dokumen ini dicetak dari Sistem Helpdesk POLDA Jawa Tengah
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
