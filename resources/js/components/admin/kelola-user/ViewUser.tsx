import React from 'react';
import { User } from '../../../types';
import { 
  ArrowLeft,
  Edit,
  Home,
  ChevronRight,
  User as UserIcon,
  Mail,
  Shield,
  Building,
  Hash,
  Phone,
  Users
} from 'lucide-react';

interface ViewUserProps {
  user: User;
  onBack: () => void;
  onEdit: (user: User) => void;
  currentUser: User;
  onLogout: () => void;
}

export const ViewUser: React.FC<ViewUserProps> = ({ user, onBack, onEdit, currentUser, onLogout }) => {
  const getRoleDisplay = (role: string) => {
    switch (role) {
      case 'admin':
        return 'Administrator';
      case 'technician':
        return 'Technician';
      case 'pelapor':
        return 'Pelapor';
      default:
        return role;
    }
  };

  const getRoleBadgeClass = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-red-100 text-red-800';
      case 'technician':
        return 'bg-blue-100 text-blue-800';
      case 'pelapor':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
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
            <span className="text-gray-600">Detail User</span>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={onBack}
                className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
              >
                <ArrowLeft className="h-6 w-6" />
              </button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Detail User</h1>
                <p className="text-gray-600 mt-2">Informasi lengkap user</p>
              </div>
            </div>
            <button
              onClick={() => onEdit(user)}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center gap-2"
            >
              <Edit className="h-4 w-4" />
              Edit User
            </button>
          </div>
        </div>

        {/* User Details */}
        <div className="bg-white rounded-lg shadow">
          {/* Header Section */}
          <div className="px-6 py-6 border-b border-gray-200">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                <UserIcon className="h-8 w-8 text-blue-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{user.name}</h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleBadgeClass(user.role)}`}>
                    <Shield className="h-3 w-3 mr-1" />
                    {getRoleDisplay(user.role)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Details Section */}
          <div className="px-6 py-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
                  Informasi Dasar
                </h3>
                
                <div className="flex items-center gap-3">
                  <UserIcon className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Nama Lengkap</p>
                    <p className="text-gray-900 font-medium">{user.name}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Hash className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">NRP/NIP</p>
                    <p className="text-gray-900 font-medium">{user.nrp || '-'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="text-gray-900 font-medium">{user.email || '-'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Nomor Telepon</p>
                    <p className="text-gray-900 font-medium">{(user as any).no_telp || '-'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Building className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Unit/Bagian</p>
                    <p className="text-gray-900 font-medium">{user.unit}</p>
                  </div>
                </div>

                {/* Specialist Team - only show for technicians */}
                {user.role === 'technician' && (
                  <div className="flex items-center gap-3">
                    <Users className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Tim Spesialis</p>
                      <p className="text-gray-900 font-medium">{(user as any).specialist_team_name || '-'}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* System Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
                  Informasi Sistem
                </h3>
                
                <div className="flex items-center gap-3">
                  <Shield className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Role</p>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleBadgeClass(user.role)}`}>
                      {getRoleDisplay(user.role)}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Hash className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-500">User ID</p>
                    <p className="text-gray-900 font-medium">#{user.id}</p>
                  </div>
                </div>

                {(user as any).created_at && (
                  <div className="flex items-start gap-3">
                    <UserIcon className="h-5 w-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500">Tanggal Dibuat</p>
                      <p className="text-gray-900 font-medium">{formatDate((user as any).created_at)}</p>
                    </div>
                  </div>
                )}

                {(user as any).updated_at && (user as any).updated_at !== (user as any).created_at && (
                  <div className="flex items-start gap-3">
                    <Edit className="h-5 w-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500">Terakhir Diupdate</p>
                      <p className="text-gray-900 font-medium">{formatDate((user as any).updated_at)}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Role Specific Information */}
            {user.role === 'technician' && (
              <div className="mt-8 pt-6 border-t border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Informasi Technician
                </h3>
                
                <div className="bg-blue-50 rounded-lg p-4">
                  <p className="text-sm text-blue-800">
                    <strong>Max Concurrent Tickets:</strong> {user.max_concurrent_tickets || 10} tiket
                  </p>
                  <p className="text-sm text-blue-600 mt-1">
                    Technician dapat menangani maksimal {user.max_concurrent_tickets || 10} tiket secara bersamaan.
                  </p>
                </div>
              </div>
            )}

            {user.role === 'admin' && (
              <div className="mt-8 pt-6 border-t border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Informasi Administrator
                </h3>
                <div className="bg-red-50 rounded-lg p-4">
                  <p className="text-sm text-red-800">
                    <strong>Hak Akses:</strong> Full Access
                  </p>
                  <p className="text-sm text-red-600 mt-1">
                    Administrator memiliki akses penuh ke semua fitur sistem.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Action Footer */}
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-lg">
            <div className="flex items-center justify-between">
              <button
                onClick={onBack}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                Kembali
              </button>
              <button
                onClick={() => onEdit(user)}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center gap-2"
              >
                <Edit className="h-4 w-4" />
                Edit User
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};