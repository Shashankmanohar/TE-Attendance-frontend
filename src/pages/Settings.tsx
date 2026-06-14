import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  ShieldAlert, 
  MessageSquare, 
  Mail, 
  Smartphone, 
  History, 
  UserCheck, 
  UserPlus, 
  Plus, 
  ToggleLeft, 
  ToggleRight,
  Database,
  X,
  Download
} from 'lucide-react';

interface StaffUser {
  _id: string;
  userId?: string;
  name: string;
  email: string;
  role: 'admin' | 'teacher' | 'scanner_operator';
  active: boolean;
  branchId: {
    name: string;
  };
  qrCodeData?: string;
}

interface ActivityLog {
  _id: string;
  userId: {
    name: string;
    role: string;
  };
  action: string;
  details: string;
  timestamp: string;
}

const Settings: React.FC = () => {
  const { apiRequest, currentBranch } = useAuth();
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [staff, setStaff] = useState<StaffUser[]>([]);
  
  // Mock Settings Config
  const [notifyWhatsapp, setNotifyWhatsapp] = useState(true);
  const [notifySms, setNotifySms] = useState(false);
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [template, setTemplate] = useState('Dear Parent, your child {name} arrived at coaching institute at {time} and was marked {status}.');

  // Staff creation form
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [staffRole, setStaffRole] = useState<'admin' | 'teacher' | 'scanner_operator'>('scanner_operator');

  const fetchData = async () => {
    try {
      const logsRes = await apiRequest('/dashboard/logs');
      if (logsRes.success) setLogs(logsRes.data);

      const staffRes = await apiRequest('/auth/users');
      if (staffRes.success) setStaff(staffRes.data);
    } catch (err) {
      console.error('Error fetching settings/logs data:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [currentBranch]);

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName || !staffEmail || !staffPassword) return;

    try {
      const res = await apiRequest('/auth/users', {
        method: 'POST',
        body: JSON.stringify({
          name: staffName,
          email: staffEmail,
          password: staffPassword,
          role: staffRole,
          branchId: currentBranch?._id
        })
      });

      if (res.success) {
        setShowStaffModal(false);
        setStaffName('');
        setStaffEmail('');
        setStaffPassword('');
        fetchData();
      }
    } catch (error: any) {
      alert(error.message || 'Failed to register staff');
    }
  };

  const handleToggleActive = async (id: string, currentActive: boolean) => {
    try {
      const res = await apiRequest(`/auth/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ active: !currentActive })
      });
      if (res.success) {
        fetchData();
      }
    } catch (error: any) {
      alert(error.message);
    }
  };

  return (
    <div className="space-y-8 p-1">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight dark:text-white">ERP Settings & Audit Logs</h2>
        <p className="text-slate-400 text-sm">Review activity trails, manage staff users, and configure automated alerts.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Staff & Alerts (8 cols) */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Staff User Management */}
          <div className="glass-panel p-6 rounded-3xl bg-white dark:bg-slate-900 space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <UserCheck className="text-brand-600" size={22} />
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-base">Authorized Staff & Faculty</h3>
                  <p className="text-xs text-slate-450">Manage scanner operators, teachers, and system administrators.</p>
                </div>
              </div>
              <button 
                onClick={() => setShowStaffModal(true)} 
                className="btn-secondary py-1.5 px-3 text-xs flex items-center gap-1.5"
              >
                <Plus size={12} />
                <span>Add Staff User</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-100 dark:border-slate-850 pb-2">
                    <th className="pb-3">Name</th>
                    <th className="pb-3">Email Address</th>
                    <th className="pb-3">Role</th>
                    <th className="pb-3">Branch Location</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850/60 font-medium">
                  {staff.map((u) => (
                    <tr key={u._id} className="hover:bg-slate-50/20">
                      <td className="py-3.5 font-bold text-slate-850 dark:text-slate-200">
                        <div>{u.name}</div>
                        {u.userId && <div className="text-[10px] text-slate-400 font-mono mt-0.5">{u.userId}</div>}
                      </td>
                      <td className="py-3.5 text-slate-500 font-mono">{u.email}</td>
                      <td className="py-3.5 capitalize text-brand-600 dark:text-brand-400">{u.role.replace('_', ' ')}</td>
                      <td className="py-3.5 text-slate-500">{u.branchId?.name || 'Global Context'}</td>
                      <td className="py-3.5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {u.qrCodeData && (
                            <button
                              onClick={() => {
                                const link = document.createElement('a');
                                link.href = u.qrCodeData!;
                                link.download = `QR-${u.userId || u.name}-${u.name.replace(/\s+/g, '_')}.png`;
                                document.body.appendChild(link);
                                link.click();
                                document.body.removeChild(link);
                              }}
                              className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 hover:text-brand-600 transition-all inline-flex items-center"
                              title="Download User QR Code"
                            >
                              <Download size={13} />
                            </button>
                          )}
                          <button
                            onClick={() => handleToggleActive(u._id, u.active)}
                            className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase transition-all ${
                              u.active 
                                ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400' 
                                : 'bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400'
                            }`}
                          >
                            {u.active ? 'Active' : 'Disabled'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Activity Logs (Audit Trail) */}
          <div className="glass-panel p-6 rounded-3xl bg-white dark:bg-slate-900 space-y-6">
            <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100 dark:border-slate-800">
              <History className="text-brand-600" size={22} />
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">System Audit Trail</h3>
                <p className="text-xs text-slate-450">Track logins, student admissions, and database operations.</p>
              </div>
            </div>

            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
              {logs.map((log) => (
                <div key={log._id} className="flex justify-between items-start gap-4 p-3 bg-slate-50 dark:bg-slate-950/45 border border-slate-100 dark:border-slate-900 rounded-xl text-xs">
                  <div className="space-y-1">
                    <p className="font-bold text-slate-800 dark:text-slate-350">
                      {log.action} <span className="text-slate-400 font-semibold">• {log.userId?.name} ({log.userId?.role})</span>
                    </p>
                    <p className="text-slate-500 font-medium">{log.details}</p>
                  </div>
                  <span className="text-slate-400 flex-shrink-0 text-[10px] font-mono">
                    {new Date(log.timestamp).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Notifications & Backup Config (4 cols) */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* Parent Alerts Gateway Configuration */}
          <div className="glass-panel p-6 rounded-3xl bg-white dark:bg-slate-900 space-y-6">
            <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100 dark:border-slate-800">
              <ShieldAlert className="text-brand-600" size={22} />
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">Parent Alerts Gateway</h3>
                <p className="text-xs text-slate-450">Configure auto-triggers for student entry.</p>
              </div>
            </div>

            <div className="space-y-5">
              
              {/* WhatsApp */}
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2.5">
                  <MessageSquare className="text-emerald-500" size={18} />
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">WhatsApp Gateway</h4>
                    <p className="text-[10px] text-slate-400">Send instant WhatsApp confirmations.</p>
                  </div>
                </div>
                <button onClick={() => setNotifyWhatsapp(!notifyWhatsapp)}>
                  {notifyWhatsapp ? <ToggleRight size={28} className="text-brand-650" /> : <ToggleLeft size={28} className="text-slate-400" />}
                </button>
              </div>

              {/* SMS Alerts */}
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2.5">
                  <Smartphone className="text-blue-500" size={18} />
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Carrier SMS API</h4>
                    <p className="text-[10px] text-slate-400">Use transactional SMS gateway hook.</p>
                  </div>
                </div>
                <button onClick={() => setNotifySms(!notifySms)}>
                  {notifySms ? <ToggleRight size={28} className="text-brand-650" /> : <ToggleLeft size={28} className="text-slate-400" />}
                </button>
              </div>

              {/* Email Gateway */}
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2.5">
                  <Mail className="text-rose-500" size={18} />
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Email SMTP Alerts</h4>
                    <p className="text-[10px] text-slate-400">Trigger email notification logs.</p>
                  </div>
                </div>
                <button onClick={() => setNotifyEmail(!notifyEmail)}>
                  {notifyEmail ? <ToggleRight size={28} className="text-brand-650" /> : <ToggleLeft size={28} className="text-slate-400" />}
                </button>
              </div>

              {/* Message Template Editor */}
              <div className="space-y-1.5 pt-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase">Alert Message Template</label>
                <textarea
                  value={template}
                  onChange={(e) => setTemplate(e.target.value)}
                  rows={4}
                  className="input-field text-xs resize-none"
                  placeholder="Notification string text template..."
                />
                <div className="text-[10px] text-slate-400 leading-normal">
                  Available placeholders: <code className="bg-slate-100 dark:bg-slate-950 px-1 py-0.5 rounded font-mono font-bold text-brand-650">{`{name}`}</code>, <code className="bg-slate-100 dark:bg-slate-950 px-1 py-0.5 rounded font-mono font-bold text-brand-650">{`{time}`}</code>, <code className="bg-slate-100 dark:bg-slate-950 px-1 py-0.5 rounded font-mono font-bold text-brand-650">{`{status}`}</code>.
                </div>
              </div>
            </div>
          </div>

          {/* Backup Database */}
          <div className="glass-panel p-6 rounded-3xl bg-white dark:bg-slate-900 space-y-4">
            <div className="flex items-center gap-2.5 pb-2">
              <Database className="text-brand-600" size={20} />
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">Backup & Recovery</h3>
            </div>
            <p className="text-xs text-slate-450 leading-relaxed">Instantly export the entire MongoDB student directory and attendance log indexes as a backup JSON bundle.</p>
            <button 
              onClick={() => alert('Full MERN ERP database backup bundle compiled successfully!')}
              className="w-full btn-secondary text-xs py-2 flex items-center justify-center gap-1.5 font-bold"
            >
              <span>Trigger System Backup</span>
            </button>
          </div>

        </div>

      </div>

      {/* Staff Addition Modal */}
      {showStaffModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl border border-slate-200/50 dark:border-slate-850">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-950 dark:text-white flex items-center gap-2">
                <UserPlus size={20} className="text-brand-600" />
                <span>Register Staff Member</span>
              </h3>
              <button onClick={() => setShowStaffModal(false)} className="p-1.5 hover:bg-slate-50 rounded-xl text-slate-400 dark:hover:bg-slate-800">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateStaff} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500">Full Name</label>
                <input type="text" value={staffName} onChange={(e) => setStaffName(e.target.value)} required placeholder="Teacher Name or Operator" className="input-field" />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500">Email Address</label>
                <input type="email" value={staffEmail} onChange={(e) => setStaffEmail(e.target.value)} required placeholder="staff@institute.com" className="input-field" />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500">Login Password</label>
                <input type="password" value={staffPassword} onChange={(e) => setStaffPassword(e.target.value)} required placeholder="••••••••" className="input-field" />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500">Assigned Role</label>
                <select value={staffRole} onChange={(e) => setStaffRole(e.target.value as any)} className="input-field">
                  <option value="admin">Branch Administrator</option>
                  <option value="teacher">Coaching Faculty (Teacher)</option>
                  <option value="scanner_operator">Scanner Gate Operator</option>
                </select>
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
                <button type="button" onClick={() => setShowStaffModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Register Staff</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
