import React, { useState } from 'react';
import { AddUserModal } from './AddUserModal';
import { User } from '../../types';

interface AddUserSectionProps {
  addUser: (user: Omit<User, 'id'>) => void;
}

export function AddUserSection({ addUser }: AddUserSectionProps) {
  const [showForm, setShowForm] = useState(false);
  return (
    <div className="mb-6">
      <button
        onClick={() => setShowForm(f => !f)}
        className="mb-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-semibold"
      >
        Tambahkan Pengguna
      </button>
      {showForm && <AddUserModal addUser={addUser} onClose={() => setShowForm(false)} />}
    </div>
  );
}
