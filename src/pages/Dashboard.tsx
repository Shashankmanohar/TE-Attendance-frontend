import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { io } from 'socket.io-client';
import {
  Users,
  UserCheck,
  UserX,
  Library,
  Percent,
  Flame,
  Clock,
  MapPin,
  CheckCircle2,
  AlertCircle,
  GraduationCap
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

interface DashboardMetrics {
  totalStudents: number;
  presentToday: number;
  absentToday: number;
  totalBatches: number;
  attendancePercentage: number;
  totalFaculty?: number;
  presentFacultyToday?: number;
  totalStaff?: number;
  presentStaffToday?: number;
  presentFacultyList?: Array<{
    facultyId: string;
    name: string;
    designation: string;
    photoUrl: string;
    time: string;
  }>;
  branchStats?: any[];
}

interface LiveScan {
  attendanceId: string;
  studentId: string;
  name: string;
  rollNumber: string;
  class: string;
  course: string;
  batchName: string;
  photoUrl: string;
  time: string;
  status: 'present' | 'late';
}

const Dashboard: React.FC = () => {
  const { apiRequest, currentBranch } = useAuth();
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [charts, setCharts] = useState<any>(null);
  const [liveScans, setLiveScans] = useState<LiveScan[]>([]);
  const [loading, setLoading] = useState(true);

  const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

  const fetchDashboardData = async () => {
    try {
      const metricsRes = await apiRequest('/dashboard/metrics');
      const chartsRes = await apiRequest('/dashboard/charts');

      if (metricsRes.success) setMetrics(metricsRes.data);
      if (chartsRes.success) setCharts(chartsRes.data);
    } catch (error) {
      console.error('Error fetching dashboard metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    // Refresh metrics periodically
    const interval = setInterval(fetchDashboardData, 30000);
    return () => clearInterval(interval);
  }, [currentBranch]);

  // Handle WebSocket live scan updates
  useEffect(() => {
    const socket = io(socketUrl);

    socket.on('connect', () => {
      console.log('Connected to socket server for dashboard updates.');
    });

    socket.on('new_scan', (data: any) => {
      // Check if it belongs to current branch (or if current branch context is 'all' / null)
      if (!currentBranch || data.branchId === currentBranch._id) {
        // Add to live scans list
        setLiveScans((prev) => [data, ...prev.slice(0, 9)]);

        // Update metrics in real-time
        setMetrics((prev) => {
          if (!prev) return null;
          const newPresent = data.livePresentCount ?? (prev.presentToday + 1);
          const newTotal = data.liveTotalCount ?? prev.totalStudents;
          return {
            ...prev,
            presentToday: newPresent,
            absentToday: Math.max(0, newTotal - newPresent),
            attendancePercentage: newTotal > 0 ? Math.round((newPresent / newTotal) * 100) : 0
          };
        });
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [currentBranch, socketUrl]);

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-brand-600"></div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Students',
      value: metrics?.totalStudents || 0,
      icon: Users,
      color: 'from-blue-500 to-indigo-500',
      shadow: 'shadow-blue-500/10'
    },
    {
      title: 'Present Today',
      value: metrics?.presentToday || 0,
      icon: UserCheck,
      color: 'from-emerald-500 to-teal-500',
      shadow: 'shadow-emerald-500/10'
    },
    {
      title: 'Absent Today',
      value: metrics?.absentToday || 0,
      icon: UserX,
      color: 'from-rose-500 to-pink-500',
      shadow: 'shadow-rose-500/10'
    },
    {
      title: 'Total Batches',
      value: metrics?.totalBatches || 0,
      icon: Library,
      color: 'from-amber-500 to-orange-500',
      shadow: 'shadow-amber-500/10'
    },
    {
      title: 'Attendance Rate',
      value: `${metrics?.attendancePercentage || 0}%`,
      icon: Percent,
      color: 'from-violet-500 to-purple-500',
      shadow: 'shadow-violet-500/10'
    }
  ];

  return (
    <div className="space-y-8 p-1">
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight dark:text-white">Admin Dashboard</h2>
          <p className="text-slate-400 text-sm">Real-time attendance insights and student enrollment overview.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 font-semibold rounded-2xl border border-emerald-100 dark:border-emerald-950">
          <Flame size={16} className="animate-pulse" />
          <span className="text-xs">System Live & Synchronized</span>
        </div>
      </div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
        {statCards.map((card, i) => (
          <div key={i} className={`glass-panel p-5 rounded-2xl relative overflow-hidden transition-all duration-300 hover:translate-y-[-2px]`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{card.title}</span>
              <div className={`p-2 bg-gradient-to-tr ${card.color} text-white rounded-xl`}>
                <card.icon size={18} />
              </div>
            </div>
            <p className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Main Grid: Charts & Real-Time Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

        {/* Charts: Left 8 Columns */}
        <div className="lg:col-span-8 space-y-8">

          {/* Daily Trends Area Chart */}
          <div className="glass-panel p-6 rounded-3xl bg-white dark:bg-slate-900">
            <h3 className="text-lg font-bold text-slate-950 dark:text-white mb-6">Daily Attendance Trends (Last 7 Days)</h3>
            <div className="h-80 w-full">
              {charts?.dailyTrends && (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={charts.dailyTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorPresent" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#452162" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#452162" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorAbsent" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1} />
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
                    <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                    <Legend verticalAlign="top" height={36} />
                    <Area type="monotone" name="Present Students" dataKey="present" stroke="#452162" strokeWidth={2.5} fillOpacity={1} fill="url(#colorPresent)" />
                    <Area type="monotone" name="Absent Students" dataKey="absent" stroke="#ef4444" strokeWidth={1.5} fillOpacity={1} fill="url(#colorAbsent)" />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Batch-wise Bar Chart */}
          <div className="glass-panel p-6 rounded-3xl bg-white dark:bg-slate-900">
            <h3 className="text-lg font-bold text-slate-950 dark:text-white mb-6">Batch-wise Attendance Comparison (%)</h3>
            <div className="h-80 w-full">
              {charts?.batchComparison && (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={charts.batchComparison} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
                    <XAxis dataKey="batchName" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} domain={[0, 100]} />
                    <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                    <Bar name="Present Ratio (%)" dataKey="percentage" fill="#452162" radius={[8, 8, 0, 0]} barSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

        </div>

        {/* Real-time scan feed: Right 4 Columns */}
        <div className="lg:col-span-4 space-y-6">
          <div className="glass-panel p-6 rounded-3xl bg-white dark:bg-slate-900 flex flex-col h-[708px] overflow-hidden">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-950 dark:text-white">Live Activity Feed</h3>
                <p className="text-[11px] text-slate-400">Scanned student logs dynamically rendering.</p>
              </div>
              <div className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
                <span className="text-[10px] uppercase font-bold text-emerald-500 tracking-wider">Live</span>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto pt-4 space-y-4 pr-1">
              {liveScans.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center text-slate-400 py-10 space-y-2">
                  <Clock size={36} className="text-slate-300 dark:text-slate-700 animate-pulse" />
                  <p className="text-sm font-semibold">Awaiting Scans...</p>
                  <p className="text-xs">Scan student QR codes to see entries update instantly.</p>
                </div>
              ) : (
                liveScans.map((scan, index) => (
                  <div
                    key={scan.attendanceId || index}
                    className="flex gap-3 p-3 bg-slate-50 dark:bg-slate-950/40 rounded-2xl border border-slate-100 dark:border-slate-900 transition-all duration-300 hover:scale-[1.01]"
                  >
                    <div className="w-12 h-12 rounded-xl bg-slate-200 dark:bg-slate-800 overflow-hidden flex-shrink-0 flex items-center justify-center">
                      {scan.photoUrl ? (
                        <img src={scan.photoUrl.startsWith('http') ? scan.photoUrl : `${import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'}${scan.photoUrl}`} alt={scan.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-brand-100 text-brand-600 dark:bg-slate-800 dark:text-slate-400 flex items-center justify-center font-bold text-sm">
                          {scan.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div className="truncate flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">{scan.name}</h4>
                        <span className="text-[10px] font-semibold text-slate-400 flex-shrink-0">{scan.time}</span>
                      </div>
                      <p className="text-[10px] text-slate-400 font-mono tracking-tight truncate">{scan.studentId} • Roll {scan.rollNumber}</p>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-[10px] font-semibold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-slate-850 px-2 py-0.5 rounded-md truncate max-w-[140px]">{scan.batchName}</span>
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md flex items-center gap-1 ${scan.status === 'late'
                            ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400'
                            : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400'
                          }`}>
                          {scan.status === 'late' ? <AlertCircle size={10} /> : <CheckCircle2 size={10} />}
                          <span className="capitalize">{scan.status}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>

      {/* Super Admin Multi Branch Comparison (only for super_admin role) */}
      {metrics?.branchStats && metrics.branchStats.length > 0 && (
        <div className="glass-panel p-6 rounded-3xl bg-white dark:bg-slate-900">
          <h3 className="text-lg font-bold text-slate-950 dark:text-white mb-6 flex items-center gap-2">
            <MapPin size={20} className="text-brand-600" />
            <span>Coaching Branch Performance Metrics</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {metrics.branchStats.map((branch: any, idx: number) => (
              <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-900 rounded-2xl flex flex-col gap-3">
                <h4 className="font-bold text-sm text-slate-900 dark:text-white">{branch.branchName}</h4>
                <div className="grid grid-cols-2 gap-2 text-xs text-slate-500">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider">Present Today</p>
                    <p className="text-base font-bold text-slate-900 dark:text-white">{branch.presentStudents} / {branch.totalStudents}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider">Rate</p>
                    <p className="text-base font-bold text-brand-600 dark:text-brand-400">{branch.percentage}%</p>
                  </div>
                </div>
                {/* Progress bar */}
                <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-brand-600 h-1.5 rounded-full" style={{ width: `${branch.percentage}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
