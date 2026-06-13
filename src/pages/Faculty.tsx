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
  Briefcase,
  Calendar,
  GraduationCap,
  Camera
} from 'lucide-react';

interface FacultyMember {
  _id: string;
  facultyId: string;
  name: string;
  designation: string;
  phoneNumber: string;
  email?: string;
  address: string;
  joiningDate: string;
  photoUrl: string;
  branchId: {
    _id: string;
    name: string;
  };
  qrCodeData: string;
  active: boolean;
}

const Faculty: React.FC = () => {
  const { apiRequest, currentBranch } = useAuth();
  const [faculty, setFaculty] = useState<FacultyMember[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [search, setSearch] = useState('');
  const [designationFilter, setDesignationFilter] = useState('');

  // Modals
  const [showFormModal, setShowFormModal] = useState(false);
  const [selectedFaculty, setSelectedFaculty] = useState<FacultyMember | null>(null);

  // Attendance Calendar states
  const [showCalendarModal, setShowCalendarModal] = useState(false);
  const [calendarYear, setCalendarYear] = useState(new Date().getFullYear());
  const [calendarMonth, setCalendarMonth] = useState(new Date().getMonth());
  const [calendarRecords, setCalendarRecords] = useState<any[]>([]);
  const [loadingCalendar, setLoadingCalendar] = useState(false);

  const fetchFacultyAttendanceForMonth = async (facultyId: string, year: number, month: number) => {
    try {
      setLoadingCalendar(true);
      const startDay = '01';
      const endDay = new Date(year, month + 1, 0).getDate();
      const monthStr = String(month + 1).padStart(2, '0');
      const start = `${year}-${monthStr}-${startDay}`;
      const end = `${year}-${monthStr}-${endDay}`;
      
      const res = await apiRequest(`/attendance?type=faculty&search=${facultyId}&startDate=${start}&endDate=${end}`);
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
    if (showCalendarModal && selectedFaculty) {
      fetchFacultyAttendanceForMonth(selectedFaculty.facultyId, calendarYear, calendarMonth);
    }
  }, [showCalendarModal, calendarYear, calendarMonth, selectedFaculty]);
  
  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formDesignation, setFormDesignation] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formAddress, setFormAddress] = useState('');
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

  const fetchFaculty = async () => {
    try {
      setLoading(true);
      let query = `?search=${search}`;
      if (designationFilter) query += `&designation=${designationFilter}`;

      const res = await apiRequest(`/faculty${query}`);
      if (res.success) {
        setFaculty(res.data);
      }
    } catch (error) {
      console.error('Error fetching faculty:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaculty();
  }, [search, designationFilter, currentBranch]);

  const handleOpenCreateModal = () => {
    setEditingId(null);
    setFormName('');
    setFormDesignation('');
    setFormPhone('');
    setFormEmail('');
    setFormAddress('');
    setPhotoFile(null);
    setPhotoPreview(null);
    setShowFormModal(true);
  };

  const handleOpenEditModal = (member: FacultyMember) => {
    setEditingId(member._id);
    setFormName(member.name);
    setFormDesignation(member.designation);
    setFormPhone(member.phoneNumber);
    setFormEmail(member.email || '');
    setFormAddress(member.address);
    setPhotoFile(null);
    setPhotoPreview(member.photoUrl ? (member.photoUrl.startsWith('http') ? member.photoUrl : `${import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'}${member.photoUrl}`) : null);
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
    try {
      const formData = new FormData();
      formData.append('name', formName);
      formData.append('designation', formDesignation);
      formData.append('phoneNumber', formPhone);
      formData.append('email', formEmail);
      formData.append('address', formAddress);
      if (currentBranch) {
        formData.append('branchId', currentBranch._id);
      }
      if (photoFile) {
        formData.append('photo', photoFile);
      }

      let res;
      if (editingId) {
        res = await apiRequest(`/faculty/${editingId}`, {
          method: 'PUT',
          body: formData
        });
      } else {
        res = await apiRequest('/faculty', {
          method: 'POST',
          body: formData
        });
      }

      if (res.success) {
        setShowFormModal(false);
        fetchFaculty();
      }
    } catch (error: any) {
      alert(error.message || 'Saving faculty member failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this faculty member permanently?')) return;

    try {
      const res = await apiRequest(`/faculty/${id}`, { method: 'DELETE' });
      if (res.success) {
        fetchFaculty();
      }
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleDownloadQR = (member: FacultyMember) => {
    const link = document.createElement('a');
    link.href = member.qrCodeData;
    link.download = `QR-${member.facultyId}-${member.name.replace(/\s+/g, '_')}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 p-1">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight dark:text-white">Faculty Directory</h2>
          <p className="text-slate-400 text-sm">Add teachers, generate faculty QR cards, and manage departments.</p>
        </div>
        <button onClick={handleOpenCreateModal} className="btn-primary w-full sm:w-auto">
          <Plus size={18} />
          <span>Add Faculty Member</span>
        </button>
      </div>

      {/* Filter and Search Panel */}
      <div className="glass-panel p-5 rounded-2xl bg-white dark:bg-slate-900 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Search */}
        <div className="md:col-span-6 relative">
          <Search className="absolute left-3.5 top-3.5 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Search by ID, name, designation or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-10"
            style={{ paddingLeft: '2.75rem' }}
          />
        </div>

        {/* Designation Filter */}
        <div className="md:col-span-6">
          <input
            type="text"
            placeholder="Filter by Designation (e.g. Physics, Chemistry)..."
            value={designationFilter}
            onChange={(e) => setDesignationFilter(e.target.value)}
            className="input-field"
          />
        </div>
      </div>

      {/* Faculty Grid */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-brand-600"></div>
        </div>
      ) : faculty.length === 0 ? (
        <div className="text-center py-16 glass-panel rounded-2xl bg-white dark:bg-slate-900 space-y-4">
          <GraduationCap className="mx-auto text-slate-300 dark:text-slate-700" size={48} />
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">No faculty members found</h3>
            <p className="text-sm text-slate-400">Try adjusting your search criteria or register a new faculty member.</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {faculty.map((member) => (
            <div key={member._id} className="glass-panel rounded-2xl bg-white dark:bg-slate-900 p-6 flex flex-col justify-between hover:shadow-lg transition-all duration-200 border border-slate-100 dark:border-slate-800 relative group">
              <div className="absolute top-4 right-4 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => handleOpenEditModal(member)}
                  className="p-1.5 bg-slate-100 hover:bg-brand-50 hover:text-brand-600 text-slate-600 rounded-lg transition-colors dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-400"
                  title="Edit Faculty Member"
                >
                  <Edit2 size={14} />
                </button>
                <button
                  onClick={() => handleDelete(member._id)}
                  className="p-1.5 bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-600 rounded-lg transition-colors dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-400"
                  title="Delete Faculty Member"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 flex-shrink-0 flex items-center justify-center border border-slate-200/50 dark:border-slate-800">
                  {member.photoUrl ? (
                    <img 
                      src={member.photoUrl.startsWith('http') ? member.photoUrl : `${import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'}${member.photoUrl}`} 
                      alt={member.name} 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <GraduationCap className="text-slate-400" size={24} />
                  )}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 leading-tight">{member.name}</h3>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">{member.facultyId}</p>
                  <div className="inline-flex items-center gap-1 mt-1.5 px-2.5 py-0.5 bg-brand-50 text-brand-700 dark:bg-brand-950/40 dark:text-brand-300 text-[10px] font-bold uppercase tracking-wider rounded-md">
                    {member.designation}
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                <div className="flex justify-between">
                  <span>Phone Number</span>
                  <span className="text-slate-700 dark:text-slate-350">{member.phoneNumber}</span>
                </div>
                {member.email && (
                  <div className="flex justify-between">
                    <span>Email Address</span>
                    <span className="text-slate-700 dark:text-slate-350 truncate max-w-[180px]">{member.email}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Joining Date</span>
                  <span className="text-slate-700 dark:text-slate-350">{new Date(member.joiningDate).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <button
                  onClick={() => {
                    setSelectedFaculty(member);
                    setCalendarYear(new Date().getFullYear());
                    setCalendarMonth(new Date().getMonth());
                    setShowCalendarModal(true);
                  }}
                  className="px-3 py-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all border border-slate-200/50 dark:border-slate-800"
                >
                  <Calendar size={13} />
                  <span>Attendance</span>
                </button>
                <button
                  onClick={() => handleDownloadQR(member)}
                  className="px-3 py-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all border border-slate-200/50 dark:border-slate-800"
                >
                  <Download size={13} />
                  <span>Get QR Code</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE/EDIT FORM MODAL */}
      {showFormModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl animate-fade-in">
            <div className="p-6 border-b border-slate-150 dark:border-slate-800 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-850 dark:text-white">
                {editingId ? 'Edit Faculty Profile' : 'Register Faculty Member'}
              </h3>
              <button onClick={() => setShowFormModal(false)} className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {/* Photo Upload & Webcam Capture Box */}
              <div className="flex flex-col gap-4 p-4 bg-slate-50 dark:bg-slate-850/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-800 flex-shrink-0 flex items-center justify-center relative group border border-slate-300 dark:border-slate-700">
                    {photoPreview ? (
                      <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <GraduationCap className="text-slate-400" size={24} />
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block leading-none">Faculty Photo</label>
                    <div className="flex gap-2">
                      <label className="px-3 py-1.5 bg-white border border-slate-200 dark:bg-slate-800 dark:border-slate-700 hover:border-brand-500 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-350 cursor-pointer inline-flex items-center gap-1.5 transition-all">
                        <Upload size={12} />
                        <span>Choose File</span>
                        <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                      </label>
                      {!isCameraActive ? (
                        <button
                          type="button"
                          onClick={startCamera}
                          className="px-3 py-1.5 bg-white border border-slate-200 dark:bg-slate-800 dark:border-slate-700 hover:border-brand-500 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-350 inline-flex items-center gap-1.5 transition-all"
                        >
                          <Camera size={12} />
                          <span>Capture Live</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={stopCamera}
                          className="px-3 py-1.5 bg-white border border-slate-200 dark:bg-slate-800 dark:border-slate-700 hover:border-brand-500 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-350 inline-flex items-center gap-1.5 text-rose-500 hover:text-rose-600 transition-all"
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
                      className="w-40 h-40 rounded-xl object-cover bg-black border border-slate-300 dark:border-slate-700"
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

              {/* Name */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Prof. Satish Chandra"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="input-field"
                />
              </div>

              {/* Designation */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Designation / Role</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Physics Faculty, Chemistry Faculty"
                  value={formDesignation}
                  onChange={(e) => setFormDesignation(e.target.value)}
                  className="input-field"
                />
              </div>

              {/* Phone & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Phone Number</label>
                  <input
                    type="text"
                    required
                    placeholder="+91 XXXXX XXXXX"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
                  <input
                    type="email"
                    placeholder="name@institute.com"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>

              {/* Address */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Residential Address</label>
                <textarea
                  required
                  rows={2}
                  placeholder="Full street address..."
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  className="input-field resize-none"
                />
              </div>

              <div className="pt-2">
                <button type="submit" className="w-full btn-primary py-3 rounded-xl font-bold text-sm shadow-lg shadow-brand-500/10">
                  <UserPlus size={16} />
                  <span>{editingId ? 'Update Faculty Member' : 'Register & Generate QR'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MONTHLY ATTENDANCE CALENDAR MODAL */}
      {showCalendarModal && selectedFaculty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm p-4 no-print">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-fade-in">
            <div className="p-6 border-b border-slate-150 dark:border-slate-800 flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold text-slate-850 dark:text-white leading-tight">
                  {selectedFaculty.name}'s Attendance
                </h3>
                <p className="text-xs text-slate-400 mt-0.5 font-mono">{selectedFaculty.facultyId}</p>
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

export default Faculty;
