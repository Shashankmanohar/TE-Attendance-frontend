import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Search, Calendar, Filter, FileSpreadsheet, FileText, CheckCircle2, AlertCircle, XCircle, Edit } from 'lucide-react';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

interface AttendanceRecord {
  _id: string;
  studentId: string;
  date: string;
  time: string;
  checkOutTime?: string | null;
  status: 'present' | 'absent' | 'late';
  scannerUserId: {
    _id: string;
    name: string;
  };
  branchId: {
    _id: string;
    name: string;
  };
  student?: {
    name: string;
    rollNumber: string;
    class: '11th' | '12th' | 'Dropper';
    course: 'JEE' | 'NEET';
    batchId: {
      name: string;
    };
  };
}

const Attendance: React.FC = () => {
  const { apiRequest, currentBranch } = useAuth();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [batches, setBatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [batchFilter, setBatchFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Manual correction
  const [showOverrideModal, setShowOverrideModal] = useState(false);
  const [overrideStudentId, setOverrideStudentId] = useState('');
  const [overrideDate, setOverrideDate] = useState(new Date().toISOString().split('T')[0]);
  const [overrideStatus, setOverrideStatus] = useState<'present' | 'late' | 'absent'>('present');

  const fetchRecords = async () => {
    try {
      setLoading(true);
      let query = `?date=${date}`;
      if (startDate && endDate) {
        query = `?startDate=${startDate}&endDate=${endDate}`;
      }
      if (search) query += `&search=${search}`;
      if (classFilter) query += `&classLvl=${classFilter}`;
      if (courseFilter) query += `&course=${courseFilter}`;
      if (batchFilter) query += `&batchId=${batchFilter}`;
      if (statusFilter) query += `&status=${statusFilter}`;

      const res = await apiRequest(`/attendance${query}`);
      if (res.success) {
        setRecords(res.data);
      }
    } catch (error) {
      console.error('Error fetching attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBatches = async () => {
    try {
      const res = await apiRequest('/batches');
      if (res.success) {
        setBatches(res.data);
      }
    } catch (error) {
      console.error('Error fetching batches:', error);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, [date, startDate, endDate, search, classFilter, courseFilter, batchFilter, statusFilter, currentBranch]);

  useEffect(() => {
    fetchBatches();
  }, [currentBranch]);

  const handleManualOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideStudentId) return;

    try {
      const res = await apiRequest('/attendance/manual', {
        method: 'POST',
        body: JSON.stringify({
          studentId: overrideStudentId,
          date: overrideDate,
          status: overrideStatus
        })
      });

      if (res.success) {
        setShowOverrideModal(false);
        setOverrideStudentId('');
        fetchRecords();
      }
    } catch (error: any) {
      alert(error.message || 'Override failed');
    }
  };

  const triggerExportExcel = () => {
    const reportData = records.map(r => ({
      'Student ID': r.studentId,
      'Full Name': r.student?.name || 'N/A',
      'Roll Number': r.student?.rollNumber || 'N/A',
      'Class': r.student?.class || 'N/A',
      'Course': r.student?.course || 'N/A',
      'Batch': r.student?.batchId?.name || 'N/A',
      'Date': r.date,
      'Check-In Time': r.time,
      'Check-Out Time': r.checkOutTime || 'N/A',
      'Status': r.status.toUpperCase(),
      'Scanner Point / Staff': r.scannerUserId?.name || 'N/A'
    }));

    const ws = XLSX.utils.json_to_sheet(reportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Attendance Logs');
    XLSX.writeFile(wb, `Excellent_Attendance_Report_${startDate && endDate ? `${startDate}_to_${endDate}` : date}.xlsx`);
  };

  const triggerExportPDF = () => {
    const doc = new jsPDF();
    doc.setFont('Helvetica', 'bold');
    doc.text('TEAM EXCELLENT SMART ATTENDANCE SYSTEM', 14, 15);
    doc.setFontSize(10);
    doc.setFont('Helvetica', 'normal');
    doc.text(`Attendance Records Log: ${startDate && endDate ? `${startDate} to ${endDate}` : date}`, 14, 21);
    doc.text(`Generated branch: ${currentBranch?.name || 'All Branches'}`, 14, 26);

    const tableHeaders = [['Student ID', 'Name', 'Roll No', 'Class', 'Course', 'Batch', 'Check-In', 'Check-Out', 'Status']];
    const tableData = records.map(r => [
      r.studentId,
      r.student?.name || 'N/A',
      r.student?.rollNumber || 'N/A',
      r.student?.class || 'N/A',
      r.student?.course || 'N/A',
      r.student?.batchId?.name || 'N/A',
      r.time,
      r.checkOutTime || 'N/A',
      r.status.toUpperCase()
    ]);

    (doc as any).autoTable({
      startY: 32,
      head: tableHeaders,
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [79, 70, 229], fontStyle: 'bold' },
      styles: { fontSize: 8 }
    });

    doc.save(`Attendance_Report_${startDate && endDate ? `${startDate}_to_${endDate}` : date}.pdf`);
  };

  return (
    <div className="space-y-8 p-1">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight dark:text-white">Attendance Records</h2>
          <p className="text-slate-400 text-sm">Query scans, correct records manually, and export attendance logs.</p>
        </div>
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <button onClick={triggerExportExcel} className="btn-secondary flex-1 md:flex-none">
            <FileSpreadsheet size={16} className="text-emerald-500" />
            <span>Export Excel</span>
          </button>
          <button onClick={triggerExportPDF} className="btn-secondary flex-1 md:flex-none">
            <FileText size={16} className="text-rose-500" />
            <span>Export PDF</span>
          </button>
          <button onClick={() => setShowOverrideModal(true)} className="btn-primary flex-1 md:flex-none">
            <Edit size={16} />
            <span>Manual Override</span>
          </button>
        </div>
      </div>

      {/* Advanced Filter Panels */}
      <div className="glass-panel p-5 rounded-2xl bg-white dark:bg-slate-900 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
          
          {/* Quick Date Select */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Single Date Query</label>
            <div className="relative">
              <Calendar className="absolute left-3.5 top-3.5 text-slate-450" size={15} />
              <input
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setStartDate('');
                  setEndDate('');
                }}
                className="input-field"
                style={{ paddingLeft: '2.5rem' }}
              />
            </div>
          </div>

          {/* Date range start */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Date Range: From</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="input-field"
            />
          </div>

          {/* Date range end */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Date Range: To</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="input-field"
            />
          </div>

          {/* Text Search */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Search Student</label>
            <div className="relative">
              <Search className="absolute left-3.5 top-3.5 text-slate-450" size={15} />
              <input
                type="text"
                placeholder="Search student ID, name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-field"
                style={{ paddingLeft: '2.5rem' }}
              />
            </div>
          </div>

        </div>

        {/* Row 2 Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <select value={classFilter} onChange={(e) => setClassFilter(e.target.value)} className="input-field py-2.5">
            <option value="">All Classes</option>
            <option value="11th">11th Standard</option>
            <option value="12th">12th Standard</option>
            <option value="Dropper">Dropper</option>
          </select>

          <select value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)} className="input-field py-2.5">
            <option value="">All Courses</option>
            <option value="JEE">IIT-JEE</option>
            <option value="NEET">NEET Medical</option>
          </select>

          <select value={batchFilter} onChange={(e) => setBatchFilter(e.target.value)} className="input-field py-2.5">
            <option value="">All Batches</option>
            {batches.map(b => (
              <option key={b._id} value={b._id}>{b.name}</option>
            ))}
          </select>

          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field py-2.5">
            <option value="">All Statuses</option>
            <option value="present">Present Only</option>
            <option value="late">Late Only</option>
            <option value="absent">Absent Only</option>
          </select>
        </div>
      </div>

      {/* Attendance Logs Table */}
      <div className="glass-panel rounded-3xl bg-white dark:bg-slate-900 overflow-hidden shadow-lg border border-slate-100 dark:border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800 text-xs font-semibold text-slate-400 uppercase tracking-widest">
                <th className="p-5">Student</th>
                <th className="p-5">Student ID</th>
                <th className="p-5">Academic Info</th>
                <th className="p-5">Timings / Date</th>
                <th className="p-5">Status</th>
                <th className="p-5">Verified By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center p-12 text-slate-400 font-medium">
                    Loading attendance database...
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center p-12 text-slate-400">
                    No attendance records verified for this filter.
                  </td>
                </tr>
              ) : (
                records.map((record) => (
                  <tr key={record._id} className="hover:bg-slate-50/55 dark:hover:bg-slate-950/20 transition-colors">
                    <td className="p-5 font-bold text-slate-800 dark:text-slate-200">
                      {record.student?.name || 'Unknown Student'}
                      <span className="block text-xs text-slate-400 font-normal">Roll: {record.student?.rollNumber || 'N/A'}</span>
                    </td>
                    <td className="p-5 font-mono text-xs font-bold text-slate-500">{record.studentId}</td>
                    <td className="p-5">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">{record.student?.course || 'N/A'}</span>
                      <p className="text-xs text-slate-400">{record.student?.class || 'N/A'} Standard</p>
                    </td>
                    <td className="p-5">
                      <span className="font-semibold text-slate-750 dark:text-slate-205">In: {record.time}</span>
                      {record.checkOutTime && (
                        <span className="block text-xs font-extrabold text-brand-600 dark:text-brand-400">Out: {record.checkOutTime}</span>
                      )}
                      <p className="text-xs text-slate-400 font-mono mt-0.5">{record.date}</p>
                    </td>
                    <td className="p-5">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1.5 w-fit ${
                        record.status === 'present' 
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400' 
                          : record.status === 'late'
                          ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400'
                          : 'bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400'
                      }`}>
                        {record.status === 'present' && <CheckCircle2 size={12} />}
                        {record.status === 'late' && <AlertCircle size={12} />}
                        {record.status === 'absent' && <XCircle size={12} />}
                        <span className="capitalize">{record.status}</span>
                      </span>
                    </td>
                    <td className="p-5 text-slate-500 font-medium text-xs">{record.scannerUserId?.name || 'System Auto'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: MANUAL CORRECTION OVERRIDE */}
      {showOverrideModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl border border-slate-200/50 dark:border-slate-850">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-950 dark:text-white">Manual Attendance Override</h3>
              <button onClick={() => setShowOverrideModal(false)} className="p-1.5 hover:bg-slate-50 rounded-xl text-slate-400 dark:hover:bg-slate-800">
                <XCircle size={20} />
              </button>
            </div>

            <form onSubmit={handleManualOverride} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500">Student Unique ID</label>
                <input 
                  type="text" 
                  value={overrideStudentId} 
                  onChange={(e) => setOverrideStudentId(e.target.value)} 
                  required 
                  placeholder="STU-2026-000001" 
                  className="input-field" 
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500">Session Date</label>
                <input 
                  type="date" 
                  value={overrideDate} 
                  onChange={(e) => setOverrideDate(e.target.value)} 
                  required 
                  className="input-field" 
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500">Override Status</label>
                <select 
                  value={overrideStatus} 
                  onChange={(e) => setOverrideStatus(e.target.value as any)} 
                  className="input-field"
                >
                  <option value="present">Present (On-Time)</option>
                  <option value="late">Late Arrival</option>
                  <option value="absent">Absent (Leave)</option>
                </select>
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
                <button type="button" onClick={() => setShowOverrideModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Update Database</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Attendance;
