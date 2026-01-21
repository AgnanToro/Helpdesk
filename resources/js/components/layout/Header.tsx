import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, FileText, List, Settings, Users, UserCheck, Wrench, Menu, X, LogOut } from 'lucide-react';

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
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const handleLogout = () => {
    onLogout();
    navigate('/');
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="bg-blue-900 text-white shadow-lg">
      <div className="container mx-auto px-4">
        {/* Bagian atas */}
        <div className="flex items-center justify-between py-3 md:py-4">
          {/* Logo + Judul */}
          <div className="flex items-center space-x-2 md:space-x-3">
            <div className="flex items-center">
              <img src="/foto/polda.png" alt="Logo POLDA" className="h-8 w-8 md:h-10 md:w-10 object-contain" />
            </div>
            <div>
              <h1 className="text-base md:text-xl font-bold">Helpdesk TIK<span className="hidden sm:inline"> Polda Jateng</span></h1>
              <p className="text-xs md:text-sm text-blue-200 hidden md:block">Sistem Layanan Aduan Internal</p>
            </div>
          </div>

          {/* Desktop: Info user + Logout */}
          <div className="hidden lg:flex items-center space-x-4">
            <div className="text-right">
              <p className="font-medium text-sm">{user.name}</p>
              <p className="text-xs text-blue-200">
                {user.unit}
                <span className="mx-1">|</span>
                {user.role === 'admin' ? 'Admin' : user.role === 'technician' ? 'Teknisi' : 'User'}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-1 px-3 py-2 hover:bg-blue-800 rounded-lg transition-colors text-sm"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>

          {/* Mobile: Hamburger Menu Button */}
          <button
            onClick={toggleMobileMenu}
            className="lg:hidden p-2 hover:bg-blue-800 rounded-lg transition-colors"
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden lg:block border-t border-blue-800">
          <div className="flex space-x-1 py-2 items-center">
            <Link
              to="/dashboard"
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                location.pathname === '/dashboard'
                  ? 'bg-blue-700 text-white'
                  : 'text-blue-200 hover:bg-blue-800 hover:text-white'
              }`}
            >
              <Home className="h-4 w-4" />
              <span>Dashboard</span>
            </Link>

            {/* Admin Navigation */}
            {user.role === 'admin' && (
              <>

                <Link
                  to="/dispatcher"
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                    location.pathname === '/dispatcher'
                      ? 'bg-blue-700 text-white'
                      : 'text-blue-200 hover:bg-blue-800 hover:text-white'
                  }`}
                >
                  <UserCheck className="h-4 w-4" />
                  <span>Dispatcher</span>
                </Link>

                <Link
                  to="/tickets"
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                    location.pathname === '/tickets'
                      ? 'bg-blue-700 text-white'
                      : 'text-blue-200 hover:bg-blue-800 hover:text-white'
                  }`}
                >
                  <List className="h-4 w-4" />
                  <span>Tickets</span>
                </Link>

                <Link
                  to="/admin"
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                    location.pathname === '/admin'
                      ? 'bg-blue-700 text-white'
                      : 'text-blue-200 hover:bg-blue-800 hover:text-white'
                  }`}
                >
                  <Settings className="h-4 w-4" />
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
                  <Users className="h-4 w-4" />
                  <span>Kelola Pengguna</span>
                </Link>
              </>
            )}

            {/* Technician Navigation */}
            {user.role === 'technician' && (
              <Link
                to="/technician"
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                  location.pathname === '/technician'
                    ? 'bg-blue-700 text-white'
                    : 'text-blue-200 hover:bg-blue-800 hover:text-white'
                }`}
              >
                <Wrench className="h-4 w-4" />
                <span>My Assignments</span>
              </Link>
            )}

            {/* User Navigation */}
            {user.role === 'user' && (
              <>
                <Link
                  to="/tickets/submit"
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                    location.pathname === '/tickets/submit'
                      ? 'bg-blue-700 text-white'
                      : 'text-blue-200 hover:bg-blue-800 hover:text-white'
                  }`}
                >
                  <FileText className="h-4 w-4" />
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
                  <List className="h-4 w-4" />
                  <span>My Tickets</span>
                </Link>
              </>
            )}
          </div>
        </nav>

        {/* Mobile Navigation Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-blue-800 py-3 space-y-2">
            {/* Mobile User Info */}
            <div className="px-4 py-3 bg-blue-800 rounded-lg mb-3">
              <p className="font-medium text-sm">{user.name}</p>
              <p className="text-xs text-blue-200 mt-1">NRP: {user.nrp}</p>
              <p className="text-xs text-blue-200">{user.unit}</p>
              <p className="text-xs text-blue-300 mt-1">
                {user.role === 'admin' ? 'Administrator' : user.role === 'technician' ? 'Teknisi' : 'Pengguna'}
              </p>
            </div>

            {/* Mobile Navigation Links */}
            <Link
              to="/dashboard"
              onClick={closeMobileMenu}
              className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                location.pathname === '/dashboard'
                  ? 'bg-blue-700 text-white'
                  : 'text-blue-200 hover:bg-blue-800 hover:text-white'
              }`}
            >
              <Home className="h-5 w-5" />
              <span>Dashboard</span>
            </Link>

            {/* Admin Mobile Navigation */}
            {user.role === 'admin' && (
              <>
                <Link
                  to="/dispatcher"
                  onClick={closeMobileMenu}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                    location.pathname === '/dispatcher'
                      ? 'bg-blue-700 text-white'
                      : 'text-blue-200 hover:bg-blue-800 hover:text-white'
                  }`}
                >
                  <UserCheck className="h-5 w-5" />
                  <span>Dispatcher</span>
                </Link>

                <Link
                  to="/tickets"
                  onClick={closeMobileMenu}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                    location.pathname === '/tickets'
                      ? 'bg-blue-700 text-white'
                      : 'text-blue-200 hover:bg-blue-800 hover:text-white'
                  }`}
                >
                  <List className="h-5 w-5" />
                  <span>Tickets</span>
                </Link>

                <Link
                  to="/admin"
                  onClick={closeMobileMenu}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                    location.pathname === '/admin'
                      ? 'bg-blue-700 text-white'
                      : 'text-blue-200 hover:bg-blue-800 hover:text-white'
                  }`}
                >
                  <Settings className="h-5 w-5" />
                  <span>Admin Panel</span>
                </Link>

                <Link
                  to="/admin/users"
                  onClick={closeMobileMenu}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                    location.pathname.startsWith('/admin/users')
                      ? 'bg-blue-700 text-white'
                      : 'text-blue-200 hover:bg-blue-800 hover:text-white'
                  }`}
                >
                  <Users className="h-5 w-5" />
                  <span>Kelola Pengguna</span>
                </Link>
              </>
            )}

            {/* Technician Mobile Navigation */}
            {user.role === 'technician' && (
              <Link
                to="/technician"
                onClick={closeMobileMenu}
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  location.pathname === '/technician'
                    ? 'bg-blue-700 text-white'
                    : 'text-blue-200 hover:bg-blue-800 hover:text-white'
                }`}
              >
                <Wrench className="h-5 w-5" />
                <span>My Assignments</span>
              </Link>
            )}

            {/* User Mobile Navigation */}
            {user.role === 'user' && (
              <>
                <Link
                  to="/tickets/submit"
                  onClick={closeMobileMenu}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                    location.pathname === '/tickets/submit'
                      ? 'bg-blue-700 text-white'
                      : 'text-blue-200 hover:bg-blue-800 hover:text-white'
                  }`}
                >
                  <FileText className="h-5 w-5" />
                  <span>Submit Ticket</span>
                </Link>

                <Link
                  to="/tickets"
                  onClick={closeMobileMenu}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                    location.pathname === '/tickets'
                      ? 'bg-blue-700 text-white'
                      : 'text-blue-200 hover:bg-blue-800 hover:text-white'
                  }`}
                >
                  <List className="h-5 w-5" />
                  <span>My Tickets</span>
                </Link>
              </>
            )}

            {/* Mobile Logout Button */}
            <button
              onClick={() => {
                closeMobileMenu();
                handleLogout();
              }}
              className="flex items-center space-x-3 px-4 py-3 w-full text-left hover:bg-red-600 rounded-lg transition-colors text-blue-200 hover:text-white"
            >
              <LogOut className="h-5 w-5" />
              <span>Logout</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
