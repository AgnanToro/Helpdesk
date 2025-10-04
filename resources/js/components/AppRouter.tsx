import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';
import { LoginForm } from './auth/LoginForm';
import { Dashboard } from './dashboard/Dashboard';
import { TicketForm } from './tickets/TicketForm';
import { TicketList } from './tickets/TicketList';
import { AdminPanel } from './admin/AdminPanel';
import { AddUserSection } from './admin/AddUserSection';
import { User, Ticket } from '../types';

interface AppRouterProps {
  currentUser: User | null;
  tickets: Ticket[];
  users: User[];
  onLogin: (user: User) => void;
  onLogout: () => void;
  addTicket: (ticket: Omit<Ticket, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateTicket: (ticketId: string, updates: Partial<Ticket>) => void;
  addUser: (user: Omit<User, 'id'>) => void;
  deleteUser: (id: string) => void;
  editUser: (id: string, updates: Partial<User>) => void;
}

export const AppRouter: React.FC<AppRouterProps> = ({
  currentUser,
  tickets,
  users,
  onLogin,
  onLogout,
  addTicket,
  updateTicket,
  addUser,
  deleteUser,
  editUser
}) => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route 
        path="/login" 
        element={
          currentUser ? <Navigate to="/dashboard" replace /> : <LoginForm onLogin={onLogin} />
        } 
      />

      {/* Protected Routes */}
      <Route 
        path="/dashboard" 
        element={
          currentUser ? (
            <Dashboard 
              user={currentUser}
              tickets={tickets}
            />
          ) : (
            <Navigate to="/login" replace />
          )
        } 
      />

      <Route 
        path="/tickets/submit" 
        element={
          currentUser ? (
            <TicketForm 
              user={currentUser}
              onSubmit={addTicket}
            />
          ) : (
            <Navigate to="/login" replace />
          )
        } 
      />

      <Route 
        path="/tickets" 
        element={
          currentUser ? (
            <TicketList 
              tickets={currentUser.role === 'admin' ? tickets : tickets.filter(t => t.submittedBy === currentUser.name)}
              currentUser={currentUser}
              onUpdateTicket={updateTicket}
            />
          ) : (
            <Navigate to="/login" replace />
          )
        } 
      />

      <Route 
        path="/admin" 
        element={
          currentUser?.role === 'admin' ? (
            <AdminPanel 
              tickets={tickets}
              onUpdateTicket={updateTicket}
              users={users}
              onAddUser={addUser}
              onDeleteUser={deleteUser}
              onEditUser={editUser}
            />
          ) : (
            <Navigate to="/dashboard" replace />
          )
        } 
      />

      <Route 
        path="/admin/users" 
        element={
          currentUser?.role === 'admin' ? (
            <div className="max-w-3xl mx-auto mt-8">
              <div className="bg-white rounded-xl shadow-lg p-6 mb-8 flex items-center justify-between">
                <h2 className="text-xl font-bold">Kelola Pengguna</h2>
                <a
                  href="/admin/users/add"
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold"
                >
                  <span>Tambah Pengguna</span>
                </a>
              </div>
              <div className="bg-white rounded-xl shadow-lg p-0 overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="bg-blue-50">
                      <th className="px-4 py-3 text-left font-semibold text-gray-700">Nama</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700">NRP</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700">Unit</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700">Role</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(user => (
                      <tr key={user.id} className="even:bg-gray-50 hover:bg-blue-50 transition-colors">
                        <td className="px-4 py-3 font-medium text-gray-900">{user.name}</td>
                        <td className="px-4 py-3">{user.nrp}</td>
                        <td className="px-4 py-3">{user.unit}</td>
                        <td className="px-4 py-3 capitalize">
                          <span className="px-3 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800 border border-gray-200">{user.role}</span>
                        </td>
                        <td className="px-4 py-3">
                          <button onClick={() => deleteUser(user.id)} className="px-3 py-1 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 font-medium">Hapus</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <Navigate to="/dashboard" replace />
          )
        } 
      />

      <Route 
        path="/admin/users/add" 
        element={
          currentUser?.role === 'admin' ? (
            <div className="max-w-lg mx-auto mt-8 bg-white rounded-xl shadow-lg p-8">
              <h2 className="text-xl font-bold mb-4">Tambah Pengguna</h2>
              <AddUserSection addUser={addUser} />
              <a
                href="/admin/users"
                className="mt-4 inline-block px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100"
              >
                Kembali ke Daftar Pengguna
              </a>
            </div>
          ) : (
            <Navigate to="/dashboard" replace />
          )
        } 
      />

      {/* Catch all route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};