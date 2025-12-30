import React, { useState, useEffect } from 'react';
import { User } from '../../types';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  Search,
  Filter,
  X,
  Save,
  UserPlus,
  Users,
  Home,
  ChevronRight
} from 'lucide-react';

interface UserManagementProps {
  currentUser: User;
  onLogout: () => void;
}

interface UserFormData {
  name: string;
  email: string;
  nrp: string;
  unit: string;
  role: 'user' | 'admin' | 'technician' |'pelapor';
  password?: string;
}

export const UserManagement: React.FC<UserManagementProps> = ({ currentUser, onLogout }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState<string>('all');
  
  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view'>('create');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  
  // Form states
  const [formData, setFormData] = useState<UserFormData>({
    name: '',
    email: '',
    nrp: '',
    unit: '',
    role: 'user',
    password: ''
  });
  const [formErrors, setFormErrors] = useState<Partial<UserFormData>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch users
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/v1/users', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setUsers(data.data);
        }
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Create user
  const handleCreateUser = async () => {
    setIsSubmitting(true);
    setFormErrors({});

    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/v1/users', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok) {
        setUsers(prev => [data.data, ...prev]);
        setShowModal(false);
        resetForm();
        alert('User berhasil dibuat');
      } else {
        if (data.errors) {
          setFormErrors(data.errors);
        } else {
          alert(data.message || 'Gagal membuat user');
        }
      }
    } catch (error) {
      console.error('Error creating user:', error);
      alert('Terjadi kesalahan saat membuat user');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Update user
  const handleUpdateUser = async () => {
    if (!selectedUser) return;

    setIsSubmitting(true);
    setFormErrors({});

    try {
      const token = localStorage.getItem('auth_token');
      const updateData = { ...formData };
      
      // Remove password if empty (don't update password)
      if (!updateData.password || updateData.password.trim() === '') {
        delete updateData.password;
      }

      const response = await fetch(`/api/v1/users/${selectedUser.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updateData)
      });

      const data = await response.json();

      if (response.ok) {
        setUsers(prev => prev.map(user => 
          user.id === selectedUser.id ? data.data : user
        ));
        setShowModal(false);
        resetForm();
        alert('User berhasil diupdate');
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

  // Delete user
  const handleDeleteUser = async (user: User) => {
    if (user.id === currentUser.id) {
      alert('Anda tidak bisa menghapus akun sendiri');
      return;
    }

    if (!confirm(`Apakah Anda yakin ingin menghapus user "${user.name}"?`)) {
      return;
    }

    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/v1/users/${user.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        setUsers(prev => prev.filter(u => u.id !== user.id));
        alert('User berhasil dihapus');
      } else {
        const data = await response.json();
        alert(data.message || 'Gagal menghapus user');
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('Terjadi kesalahan saat menghapus user');
    }
  };

  // Modal handlers
  const openCreateModal = () => {
    console.log('openCreateModal called');
    setModalMode('create');
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (user: User) => {
    console.log('openEditModal called for user:', user.name);
    setModalMode('edit');
    setSelectedUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      nrp: user.nrp || '',
      unit: user.unit,
      role: user.role,
      password: ''
    });
    setShowModal(true);
  };

  const openViewModal = (user: User) => {
    console.log('openViewModal called for user:', user.name);
    setModalMode('view');
    setSelectedUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      nrp: user.nrp || '',
      unit: user.unit,
      role: user.role,
      password: ''
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      nrp: '',
      unit: '',
      role: 'user',
      password: ''
    });
    setFormErrors({});
    setSelectedUser(null);
  };

  const closeModal = () => {
    setShowModal(false);
    resetForm();
  };

  // Handle form submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (modalMode === 'create') {
      handleCreateUser();
    } else if (modalMode === 'edit') {
      handleUpdateUser();
    }
  };

  // Filter users
  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.unit.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'all' || user.role === filterRole;
    return matchesSearch && matchesRole;
  });

  // Get role color
  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'text-red-600 bg-red-50 border-red-200';
      case 'technician': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'user': return 'text-green-600 bg-green-50 border-green-200';
      case 'pelapor': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'admin': return 'Admin';
      case 'technician': return 'Technician';
      case 'user': return 'User';
      case 'pelapor': return 'Pelapor';
      default: return role;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation/Breadcrumb */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <nav className="flex items-center space-x-4">
            <Home className="h-5 w-5 text-gray-400" />
            <ChevronRight className="h-4 w-4 text-gray-400" />
            <span className="text-gray-600">User Management</span>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Kelola Pengguna</h1>
              <p className="text-gray-600 mt-2">Kelola semua pengguna sistem</p>
            </div>
            <button
              onClick={(e) => {
                e.preventDefault();
                console.log('Tambah User button clicked');
                openCreateModal();
              }}
              className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
            >
              <UserPlus className="h-5 w-5" />
              <span>Tambah User</span>
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <Users className="h-6 w-6 sm:h-8 sm:w-8 text-gray-600" />
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600">Total Users</p>
                <p className="text-xl sm:text-2xl font-bold text-gray-900">{users.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="h-6 w-6 sm:h-8 sm:w-8 bg-red-100 rounded-full flex items-center justify-center">
                <div className="h-3 w-3 sm:h-4 sm:w-4 bg-red-600 rounded-full"></div>
              </div>
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600">Admin</p>
                <p className="text-xl sm:text-2xl font-bold text-gray-900">
                  {users.filter(u => u.role === 'admin').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="h-6 w-6 sm:h-8 sm:w-8 bg-blue-100 rounded-full flex items-center justify-center">
                <div className="h-3 w-3 sm:h-4 sm:w-4 bg-blue-600 rounded-full"></div>
              </div>
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600">Technician</p>
                <p className="text-xl sm:text-2xl font-bold text-gray-900">
                  {users.filter(u => u.role === 'technician').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="h-6 w-6 sm:h-8 sm:w-8 bg-green-100 rounded-full flex items-center justify-center">
                <div className="h-3 w-3 sm:h-4 sm:w-4 bg-green-600 rounded-full"></div>
              </div>
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600">Pelapor</p>
                <p className="text-xl sm:text-2xl font-bold text-gray-900">
                  {users.filter(u => u.role === 'pelapor').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow mb-6 p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <input
                  type="text"
                  placeholder="Cari user berdasarkan nama, email, atau unit..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">Semua Role</option>
              <option value="admin">Admin</option>
              <option value="technician">Technician</option>
              <option value="pelapor">Pelapor</option>
            </select>
          </div>
        </div>

        {/* Users Table - Desktop & Mobile Responsive */}
        <div className="bg-white rounded-lg shadow">
          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Unit
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                            <span className="text-sm font-medium text-gray-700">
                              {user.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{user.name}</div>
                          <div className="text-sm text-gray-500">ID: {user.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 max-w-xs truncate" title={user.email}>
                        {user.email}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{user.unit}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getRoleColor(user.role)}`}>
                        {getRoleLabel(user.role)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            console.log('View button clicked for:', user.name);
                            openViewModal(user);
                          }}
                          className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50"
                          title="Lihat detail"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            console.log('Edit button clicked for:', user.name);
                            openEditModal(user);
                          }}
                          className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-50"
                          title="Edit user"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        {user.id !== currentUser.id && (
                          <button
                            onClick={() => handleDeleteUser(user)}
                            className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50"
                            title="Hapus user"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden divide-y divide-gray-200">
            {filteredUsers.map((user) => (
              <div key={user.id} className="p-4 hover:bg-gray-50">
                <div className="flex items-start gap-3 mb-3">
                  <div className="flex-shrink-0 h-12 w-12">
                    <div className="h-12 w-12 rounded-full bg-gray-300 flex items-center justify-center">
                      <span className="text-lg font-medium text-gray-700">
                        {user.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h3 className="text-base font-semibold text-gray-900 break-words">
                        {user.name}
                      </h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border whitespace-nowrap ${getRoleColor(user.role)}`}>
                        {getRoleLabel(user.role)}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mb-1">ID: {user.id}</p>
                  </div>
                </div>

                <div className="space-y-2 mb-3">
                  <div className="flex items-start gap-2">
                    <span className="text-xs font-medium text-gray-500 w-16 flex-shrink-0">EMAIL</span>
                    <span className="text-sm text-gray-900 break-all flex-1" title={user.email}>
                      {user.email}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-xs font-medium text-gray-500 w-16 flex-shrink-0">UNIT</span>
                    <span className="text-sm text-gray-900 break-words flex-1">
                      {user.unit}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      openViewModal(user);
                    }}
                    className="flex-1 px-3 py-2 text-sm bg-blue-50 text-blue-600 rounded hover:bg-blue-100 transition-colors flex items-center justify-center gap-2"
                  >
                    <Eye className="h-4 w-4" />
                    <span>Detail</span>
                  </button>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      openEditModal(user);
                    }}
                    className="flex-1 px-3 py-2 text-sm bg-green-50 text-green-600 rounded hover:bg-green-100 transition-colors flex items-center justify-center gap-2"
                  >
                    <Edit className="h-4 w-4" />
                    <span>Edit</span>
                  </button>
                  {user.id !== currentUser.id && (
                    <button
                      onClick={() => handleDeleteUser(user)}
                      className="px-3 py-2 text-sm bg-red-50 text-red-600 rounded hover:bg-red-100 transition-colors"
                      title="Hapus"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {filteredUsers.length === 0 && (
            <div className="text-center py-8">
              <Users className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p className="text-gray-500">Tidak ada user yang ditemukan</p>
            </div>
          )}
        </div>
      </div>

      {/* User Form */}
      {showModal && (
        <div className="mb-8">
              {/* Modal Header */}
              <div className="bg-white rounded-lg shadow mb-6">
                <div className="flex items-center justify-between p-6 border-b border-gray-200">
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                      {modalMode === 'create' && 'Tambah User Baru'}
                      {modalMode === 'edit' && 'Edit User'}
                      {modalMode === 'view' && 'Detail User'}
                    </h1>
                    <p className="text-gray-600 mt-1">
                      {modalMode === 'create' && 'Lengkapi form untuk membuat user baru'}
                      {modalMode === 'edit' && 'Update informasi user'}
                      {modalMode === 'view' && 'Informasi lengkap user'}
                    </p>
                  </div>
                  <button
                    onClick={closeModal}
                    className="text-gray-400 hover:text-gray-600 p-2 rounded-lg hover:bg-gray-100"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
              </div>

              {/* Modal Body */}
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
                        disabled={modalMode === 'view'}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-600"
                        placeholder="Masukkan nama lengkap"
                        required={modalMode !== 'view'}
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
                        disabled={modalMode === 'view'}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-600"
                        placeholder="Masukkan NRP/NIP"
                        required={modalMode !== 'view'}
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
                        disabled={modalMode === 'view'}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-600"
                        placeholder="Masukkan email"
                        required={modalMode !== 'view'}
                      />
                      {formErrors.email && (
                        <p className="text-red-500 text-sm mt-1">{formErrors.email}</p>
                      )}
                    </div>

                    {/* Unit */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Unit/Bagian *
                      </label>
                      <input
                        type="text"
                        value={formData.unit}
                        onChange={(e) => setFormData(prev => ({ ...prev, unit: e.target.value }))}
                        disabled={modalMode === 'view'}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-600"
                        placeholder="Masukkan unit/bagian"
                        required={modalMode !== 'view'}
                      />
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
                        onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value as any }))}
                        disabled={modalMode === 'view'}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-600"
                        required={modalMode !== 'view'}
                      >
                        <option value="">Pilih Role</option>
                        <option value="pelapor">Pelapor</option>
                        <option value="technician">Technician</option>
                        <option value="admin">Admin</option>
                      </select>
                      {formErrors.role && (
                        <p className="text-red-500 text-sm mt-1">{formErrors.role}</p>
                      )}
                    </div>
                  </div>

                  {/* Password */}
                  {modalMode !== 'view' && (
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Password {modalMode === 'edit' && '(Kosongkan jika tidak ingin mengubah)'}
                      </label>
                      <input
                        type="password"
                        value={formData.password}
                        onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder={modalMode === 'create' ? 'Masukkan password' : 'Kosongkan jika tidak ingin mengubah'}
                        required={modalMode === 'create'}
                      />
                      {formErrors.password && (
                        <p className="text-red-500 text-sm mt-1">{formErrors.password}</p>
                      )}
                    </div>
                  )}

                  {/* Modal Footer */}
                  <div className="md:col-span-2 border-t border-gray-200 pt-6 mt-6">
                    <div className="flex items-center justify-end gap-4">
                      <button
                        type="button"
                        onClick={closeModal}
                        className="px-6 py-3 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500"
                      >
                        {modalMode === 'view' ? 'Tutup' : 'Batal'}
                      </button>
                      {modalMode !== 'view' && (
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="px-6 py-3 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                          {isSubmitting ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                              Processing...
                            </>
                          ) : (
                            <>
                              <Save className="h-4 w-4" />
                              {modalMode === 'create' ? 'Simpan' : 'Update'}
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </form>
              </div>
        </div>
      )}
    </div>
  );
};