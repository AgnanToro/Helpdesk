import React, { useState } from 'react';
import { User } from '../../types';

interface AddUserModalProps {
  addUser: (user: Omit<User, 'id'>) => void;
  onClose?: () => void;
}

export function AddUserModal({ addUser, onClose }: AddUserModalProps) {
  const [form, setForm] = useState({ name: '', nrp: '', unit: '', role: 'user' as User['role'] });
  return (
    <form
      onSubmit={e => {
        e.preventDefault();
        if (form.name && form.nrp && form.unit) {
          addUser({
            ...form,
            email: `${form.nrp}@polda.com` // Generate email from NRP
          });
          setForm({ name: '', nrp: '', unit: '', role: 'user' });
          onClose && onClose();
        }
      }}
      className="flex flex-wrap gap-2 items-end bg-blue-50 p-4 rounded-lg mb-4"
    >
      <input name="name" type="text" placeholder="Nama" className="border px-3 py-2 rounded-lg" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
      <input name="nrp" type="text" placeholder="NRP" className="border px-3 py-2 rounded-lg" required value={form.nrp} onChange={e => setForm(f => ({ ...f, nrp: e.target.value }))} />
      <input name="unit" type="text" placeholder="Unit" className="border px-3 py-2 rounded-lg" required value={form.unit} onChange={e => setForm(f => ({ ...f, unit: e.target.value }))} />
      <select name="role" className="border px-3 py-2 rounded-lg" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value as User['role'] }))}>
        <option value="user">User</option>
        <option value="admin">Admin</option>
        <option value="technician">Technician</option>
      </select>
      <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">Tambah</button>
      {onClose && (
        <button type="button" onClick={onClose} className="ml-2 px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100">Batal</button>
      )}
    </form>
  );
}
