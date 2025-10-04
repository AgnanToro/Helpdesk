import React from 'react';
import { User } from '../types';
import { Home, FileText, List, Settings, Users, Shield } from 'lucide-react';

interface SidebarProps {
  user: User;
  currentView: string;
  onViewChange: (view: 'dashboard' | 'submit' | 'tickets' | 'admin' | 'kelola-user') => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ user, currentView, onViewChange }) => {
  const menuItems = [
    { key: 'dashboard', label: 'Dashboard', icon: Home },
    { key: 'submit', label: 'Submit Ticket', icon: FileText },
    { key: 'tickets', label: 'My Tickets', icon: List },
  ];

  if (user.role === 'admin') {
    menuItems.push(
      { key: 'admin', label: 'Admin Panel', icon: Settings },
      { key: 'kelola-user', label: 'Kelola Pengguna', icon: Users }
    );
  }

  return (
    <div className="w-64 bg-white shadow-lg h-full border-r border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <Shield className="h-8 w-8 text-blue-600" />
          <div>
            <h1 className="text-lg font-bold text-gray-900">Helpdesk TIK</h1>
            <p className="text-sm text-gray-500">Polda Jateng</p>
          </div>
        </div>
      </div>
      <nav className="p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.key}>
                <button
                  onClick={() => onViewChange(item.key as any)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors text-left ${
                    currentView === item.key
                      ? 'bg-blue-50 text-blue-700 border-r-4 border-blue-600'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
};