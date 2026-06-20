import React, { useState, useEffect, useRef } from 'react';
import {
  Employee,
  Branch,
  AttendanceRecord,
  LeaveRequest,
  WorkTripRequest,
  RegularizationRequest,
  AuditLog,
  GPSData,
  AttendanceStatus,
} from '../types';
import {
  MapPin,
  Camera,
  Calendar,
  FileText,
  Briefcase,
  User,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  Plus,
  AlertCircle,
  Upload,
  Info,
  ShieldAlert,
  Loader2,
  Lock,
} from 'lucide-react';

interface EmployeeViewProps {
  employee: Employee;
  branch: Branch;
  attendance: AttendanceRecord[];
  leaves: LeaveRequest[];
  trips: WorkTripRequest[];
  regularizations: RegularizationRequest[];
  onAddAttendance: (record: AttendanceRecord) => void;
  onUpdateAttendance: (id: string, updates: Partial<AttendanceRecord>) => void;
  onSubmitLeave: (req: Omit<LeaveRequest, 'id' | 'employeeName' | 'status' | 'timestamp'>) => void;
  onSubmitTrip: (req: Omit<WorkTripRequest, 'id' | 'employeeName' | 'status' | 'timestamp'>) => void;
  onSubmitRegularization: (req: Omit<RegularizationRequest, 'id' | 'employeeName' | 'status' | 'timestamp'>) => void;
  onSaveProfile: (updated: Employee, auditChanges: Omit<AuditLog, 'id' | 'employeeId' | 'changedBy' | 'changedByName' | 'timestamp'>[]) => void;
}

export default function EmployeeView({
  employee,
  branch,
  attendance,
  leaves,
  trips,
  regularizations,
  onAddAttendance,
  onUpdateAttendance,
  onSubmitLeave,
  onSubmitTrip,
  onSubmitRegularization,
  onSaveProfile,
}: EmployeeViewProps) {
  const [activeTab, setActiveTab] = useState<'attendance' | 'leave' | 'trips' | 'profile'>('attendance');

  // Time & Window checks
  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const todayStr = currentTime.toISOString().split('T')[0];

  // Helper: check working day
  const isWorkingDay = (dateStr: string): { working: boolean; reason?: string } => {
    const dateObj = new Date(dateStr);
    const dayOfWeek = dateObj.getDay(); // 0 is Sunday, 6 is Saturday

    // Check branch off days
    if (branch.weeklyOffDays.includes(dayOfWeek)) {
      return { working: false, reason: 'Weekly Off Day' };
    }

    // Check branch holidays
    const holiday = branch.holidays.find(h => h.date === dateStr);
    if (holiday) {
      return { working: false, reason: `Holiday: ${holiday.name}` };
    }

    return { working: true };
  };

  const todayCheck = isWorkingDay(todayStr);

  // Helper: Parse hours and minutes to match timing windows
  const getWindowRange = (anchorTime: string) => {
    const [h, m] = anchorTime.split(':').map(Number);
    // Anchor ± 1 hour
    const startHour = h - 1;
    const endHour = h + 1;
    return {
      startStr: `${startHour.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`,
      endStr: `${endHour.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`,
      startVal: startHour * 60 + m,
      endVal: endHour * 60 + m,
    };
  };

  const checkInWindow = getWindowRange(branch.checkInAnchor);
  const checkOutWindow = getWindowRange(branch.checkOutAnchor);

  const currentMinutes = currentTime.getHours() * 60 + currentTime.getMinutes();

  const isInsideCheckIn = currentMinutes >= checkInWindow.startVal && currentMinutes <= checkInWindow.endVal;
  const isInsideCheckOut = currentMinutes >= checkOutWindow.startVal && currentMinutes <= checkOutWindow.endVal;

  const todayRecord = attendance.find(r => r.employeeId === employee.id && r.date === todayStr);

  // Location Selector simulation (essential for high reliability in sandboxes)
  const [useRealGPS, setUseRealGPS] = useState(false);
  const [mockLocationType, setMockLocationType] = useState<'inside' | 'outside' | 'remote' | 'trip'>('inside');
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);

  // Camera capture simulation
  const [useRealCamera, setUseRealCamera] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [cameraLoading, setCameraLoading] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Custom simulation variables for photo selection
  const MOCK_PHOTOS = [
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=200',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
  ];
  const [selectedMockPhoto, setSelectedMockPhoto] = useState(MOCK_PHOTOS[0]);

  // Remarks
  const [remarks, setRemarks] = useState('');

  // Start Real/Mock Camera
  const startCamera = async () => {
    setCameraLoading(true);
    setCapturedPhoto(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 300, height: 225 } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setUseRealCamera(true);
    } catch (err) {
      console.warn("Could not access actual camera; using high-fidelity avatar simulator", err);
      setUseRealCamera(false);
    } finally {
      setCameraLoading(false);
    }
  };

  const capturePhoto = () => {
    if (useRealCamera && videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = 320;
      canvas.height = 240;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, 320, 240);
        const dataUrl = canvas.toDataURL('image/png');
        setCapturedPhoto(dataUrl);
        // Stop camera tracks
        const src = videoRef.current.srcObject as MediaStream;
        if (src) {
          src.getTracks().forEach(track => track.stop());
        }
      }
      setUseRealCamera(false);
    } else {
      // Mock captured
      setCapturedPhoto(selectedMockPhoto);
    }
  };

  // Get GPS Data
  const getGPSCoords = (): Promise<Partial<GPSData>> => {
    return new Promise((resolve) => {
      if (!useRealGPS) {
        // Return structured mock position based on selector
        if (mockLocationType === 'inside') {
          resolve({
            latitude: branch.latitude,
            longitude: branch.longitude,
            address: branch.address,
            distanceFromOffice: 12,
            status: 'inside',
          });
        } else if (mockLocationType === 'outside') {
          resolve({
            latitude: branch.latitude + 0.009,
            longitude: branch.longitude + 0.009,
            address: 'Express Crossing Expressway, 1km from Branch',
            distanceFromOffice: 1250,
            status: 'outside',
          });
        } else if (mockLocationType === 'remote') {
          resolve({
            latitude: 28.5355,
            longitude: 77.391,
            address: 'Residential Sector, Home Office',
            distanceFromOffice: 18400,
            status: 'remote',
          });
        } else {
          resolve({
            latitude: 28.4595,
            longitude: 77.0266,
            address: 'Huda City Center Complex, Client Office',
            distanceFromOffice: 35000,
            status: 'work_trip',
          });
        }
        return;
      }

      setGpsLoading(true);
      setGpsError(null);
      if (!navigator.geolocation) {
        setGpsError("Geolocation is not supported by your browser");
        setGpsLoading(false);
        resolve({
          latitude: branch.latitude,
          longitude: branch.longitude,
          address: 'Default Geolocation - Safe Fallback',
          distanceFromOffice: 0,
          status: 'inside',
        });
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          // Compute distance
          const dist = getDistanceInMeters(lat, lng, branch.latitude, branch.longitude);
          const isInside = dist <= branch.radius;
          setGpsLoading(false);
          resolve({
            latitude: lat,
            longitude: lng,
            address: `GPS Coordinates: ${lat.toFixed(5)}, ${lng.toFixed(5)}`,
            distanceFromOffice: Math.round(dist),
            status: isInside ? 'inside' : 'outside',
          });
        },
        (error) => {
          console.warn("GPS Access Failed:", error.message);
          setGpsError(`Unable to fetch real position: ${error.message}. Defaulting to inside office.`);
          setGpsLoading(false);
          resolve({
            latitude: branch.latitude,
            longitude: branch.longitude,
            address: 'Default Location (GPS Blocked Context)',
            distanceFromOffice: 10,
            status: 'inside',
          });
        },
        { timeout: 7000 }
      );
    });
  };

  // Distance calculator helper
  function getDistanceInMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
    const R = 6371000;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  // Check In and Check Out Commands
  const handleCheckInNow = async () => {
    if (!capturedPhoto) {
      alert("Please take or select a verification selfie photo before check-in.");
      return;
    }
    setGpsLoading(true);
    const gpsData = await getGPSCoords();
    setGpsLoading(false);

    // Determine final status
    let checkInStatus: AttendanceStatus = 'present';
    if (gpsData.status === 'remote') checkInStatus = 'remote';
    else if (gpsData.status === 'work_trip') checkInStatus = 'work_trip';
    else {
      // If late
      const anchorMinutes = parseInt(branch.checkInAnchor.split(':')[0]) * 60 + parseInt(branch.checkInAnchor.split(':')[1]);
      if (currentMinutes > anchorMinutes + 15) { // 15-minute grace period
        checkInStatus = 'late';
      }
    }

    const newRecord: AttendanceRecord = {
      id: `att_${employee.id}_${todayStr}`,
      employeeId: employee.id,
      branchId: branch.id,
      date: todayStr,
      checkInTime: currentTime.toLocaleTimeString('en-US', { hour12: false }),
      checkInPhoto: capturedPhoto,
      checkInGPS: gpsData as GPSData,
      status: checkInStatus,
      employeeRemarks: remarks,
    };

    onAddAttendance(newRecord);
    setRemarks('');
    setCapturedPhoto(null);
  };

  const handleCheckOutNow = async () => {
    if (!todayRecord) {
      alert("Error: No Check-In record found for today.");
      return;
    }
    if (!capturedPhoto) {
      alert("Please take or select a verification selfie photo before check-out.");
      return;
    }

    setGpsLoading(true);
    const gpsData = await getGPSCoords();
    setGpsLoading(false);

    onUpdateAttendance(todayRecord.id, {
      checkOutTime: currentTime.toLocaleTimeString('en-US', { hour12: false }),
      checkOutPhoto: capturedPhoto,
      checkOutGPS: gpsData as GPSData,
      employeeRemarks: remarks ? `${todayRecord.employeeRemarks || ''} | Checkout: ${remarks}` : todayRecord.employeeRemarks,
    });

    setRemarks('');
    setCapturedPhoto(null);
  };

  // Form states for Regularizations, Leaves, and Work Trips
  const [regType, setRegType] = useState<'check_in' | 'check_out'>('check_in');
  const [regTime, setRegTime] = useState('09:00');
  const [regReason, setRegReason] = useState('');
  const [regSuccessMess, setRegSuccessMess] = useState(false);

  const [leaveTypeInput, setLeaveTypeInput] = useState<'casual' | 'sick' | 'other'>('casual');
  const [leaveCategoryInput, setLeaveCategoryInput] = useState<'informed' | 'uninformed'>('informed');
  const [leaveStartDate, setLeaveStartDate] = useState(todayStr);
  const [leaveEndDate, setLeaveEndDate] = useState(todayStr);
  const [leaveReason, setLeaveReason] = useState('');
  const [leaveRemarksInput, setLeaveRemarksInput] = useState('');
  const [leaveSuccessMess, setLeaveSuccessMess] = useState(false);

  const [tripDestination, setTripDestination] = useState('');
  const [tripPurpose, setTripPurpose] = useState('');
  const [tripStartDate, setTripStartDate] = useState(todayStr);
  const [tripEndDate, setTripEndDate] = useState(todayStr);
  const [tripRemarks, setTripRemarks] = useState('');
  const [tripPhoto, setTripPhoto] = useState<string | null>(null);
  const [tripSuccessMess, setTripSuccessMess] = useState(false);
  const [tripErrors, setTripErrors] = useState<string | null>(null);

  // Profile fields editing
  const [profileForm, setProfileForm] = useState<Employee>({ ...employee });
  const [profileSuccessMess, setProfileSuccessMess] = useState(false);

  // Sync profile editing when employee switches
  useEffect(() => {
    setProfileForm({ ...employee });
    setProfileSuccessMess(false);
  }, [employee]);

  const handleProfileFieldChange = (field: keyof Employee, value: any) => {
    setProfileForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSaveProfileForm = (e: React.FormEvent) => {
    e.preventDefault();

    // Trace changes for history logger
    const changes: Omit<AuditLog, 'id' | 'employeeId' | 'changedBy' | 'changedByName' | 'timestamp'>[] = [];
    const fieldsToTrack: (keyof Employee)[] = [
      'name', 'primaryMobile', 'secondaryMobile', 'email', 'dob', 'gender',
      'bloodGroup', 'address', 'emergencyContact', 'aadhaarNumber', 'panNumber',
      'passportNumber', 'drivingLicense', 'skills', 'certifications', 'notes'
    ];

    fieldsToTrack.forEach(field => {
      const orig = employee[field];
      const revised = profileForm[field];

      // Convert skills/certifications arrays to string format for simple audit recording
      const origStr = Array.isArray(orig) ? orig.join(', ') : (orig || '').toString().trim();
      const revisedStr = Array.isArray(revised) ? revised.join(', ') : (revised || '').toString().trim();

      if (origStr !== revisedStr) {
        changes.push({
          fieldName: field.charAt(0).toUpperCase() + field.slice(1),
          oldValue: origStr || '--',
          newValue: revisedStr || '--'
        });
      }
    });

    onSaveProfile(profileForm, changes);
    setProfileSuccessMess(true);
    setTimeout(() => setProfileSuccessMess(false), 3500);
  };

  // Submit methods
  const handleRegularizationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regReason.trim()) {
      alert("Please supply a short descriptive reason for regularization.");
      return;
    }
    onSubmitRegularization({
      employeeId: employee.id,
      date: todayStr,
      type: regType,
      time: regTime,
      reason: regReason,
    });
    setRegReason('');
    setRegSuccessMess(true);
    setTimeout(() => setRegSuccessMess(false), 3500);
  };

  const handleLeaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveReason.trim()) {
      alert("Please enter a reason for the leave.");
      return;
    }
    onSubmitLeave({
      employeeId: employee.id,
      leaveType: leaveTypeInput,
      leaveCategory: leaveCategoryInput,
      startDate: leaveStartDate,
      endDate: leaveEndDate,
      reason: leaveReason,
      employeeRemarks: leaveRemarksInput,
    });
    setLeaveReason('');
    setLeaveRemarksInput('');
    setLeaveSuccessMess(true);
    setTimeout(() => setLeaveSuccessMess(false), 3500);
  };

  const handleTripSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTripErrors(null);

    // Hard requirements verification
    if (!tripPhoto) {
      setTripErrors("You MUST capture or upload a destination site photo to log a work trip.");
      return;
    }
    if (!tripRemarks.trim()) {
      setTripErrors("You MUST fill out detailed employee Remarks before completing trip submission.");
      return;
    }
    if (!tripDestination.trim() || !tripPurpose.trim()) {
      setTripErrors("Destination and Purpose fields are mandatory.");
      return;
    }

    onSubmitTrip({
      employeeId: employee.id,
      destination: tripDestination,
      purpose: tripPurpose,
      startDate: tripStartDate,
      endDate: tripEndDate,
      photo: tripPhoto,
      employeeRemarks: tripRemarks,
    });

    setTripDestination('');
    setTripPurpose('');
    setTripRemarks('');
    setTripPhoto(null);
    setTripSuccessMess(true);
    setTimeout(() => setTripSuccessMess(false), 3500);
  };

  // Photo uploads (for work trip and profiles)
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>, callback: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        callback(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Calendar render matching colour status rules
  const [calendarYear, setCalendarYear] = useState(2026);
  const [calendarMonth, setCalendarMonth] = useState(5); // June (0-indexed is May, but let's use 1-indexed: 6 for June)

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month - 1, 1).getDay(); // 0 is Sunday
  };

  const daysCount = getDaysInMonth(calendarYear, calendarMonth);
  const startOffset = getFirstDayOfMonth(calendarYear, calendarMonth);

  const [selectedDayDetails, setSelectedDayDetails] = useState<any | null>(null);

  // Status Color classes mapped to user definitions
  const statusColors: Record<AttendanceStatus, { bg: string; text: string; border: string; label: string }> = {
    present: { bg: 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200', label: 'Present' },
    leave: { bg: 'bg-amber-50 text-amber-700 hover:bg-amber-100', text: 'text-amber-700', border: 'border-amber-200', label: 'Leave' },
    work_trip: { bg: 'bg-sky-50 text-sky-700 hover:bg-sky-100', text: 'text-sky-700', border: 'border-sky-200', label: 'Work Trip' },
    remote: { bg: 'bg-purple-50 text-purple-700 hover:bg-purple-100', text: 'text-purple-700', border: 'border-purple-200', label: 'Remote Work' },
    late: { bg: 'bg-orange-50 text-orange-700 hover:bg-orange-100', text: 'text-orange-700', border: 'border-orange-200', label: 'Late Arrival' },
    absent: { bg: 'bg-rose-50 text-rose-700 hover:bg-rose-100', text: 'text-rose-700', border: 'border-rose-200', label: 'Absent' },
    weekly_off: { bg: 'bg-slate-100 text-slate-500 hover:bg-slate-200', text: 'text-slate-500', border: 'border-slate-200', label: 'Weekly Off' },
    holiday: { bg: 'bg-slate-100 text-indigo-700 border-indigo-100 hover:bg-indigo-50/50', text: 'text-indigo-700', border: 'border-indigo-200', label: 'Holiday' },
  };

  // Quick action: get record for active grid cell
  const getCellRecord = (day: number) => {
    const dStr = day < 10 ? `0${day}` : `${day}`;
    const mStr = calendarMonth < 10 ? `0${calendarMonth}` : `${calendarMonth}`;
    const dateQuery = `${calendarYear}-${mStr}-${dStr}`;

    const existing = attendance.find(r => r.employeeId === employee.id && r.date === dateQuery);
    if (existing) return existing;

    // Fallback block - check if holiday or weekend
    const check = isWorkingDay(dateQuery);
    if (!check.working) {
      return {
        date: dateQuery,
        status: check.reason?.startsWith('Holiday') ? 'holiday' : 'weekly_off',
        employeeRemarks: check.reason,
      } as Partial<AttendanceRecord>;
    }

    // Is it in past?
    if (new Date(dateQuery) < new Date(todayStr)) {
      return {
        date: dateQuery,
        status: 'absent' as AttendanceStatus,
        employeeRemarks: 'No log recorded'
      } as Partial<AttendanceRecord>;
    }

    return null;
  };

  // Check if account status and disable attendance
  const isPaused = employee.status === 'paused';
  const isSuspended = employee.status === 'suspended';
  const isBlocked = isPaused || isSuspended;

  const getSystemStatusExplanation = () => {
    if (isPaused) return 'Your account status is currently PAUSED. Existing logs remain readable, but attendance checks are disabled.';
    if (isSuspended) return 'Your account is currently SUSPENDED. Please coordinate with HR operations.';
    if (employee.status !== 'active') return `Internal Status is currently ${employee.status.toUpperCase()}.`;
    return null;
  };

  return (
    <div id="employee-view-root" className="max-w-7xl mx-auto px-4 py-8">
      {/* Header and status alerts */}
      <div id="employee-header-card" className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 bg-slate-100 rounded-2xl overflow-hidden shadow-inner border border-slate-200 flex-shrink-0">
            {employee.photo ? (
              <img src={employee.photo} alt={employee.name} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
            ) : (
              <div className="h-full w-full flex items-center justify-center bg-indigo-50 text-indigo-600 font-bold text-xl">
                {employee.name.charAt(0)}
              </div>
            )}
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">{employee.name}</h1>
            <p className="text-sm text-slate-500 font-medium">{employee.designation} • {employee.department}</p>
            <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-indigo-500" /> Default Branch: <span className="font-medium text-slate-600">{branch.name}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1.5 self-stretch md:self-auto justify-between border-t md:border-t-0 border-slate-100 pt-4 md:pt-0">
          <div className="flex items-center gap-2">
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Status:</span>
            <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase ${
              employee.status === 'active' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
              employee.status === 'paused' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
              'bg-rose-50 text-rose-700 border border-rose-100'
            }`}>
              {employee.status}
            </span>
          </div>
          <p className="text-xs text-slate-400">ID: {employee.id}</p>
        </div>
      </div>

      {isBlocked && (
        <div id="blocked-status-banner" className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3 items-center mb-8 text-amber-900">
          <ShieldAlert className="w-6 h-6 text-amber-600 flex-shrink-0" />
          <div>
            <p className="font-semibold text-sm">Attendance Logging Offline</p>
            <p className="text-xs opacity-90">{getSystemStatusExplanation()}</p>
          </div>
        </div>
      )}

      {/* Tabs navigation */}
      <div id="employee-mode-tabs" className="flex border-b border-slate-200 gap-6 mb-8 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab('attendance')}
          className={`flex items-center gap-2 pb-3.5 text-sm font-semibold border-b-2 transition outline-none cursor-pointer ${
            activeTab === 'attendance'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Attendance Clock</span>
        </button>
        <button
          onClick={() => setActiveTab('leave')}
          className={`flex items-center gap-2 pb-3.5 text-sm font-semibold border-b-2 transition cursor-pointer ${
            activeTab === 'leave'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Request Leave</span>
        </button>
        <button
          onClick={() => setActiveTab('trips')}
          className={`flex items-center gap-2 pb-3.5 text-sm font-semibold border-b-2 transition cursor-pointer ${
            activeTab === 'trips'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          <span>Work Trips</span>
        </button>
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 pb-3.5 text-sm font-semibold border-b-2 transition cursor-pointer ${
            activeTab === 'profile'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <User className="w-4 h-4" />
          <span>My Profile & Logs</span>
        </button>
      </div>

      {/* Tabs contents */}
      {activeTab === 'attendance' && (
        <div id="employee-attendance-flow" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Clock Panel on Left */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-850 shadow-lg relative overflow-hidden">
              <div className="relative z-10">
                <div className="flex justify-between items-center mb-6">
                  <span className="text-indigo-400 text-xs font-extrabold uppercase tracking-widest bg-indigo-500/10 px-2.5 py-1 rounded-md border border-indigo-500/10">
                    REALTIME COMPLIANCE
                  </span>
                  <div className="flex items-center gap-1.5 text-xs text-slate-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span>System Clock Ready</span>
                  </div>
                </div>

                <div className="text-center py-4">
                  <p className="text-4xl font-extrabold tracking-tight font-mono text-white">
                    {currentTime.toLocaleTimeString()}
                  </p>
                  <p className="text-slate-400 text-sm mt-1.5 font-medium">
                    {currentTime.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>

                <div className="mt-6 border-t border-slate-800 pt-4 text-xs text-slate-400 flex flex-col gap-2">
                  <div className="flex justify-between">
                    <span>Working Location:</span>
                    <span className="font-semibold text-slate-200">{branch.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Check-In window:</span>
                    <span className="text-slate-300 font-mono">{checkInWindow.startStr} - {checkInWindow.endStr}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Check-Out window:</span>
                    <span className="text-slate-300 font-mono">{checkOutWindow.startStr} - {checkOutWindow.endStr}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Verification Selfie Capture */}
            {!isBlocked && (!todayRecord || !todayRecord.checkOutTime) && (
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs">
                <h3 className="font-bold text-slate-800 text-sm mb-4 flex items-center gap-1.5">
                  <Camera className="w-4.5 h-4.5 text-indigo-600" />
                  Selfie Photo & Geofence Verification
                </h3>

                {/* Simulated Geolocation selection for local preview flexibility */}
                <div className="mb-4 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-bold text-slate-700">Testing Geofence Mode</label>
                    <button
                      onClick={() => setUseRealGPS(!useRealGPS)}
                      className={`text-[10px] font-bold px-2 py-0.5 rounded transition ${
                        useRealGPS ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {useRealGPS ? 'Real GPS Active' : 'Sandbox Simulated GPS'}
                    </button>
                  </div>

                  {!useRealGPS ? (
                    <div className="grid grid-cols-2 gap-1.5">
                      {(['inside', 'outside', 'remote', 'trip'] as const).map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setMockLocationType(type)}
                          className={`text-xs px-2 py-1.5 rounded-md border text-left font-medium transition ${
                            mockLocationType === type
                              ? 'bg-white border-indigo-600 text-indigo-700 shadow-2xs'
                              : 'bg-transparent border-slate-200 text-slate-500 hover:bg-slate-100'
                          }`}
                        >
                          ● {type === 'inside' ? 'Inside branch' : type === 'outside' ? 'Outside branch' : type === 'remote' ? 'Remote Location' : 'Client Site'}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-500">
                      Using device geolocation standard. The distance will be computed dynamically against <b>{branch.name}</b>.
                    </p>
                  )}
                </div>

                {/* Webcam Panel */}
                <div className="mb-4">
                  {useRealCamera && !capturedPhoto ? (
                    <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-black aspect-video flex items-center justify-center">
                      <video ref={videoRef} className="w-full h-full object-cover transform -scale-x-100" />
                      <button
                        onClick={capturePhoto}
                        className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full px-4 py-2 text-xs font-bold shadow-md flex items-center gap-1.5"
                      >
                        <Camera className="w-4 h-4" /> Snap Photo
                      </button>
                    </div>
                  ) : capturedPhoto ? (
                    <div className="relative rounded-xl overflow-hidden border border-slate-200 aspect-video bg-slate-50">
                      <img src={capturedPhoto} alt="Captured check-in" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                      <button
                        onClick={() => setCapturedPhoto(null)}
                        className="absolute top-2 right-2 bg-slate-900/80 hover:bg-slate-900 text-white rounded-full p-1.5 shadow-sm text-xs"
                        title="Retake photo"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 flex flex-col items-center justify-center text-center">
                      <span className="p-3 bg-indigo-50 text-indigo-600 rounded-full mb-3">
                        <Camera className="w-6 h-6" />
                      </span>
                      <p className="text-xs text-slate-600 font-semibold">Webcam Selfie Verification</p>
                      <p className="text-[10px] text-slate-400 mt-1 max-w-[200px]">Live picture matches daily metrics and facial audits</p>
                      <div className="mt-4 flex gap-2 w-full justify-center">
                        <button
                          onClick={startCamera}
                          className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 transition"
                        >
                          <Camera className="w-3.5 h-3.5" /> Start webcam
                        </button>
                        <div className="relative">
                          <select
                            className="bg-white border border-slate-200 text-slate-700 text-xs font-bold px-2.5 py-1.5 rounded-lg focus:outline-none cursor-pointer"
                            value={selectedMockPhoto}
                            onChange={(e) => {
                              setSelectedMockPhoto(e.target.value);
                              setCapturedPhoto(e.target.value);
                            }}
                          >
                            <option value="">-- Choose Mock Selfie --</option>
                            {MOCK_PHOTOS.map((url, i) => (
                              <option key={url} value={url}>Simulate Selfie {i + 1}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mb-4">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Remarks or notes (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Traffic traffic, client side arrival annotations"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                {/* Submitting checkin/checkout keys */}
                {!todayRecord ? (
                  <button
                    disabled={!isInsideCheckIn && todayCheck.working}
                    onClick={handleCheckInNow}
                    className={`w-full py-3 rounded-lg text-xs font-bold text-white shadow-xs transition flex items-center justify-center gap-2 cursor-pointer ${
                      !isInsideCheckIn && todayCheck.working
                        ? 'bg-slate-300 cursor-not-allowed'
                        : 'bg-emerald-600 hover:bg-emerald-700'
                    }`}
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Confirm Morning Check-In</span>
                  </button>
                ) : !todayRecord.checkOutTime ? (
                  <button
                    disabled={!isInsideCheckOut && todayCheck.working}
                    onClick={handleCheckOutNow}
                    className={`w-full py-3 rounded-lg text-xs font-bold text-white shadow-xs transition flex items-center justify-center gap-2 cursor-pointer ${
                      !isInsideCheckOut && todayCheck.working
                        ? 'bg-slate-300 cursor-not-allowed'
                        : 'bg-indigo-600 hover:bg-indigo-700'
                    }`}
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Confirm Evening Check-Out</span>
                  </button>
                ) : (
                  <div className="bg-slate-50 text-slate-500 text-center py-2 rounded-lg text-xs font-semibold border border-slate-200">
                    Daily Check-In & Check-Out completed.
                  </div>
                )}

                {/* Warning details if window locked */}
                {todayCheck.working && !isInsideCheckIn && !todayRecord && (
                  <div className="mt-3 bg-amber-50 rounded-lg p-2.5 text-[11px] text-amber-800 flex gap-2 border border-amber-100">
                    <Info className="w-4 h-4 flex-shrink-0 text-amber-600" />
                    <span>
                      You are outside the check-in window. Morning check-in is locked. Use the <b>Regularization Request</b> below.
                    </span>
                  </div>
                )}
                {todayCheck.working && todayRecord && !todayRecord.checkOutTime && !isInsideCheckOut && (
                  <div className="mt-3 bg-amber-50 rounded-lg p-2.5 text-[11px] text-amber-800 flex gap-2 border border-amber-100">
                    <Info className="w-4 h-4 flex-shrink-0 text-amber-600" />
                    <span>
                      You are outside the check-out window. Evening check-out is locked. Use the <b>Regularization Request</b> below.
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Regularization Box */}
            {!isBlocked && (
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs">
                <h3 className="font-bold text-slate-800 text-sm mb-3 flex items-center gap-1.5">
                  <AlertCircle className="w-4.5 h-4.5 text-amber-600" />
                  Request Regularization
                </h3>
                <p className="text-xs text-slate-400 mb-4">
                  Request an manual adjustment if you missed check-in/out or worked outside branches.
                </p>

                {regSuccessMess && (
                  <div className="mb-4 bg-emerald-50 border border-emerald-100 rounded-lg p-3 text-xs text-emerald-800 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    <span>Regularization submitted successfully to Owner/HR approval.</span>
                  </div>
                )}

                <form onSubmit={handleRegularizationSubmit} className="flex flex-col gap-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Log Type</label>
                      <select
                        value={regType}
                        onChange={(e) => setRegType(e.target.value as any)}
                        className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                      >
                        <option value="check_in">Morning Check-In</option>
                        <option value="check_out">Evening Check-Out</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Time (24h)</label>
                      <input
                        type="time"
                        value={regTime}
                        onChange={(e) => setRegTime(e.target.value)}
                        className="w-full border border-slate-200 rounded-lg p-1.5 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Detailed Reason File</label>
                    <textarea
                      rows={2}
                      placeholder="Explain why standard check-in failed (traffic, site work)..."
                      value={regReason}
                      onChange={(e) => setRegReason(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-2 px-4 rounded-lg transition self-end"
                  >
                    Submit Request
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Monthly Calendar and Details on Right */}
          <div className="lg:col-span-7 flex flex-col gap-8">
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs">
              {/* Calendar control header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="font-bold text-slate-800 text-base">Monthly Attendance Calendar</h3>
                  <p className="text-xs text-slate-400">Click any date to view detailed compliance markers, photos, and remarks.</p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    className="bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-lg p-1.5 focus:outline-none"
                    value={calendarMonth}
                    onChange={(e) => setCalendarMonth(Number(e.target.value))}
                  >
                    {monthNames.map((n, i) => (
                      <option key={n} value={i + 1}>{n}</option>
                    ))}
                  </select>
                  <select
                    className="bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-lg p-1.5 focus:outline-none"
                    value={calendarYear}
                    onChange={(e) => setCalendarYear(Number(e.target.value))}
                  >
                    <option value={2026}>2026</option>
                    <option value={2025}>2025</option>
                  </select>
                </div>
              </div>

              {/* Status color definitions list */}
              <div className="flex flex-wrap gap-2.5 mb-6 pb-4 border-b border-slate-100">
                {Object.values(statusColors).map((v) => (
                  <div key={v.label} className="flex items-center gap-1.5">
                    <span className={`w-3.5 h-3.5 rounded border ${v.bg} ${v.border}`}></span>
                    <span className="text-[11px] text-slate-500 font-semibold mr-2">{v.label}</span>
                  </div>
                ))}
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-2 text-center mb-4">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                  <span key={d} className="text-xs font-bold text-slate-400 py-1">{d}</span>
                ))}

                {/* Offsets */}
                {Array.from({ length: startOffset }).map((_, i) => (
                  <div key={`offset-${i}`} className="aspect-square bg-slate-50/40 rounded-lg"></div>
                ))}

                {/* Days */}
                {Array.from({ length: daysCount }).map((_, i) => {
                  const day = i + 1;
                  const rec = getCellRecord(day);
                  const status = rec?.status || 'absent';
                  const activeColor = statusColors[status as AttendanceStatus] || statusColors.absent;

                  return (
                    <button
                      key={`day-${day}`}
                      onClick={() => {
                        const dStr = day < 10 ? `0${day}` : `${day}`;
                        const mStr = calendarMonth < 10 ? `0${calendarMonth}` : `${calendarMonth}`;
                        setSelectedDayDetails({
                          day,
                          date: `${calendarYear}-${mStr}-${dStr}`,
                          record: rec
                        });
                      }}
                      className={`aspect-square p-1.5 rounded-lg border flex flex-col justify-between text-left transition cursor-pointer ${activeColor.bg} ${activeColor.border}`}
                    >
                      <span className="text-xs font-bold font-mono">{day}</span>
                      <span className="text-[9px] font-bold line-clamp-1 opacity-90 hidden sm:inline">
                        {rec?.checkInTime ? rec.checkInTime.slice(0, 5) : activeColor.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Calendar click-through Side Detail Card */}
              {selectedDayDetails && (
                <div className="mt-6 bg-slate-50 rounded-xl p-5 border border-slate-100">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm">
                        Day Details: {selectedDayDetails.day} {monthNames[calendarMonth - 1]} {calendarYear}
                      </h4>
                      <p className="text-xs font-mono text-slate-400">{selectedDayDetails.date}</p>
                    </div>
                    <button
                      onClick={() => setSelectedDayDetails(null)}
                      className="text-xs text-slate-400 hover:text-slate-800 font-bold px-2 py-0.5 rounded border border-slate-200 cursor-pointer bg-white"
                    >
                      Close Details
                    </button>
                  </div>

                  {selectedDayDetails.record ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Times and remarks */}
                      <div className="flex flex-col gap-2.5 text-xs text-slate-650">
                        <div className="flex justify-between border-b pb-1">
                          <span className="font-bold">Attendance Status:</span>
                          <span className="font-bold capitalize text-indigo-650">
                            {selectedDayDetails.record.status}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Check-In time:</span>
                          <span className="font-semibold">{selectedDayDetails.record.checkInTime || '--:--'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Check-Out time:</span>
                          <span className="font-semibold">{selectedDayDetails.record.checkOutTime || '--:--'}</span>
                        </div>

                        {selectedDayDetails.record.checkInGPS && (
                          <div className="text-[11px] bg-white p-2 rounded border mt-1">
                            <p className="font-semibold text-slate-700 flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-indigo-500" /> check-in GPS Tag
                            </p>
                            <p className="text-slate-500 text-[10px] mt-0.5">{selectedDayDetails.record.checkInGPS.address}</p>
                            <p className="text-[10px] text-slate-400">
                              Dist: {selectedDayDetails.record.checkInGPS.distanceFromOffice}m ({selectedDayDetails.record.checkInGPS.status})
                            </p>
                          </div>
                        )}

                        {selectedDayDetails.record.employeeRemarks && (
                          <div className="bg-white p-2 rounded border mt-1">
                            <p className="font-bold text-slate-700">Employee Remarks:</p>
                            <p className="text-slate-500 italic mt-0.5">{selectedDayDetails.record.employeeRemarks}</p>
                          </div>
                        )}
                        {selectedDayDetails.record.employerRemarks && (
                          <div className="bg-indigo-50 border-indigo-100 p-2 rounded border mt-1 text-indigo-900">
                            <p className="font-bold">Employer Remarks:</p>
                            <p className="opacity-90 italic mt-0.5">{selectedDayDetails.record.employerRemarks}</p>
                          </div>
                        )}
                      </div>

                      {/* Photos */}
                      <div className="flex gap-2">
                        {selectedDayDetails.record.checkInPhoto && (
                          <div className="flex-1">
                            <p className="text-[10px] font-bold text-slate-500 mb-1">check-in Photo</p>
                            <div className="h-28 rounded-lg overflow-hidden border border-slate-200">
                              <img
                                src={selectedDayDetails.record.checkInPhoto}
                                alt="Morning Verification Check"
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            </div>
                          </div>
                        )}
                        {selectedDayDetails.record.checkOutPhoto && (
                          <div className="flex-1">
                            <p className="text-[10px] font-bold text-slate-500 mb-1">check-out Photo</p>
                            <div className="h-28 rounded-lg overflow-hidden border border-slate-200">
                              <img
                                src={selectedDayDetails.record.checkOutPhoto}
                                alt="Evening Verification Check"
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">
                      No logs found for this date. (Marked absent or not registered).
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Pending Requests summary list */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs">
              <h3 className="font-bold text-slate-800 text-sm mb-4">Pending Requests Status</h3>
              <div className="space-y-3">
                {leaves.filter(l => l.employeeId === employee.id && l.status === 'pending').map(l => (
                  <div key={l.id} className="flex justify-between items-center bg-amber-50/50 p-3 rounded-lg border border-amber-100 text-xs">
                    <div>
                      <p className="font-bold text-amber-900 capitalize">Leave Request ({l.leaveType})</p>
                      <p className="text-slate-500 font-mono mt-0.5">{l.startDate} to {l.endDate}</p>
                    </div>
                    <span className="bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded text-[10px]">PENDING</span>
                  </div>
                ))}

                {trips.filter(t => t.employeeId === employee.id && t.status === 'pending').map(t => (
                  <div key={t.id} className="flex justify-between items-center bg-sky-50/50 p-3 rounded-lg border border-sky-100 text-xs">
                    <div>
                      <p className="font-bold text-sky-900">Work Trip ({t.destination})</p>
                      <p className="text-slate-500 font-mono mt-0.5">{t.startDate} to {t.endDate}</p>
                    </div>
                    <span className="bg-sky-100 text-sky-800 font-bold px-2 py-0.5 rounded text-[10px]">PENDING</span>
                  </div>
                ))}

                {regularizations.filter(r => r.employeeId === employee.id && r.status === 'pending').map(r => (
                  <div key={r.id} className="flex justify-between items-center bg-indigo-50/30 p-3 rounded-lg border border-indigo-100 text-xs">
                    <div>
                      <p className="font-bold text-indigo-900 capitalize">Regularization ({r.type.replace('_',' ')})</p>
                      <p className="text-slate-500 font-mono mt-0.5">{r.date} @ {r.time}</p>
                    </div>
                    <span className="bg-indigo-100 text-indigo-800 font-bold px-2 py-0.5 rounded text-[10px]">PENDING</span>
                  </div>
                ))}

                {leaves.filter(l => l.employeeId === employee.id && l.status === 'pending').length === 0 &&
                  trips.filter(t => t.employeeId === employee.id && t.status === 'pending').length === 0 &&
                  regularizations.filter(r => r.employeeId === employee.id && r.status === 'pending').length === 0 && (
                    <p className="text-xs text-slate-400 text-center py-2">No pending requests.</p>
                  )}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'leave' && (
        <div id="employee-leave-workspace" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6">
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs">
              <h3 className="font-bold text-slate-800 text-base mb-2">Request Leave Absence</h3>
              <p className="text-xs text-slate-400 mb-6">Leave approval is a log-first flow. Approve offline, status flag changes immediately update.</p>

              {leaveSuccessMess && (
                <div className="mb-4 bg-emerald-50 border border-emerald-100 rounded-lg p-3 text-xs text-emerald-800 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>Leave request logged successfully. No photo verification is required for leaves.</span>
                </div>
              )}

              <form onSubmit={handleLeaveSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Leave Type</label>
                    <select
                      value={leaveTypeInput}
                      onChange={(e) => setLeaveTypeInput(e.target.value as any)}
                      className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    >
                      <option value="casual">Casual Leave</option>
                      <option value="sick">Sick Leave</option>
                      <option value="other">Other emergency</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Leave Category</label>
                    <select
                      value={leaveCategoryInput}
                      onChange={(e) => setLeaveCategoryInput(e.target.value as any)}
                      className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    >
                      <option value="informed">Informed (Prior notice)</option>
                      <option value="uninformed">Uninformed (Sudden absence)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Start Date</label>
                    <input
                      type="date"
                      value={leaveStartDate}
                      onChange={(e) => setLeaveStartDate(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">End Date</label>
                    <input
                      type="date"
                      value={leaveEndDate}
                      onChange={(e) => setLeaveEndDate(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Reason for Leave</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter reason e.g. Routine dental health checkup"
                    value={leaveReason}
                    onChange={(e) => setLeaveReason(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Employee Remarks (visible to owner)</label>
                  <textarea
                    rows={3}
                    placeholder="Provide additional details or handoff notes for your tasks..."
                    value={leaveRemarksInput}
                    onChange={(e) => setLeaveRemarksInput(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-[11px] text-slate-500 flex gap-2">
                  <Info className="w-4 h-4 flex-shrink-0 text-slate-400" />
                  <span>Leaves do not require GPS check-in/out or selfies. Status represents offline approval logs.</span>
                </div>

                <button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-3 rounded-lg shadow-xs transition"
                >
                  Log Leave Request
                </button>
              </form>
            </div>
          </div>

          {/* Past Leaves log status */}
          <div className="lg:col-span-6">
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs">
              <h3 className="font-bold text-slate-800 text-base mb-4">Leave Request History</h3>
              <div className="space-y-4">
                {leaves
                  .filter(l => l.employeeId === employee.id)
                  .map(l => (
                    <div key={l.id} className="border border-slate-100 rounded-xl p-4 bg-slate-50/20 text-xs">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-bold text-slate-800 capitalize">{l.leaveType} Leave ({l.leaveCategory})</p>
                          <p className="text-slate-400 font-mono text-[10px] mt-0.5">{l.startDate} to {l.endDate}</p>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold ${
                          l.status === 'approved' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                          l.status === 'rejected' ? 'bg-rose-50 text-rose-700 border border-rose-100' :
                          'bg-amber-50 text-amber-700 border border-amber-100'
                        }`}>
                          {l.status.toUpperCase()}
                        </span>
                      </div>

                      <p className="text-slate-600 mt-1"><span className="font-bold text-slate-700">Reason:</span> {l.reason}</p>
                      {l.employeeRemarks && (
                        <p className="text-slate-500 italic mt-1"><span className="font-bold">Remarks:</span> {l.employeeRemarks}</p>
                      )}
                      {l.employerRemarks && (
                        <div className="mt-2.5 bg-indigo-50 border border-indigo-100 text-indigo-900 rounded p-2 text-[11px]">
                          <span className="font-bold">Employer Remarks:</span> {l.employerRemarks}
                        </div>
                      )}
                    </div>
                  ))}

                {leaves.filter(l => l.employeeId === employee.id).length === 0 && (
                  <p className="text-slate-400 text-center py-8">No leaves logged yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'trips' && (
        <div id="employee-trips-workspace" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6">
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs">
              <h3 className="font-bold text-slate-800 text-base mb-2">Log Official Work Trip</h3>
              <p className="text-xs text-slate-400 mb-6">Work trip registration demands photo verification of location and employee remarks.</p>

              {tripSuccessMess && (
                <div className="mb-4 bg-emerald-50 border border-emerald-100 rounded-lg p-3 text-xs text-emerald-800 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>Work trip requested successfully with required attachments.</span>
                </div>
              )}

              {tripErrors && (
                <div className="mb-4 bg-rose-50 border border-rose-100 rounded-lg p-3 text-xs text-rose-800 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600" />
                  <span>{tripErrors}</span>
                </div>
              )}

              <form onSubmit={handleTripSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Destination Target</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Cyber City corporate Hub"
                      value={tripDestination}
                      onChange={(e) => setTripDestination(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Purpose of Trip</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Supplier pricing review"
                      value={tripPurpose}
                      onChange={(e) => setTripPurpose(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Start Date</label>
                    <input
                      type="date"
                      value={tripStartDate}
                      onChange={(e) => setTripStartDate(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">End Date</label>
                    <input
                      type="date"
                      value={tripEndDate}
                      onChange={(e) => setTripEndDate(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Photo upload (Hard requirement) */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Receipt Or Site Verification Photo <span className="text-semibold text-rose-500">* (Hard requirement)</span>
                  </label>
                  {tripPhoto ? (
                    <div className="relative rounded-lg overflow-hidden border border-slate-200 w-full max-w-sm aspect-video mb-3">
                      <img src={tripPhoto} alt="Site capture" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setTripPhoto(null)}
                        className="absolute top-2 right-2 bg-slate-900/80 hover:bg-slate-900 text-white rounded-full p-1 shadow-sm text-xs"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="border border-dashed border-slate-300 rounded-lg p-5 text-center bg-slate-50 flex flex-col items-center justify-center">
                      <Upload className="w-6 h-6 text-slate-400 mb-2" />
                      <p className="text-xs text-slate-700 font-semibold mb-1">Upload Site verification picture</p>
                      <p className="text-[10px] text-slate-400 mb-3 block">Upload photo taken at client site / transport ticket</p>
                      <div className="flex gap-2">
                        <label className="bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg cursor-pointer">
                          Browse File
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handlePhotoUpload(e, setTripPhoto)}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => setTripPhoto('https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=400')}
                          className="bg-white border border-slate-200 text-slate-700 text-[10px] font-bold px-3 py-1.5 rounded-lg hover:bg-slate-50"
                        >
                          Simulate Camera snap
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Detailed Employee Remarks <span className="text-semibold text-rose-500">* (Hard requirement)</span>
                  </label>
                  <textarea
                    rows={2}
                    required
                    placeholder="You must outline meeting agendas, contact persons, or transport tracking code..."
                    value={tripRemarks}
                    onChange={(e) => setTripRemarks(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-3 rounded-lg shadow-xs transition"
                >
                  Log Official Work Trip
                </button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs">
              <h3 className="font-bold text-slate-800 text-base mb-4">Logged Work Trips Status</h3>
              <div className="space-y-4">
                {trips
                  .filter(t => t.employeeId === employee.id)
                  .map(t => (
                    <div key={t.id} className="border border-slate-100 rounded-xl p-4 bg-slate-50/20 text-xs">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <p className="font-bold text-slate-800">Trip to {t.destination}</p>
                          <p className="text-slate-400 font-mono text-[10px] mt-0.5">Purpose: {t.purpose}</p>
                          <p className="text-slate-400 font-mono text-[10px] mt-0.5">Duration: {t.startDate} to {t.endDate}</p>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold ${
                          t.status === 'approved' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                          t.status === 'rejected' ? 'bg-rose-50 text-rose-700 border border-rose-100' :
                          'bg-amber-50 text-amber-700 border border-amber-100'
                        }`}>
                          {t.status.toUpperCase()}
                        </span>
                      </div>

                      {t.photo && (
                        <div className="my-2.5 h-32 rounded overflow-hidden border">
                          <img src={t.photo} alt="Verification" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                        </div>
                      )}

                      <p className="text-slate-600 mt-1"><span className="font-bold text-slate-700">Employee Remarks:</span> {t.employeeRemarks}</p>
                      {t.employerRemarks && (
                        <div className="mt-2.5 bg-indigo-50 border border-indigo-100 text-indigo-900 rounded p-2 text-[11px]">
                          <span className="font-bold">Employer Remarks:</span> {t.employerRemarks}
                        </div>
                      )}
                    </div>
                  ))}

                {trips.filter(t => t.employeeId === employee.id).length === 0 && (
                  <p className="text-slate-400 text-center py-8">No official work trips recorded yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'profile' && (
        <div id="employee-profile-workspace" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Profile Editor form */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs">
              <div className="mb-4">
                <h3 className="font-bold text-slate-800 text-base">Editable Profile Fields</h3>
                <p className="text-xs text-slate-400">Manage your private contact details, skills, and certifications. Key organizational elements are securely locked by your employer.</p>
              </div>

              {profileSuccessMess && (
                <div className="mb-4 bg-emerald-50 border border-emerald-100 rounded-lg p-3 text-xs text-emerald-800 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>Profile updated. Field change events added to company history logs.</span>
                </div>
              )}

              <form onSubmit={handleSaveProfileForm} className="space-y-6">
                {/* Visual block */}
                <div className="bg-slate-50 rounded-xl p-4 flex flex-col sm:flex-row gap-4 items-center justify-between border">
                  <div className="flex items-center gap-3">
                    <div className="h-16 w-16 bg-white rounded-xl ornament border overflow-hidden">
                      {profileForm.photo ? (
                        <img src={profileForm.photo} alt="profile" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-xl font-bold bg-slate-100 text-slate-500">
                          {profileForm.name.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-700">Display Profile Picture</p>
                      <p className="text-[10px] text-slate-400">Upload profile image as base64</p>
                    </div>
                  </div>
                  <label className="bg-slate-900 hover:bg-slate-850 text-white text-xs font-bold py-2 px-3.5 rounded-lg cursor-pointer">
                    Change Photo
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handlePhotoUpload(e, (url) => handleProfileFieldChange('photo', url))}
                    />
                  </label>
                </div>

                {/* Submitting items general */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4.5 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={profileForm.name || ''}
                      onChange={(e) => handleProfileFieldChange('name', e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Primary Mobile *</label>
                    <input
                      type="tel"
                      required
                      value={profileForm.primaryMobile || ''}
                      onChange={(e) => handleProfileFieldChange('primaryMobile', e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Secondary Mobile</label>
                    <input
                      type="tel"
                      placeholder="Optional"
                      value={profileForm.secondaryMobile || ''}
                      onChange={(e) => handleProfileFieldChange('secondaryMobile', e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Email address</label>
                    <input
                      type="email"
                      value={profileForm.email || ''}
                      onChange={(e) => handleProfileFieldChange('email', e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">DOB (Date of Birth)</label>
                    <input
                      type="date"
                      value={profileForm.dob || ''}
                      onChange={(e) => handleProfileFieldChange('dob', e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Gender</label>
                    <select
                      value={profileForm.gender || ''}
                      onChange={(e) => handleProfileFieldChange('gender', e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    >
                      <option value="">Choose Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Blood Group</label>
                    <input
                      type="text"
                      placeholder="e.g. O+"
                      value={profileForm.bloodGroup || ''}
                      onChange={(e) => handleProfileFieldChange('bloodGroup', e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Emergency Contact Info</label>
                    <input
                      type="text"
                      placeholder="Person name & Mobile"
                      value={profileForm.emergencyContact || ''}
                      onChange={(e) => handleProfileFieldChange('emergencyContact', e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Aadhaar Card Number</label>
                    <input
                      type="text"
                      placeholder="12-digit UID"
                      value={profileForm.aadhaarNumber || ''}
                      onChange={(e) => handleProfileFieldChange('aadhaarNumber', e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">PAN Card ID</label>
                    <input
                      type="text"
                      placeholder="10-digit alpha-numeric ID"
                      value={profileForm.panNumber || ''}
                      onChange={(e) => handleProfileFieldChange('panNumber', e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Passport Number</label>
                    <input
                      type="text"
                      placeholder="e.g. Z9999999"
                      value={profileForm.passportNumber || ''}
                      onChange={(e) => handleProfileFieldChange('passportNumber', e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Driving License Number</label>
                    <input
                      type="text"
                      value={profileForm.drivingLicense || ''}
                      onChange={(e) => handleProfileFieldChange('drivingLicense', e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Home Address</label>
                  <input
                    type="text"
                    value={profileForm.address || ''}
                    onChange={(e) => handleProfileFieldChange('address', e.target.value)}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4.5 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Skills (comma separated)</label>
                    <input
                      type="text"
                      placeholder="Fleet, Routing, Supply chain"
                      value={profileForm.skills?.join(', ') || ''}
                      onChange={(e) => handleProfileFieldChange('skills', e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                      className="w-full border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Certifications (comma separated)</label>
                    <input
                      type="text"
                      placeholder="Lean Six sigma, Scrum guide"
                      value={profileForm.certifications?.join(', ') || ''}
                      onChange={(e) => handleProfileFieldChange('certifications', e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                      className="w-full border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2 px-6 rounded-lg transition"
                >
                  Save Profile Changes
                </button>
              </form>
            </div>
          </div>

          {/* Secure Restricted Locked Employer Fields on Right */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 font-medium text-slate-700">
              <h4 className="font-bold text-slate-800 text-sm mb-3 flex items-center gap-1">
                <Lock className="w-4 h-4 text-slate-500" /> Lockbox Protected Fields
              </h4>
              <p className="text-[11px] text-slate-400 mb-4 pb-3 border-b">
                The fields below represent legally locked enterprise configurations only adjustable by the Organization Owner or certified HR Managers.
              </p>

              <div className="space-y-3.5 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">Employee system ID</span>
                  <span className="font-mono font-semibold text-slate-800">{employee.id}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">Assigned Department</span>
                  <span className="font-semibold text-slate-800">{employee.department}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">Designation Title</span>
                  <span className="font-semibold text-slate-800">{employee.designation}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">Authorized Salary Scale</span>
                  <span className="font-semibold text-slate-850 font-mono">{employee.salary || 'Confidential'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">Bank accounts & routing</span>
                  <span className="font-mono text-slate-800 text-[11px] word-break-all block bg-slate-100 p-2 rounded border mt-1 select-all">
                    {employee.bankDetails || 'Not Provided'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">joining date</span>
                  <span className="font-semibold text-slate-800">{employee.joiningDate || '--'}</span>
                </div>
              </div>
            </div>

            {/* Change History Viewer */}
            <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs">
              <h4 className="font-bold text-slate-800 text-sm mb-3">Field Change History Log</h4>
              <p className="text-[11px] text-slate-400 mb-4">Complete audit trail of updates made to this profile since cataloguing.</p>

              {/* Will receive and render changes list in app level */}
              <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                <div className="border bg-slate-50 rounded p-2 text-[10px]">
                  <p className="font-bold text-slate-700">Display Profile Seeded</p>
                  <p className="text-slate-400 text-[9px] mt-0.5">Automated System Log • {employee.joiningDate || '2026-06-01'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
