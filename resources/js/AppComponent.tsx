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
  const [users, setUsers] = useState<User[]>([]);

  // Fetch user's tickets when user logs in
  useEffect(() => {
    const fetchUserTickets = async () => {
      if (currentUser) {
        try {
          const token = localStorage.getItem('auth_token');
          if (currentUser.role === 'admin') {
            // Admin sees all tickets
            const response = await fetch('/api/v1/aduans');
            const data = await response.json();
            if (data.success) {
              setTickets(data.data);
            }
          } else if (currentUser.role === 'technician') {
            // Technician sees assigned tickets
            const response = await fetch(`/api/v1/technicians/${currentUser.id}/tickets`);
            const data = await response.json();
            if (data.success) {
              setTickets(data.data);
            }
          } else {
            // User sees only their tickets
            const response = await fetch(`/api/v1/aduans?user_id=${currentUser.id}`);
            const data = await response.json();
            console.log('User tickets data:', data);
            if (data.success) {
              setTickets(data.data);
            }
          }
        } catch (error) {
          console.error('Error fetching tickets:', error);
        }
      }
    };

    fetchUserTickets();
  }, [currentUser]);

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



  const handleLogin = (user: User) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  const addTicket = async (ticket: Omit<Ticket, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/v1/aduans', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(ticket)
      });
      
      if (response.ok) {
        // Refresh tickets after adding new one
        const fetchResponse = currentUser?.role === 'admin' 
          ? await fetch('/api/v1/aduans')
          : await fetch(`/api/v1/aduans?user_id=${currentUser?.id}`);
        
        const data = await fetchResponse.json();
        if (data.success) {
          setTickets(data.data);
        }
      }
    } catch (error) {
      console.error('Error adding ticket:', error);
    }
  };

  const updateTicket = async (ticketId: string, updates: Partial<Ticket>) => {
    try {
      const token = localStorage.getItem('auth_token');
      
      // If only status is being updated, use the status-specific endpoint
      if (Object.keys(updates).length === 1 && 'status' in updates) {
        // Convert frontend status to backend format
        const backendStatus = updates.status === 'closed' ? 'Closed' : 
                             updates.status === 'in_progress' ? 'In_Progress' :
                             updates.status === 'completed' ? 'Completed' :
                             updates.status === 'assigned' ? 'Assigned' :
                             updates.status === 'validated' ? 'Validated' :
                             updates.status === 'pending' ? 'Pending' :
                             updates.status === 'rejected' ? 'Rejected' :
                             updates.status === 'new' ? 'New' : updates.status;
                             
        const response = await fetch(`/api/v1/aduans/${ticketId}/status`, {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ status: backendStatus })
        });
        
        if (response.ok) {
          // Update local state only if API call succeeds
          setTickets(prev => prev.map(ticket => 
            ticket.id === ticketId 
              ? { ...ticket, ...updates, updatedAt: new Date().toISOString() }
              : ticket
          ));
        } else {
          console.error('Failed to update ticket status:', response.statusText);
        }
      } else {
        // For other updates, use the general update endpoint
        const response = await fetch(`/api/v1/aduans/${ticketId}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(updates)
        });
        
        if (response.ok) {
          // Update local state only if API call succeeds
          setTickets(prev => prev.map(ticket => 
            ticket.id === ticketId 
              ? { ...ticket, ...updates, updatedAt: new Date().toISOString() }
              : ticket
          ));
        } else {
          console.error('Failed to update ticket:', response.statusText);
        }
      }
    } catch (error) {
      console.error('Error updating ticket:', error);
    }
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
