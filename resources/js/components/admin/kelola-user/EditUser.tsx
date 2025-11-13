import React, { useState, useEffect } from 'react';
import { User } from '../../../types';
import { 
  ArrowLeft,
  Save,
  Home,
  ChevronRight,
  User as UserIcon
} from 'lucide-react';

interface EditUserProps {
  user: User;
  onBack: () => void;
  currentUser: User;
  onLogout: () => void;
}

interface UserFormData {
  name: string;
  email: string;
  nrp: string;
  unit: string;
  role: 'user' | 'admin' | 'technician' | 'pelapor';
  password: string;
  phone: string;
  specialistTeam: string;
}

interface Unit {
  unit_id: number;
  nama_unit: string;
}

interface SpecialistTeam {
  team_id: number;
  nama_team: string;
  deskripsi: string;
  color: string;
}

export const EditUser: React.FC<EditUserProps> = ({ user, onBack, currentUser, onLogout }) => {
  const [formData, setFormData] = useState<UserFormData>({
    name: user.name,
    email: user.email || '',
    nrp: user.nrp || '',
    unit: user.unit,
    role: user.role,
    password: '',
    phone: (user as any).no_telp || '',
    specialistTeam: (user as any).specialist_team_id ? (user as any).specialist_team_id.toString() : ''
  });
  const [formErrors, setFormErrors] = useState<Partial<UserFormData>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [units, setUnits] = useState<Unit[]>([]);
  const [isLoadingUnits, setIsLoadingUnits] = useState(true);
  const [specialistTeams, setSpecialistTeams] = useState<SpecialistTeam[]>([]);
  const [isLoadingSpecialistTeams, setIsLoadingSpecialistTeams] = useState(false);
  
  // Modal states
  const [showAddUnitModal, setShowAddUnitModal] = useState(false);
  const [showAddTeamModal, setShowAddTeamModal] = useState(false);
  const [newUnitData, setNewUnitData] = useState({
    nama_unit: '',
    deskripsi: ''
  });
  const [newTeamData, setNewTeamData] = useState({
    nama_team: '',
    deskripsi: '',
    color: '#3B82F6'
  });
  const [isSubmittingNewData, setIsSubmittingNewData] = useState(false);

  // Update form data when user prop changes
  useEffect(() => {
    setFormData({
      name: user.name,
      email: user.email || '',
      nrp: user.nrp || '',
      unit: user.unit,
      role: user.role,
      password: '',
      phone: (user as any).no_telp || '',
      specialistTeam: (user as any).specialist_team_id ? (user as any).specialist_team_id.toString() : ''
    });
  }, [user]);

  // Fetch units and specialist teams if role is technician
  useEffect(() => {
    fetchUnits();
  }, []);

  useEffect(() => {
    if (formData.role === 'technician') {
      fetchSpecialistTeams();
    }
  }, [formData.role]);

  const fetchUnits = async () => {
    try {
      const response = await fetch('/api/v1/units');
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setUnits(data.data);
        }
      }
    } catch (error) {
      console.error('Error fetching units:', error);
    } finally {
      setIsLoadingUnits(false);
    }
  };

  const fetchSpecialistTeams = async () => {
    setIsLoadingSpecialistTeams(true);
    try {
      const response = await fetch('/api/v1/specialist-teams');
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setSpecialistTeams(data.data);
        }
      }
    } catch (error) {
      console.error('Error fetching specialist teams:', error);
    } finally {
      setIsLoadingSpecialistTeams(false);
    }
  };

  const handleAddUnit = async () => {
    if (!newUnitData.nama_unit.trim()) return;
    
    setIsSubmittingNewData(true);
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/v1/units', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newUnitData)
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          await fetchUnits(); // Refresh units list
          setFormData(prev => ({ ...prev, unit: newUnitData.nama_unit.trim() }));
          setNewUnitData({ nama_unit: '', deskripsi: '' });
          setShowAddUnitModal(false);
          alert('Unit berhasil ditambahkan');
        }
      } else {
        alert('Gagal menambahkan unit');
      }
    } catch (error) {
      console.error('Error adding unit:', error);
      alert('Terjadi kesalahan saat menambahkan unit');
    } finally {
      setIsSubmittingNewData(false);
    }
  };

  const handleAddTeam = async () => {
    if (!newTeamData.nama_team.trim()) return;
    
    setIsSubmittingNewData(true);
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/v1/specialist-teams', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newTeamData)
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          await fetchSpecialistTeams(); // Refresh teams list
          setFormData(prev => ({ ...prev, specialistTeam: data.data.team_id.toString() }));
          setNewTeamData({ nama_team: '', deskripsi: '', color: '#3B82F6' });
          setShowAddTeamModal(false);
          alert('Tim spesialis berhasil ditambahkan');
        }
      } else {
        alert('Gagal menambahkan tim spesialis');
      }
    } catch (error) {
      console.error('Error adding team:', error);
      alert('Terjadi kesalahan saat menambahkan tim spesialis');
    } finally {
      setIsSubmittingNewData(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrors({});
    setIsSubmitting(true);

    try {
      const token = localStorage.getItem('auth_token');
      
      // Find unit_id from unit name
      const selectedUnit = units.find(unit => unit.nama_unit === formData.unit);
      
      const updateData: any = {
        nama_lengkap: formData.name,
        email: formData.email,
        nip_nrp: formData.nrp,
        unit_id: selectedUnit?.unit_id || 1,
        role: formData.role,
        max_concurrent_tickets: formData.role === 'technician' ? 10 : null,
        no_telp: formData.phone
      };

      // Add specialist team if role is technician
      if (formData.role === 'technician' && formData.specialistTeam) {
        updateData.specialist_team_id = parseInt(formData.specialistTeam);
      }

      // Only include password if provided
      if (formData.password.trim()) {
        updateData.password = formData.password;
      }

      const response = await fetch(`/api/v1/users/${user.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updateData)
      });

      const data = await response.json();

      if (response.ok && data.success) {
        alert('User berhasil diupdate');
        onBack();
      } else {
        if (data.errors) {
          setFormErrors(data.errors);
        } else {
          alert(data.message || 'Gagal mengupdate user');
        }
      }
    } catch (error) {
      console.error('Error updating user:', error);
      alert('Terjadi kesalahan saat mengupdate user');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation/Breadcrumb */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <nav className="flex items-center space-x-4">
            <Home className="h-5 w-5 text-gray-400" />
            <ChevronRight className="h-4 w-4 text-gray-400" />
            <button 
              onClick={onBack}
              className="text-blue-600 hover:text-blue-800"
            >
              Kelola Pengguna
            </button>
            <ChevronRight className="h-4 w-4 text-gray-400" />
            <span className="text-gray-600">Edit User</span>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
            >
              <ArrowLeft className="h-6 w-6" />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Edit User</h1>
              <p className="text-gray-600 mt-2">Update informasi user: {user.name}</p>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white rounded-lg shadow">
          <form onSubmit={handleSubmit} className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Masukkan nama lengkap"
                  required
                />
                {formErrors.name && (
                  <p className="text-red-500 text-sm mt-1">{formErrors.name}</p>
                )}
              </div>

              {/* NRP */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  NRP/NIP *
                </label>
                <input
                  type="text"
                  value={formData.nrp}
                  onChange={(e) => setFormData(prev => ({ ...prev, nrp: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Masukkan NRP/NIP"
                  required
                />
                {formErrors.nrp && (
                  <p className="text-red-500 text-sm mt-1">{formErrors.nrp}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Masukkan email"
                  required
                />
                {formErrors.email && (
                  <p className="text-red-500 text-sm mt-1">{formErrors.email}</p>
                )}
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nomor Telepon
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Masukkan nomor telepon"
                />
                {formErrors.phone && (
                  <p className="text-red-500 text-sm mt-1">{formErrors.phone}</p>
                )}
              </div>

              {/* Unit */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Unit/Bagian *
                </label>
                <div className="space-y-3">
                  <select
                    value={formData.unit}
                    onChange={(e) => {
                      if (e.target.value === '__ADD_NEW__') {
                        setShowAddUnitModal(true);
                      } else {
                        setFormData(prev => ({ ...prev, unit: e.target.value }));
                      }
                    }}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                    disabled={isLoadingUnits}
                  >
                    {units.map((unit) => (
                      <option key={unit.unit_id} value={unit.nama_unit}>
                        {unit.nama_unit}
                      </option>
                    ))}
                    <option value="__ADD_NEW__">+ Tambah Unit Baru</option>
                  </select>
                  
                  {/* Inline Add Unit Form */}
                  {showAddUnitModal && (
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <h4 className="text-sm font-medium text-gray-900 mb-3">Tambah Unit Baru</h4>
                      <div className="space-y-3">
                        <input
                          type="text"
                          value={newUnitData.nama_unit}
                          onChange={(e) => setNewUnitData(prev => ({ ...prev, nama_unit: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                          placeholder="Masukkan nama unit"
                          autoFocus
                        />
                        <textarea
                          value={newUnitData.deskripsi}
                          onChange={(e) => setNewUnitData(prev => ({ ...prev, deskripsi: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                          placeholder="Masukkan deskripsi unit (opsional)"
                          rows={2}
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setShowAddUnitModal(false);
                              setNewUnitData({ nama_unit: '', deskripsi: '' });
                            }}
                            className="px-3 py-2 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                            disabled={isSubmittingNewData}
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            onClick={handleAddUnit}
                            disabled={isSubmittingNewData || !newUnitData.nama_unit.trim()}
                            className="px-3 py-2 text-xs font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isSubmittingNewData ? 'Menyimpan...' : 'Simpan'}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                {formErrors.unit && (
                  <p className="text-red-500 text-sm mt-1">{formErrors.unit}</p>
                )}
              </div>

              {/* Role */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Role *
                </label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    role: e.target.value as any,
                    specialistTeam: e.target.value !== 'technician' ? '' : prev.specialistTeam
                  }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="pelapor">Pelapor</option>
                  <option value="technician">Technician</option>
                  <option value="admin">Admin</option>
                </select>
                {formErrors.role && (
                  <p className="text-red-500 text-sm mt-1">{formErrors.role}</p>
                )}
              </div>

              {/* Specialist Team - only show for technicians */}
              {formData.role === 'technician' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tim Spesialis
                  </label>
                  <div className="space-y-3">
                    <select
                      value={formData.specialistTeam}
                      onChange={(e) => {
                        if (e.target.value === '__ADD_NEW__') {
                          setShowAddTeamModal(true);
                        } else {
                          setFormData(prev => ({ ...prev, specialistTeam: e.target.value }));
                        }
                      }}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      disabled={isLoadingSpecialistTeams}
                    >
                      <option value="">Pilih Tim Spesialis</option>
                      {specialistTeams.map((team) => (
                        <option key={team.team_id} value={team.team_id.toString()}>
                          {team.nama_team}
                        </option>
                      ))}
                      <option value="__ADD_NEW__">+ Tambah Tim Spesialis Baru</option>
                    </select>
                    
                    {/* Inline Add Team Form */}
                    {showAddTeamModal && (
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <h4 className="text-sm font-medium text-gray-900 mb-3">Tambah Tim Spesialis Baru</h4>
                        <div className="space-y-3">
                          <input
                            type="text"
                            value={newTeamData.nama_team}
                            onChange={(e) => setNewTeamData(prev => ({ ...prev, nama_team: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                            placeholder="Masukkan nama tim"
                            autoFocus
                          />
                          <textarea
                            value={newTeamData.deskripsi}
                            onChange={(e) => setNewTeamData(prev => ({ ...prev, deskripsi: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                            placeholder="Masukkan deskripsi tim"
                            rows={2}
                          />
                          <div className="flex items-center gap-3">
                            <label className="text-sm font-medium text-gray-700">Warna:</label>
                            <input
                              type="color"
                              value={newTeamData.color}
                              onChange={(e) => setNewTeamData(prev => ({ ...prev, color: e.target.value }))}
                              className="w-16 h-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                          </div>
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setShowAddTeamModal(false);
                                setNewTeamData({ nama_team: '', deskripsi: '', color: '#3B82F6' });
                              }}
                              className="px-3 py-2 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                              disabled={isSubmittingNewData}
                            >
                              Batal
                            </button>
                            <button
                              type="button"
                              onClick={handleAddTeam}
                              disabled={isSubmittingNewData || !newTeamData.nama_team.trim()}
                              className="px-3 py-2 text-xs font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {isSubmittingNewData ? 'Menyimpan...' : 'Simpan'}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  {formErrors.specialistTeam && (
                    <p className="text-red-500 text-sm mt-1">{formErrors.specialistTeam}</p>
                  )}
                </div>
              )}

              {/* Password */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password (Kosongkan jika tidak ingin mengubah)
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Kosongkan jika tidak ingin mengubah password"
                />
                {formErrors.password && (
                  <p className="text-red-500 text-sm mt-1">{formErrors.password}</p>
                )}
              </div>
            </div>

            {/* Form Footer */}
            <div className="border-t border-gray-200 pt-6 mt-6">
              <div className="flex items-center justify-end gap-4">
                <button
                  type="button"
                  onClick={onBack}
                  className="px-6 py-3 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-3 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Mengupdate...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Update
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>


    </div>
  );
};