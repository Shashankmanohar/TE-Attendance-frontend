import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Plus, Edit2, Trash2, X, MapPin } from 'lucide-react';

const Branches: React.FC = () => {
  const { branches, apiRequest, fetchBranches } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');

  const handleOpenCreateModal = () => {
    setEditingId(null);
    setName('');
    setAddress('');
    setShowModal(true);
  };

  const handleOpenEditModal = (branch: any) => {
    setEditingId(branch._id);
    setName(branch.name);
    setAddress(branch.address);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !address) return;

    try {
      let res;
      if (editingId) {
        res = await apiRequest(`/branches/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify({ name, address })
        });
      } else {
        res = await apiRequest('/branches', {
          method: 'POST',
          body: JSON.stringify({ name, address })
        });
      }

      if (res.success) {
        setShowModal(false);
        fetchBranches();
      }
    } catch (error: any) {
      alert(error.message || 'Saving branch failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this branch? All batches and student accounts tied to this branch will be affected.')) return;

    try {
      const res = await apiRequest(`/branches/${id}`, { method: 'DELETE' });
      if (res.success) {
        fetchBranches();
      }
    } catch (error: any) {
      alert(error.message);
    }
  };

  return (
    <div className="space-y-8 p-1">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight dark:text-white">Multi-Branch Management</h2>
          <p className="text-slate-400 text-sm">Register new coaching hubs and oversee localized settings.</p>
        </div>
        <button onClick={handleOpenCreateModal} className="btn-primary">
          <Plus size={18} />
          <span>Add New Branch</span>
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {branches.map((branch) => (
          <div key={branch._id} className="glass-panel p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 flex flex-col justify-between hover:shadow-xl transition-all duration-200">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5 text-brand-600 dark:text-brand-400">
                <MapPin size={22} />
                <h3 className="font-extrabold text-lg truncate">{branch.name}</h3>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed min-h-[40px]">{branch.address}</p>
            </div>

            <div className="flex gap-2 justify-end pt-4 mt-5 border-t border-slate-50 dark:border-slate-850">
              <button 
                onClick={() => handleOpenEditModal(branch)}
                className="p-2 hover:bg-slate-50 hover:text-brand-600 rounded-xl text-slate-450 dark:hover:bg-slate-800"
              >
                <Edit2 size={15} />
              </button>
              <button 
                onClick={() => handleDelete(branch._id)}
                className="p-2 hover:bg-rose-50 hover:text-rose-600 rounded-xl text-slate-450 dark:hover:bg-rose-950/20"
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl border border-slate-200/50 dark:border-slate-850">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-950 dark:text-white">
                {editingId ? 'Edit Branch Details' : 'Register Coaching Branch'}
              </h3>
              <button onClick={() => setShowModal(false)} className="p-1.5 hover:bg-slate-55 rounded-xl text-slate-400 dark:hover:bg-slate-800">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500">Branch Name</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  required 
                  placeholder="Kolkata Main Branch" 
                  className="input-field" 
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500">Street Address</label>
                <textarea 
                  rows={3}
                  value={address} 
                  onChange={(e) => setAddress(e.target.value)} 
                  required 
                  placeholder="Salt Lake Sector V, Kolkata, WB" 
                  className="input-field resize-none" 
                />
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Save Branch</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Branches;
