import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Ticket } from '../../types';
import { ArrowLeft, Send, X, AlertCircle } from 'lucide-react';

interface TicketFormProps {
  user: User;
  onSubmit: (ticket: Omit<Ticket, 'id' | 'createdAt' | 'updatedAt'>) => void;
}

export const TicketForm: React.FC<TicketFormProps> = ({ user, onSubmit }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    priority: 'medium' as const,
    contactInfo: ''
  });
  const [supportImage, setSupportImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const categories = [
    'Hardware',
    'Software',
    'Network',
    'Email',
    'Printer',
    'Server',
    'Database',
    'Security',
    'Other'
  ];

  const priorities = [
    { value: 'low', label: 'Low - Tidak mengganggu pekerjaan', color: 'text-green-600' },
    { value: 'medium', label: 'Medium - Sedikit mengganggu', color: 'text-yellow-600' },
    { value: 'high', label: 'High - Mengganggu pekerjaan', color: 'text-orange-600' },
    { value: 'urgent', label: 'Urgent - Sangat mengganggu/darurat', color: 'text-red-600' }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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
    setSupportImage(null);
    setImagePreview(null);
    navigate('/dashboard');
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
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
              >
                <option value="">Pilih kategori</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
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
              placeholder="Jelaskan masalah dengan detail, termasuk:\n- Kapan masalah terjadi\n- Langkah-langkah yang sudah dicoba\n- Pesan error (jika ada)\n- Dampak terhadap pekerjaan"
              required
            />
          </div>

          {/* Upload Bukti Pendukung */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Bukti Pendukung (opsional, gambar)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="mb-2"
            />
            {imagePreview && (
              <div className="mt-2">
                <img src={imagePreview} alt="Preview" className="max-h-48 rounded-lg border" />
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
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
            >
              <Send className="h-5 w-5" />
              <span>Submit Ticket</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};