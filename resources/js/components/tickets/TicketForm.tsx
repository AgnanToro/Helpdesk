import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Ticket } from '../../types';
import { ArrowLeft, Send, X, AlertCircle } from 'lucide-react';

interface TicketFormProps {
  user: User;
  onSubmit: (ticket: Omit<Ticket, 'id' | 'createdAt' | 'updatedAt'>) => void;
}

interface Category {
  kategori_id: number;
  nama_kategori: string;
  deskripsi: string;
}

export const TicketForm: React.FC<TicketFormProps> = ({ user, onSubmit }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    priority: 'medium' as 'low' | 'medium' | 'high' | 'urgent',
    contactInfo: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [supportImage, setSupportImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);

  // Fetch categories from API
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/v1/kategoris');
        const data = await response.json();
        if (data.success) {
          setCategories(data.data);
        }
      } catch (error) {
        console.error('Error fetching categories:', error);
        // Fallback ke data hardcoded jika API gagal
        setCategories([
          { kategori_id: 1, nama_kategori: 'Hardware', deskripsi: 'Masalah perangkat keras' },
          { kategori_id: 2, nama_kategori: 'Software', deskripsi: 'Masalah perangkat lunak' },
          { kategori_id: 3, nama_kategori: 'Network', deskripsi: 'Masalah jaringan' },
          { kategori_id: 4, nama_kategori: 'Email', deskripsi: 'Masalah email' },
          { kategori_id: 5, nama_kategori: 'Printer', deskripsi: 'Masalah printer' },
          { kategori_id: 6, nama_kategori: 'Server', deskripsi: 'Masalah server' },
          { kategori_id: 7, nama_kategori: 'Database', deskripsi: 'Masalah database' },
          { kategori_id: 8, nama_kategori: 'Security', deskripsi: 'Masalah keamanan' },
          { kategori_id: 9, nama_kategori: 'Other', deskripsi: 'Lainnya' }
        ]);
      } finally {
        setIsLoadingCategories(false);
      }
    };

    fetchCategories();
  }, []);

  const priorities = [
    { value: 'Low', label: 'Low - Tidak mengganggu pekerjaan', color: 'text-green-600' },
    { value: 'Medium', label: 'Medium - Sedikit mengganggu', color: 'text-yellow-600' },
    { value: 'High', label: 'High - Mengganggu pekerjaan', color: 'text-orange-600' },
    { value: 'Urgent', label: 'Urgent - Sangat mengganggu/darurat', color: 'text-red-600' }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check for image error before submitting
    if (imageError) {
      alert('Silakan perbaiki error pada foto sebelum mengirim.');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Cari kategori_id berdasarkan nama kategori yang dipilih
      const selectedCategory = categories.find(cat => cat.nama_kategori === formData.category);
      if (!selectedCategory) {
        alert('Kategori tidak valid');
        return;
      }

      // Buat FormData untuk mengirim file dan data
      const formDataToSend = new FormData();
      formDataToSend.append('user_id', user.id);
      formDataToSend.append('kategori_id', selectedCategory.kategori_id.toString());
      formDataToSend.append('judul', formData.title);
      formDataToSend.append('deskripsi', formData.description);
      formDataToSend.append('prioritas', formData.priority.toLowerCase());
      formDataToSend.append('kontak', formData.contactInfo);
      
      // Tambahkan foto jika ada
      if (supportImage) {
        formDataToSend.append('foto', supportImage);
      }

      // Get CSRF token
      const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
      
      const headers: HeadersInit = {
        'Accept': 'application/json',
      };
      
      if (csrfToken) {
        headers['X-CSRF-TOKEN'] = csrfToken;
      }
      
      const response = await fetch('/api/v1/aduans', {
        method: 'POST',
        headers: headers,
        body: formDataToSend
      });

      console.log('Response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Server error response:', errorText.substring(0, 500));
        
        try {
          const errorData = JSON.parse(errorText);
          if (errorData.errors && errorData.errors.foto) {
            // Specific error for photo
            setImageError(errorData.errors.foto[0]);
            throw new Error('Foto tidak valid. Silakan periksa ukuran dan format file.');
          } else {
            throw new Error(errorData.message || `Server error: ${response.status}`);
          }
        } catch (parseError) {
          throw new Error(`Server error: ${response.status} - ${response.statusText}`);
        }
      }

      const result = await response.json();
      
      if (result.success) {
        // Reset form
        setFormData({
          title: '',
          description: '',
          category: '',
          priority: 'medium',
          contactInfo: ''
        });
        setSupportImage(null);
        setImagePreview(null);
        setImageError(null);
        
        // Panggil onSubmit callback untuk update state parent component jika ada
        onSubmit({
          title: formData.title,
          description: formData.description,
          category: formData.category,
          priority: formData.priority,
          status: 'open',
          submittedBy: user.name,
          unit: user.unit,
          contactInfo: formData.contactInfo
        });
        
        // Custom message based on priority and auto-assignment status
        let successMessage = result.message || 'Aduan berhasil dikirim!';
        
        if (formData.priority.toLowerCase() === 'urgent') {
          if (result.data?.autoAssigned) {
            successMessage = ` TIKET URGENT BERHASIL DIBUAT!\n\nTiket Anda telah langsung ditugaskan ke teknisi: ${result.data.assignedTo}\n\nTiket akan segera ditangani tanpa menunggu validasi admin.`;
          } else {
            successMessage = ` TIKET URGENT BERHASIL DIBUAT!\n\n Saat ini tidak ada teknisi yang tersedia.\nTiket Anda sedang menunggu penanganan admin untuk segera ditindaklanjuti.`;
          }
        }
        
        alert(successMessage);
        navigate('/dashboard');
      } else {
        alert('Gagal mengirim aduan: ' + (result.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error submitting aduan:', error);
      alert('Terjadi kesalahan saat mengirim aduan');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setImageError(null); // Reset error
    
    if (file) {
      // Validate file size (30MB = 30 * 1024 * 1024 bytes)
      const maxSize = 30 * 1024 * 1024; // 30MB
      if (file.size > maxSize) {
        setImageError(`Ukuran file terlalu besar. Maksimal 30MB. File Anda: ${(file.size / (1024 * 1024)).toFixed(2)}MB`);
        setSupportImage(null);
        setImagePreview(null);
        e.target.value = ''; // Reset input
        return;
      }

      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/x-matroska'];
      if (!allowedTypes.includes(file.type)) {
        setImageError('Format file tidak didukung. Gunakan JPEG, PNG, MP4, MOV, AVI, atau MKV.');
        setSupportImage(null);
        setImagePreview(null);
        e.target.value = ''; // Reset input
        return;
      }

      setSupportImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setSupportImage(null);
      setImagePreview(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-bold mb-2">Submit Ticket Baru</h1>
              <p className="text-blue-100">
                Laporkan masalah atau request layanan TIK dengan detail yang lengkap
              </p>
            </div>
            <button
              onClick={() => navigate('/dashboard')}
              className="text-blue-200 hover:text-white transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {/* User Info Display */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="font-medium text-gray-900 mb-2">Informasi Pelapor</h3>
            <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-600">
              <div>Nama: <span className="font-medium text-gray-900">{user.name}</span></div>
              <div>NRP: <span className="font-medium text-gray-900">{user.nrp}</span></div>
              <div>Unit: <span className="font-medium text-gray-900">{user.unit}</span></div>
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Judul Masalah/Request *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Contoh: Komputer tidak bisa menyala"
              required
            />
          </div>

          {/* Category and Priority */}
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Kategori *
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
                disabled={isLoadingCategories}
              >
                <option value="">
                  {isLoadingCategories ? 'Memuat kategori...' : 'Pilih kategori'}
                </option>
                {categories.map(category => (
                  <option key={category.kategori_id} value={category.nama_kategori}>
                    {category.nama_kategori}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Prioritas *
              </label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value as any }))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                {priorities.map(priority => (
                  <option key={priority.value} value={priority.value}>
                    {priority.label}
                  </option>
                ))}
              </select>
              
              {/* Info box for Urgent priority */}
              {formData.priority === 'urgent' && (
                <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-red-800">
                      <p className="font-semibold mb-1">⚡ Tiket URGENT</p>
                      <p>Tiket dengan prioritas urgent akan <strong>langsung ditugaskan ke teknisi</strong> tanpa menunggu validasi admin untuk penanganan segera.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Deskripsi Detail *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={6}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Jelaskan masalah dengan detail, termasuk: Kapan masalah terjadi, Langkah-langkah yang sudah dicoba, Pesan error (jika ada), Dampak terhadap pekerjaan"
              required
            />
          </div>

          {/* Upload Bukti Pendukung */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Bukti Pendukung - Foto/Video (opsional)
            </label>
            
            {!imagePreview ? (
              <div className="relative">
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleImageChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  id="image-upload"
                />
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 hover:bg-blue-50 transition-colors duration-200">
                  <div className="flex flex-col items-center space-y-3">
                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                      <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">
                        <span className="font-medium text-blue-600 hover:text-blue-500">Klik untuk upload</span> atau drag & drop
                      </p>
                      <p className="text-xs text-gray-400 mt-1">PNG, JPG, MP4, MOV, AVI, MKV hingga 30MB</p>
                    </div>
                  </div>
                </div>
                
                {/* Error Message */}
                {imageError && (
                  <div className="mt-2 flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
                    <AlertCircle className="h-4 w-4 flex-shrink-0" />
                    <span>{imageError}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="relative inline-block">
                {supportImage?.type.startsWith('video/') ? (
                  <video 
                    src={imagePreview} 
                    controls
                    className="max-h-48 rounded-lg border shadow-md" 
                  />
                ) : (
                  <img 
                    src={imagePreview} 
                    alt="Preview" 
                    className="max-h-48 rounded-lg border shadow-md" 
                  />
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSupportImage(null);
                    setImagePreview(null);
                  }}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600 transition-colors duration-200"
                >
                  <X className="w-3 h-3" />
                </button>
                <div className="mt-2 text-sm text-gray-600 bg-green-50 border border-green-200 rounded-lg p-2">
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-green-800 font-medium">
                      {supportImage?.type.startsWith('video/') ? 'Video berhasil dipilih' : 'Foto berhasil dipilih'}
                    </span>
                  </div>
                  <p className="text-green-700 text-xs mt-1">Klik tanda X untuk menghapus</p>
                </div>
              </div>
            )}
          </div>

          {/* Contact Info */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Kontak yang Bisa Dihubungi *
            </label>
            <input
              type="text"
              value={formData.contactInfo}
              onChange={(e) => setFormData(prev => ({ ...prev, contactInfo: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Nomor HP/Telepon atau email"
              required
            />
          </div>

          {/* Important Notice */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div className="text-sm text-yellow-800">
                <p className="font-medium mb-1">Penting:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Pastikan informasi yang diberikan akurat dan lengkap</li>
                  <li>Untuk masalah urgent, hubungi juga helpdesk melalui telepon</li>
                  <li>Ticket akan diproses dalam 1x24 jam pada hari kerja</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end space-x-4 pt-6">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              disabled={isSubmitting}
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isLoadingCategories}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
            >
              <Send className="h-5 w-5" />
              <span>{isSubmitting ? 'Mengirim...' : 'Submit Ticket'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};