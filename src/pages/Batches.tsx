import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Plus, Edit2, Trash2, X, BookOpen, Clock } from 'lucide-react';

interface Batch {
  _id: string;
  name: string;
  class: '11th' | '12th' | 'Dropper';
  course: 'JEE' | 'NEET';
  subject: string;
  timings: string;
  branchId: {
    _id: string;
    name: string;
  };
}

const Batches: React.FC = () => {
  const { apiRequest, currentBranch } = useAuth();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form states
  const [formName, setFormName] = useState('');
  const [formClass, setFormClass] = useState<'11th' | '12th' | 'Dropper'>('12th');
  const [formCourse, setFormCourse] = useState<'JEE' | 'NEET'>('JEE');
  const [formSubject, setFormSubject] = useState('');
  const [formTimings, setFormTimings] = useState('');

  const fetchBatches = async () => {
    try {
      setLoading(true);
      const res = await apiRequest('/batches');
      if (res.success) {
        setBatches(res.data);
      }
    } catch (error) {
      console.error('Error fetching batches:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, [currentBranch]);

  const handleOpenCreateModal = () => {
    setEditingId(null);
    setFormName('');
    setFormClass('12th');
    setFormCourse('JEE');
    setFormSubject('');
    setFormTimings('08:00 AM - 10:00 AM');
    setShowModal(true);
  };

  const handleOpenEditModal = (batch: Batch) => {
    setEditingId(batch._id);
    setFormName(batch.name);
    setFormClass(batch.class);
    setFormCourse(batch.course);
    setFormSubject(batch.subject);
    setFormTimings(batch.timings);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const payload = {
        name: formName,
        class: formClass,
        course: formCourse,
        subject: formSubject,
        timings: formTimings,
        branchId: currentBranch?._id
      };

      let res;
      if (editingId) {
        res = await apiRequest(`/batches/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
      } else {
        res = await apiRequest('/batches', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
      }

      if (res.success) {
        setShowModal(false);
        fetchBatches();
      }
    } catch (error: any) {
      alert(error.message || 'Saving batch failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this batch? All student relationships must be reassigned.')) return;

    try {
      const res = await apiRequest(`/batches/${id}`, { method: 'DELETE' });
      if (res.success) {
        fetchBatches();
      }
    } catch (error: any) {
      alert(error.message);
    }
  };

  return (
    <div className="space-y-8 p-1">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight dark:text-white">Batch & Class Management</h2>
          <p className="text-slate-400 text-sm">Create batches and map schedules to student classes.</p>
        </div>
        <button onClick={handleOpenCreateModal} className="btn-primary w-full sm:w-auto">
          <Plus size={18} />
          <span>Add New Batch</span>
        </button>
      </div>

      {/* Batches Grid */}
      {loading ? (
        <div className="text-center p-12 text-slate-400 font-medium">Loading batches...</div>
      ) : batches.length === 0 ? (
        <div className="glass-panel p-12 text-center text-slate-400 rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
          <BookOpen size={48} className="mx-auto stroke-1 text-slate-300 dark:text-slate-700 mb-3" />
          <p className="font-semibold">No Batches Configured</p>
          <p className="text-xs">Click Add New Batch above to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {batches.map((batch) => (
            <div key={batch._id} className="glass-panel p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 flex flex-col justify-between hover:shadow-xl hover:translate-y-[-2px] transition-all duration-200">
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-tight truncate max-w-[180px]">{batch.name}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{batch.branchId?.name}</p>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                    batch.course === 'JEE' 
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/20 dark:text-blue-400' 
                      : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400'
                  }`}>
                    {batch.course} • Class {batch.class}
                  </span>
                </div>

                <div className="space-y-2.5 text-xs text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <Clock size={14} className="text-slate-450" />
                    <span className="font-semibold text-slate-750 dark:text-slate-350">{batch.timings}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <BookOpen size={14} className="text-slate-450" />
                    <span>Subject: <strong className="text-slate-700 dark:text-slate-300">{batch.subject}</strong></span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-5 mt-5 border-t border-slate-55 dark:border-slate-850">
                <button 
                  onClick={() => handleOpenEditModal(batch)}
                  className="p-2 hover:bg-slate-50 hover:text-brand-600 rounded-xl text-slate-455 dark:hover:bg-slate-800"
                >
                  <Edit2 size={15} />
                </button>
                <button 
                  onClick={() => handleDelete(batch._id)}
                  className="p-2 hover:bg-rose-50 hover:text-rose-600 rounded-xl text-slate-455 dark:hover:bg-rose-950/20"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL: ADD/EDIT BATCH */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl border border-slate-200/50 dark:border-slate-850">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-950 dark:text-white">
                {editingId ? 'Edit Batch Configuration' : 'Create Coaching Batch'}
              </h3>
              <button onClick={() => setShowModal(false)} className="p-1.5 hover:bg-slate-50 rounded-xl text-slate-400 dark:hover:bg-slate-800">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500">Batch Name / Label</label>
                <input 
                  type="text" 
                  value={formName} 
                  onChange={(e) => setFormName(e.target.value)} 
                  required 
                  placeholder="2026 Alpha Batch" 
                  className="input-field" 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500">Class Level</label>
                  <select value={formClass} onChange={(e) => setFormClass(e.target.value as any)} className="input-field">
                    <option value="11th">Class 11th</option>
                    <option value="12th">Class 12th</option>
                    <option value="Dropper">Dropper</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500">Target Course</label>
                  <select value={formCourse} onChange={(e) => setFormCourse(e.target.value as any)} className="input-field">
                    <option value="JEE">IIT-JEE</option>
                    <option value="NEET">NEET</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500">Primary Subject(s)</label>
                <input 
                  type="text" 
                  value={formSubject} 
                  onChange={(e) => setFormSubject(e.target.value)} 
                  required 
                  placeholder="Physics & Mathematics" 
                  className="input-field" 
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500">Batch Timings</label>
                <input 
                  type="text" 
                  value={formTimings} 
                  onChange={(e) => setFormTimings(e.target.value)} 
                  required 
                  placeholder="08:00 AM - 10:00 AM" 
                  className="input-field" 
                />
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-slate-100 dark:border-slate-850">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Save Batch</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Batches;
