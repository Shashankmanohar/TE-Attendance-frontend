import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Download, 
  X, 
  Upload, 
  UserPlus, 
  GraduationCap,
  Calendar,
  CheckCircle,
  Camera
} from 'lucide-react';

interface Student {
  _id: string;
  studentId: string;
  name: string;
  rollNumber: string;
  phoneNumber: string;
  parentPhoneNumber?: string;
  fatherName?: string;
  address: string;
  admissionDate: string;
  photoUrl: string;
  class: '11th' | '12th' | 'Dropper';
  course: 'JEE' | 'NEET';
  batchId: {
    _id: string;
    name: string;
    timings: string;
  };
  branchId: {
    _id: string;
    name: string;
  };
  qrCodeData: string;
  active: boolean;
}

const Students: React.FC = () => {
  const { apiRequest, currentBranch, user } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [batches, setBatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [batchFilter, setBatchFilter] = useState('');

  // Modals
  const [showFormModal, setShowFormModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  
  // Attendance Calendar states
  const [showCalendarModal, setShowCalendarModal] = useState(false);
  const [calendarYear, setCalendarYear] = useState(new Date().getFullYear());
  const [calendarMonth, setCalendarMonth] = useState(new Date().getMonth());
  const [calendarRecords, setCalendarRecords] = useState<any[]>([]);
  const [loadingCalendar, setLoadingCalendar] = useState(false);

  const fetchStudentAttendanceForMonth = async (studentId: string, year: number, month: number) => {
    try {
      setLoadingCalendar(true);
      const startDay = '01';
      const endDay = new Date(year, month + 1, 0).getDate();
      const monthStr = String(month + 1).padStart(2, '0');
      const start = `${year}-${monthStr}-${startDay}`;
      const end = `${year}-${monthStr}-${endDay}`;
      
      const res = await apiRequest(`/attendance?search=${studentId}&startDate=${start}&endDate=${end}`);
      if (res.success) {
        setCalendarRecords(res.data);
      }
    } catch (error) {
      console.error('Error fetching calendar attendance:', error);
    } finally {
      setLoadingCalendar(false);
    }
  };

  useEffect(() => {
    if (showCalendarModal && selectedStudent) {
      fetchStudentAttendanceForMonth(selectedStudent.studentId, calendarYear, calendarMonth);
    }
  }, [showCalendarModal, calendarYear, calendarMonth, selectedStudent]);
  
  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formRollNumber, setFormRollNumber] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formParentPhone, setFormParentPhone] = useState('');
  const [formFatherName, setFormFatherName] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formClass, setFormClass] = useState<'11th' | '12th' | 'Dropper'>('12th');
  const [formCourse, setFormCourse] = useState<'JEE' | 'NEET'>('JEE');
  const [formBatchId, setFormBatchId] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const [isCameraActive, setIsCameraActive] = useState(false);
  const [videoStream, setVideoStream] = useState<MediaStream | null>(null);
  const videoRef = React.useRef<HTMLVideoElement | null>(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 400, height: 400, facingMode: 'user' } });
      setVideoStream(stream);
      setIsCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 100);
    } catch (err) {
      console.error('Error accessing webcam:', err);
      alert('Could not access webcam. Please ensure camera permissions are granted.');
    }
  };

  const stopCamera = () => {
    if (videoStream) {
      videoStream.getTracks().forEach(track => track.stop());
      setVideoStream(null);
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 400;
      canvas.height = video.videoHeight || 400;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], `capture_${Date.now()}.jpg`, { type: 'image/jpeg' });
            setPhotoFile(file);
            setPhotoPreview(URL.createObjectURL(file));
            stopCamera();
          }
        }, 'image/jpeg', 0.9);
      }
    }
  };

  useEffect(() => {
    if (!showFormModal) {
      stopCamera();
    }
  }, [showFormModal]);

  useEffect(() => {
    return () => {
      if (videoStream) {
        videoStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [videoStream]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      let query = `?search=${search}`;
      if (classFilter) query += `&classLvl=${classFilter}`;
      if (courseFilter) query += `&course=${courseFilter}`;
      if (batchFilter) query += `&batchId=${batchFilter}`;

      const res = await apiRequest(`/students${query}`);
      if (res.success) {
        setStudents(res.data);
      }
    } catch (error) {
      console.error('Error fetching students:', error);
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
    fetchStudents();
  }, [search, classFilter, courseFilter, batchFilter, currentBranch]);

  useEffect(() => {
    fetchBatches();
  }, [currentBranch]);

  const handleOpenCreateModal = () => {
    setEditingId(null);
    setFormName('');
    setFormRollNumber('');
    setFormPhone('');
    setFormParentPhone('');
    setFormFatherName('');
    setFormAddress('');
    setFormClass('12th');
    setFormCourse('JEE');
    setFormBatchId(batches[0]?._id || '');
    setPhotoFile(null);
    setPhotoPreview(null);
    setShowFormModal(true);
  };

  const handleOpenEditModal = (student: Student) => {
    setEditingId(student._id);
    setFormName(student.name);
    setFormRollNumber(student.rollNumber);
    setFormPhone(student.phoneNumber);
    setFormParentPhone(student.parentPhoneNumber || '');
    setFormFatherName(student.fatherName || '');
    setFormAddress(student.address);
    setFormClass(student.class);
    setFormCourse(student.course);
    setFormBatchId(student.batchId?._id || '');
    setPhotoFile(null);
    setPhotoPreview(student.photoUrl ? (student.photoUrl.startsWith('http') ? student.photoUrl : `${import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'}${student.photoUrl}`) : null);
    setShowFormModal(true);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formBatchId) {
      alert('Please assign a batch');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('name', formName);
      formData.append('rollNumber', formRollNumber);
      formData.append('phoneNumber', formPhone);
      formData.append('parentPhoneNumber', formParentPhone);
      formData.append('fatherName', formFatherName);
      formData.append('address', formAddress);
      formData.append('classLvl', formClass);
      formData.append('course', formCourse);
      formData.append('batchId', formBatchId);
      if (currentBranch) {
        formData.append('branchId', currentBranch._id);
      }
      if (photoFile) {
        formData.append('photo', photoFile);
      }

      let res;
      if (editingId) {
        res = await apiRequest(`/students/${editingId}`, {
          method: 'PUT',
          body: formData
        });
      } else {
        res = await apiRequest('/students', {
          method: 'POST',
          body: formData
        });
      }

      if (res.success) {
        setShowFormModal(false);
        fetchStudents();
      }
    } catch (error: any) {
      alert(error.message || 'Saving student failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this student permanently?')) return;

    try {
      const res = await apiRequest(`/students/${id}`, { method: 'DELETE' });
      if (res.success) {
        fetchStudents();
      }
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleDownloadQR = (student: Student) => {
    const link = document.createElement('a');
    link.href = student.qrCodeData;
    link.download = `QR-${student.studentId}-${student.name.replace(/\s+/g, '_')}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };



  return (
    <div className="space-y-8 p-1">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight dark:text-white">Students Directory</h2>
          <p className="text-slate-400 text-sm">Add students, generate QR cards, and handle course assignments.</p>
        </div>
        <button onClick={handleOpenCreateModal} className="btn-primary w-full sm:w-auto">
          <Plus size={18} />
          <span>Add New Student</span>
        </button>
      </div>

      {/* Filter and Search Panel */}
      <div className="glass-panel p-5 rounded-2xl bg-white dark:bg-slate-900 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        
        {/* Search */}
        <div className="md:col-span-4 relative">
          <Search className="absolute left-3.5 top-3.5 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Search by ID, name, roll or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field"
            style={{ paddingLeft: '2.5rem' }}
          />
        </div>

        {/* Class Filter */}
        <div className="md:col-span-2">
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="input-field py-2.5"
          >
            <option value="">All Classes</option>
            <option value="11th">11th Standard</option>
            <option value="12th">12th Standard</option>
            <option value="Dropper">Dropper</option>
          </select>
        </div>

        {/* Course Filter */}
        <div className="md:col-span-2">
          <select
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            className="input-field py-2.5"
          >
            <option value="">All Courses</option>
            <option value="JEE">IIT-JEE</option>
            <option value="NEET">NEET Medical</option>
          </select>
        </div>

        {/* Batch Filter */}
        <div className="md:col-span-4">
          <select
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value)}
            className="input-field py-2.5"
          >
            <option value="">All Batches</option>
            {batches.map((b) => (
              <option key={b._id} value={b._id}>{b.name} ({b.timings})</option>
            ))}
          </select>
        </div>

      </div>

      {/* Students Table */}
      <div className="glass-panel rounded-3xl bg-white dark:bg-slate-900 overflow-hidden shadow-lg border border-slate-100 dark:border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-150 dark:border-slate-800 text-xs font-semibold text-slate-400 uppercase tracking-widest">
                <th className="p-5">Student Info</th>
                <th className="p-5">Student ID</th>
                <th className="p-5">Course / Class</th>
                <th className="p-5">Assigned Batch</th>
                <th className="p-5">Student Phone</th>
                <th className="p-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center p-12 text-slate-400 font-medium">
                    Loading student directory...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-slate-400 text-center p-12">
                    No students found in this search.
                  </td>
                </tr>
              ) : (
                students.map((student) => (
                  <tr key={student._id} className="hover:bg-slate-50/55 dark:hover:bg-slate-950/20 transition-colors">
                    <td className="p-5 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-800 overflow-hidden flex-shrink-0 flex items-center justify-center">
                        {student.photoUrl ? (
                          <img src={student.photoUrl.startsWith('http') ? student.photoUrl : `${import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'}${student.photoUrl}`} alt={student.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-brand-50 text-brand-600 dark:bg-slate-800 dark:text-slate-400 flex items-center justify-center font-bold text-sm">
                            {student.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-800 dark:text-slate-200">{student.name}</h4>
                        <p className="text-xs text-slate-400">Roll: {student.rollNumber} • {student.phoneNumber}</p>
                        {student.fatherName && <p className="text-xs text-slate-400 font-medium">Father: {student.fatherName}</p>}
                      </div>
                    </td>
                    <td className="p-5 font-mono text-xs font-bold text-brand-600 dark:text-brand-400">{student.studentId}</td>
                    <td className="p-5">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">{student.course}</span>
                      <p className="text-xs text-slate-400">{student.class} Std</p>
                    </td>
                    <td className="p-5">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">{student.batchId?.name || 'N/A'}</span>
                      <p className="text-xs text-slate-400 font-mono">{student.batchId?.timings || ''}</p>
                    </td>
                    <td className="p-5 text-slate-500 font-mono text-xs">{student.phoneNumber || student.parentPhoneNumber || '—'}</td>

                    <td className="p-5 text-right">
                      <div className="flex justify-end gap-1.5">
                        <button 
                          onClick={() => {
                            setSelectedStudent(student);
                            setCalendarYear(new Date().getFullYear());
                            setCalendarMonth(new Date().getMonth());
                            setShowCalendarModal(true);
                          }}
                          title="Attendance Calendar" 
                          className="p-2 hover:bg-slate-100 text-slate-500 hover:text-emerald-600 rounded-xl transition-all dark:hover:bg-slate-850"
                        >
                          <Calendar size={16} />
                        </button>
                        <button 
                          onClick={() => handleDownloadQR(student)}
                          title="Download QR Image" 
                          className="p-2 hover:bg-slate-100 text-slate-500 hover:text-brand-600 rounded-xl transition-all dark:hover:bg-slate-850"
                        >
                          <Download size={16} />
                        </button>
                        <button 
                          onClick={() => handleOpenEditModal(student)} 
                          title="Edit Student Info"
                          className="p-2 hover:bg-slate-100 text-slate-500 hover:text-brand-600 rounded-xl transition-all dark:hover:bg-slate-850"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => handleDelete(student._id)} 
                          title="Delete Student"
                          className="p-2 hover:bg-rose-50 text-slate-500 hover:text-rose-600 rounded-xl transition-all dark:hover:bg-rose-950/20"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 1: ADD/EDIT FORM MODAL */}
      {showFormModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-all animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl border border-slate-200/50 dark:border-slate-850">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-950 dark:text-white flex items-center gap-2">
                <UserPlus className="text-brand-600" />
                <span>{editingId ? 'Edit Student Profile' : 'Enroll New Student'}</span>
              </h3>
              <button onClick={() => setShowFormModal(false)} className="p-1.5 hover:bg-slate-50 rounded-xl text-slate-400 dark:hover:bg-slate-800">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto max-h-[75vh]">
              {/* Photo Upload & Webcam Capture Box */}
              <div className="flex flex-col gap-4 p-4 bg-slate-50 dark:bg-slate-950/40 rounded-2xl border border-slate-150 dark:border-slate-900">
                <div className="flex items-center gap-4">
                  <div className="w-24 h-24 rounded-2xl bg-slate-200 dark:bg-slate-800 overflow-hidden flex-shrink-0 flex items-center justify-center relative border border-slate-350 dark:border-slate-700">
                    {photoPreview ? (
                      <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <Upload className="text-slate-450 stroke-1" size={24} />
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <h4 className="text-sm font-bold text-slate-850 dark:text-slate-200 font-sans leading-none">Student Photo</h4>
                    <p className="text-[11px] text-slate-400">Supported formats: JPG, PNG. Max 5MB file size.</p>
                    <div className="flex gap-2">
                      <label className="btn-secondary py-1.5 px-3 text-xs inline-flex items-center gap-1.5 cursor-pointer">
                        <Upload size={12} />
                        <span>Choose File</span>
                        <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                      </label>
                      {!isCameraActive ? (
                        <button
                          type="button"
                          onClick={startCamera}
                          className="btn-secondary py-1.5 px-3 text-xs inline-flex items-center gap-1.5"
                        >
                          <Camera size={12} />
                          <span>Capture Live</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={stopCamera}
                          className="btn-secondary py-1.5 px-3 text-xs inline-flex items-center gap-1.5 text-rose-500 hover:text-rose-600"
                        >
                          <X size={12} />
                          <span>Cancel Camera</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {isCameraActive && (
                  <div className="flex flex-col items-center gap-3 bg-slate-100 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      className="w-48 h-48 rounded-xl object-cover bg-black border border-slate-300 dark:border-slate-700"
                    />
                    <button
                      type="button"
                      onClick={capturePhoto}
                      className="btn-primary py-1.5 px-4 text-xs font-bold"
                    >
                      Take Photo
                    </button>
                  </div>
                )}
              </div>

              {/* Form Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500">Full Name</label>
                  <input type="text" value={formName} onChange={(e) => setFormName(e.target.value)} required placeholder="Aarav Sharma" className="input-field" />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500">Roll Number</label>
                  <input type="text" value={formRollNumber} onChange={(e) => setFormRollNumber(e.target.value)} required placeholder="JEE-12-001" className="input-field" />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500">Student Phone Number</label>
                  <input type="text" value={formPhone} onChange={(e) => setFormPhone(e.target.value)} required placeholder="+919876543210" className="input-field" />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500">Parent Phone Number (Optional)</label>
                  <input type="text" value={formParentPhone} onChange={(e) => setFormParentPhone(e.target.value)} placeholder="+919876543219" className="input-field" />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500">Father's Name (Optional)</label>
                  <input type="text" value={formFatherName} onChange={(e) => setFormFatherName(e.target.value)} placeholder="Rajesh Sharma" className="input-field" />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500">Target Course</label>
                  <select value={formCourse} onChange={(e) => setFormCourse(e.target.value as any)} className="input-field">
                    <option value="JEE">IIT-JEE Engineering</option>
                    <option value="NEET">NEET Medical</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500">Academic Class</label>
                  <select value={formClass} onChange={(e) => setFormClass(e.target.value as any)} className="input-field">
                    <option value="11th">Class 11th Standard</option>
                    <option value="12th">Class 12th Standard</option>
                    <option value="Dropper">Dropper</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500">Assign Coaching Batch</label>
                  <select value={formBatchId} onChange={(e) => setFormBatchId(e.target.value)} className="input-field">
                    <option value="" disabled>Select Batch</option>
                    {batches.map((b) => (
                      <option key={b._id} value={b._id}>{b.name} ({b.timings})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500">Residential Address</label>
                <textarea rows={2} value={formAddress} onChange={(e) => setFormAddress(e.target.value)} required placeholder="Salt Lake Sector 3, Kolkata" className="input-field resize-none"></textarea>
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
                <button type="button" onClick={() => setShowFormModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">
                  <CheckCircle size={16} />
                  <span>{editingId ? 'Save Changes' : 'Confirm Registration'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MONTHLY ATTENDANCE CALENDAR MODAL */}
      {showCalendarModal && selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm p-4 no-print">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-fade-in">
            <div className="p-6 border-b border-slate-150 dark:border-slate-800 flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold text-slate-850 dark:text-white leading-tight">
                  {selectedStudent.name}'s Attendance
                </h3>
                <p className="text-xs text-slate-400 mt-0.5 font-mono">{selectedStudent.studentId}</p>
              </div>
              <button 
                onClick={() => setShowCalendarModal(false)} 
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Month Selector HUD */}
              <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-950 p-3.5 rounded-2xl border border-slate-150 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    if (calendarMonth === 0) {
                      setCalendarMonth(11);
                      setCalendarYear(prev => prev - 1);
                    } else {
                      setCalendarMonth(prev => prev - 1);
                    }
                  }}
                  className="px-3 py-1.5 bg-white border border-slate-200 dark:bg-slate-800 dark:border-slate-700 hover:border-brand-500 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 transition-all cursor-pointer"
                >
                  Prev
                </button>
                <span className="font-extrabold text-sm text-slate-800 dark:text-slate-100 font-sans tracking-wide">
                  {new Date(calendarYear, calendarMonth).toLocaleString('default', { month: 'long', year: 'numeric' })}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (calendarMonth === 11) {
                      setCalendarMonth(0);
                      setCalendarYear(prev => prev + 1);
                    } else {
                      setCalendarMonth(prev => prev + 1);
                    }
                  }}
                  className="px-3 py-1.5 bg-white border border-slate-200 dark:bg-slate-800 dark:border-slate-700 hover:border-brand-500 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 transition-all cursor-pointer"
                >
                  Next
                </button>
              </div>

              {/* Calendar Grid */}
              {loadingCalendar ? (
                <div className="flex justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-brand-600"></div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-7 gap-2 text-center text-xs font-extrabold tracking-widest text-slate-400 dark:text-slate-550 uppercase">
                    <span>Sun</span>
                    <span>Mon</span>
                    <span>Tue</span>
                    <span>Wed</span>
                    <span>Thu</span>
                    <span>Fri</span>
                    <span>Sat</span>
                  </div>

                  <div className="grid grid-cols-7 gap-2">
                    {/* Empty padding boxes for offset days */}
                    {Array.from({ length: new Date(calendarYear, calendarMonth, 1).getDay() }).map((_, i) => (
                      <div key={`empty-${i}`} className="aspect-square"></div>
                    ))}

                    {/* Active Days */}
                    {Array.from({ length: new Date(calendarYear, calendarMonth + 1, 0).getDate() }).map((_, i) => {
                      const day = i + 1;
                      const dayStr = String(day).padStart(2, '0');
                      const monthStr = String(calendarMonth + 1).padStart(2, '0');
                      const dateKey = `${calendarYear}-${monthStr}-${dayStr}`;

                      // Check record
                      const record = calendarRecords.find(r => r.date === dateKey);

                      let cellStyle = 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300';
                      let statusIndicator = null;

                      if (record) {
                        if (record.status === 'present') {
                          cellStyle = 'bg-emerald-500 text-white font-extrabold shadow-md shadow-emerald-500/20';
                          statusIndicator = 'Present';
                        } else if (record.status === 'late') {
                          cellStyle = 'bg-amber-500 text-slate-950 font-extrabold shadow-md shadow-amber-500/20';
                          statusIndicator = 'Late';
                        } else if (record.status === 'absent') {
                          cellStyle = 'bg-rose-500 text-white font-extrabold shadow-md shadow-rose-500/20';
                          statusIndicator = 'Absent';
                        }
                      }

                      return (
                        <div
                          key={`day-${day}`}
                          className={`aspect-square rounded-xl flex flex-col items-center justify-center text-xs transition-all relative border border-transparent hover:border-slate-300 dark:hover:border-slate-700 cursor-help ${cellStyle}`}
                          title={record ? `Status: ${statusIndicator} at ${record.time}` : `No scan logged`}
                        >
                          <span className="text-xs font-bold leading-none">{day}</span>
                          {record && (
                            <span className="text-[7px] leading-none opacity-85 mt-0.5 truncate max-w-full px-0.5">
                              {record.time.replace(/ [AP]M/, '')}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Calendar Legend */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-center gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded bg-emerald-500"></div>
                      <span>Present</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded bg-amber-500"></div>
                      <span>Late</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded bg-rose-500"></div>
                      <span>Absent</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Students;
