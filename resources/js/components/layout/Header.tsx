import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

interface User {
  name: string;
  nrp: string;
  unit: string;
  role: string;
}

interface HeaderProps {
  user: User;
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ user, onLogout }) => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const handleLogout = () => {
    onLogout();
    navigate('/');
  };
  return (
    <header className="bg-blue-900 text-white shadow-lg">
      <div className="container mx-auto px-4">
        {/* Bagian atas */}
        <div className="flex items-center justify-between py-4">
          {/* Logo + Judul */}
          <div className="flex items-center space-x-3">
            <div className="flex items-center">
              <div className="h-10 w-10 bg-white rounded-full flex items-center justify-center">
                <span className="text-blue-900 font-bold text-sm">POLDA</span>
              </div>
            </div>
            <div>
              <h1 className="text-xl font-bold">Helpdesk TIK Polda Jateng</h1>
              <p className="text-sm text-blue-200">Sistem Layanan Aduan Internal</p>
            </div>
          </div>

          {/* Info user + Logout */}
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="font-medium">{user.name}</p>
              <p className="text-sm text-blue-200">NRP: {user.nrp} | {user.unit}</p>
            </div>
            <button
              onClick={handleLogout}
              className="px-3 py-2 hover:bg-blue-800 rounded-lg transition-colors text-sm"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Navigasi */}
        <nav className="border-t border-blue-800">
          <div className="flex space-x-1 py-2 items-center">
            <Link
              to="/dashboard"
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                location.pathname === '/dashboard'
                  ? 'bg-blue-700 text-white'
                  : 'text-blue-200 hover:bg-blue-800 hover:text-white'
              }`}
            >
              <span className="text-xs font-medium">[Home]</span>
              <span>Dashboard</span>
            </Link>

            <Link
              to="/tickets/submit"
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                location.pathname === '/tickets/submit'
                  ? 'bg-blue-700 text-white'
                  : 'text-blue-200 hover:bg-blue-800 hover:text-white'
              }`}
            >
              <span className="text-xs font-medium">[New]</span>
              <span>Submit Ticket</span>
            </Link>

            <Link
              to="/tickets"
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                location.pathname === '/tickets'
                  ? 'bg-blue-700 text-white'
                  : 'text-blue-200 hover:bg-blue-800 hover:text-white'
              }`}
            >
              <span className="text-xs font-medium">[List]</span>
              <span>My Tickets</span>
            </Link>

            {user.role === 'admin' && (
              <>
                <Link
                  to="/admin"
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                    location.pathname === '/admin'
                      ? 'bg-blue-700 text-white'
                      : 'text-blue-200 hover:bg-blue-800 hover:text-white'
                  }`}
                >
                  <span className="text-xs font-medium">[Admin]</span>
                  <span>Admin Panel</span>
                </Link>

                <Link
                  to="/admin/users"
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                    location.pathname.startsWith('/admin/users')
                      ? 'bg-blue-700 text-white'
                      : 'text-blue-200 hover:bg-blue-800 hover:text-white'
                  }`}
                >
                  <span className="text-xs font-medium">[Users]</span>
                  <span>Kelola Pengguna</span>
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Header;
