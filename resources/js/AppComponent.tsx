import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, useLocation } from 'react-router-dom';
import Header from './components/layout/Header';
import { AppRouter } from './components/AppRouter';
import { User, Ticket } from './types';

// Komponen untuk menangani layout dan navigation
const AppLayout: React.FC<{ currentUser: User | null; onLogout: () => void; children: React.ReactNode }> = ({ currentUser, onLogout, children }) => {
  const location = useLocation();
  const isLandingPage = location.pathname === '/';
  
  return (
    <div className={`min-h-screen w-full flex flex-col ${isLandingPage ? 'bg-white' : 'bg-gray-50'}`}>
      {currentUser && !isLandingPage && (
        <Header 
          user={currentUser}
          onLogout={onLogout}
        />
      )}
      <main className={currentUser && !isLandingPage ? "container mx-auto px-4 py-6" : ""}>
        {children}
      </main>
    </div>
  );
};

function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [users, setUsers] = useState<User[]>([
    { id: '1', name: 'AKP Budi Santoso', nrp: '12345678', unit: 'Reskrim', role: 'user' },
    { id: '2', name: 'AKBP Siti Rahayu', nrp: '87654321', unit: 'TIK', role: 'admin' },
    { id: '3', name: 'Bripka Dwi', nrp: '11223344', unit: 'IT', role: 'technician' }
  ]);

  const addUser = (user: Omit<User, 'id'>) => {
    setUsers(prev => [
      { ...user, id: Date.now().toString() },
      ...prev
    ]);
  };

  const deleteUser = (id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
  };

  const editUser = (id: string, updates: Partial<User>) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, ...updates } : u));
  };

  useEffect(() => {
    const sampleTickets: Ticket[] = [
      {
        id: '1',
        title: 'Koneksi Internet Lambat di Ruang Reskrim',
        description: 'Koneksi internet sangat lambat sejak kemarin, mengganggu proses input data kasus',
        category: 'Network',
        priority: 'high',
        status: 'in_progress',
        submittedBy: 'AKP Budi Santoso',
        assignedTo: 'IT Support Team',
        createdAt: '2025-01-15T08:30:00Z',
        updatedAt: '2025-01-15T10:15:00Z',
        unit: 'Reskrim',
        contactInfo: '0812-3456-7890'
      },
      {
        id: '2',
        title: 'Printer Canon di Ruang Admin Rusak',
        description: 'Printer tidak bisa mencetak dokumen, indikator error menyala merah',
        category: 'Hardware',
        priority: 'medium',
        status: 'open',
        submittedBy: 'Brigadir Sari Dewi',
        createdAt: '2025-01-15T09:45:00Z',
        updatedAt: '2025-01-15T09:45:00Z',
        unit: 'Administrasi',
        contactInfo: '0813-9876-5432'
      }
    ];
    setTickets(sampleTickets);
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  const addTicket = (ticket: Omit<Ticket, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newTicket: Ticket = {
      ...ticket,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setTickets(prev => [newTicket, ...prev]);
  };

  const updateTicket = (ticketId: string, updates: Partial<Ticket>) => {
    setTickets(prev => prev.map(ticket => 
      ticket.id === ticketId 
        ? { ...ticket, ...updates, updatedAt: new Date().toISOString() }
        : ticket
    ));
  };

  return (
    <Router>
      <AppLayout currentUser={currentUser} onLogout={handleLogout}>
        <AppRouter
          currentUser={currentUser}
          tickets={tickets}
          users={users}
          onLogin={handleLogin}
          onLogout={handleLogout}
          addTicket={addTicket}
          updateTicket={updateTicket}
          addUser={addUser}
          deleteUser={deleteUser}
          editUser={editUser}
        />
      </AppLayout>
    </Router>
  );
}

export default App;
