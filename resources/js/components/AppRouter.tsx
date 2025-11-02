import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';
import { LoginForm } from './auth/LoginForm';
import { Dashboard } from './dashboard/Dashboard';
import { TicketForm } from './tickets/TicketForm';
import { TicketList } from './tickets/TicketList';
import { AdminPanel } from './admin/AdminPanel';
import { AdminDispatcher } from './admin/AdminDispatcher';
import { TechnicianDashboard } from './technician/TechnicianDashboard';
import { AddUserSection } from './admin/AddUserSection';
import { UserList } from './admin/kelola-user/UserList';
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
          currentUser && currentUser.role !== 'admin' ? (
            <TicketForm 
              user={currentUser}
              onSubmit={addTicket}
            />
          ) : currentUser?.role === 'admin' ? (
            <Navigate to="/admin/dispatcher" replace />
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
              onLogout={onLogout}
            />
          ) : (
            <Navigate to="/login" replace />
          )
        } 
      />

      {/* Admin Dispatcher Route */}
      <Route 
        path="/dispatcher" 
        element={
          currentUser?.role === 'admin' ? (
            <AdminDispatcher user={currentUser} onLogout={onLogout} />
          ) : (
            <Navigate to="/dashboard" replace />
          )
        } 
      />

      {/* Technician Dashboard Route */}
      <Route 
        path="/technician" 
        element={
          currentUser?.role === 'technician' ? (
            <TechnicianDashboard user={currentUser} onLogout={onLogout} />
          ) : (
            <Navigate to="/dashboard" replace />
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
              currentUser={currentUser}
              onLogout={onLogout}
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
            <UserList 
              currentUser={currentUser}
              onLogout={onLogout}
            />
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