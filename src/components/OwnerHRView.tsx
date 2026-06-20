import React, { useState } from 'react';
import {
  Employee,
  Branch,
  AttendanceRecord,
  LeaveRequest,
  WorkTripRequest,
  RegularizationRequest,
  AuditLog,
  EmployeeStatus,
  Role,
} from '../types';
import {
  Users,
  MapPin,
  Clock,
  CheckCircle,
  XCircle,
  Plus,
  Search,
  Upload,
  UserCheck,
  Calendar,
  AlertTriangle,
  FileText,
  DollarSign,
  TrendingUp,
  FileCheck,
  Layers,
  Edit2,
  Trash2,
  History,
  Info,
} from 'lucide-react';

interface OwnerHRViewProps {
  currentUser: Employee;
  employees: Employee[];
  branches: Branch[];
  attendance: AttendanceRecord[];
  leaves: LeaveRequest[];
  trips: WorkTripRequest[];
  regularizations: RegularizationRequest[];
  auditLogs: AuditLog[];
  onAddBranch: (b: Branch) => void;
  onUpdateBranch: (id: string, updates: Partial<Branch>) => void;
  onAddEmployee: (e: Employee) => void;
  onUpdateEmployee: (id: string, updates: Partial<Employee>, auditChanges?: Omit<AuditLog, 'id' | 'employeeId' | 'changedBy' | 'changedByName' | 'timestamp'>[]) => void;
  onApproveLeave: (id: string, employerRemarks: string) => void;
  onRejectLeave: (id: string, employerRemarks: string) => void;
  onApproveTrip: (id: string, employerRemarks: string) => void;
  onRejectTrip: (id: string, employerRemarks: string) => void;
  onApproveRegularization: (id: string, employerRemarks: string, approvedRecord?: Omit<AttendanceRecord, 'id'>) => void;
  onRejectRegularization: (id: string, employerRemarks: string) => void;
}

export default function OwnerHRView({
  currentUser,
  employees,
  branches,
  attendance,
  leaves,
  trips,
  regularizations,
  auditLogs,
  onAddBranch,
  onUpdateBranch,
  onAddEmployee,
  onUpdateEmployee,
  onApproveLeave,
  onRejectLeave,
  onApproveTrip,
  onRejectTrip,
  onApproveRegularization,
  onRejectRegularization,
}: OwnerHRViewProps) {
  const [activeSegment, setActiveSegment] = useState<'dashboard' | 'employees' | 'branches' | 'approvals'>('dashboard');

  // Search and filter states
  const [empSearch, setEmpSearch] = useState('');
  const [selectedBranchFilter, setSelectedBranchFilter] = useState('');

  // Target employee modal for full inspect/edit
  const [selectedInspectingEmp, setSelectedInspectingEmp] = useState<Employee | null>(null);
  const [viewingAuditLogEmpId, setViewingAuditLogEmpId] = useState<string | null>(null);

  // New Employee fields form
  const [showAddEmpModal, setShowAddEmpModal] = useState(false);
  const [newEmpName, setNewEmpName] = useState('');
  const [newEmpMobile, setNewEmpMobile] = useState('');
  const [newEmpEmail, setNewEmpEmail] = useState('');
  const [newEmpRole, setNewEmpRole] = useState<Role>('employee');
  const [newEmpBranch, setNewEmpBranch] = useState(branches[0]?.id || '');
  const [newEmpDept, setNewEmpDept] = useState('Logistics');
  const [newEmpDesignation, setNewEmpDesignation] = useState('Executive Specialist');
  const [newEmpSalary, setNewEmpSalary] = useState('₹35,000 / month');
  const [newEmpBank, setNewEmpBank] = useState('');

  // New Branch form modal
  const [showAddBranchModal, setShowAddBranchModal] = useState(false);
  const [newBrName, setNewBrName] = useState('');
  const [newBrAddress, setNewBrAddress] = useState('');
  const [newBrLat, setNewBrLat] = useState('28.6139');
  const [newBrLng, setNewBrLng] = useState('77.2090');
  const [newBrRadius, setNewBrRadius] = useState('200');
  const [newBrInAnchor, setNewBrInAnchor] = useState('09:00');
  const [newBrOutAnchor, setNewBrOutAnchor] = useState('17:30');
  const [newBrOffDays, setNewBrOffDays] = useState<number[]>([0]); // Sunday default

  // Custom remarks input in Approvals
  const [approvalRemarksMap, setApprovalRemarksMap] = useState<Record<string, string>>({});

  const handleApprovalRemarksChange = (reqId: string, val: string) => {
    setApprovalRemarksMap(prev => ({ ...prev, [reqId]: val }));
  };

  const getTodayDateStr = () => {
    return new Date().toISOString().split('T')[0];
  };
  const todayStr = getTodayDateStr();

  // Metrics computing
  const computeDashboardStats = () => {
    const todayRecs = attendance.filter(r => r.date === todayStr);

    let present = 0;
    let late = 0;
    let onLeave = 0;
    let onTrip = 0;
    let remoteCount = 0;

    todayRecs.forEach(r => {
      if (r.status === 'present') present++;
      if (r.status === 'late') {
        present++;
        late++;
      }
      if (r.status === 'remote') {
        present++;
        remoteCount++;
      }
      if (r.status === 'leave') onLeave++;
      if (r.status === 'work_trip') onTrip++;
    });

    const activeCount = employees.filter(e => e.status === 'active').length;
    const absentCount = Math.max(0, activeCount - present - onLeave - onTrip);

    return {
      activeCount,
      present,
      late,
      onLeave,
      onTrip,
      remoteCount,
      absentCount,
    };
  };

  const stats = computeDashboardStats();

  // Submit methods
  const handleAddNewEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmpName.trim() || !newEmpMobile.trim()) {
      alert("Name and Primary Mobile phone number are mandatory.");
      return;
    }

    const brandNewEmpId = `emp_${Math.random().toString(36).substr(2, 9)}`;
    const brandNewEmp: Employee = {
      id: brandNewEmpId,
      name: newEmpName,
      primaryMobile: newEmpMobile,
      email: newEmpEmail,
      role: newEmpRole,
      branchId: newEmpBranch,
      department: newEmpDept,
      designation: newEmpDesignation,
      salary: newEmpSalary,
      bankDetails: newEmpBank,
      status: 'active',
      joiningDate: todayStr,
      skills: [],
      certifications: [],
      documents: []
    };

    onAddEmployee(brandNewEmp);
    setShowAddEmpModal(false);

    // Reset fields
    setNewEmpName('');
    setNewEmpMobile('');
    setNewEmpEmail('');
    setNewEmpBank('');
  };

  const handleAddNewBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBrName.trim() || !newBrAddress.trim()) {
      alert("Branch Name and physical address are required.");
      return;
    }

    const brandNewBrId = `br_${Math.random().toString(36).substr(2, 9)}`;
    const brandNewBranch: Branch = {
      id: brandNewBrId,
      name: newBrName,
      address: newBrAddress,
      latitude: parseFloat(newBrLat) || 0,
      longitude: parseFloat(newBrLng) || 0,
      radius: parseFloat(newBrRadius) || 200,
      checkInAnchor: newBrInAnchor,
      checkOutAnchor: newBrOutAnchor,
      weeklyOffDays: newBrOffDays,
      holidays: []
    };

    onAddBranch(brandNewBranch);
    setShowAddBranchModal(false);

    // Reset Fields
    setNewBrName('');
    setNewBrAddress('');
    setNewBrLat('28.6139');
    setNewBrLng('77.2090');
    setNewBrRadius('200');
    setNewBrInAnchor('09:00');
    setNewBrOutAnchor('17:30');
    setNewBrOffDays([0]);
  };

  // Editing existing employee locked administrative properties
  const handleAdminUpdateEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInspectingEmp) return;

    const baseEmp = employees.find(emp => emp.id === selectedInspectingEmp.id);
    if (!baseEmp) return;

    // Track administrative changes in history logger
    const changes: Omit<AuditLog, 'id' | 'employeeId' | 'changedBy' | 'changedByName' | 'timestamp'>[] = [];
    const fieldsToTrack: (keyof Employee)[] = ['department', 'designation', 'salary', 'bankDetails', 'status', 'role', 'branchId'];

    fieldsToTrack.forEach(field => {
      const orig = baseEmp[field];
      const revised = selectedInspectingEmp[field];
      if (orig !== revised) {
        changes.push({
          fieldName: field.charAt(0).toUpperCase() + field.slice(1),
          oldValue: (orig || '').toString(),
          newValue: (revised || '').toString()
        });
      }
    });

    onUpdateEmployee(baseEmp.id, selectedInspectingEmp, changes);
    setSelectedInspectingEmp(null);
    alert("Employee administrative fields and compliance statuses updated successfully.");
  };

  // Generate compliance table status per employee today
  const getEmployeeTodayStatus = (empId: string) => {
    const rec = attendance.find(r => r.employeeId === empId && r.date === todayStr);
    if (rec) return rec;

    // Is employee on approved leave or trip today?
    const leave = leaves.find(l => l.employeeId === empId && l.status === 'approved' && todayStr >= l.startDate && todayStr <= l.endDate);
    if (leave) {
      return { status: 'leave', employeeRemarks: `System approved offline Leave: ${leave.reason}` } as Partial<AttendanceRecord>;
    }

    const trip = trips.find(t => t.employeeId === empId && t.status === 'approved' && todayStr >= t.startDate && todayStr <= t.endDate);
    if (trip) {
      return { status: 'work_trip', employeeRemarks: `On trip (Destination: ${trip.destination})` } as Partial<AttendanceRecord>;
    }

    return null;
  };

  // Switch checklist off-day mapping
  const toggleOffDay = (day: number) => {
    setNewBrOffDays(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  // Holidays catalog addition per branch
  const [selectedBranchIdForHoliday, setSelectedBranchIdForHoliday] = useState('');
  const [newHolidayName, setNewHolidayName] = useState('');
  const [newHolidayDate, setNewHolidayDate] = useState(todayStr);

  const handleAddHolidayToBranch = (branchId: string) => {
    if (!newHolidayName.trim()) {
      alert("Please supply a holiday name descriptor.");
      return;
    }
    const target = branches.find(b => b.id === branchId);
    if (!target) return;

    const revisedHolidays = [...(target.holidays || []), { date: newHolidayDate, name: newHolidayName }];
    onUpdateBranch(branchId, { holidays: revisedHolidays });
    setNewHolidayName('');
    alert(`Success: ${newHolidayName} registered as custom calendar holiday.`);
  };

  return (
    <div id="employer-portal-root" className="max-w-7xl mx-auto px-4 py-8">
      {/* Upper Navigation Rail */}
      <div id="employer-portal-nav" className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8 bg-slate-900 text-white rounded-2xl p-5 border shadow-lg border-slate-800">
        <div className="flex items-center gap-3">
          <Layers className="w-6 h-6 text-indigo-400" />
          <div>
            <h1 className="font-bold text-base tracking-tight">Administrative Suite Control</h1>
            <p className="text-xs text-slate-400">Manage Delhi Headquarters and other Logistics Hubs branches</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveSegment('dashboard')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
              activeSegment === 'dashboard' ? 'bg-indigo-600 text-white shadow' : 'bg-slate-800 hover:bg-slate-700 text-slate-350'
            }`}
          >
            Operations Dashboard
          </button>
          <button
            onClick={() => setActiveSegment('employees')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
              activeSegment === 'employees' ? 'bg-indigo-600 text-white shadow' : 'bg-slate-800 hover:bg-slate-700 text-slate-350'
            }`}
          >
            Employee Files ({employees.length})
          </button>
          <button
            onClick={() => setActiveSegment('branches')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
              activeSegment === 'branches' ? 'bg-indigo-600 text-white shadow' : 'bg-slate-800 hover:bg-slate-700 text-slate-350'
            }`}
          >
            Branches Config ({branches.length})
          </button>
          <button
            onClick={() => setActiveSegment('approvals')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition relative ${
              activeSegment === 'approvals' ? 'bg-indigo-600 text-white shadow' : 'bg-slate-800 hover:bg-slate-700 text-slate-350'
            }`}
          >
            Approval Pending
            {(leaves.filter(l=>l.status==='pending').length + trips.filter(t=>t.status==='pending').length + regularizations.filter(r=>r.status==='pending').length) > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white rounded-full h-4 w-4 text-[9px] flex items-center justify-center font-bold font-mono">
                {leaves.filter(l=>l.status==='pending').length + trips.filter(t=>t.status==='pending').length + regularizations.filter(r=>r.status==='pending').length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Main Operations Dashboard */}
      {activeSegment === 'dashboard' && (
        <div id="employer-dashboard-segment" className="space-y-8 animate-fade-in">
          {/* Daily metrics ticker counters */}
          <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
            <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-2xs">
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Present Today</span>
              <span className="text-2xl font-bold text-emerald-600 font-mono">{stats.present}</span>
              <span className="text-[10px] text-slate-400 block mt-1">{stats.activeCount} Active total</span>
            </div>

            <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-2xs">
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Late Entries</span>
              <span className="text-2xl font-bold text-orange-500 font-mono">{stats.late}</span>
              <span className="text-[10px] text-slate-400 block mt-1">Requires grace check</span>
            </div>

            <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-2xs">
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Approved Leave</span>
              <span className="text-2xl font-bold text-amber-600 font-mono">{stats.onLeave}</span>
              <span className="text-[10px] text-slate-400 block mt-1">Offline logs approved</span>
            </div>

            <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-2xs">
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">On Work Trip</span>
              <span className="text-2xl font-bold text-sky-600 font-mono">{stats.onTrip}</span>
              <span className="text-[10px] text-slate-400 block mt-1">Mandatory photo logged</span>
            </div>

            <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-2xs">
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Remote Work</span>
              <span className="text-2xl font-bold text-purple-600 font-mono">{stats.remoteCount}</span>
              <span className="text-[10px] text-slate-400 block mt-1">Digital workspace</span>
            </div>

            <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-2xs bg-rose-50/20 border-rose-100">
              <span className="text-[10px] uppercase font-bold text-rose-500 block tracking-wider">Absent / Unmarked</span>
              <span className="text-2xl font-bold text-rose-650 font-mono">{stats.absentCount}</span>
              <span className="text-[10px] text-rose-400 block mt-1">Absent default state</span>
            </div>
          </div>

          {/* Today's live employees presence grid list */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="font-bold text-slate-800 text-base">Realtime Staff Operations Room</h3>
                <p className="text-xs text-slate-400">Current work statuses across delhi headquarters and other logistical hubs</p>
              </div>
              <div className="flex gap-2 w-full md:w-auto">
                <div className="relative flex-1 md:flex-initial">
                  <span className="absolute left-2.5 top-2.5 text-slate-400"><Search className="w-4 h-4" /></span>
                  <input
                    type="text"
                    placeholder="Filter by name..."
                    value={empSearch}
                    onChange={(e) => setEmpSearch(e.target.value)}
                    className="w-full pl-8 pr-3.5 py-1.5 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <select
                  value={selectedBranchFilter}
                  onChange={(e) => setSelectedBranchFilter(e.target.value)}
                  className="bg-white border border-slate-200 rounded-lg text-xs p-1.5 font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="">All Branches</option>
                  {branches.map(b => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-450 font-semibold uppercase tracking-wider">
                    <th className="py-2.5 px-4 rounded-l-md">Staff Identity</th>
                    <th className="py-2.5 px-4">Work location</th>
                    <th className="py-2.5 px-4 font-normal">Check-In Info</th>
                    <th className="py-2.5 px-4 font-normal">Check-Out Info</th>
                    <th className="py-2.5 px-4">Today's Presence</th>
                    <th className="py-2.5 px-4 rounded-r-md text-right">Inspect Log</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-650 font-medium">
                  {employees
                    .filter(emp => emp.name.toLowerCase().includes(empSearch.toLowerCase()))
                    .filter(emp => !selectedBranchFilter || emp.branchId === selectedBranchFilter)
                    .map(emp => {
                      const todayLog = getEmployeeTodayStatus(emp.id);
                      const branchText = branches.find(b => b.id === emp.branchId)?.name || 'Default';

                      return (
                        <tr key={emp.id} className="hover:bg-slate-50/50">
                          <td className="py-3 px-4 flex items-center gap-2.5">
                            <div className="h-8 w-8 rounded-lg overflow-hidden border">
                              {emp.photo ? (
                                <img src={emp.photo} alt="profile" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                              ) : (
                                <div className="h-full w-full flex items-center justify-center font-bold bg-indigo-50 text-indigo-600 rounded">
                                  {emp.name.charAt(0)}
                                </div>
                              )}
                            </div>
                            <div>
                              <p className="font-bold text-slate-800">{emp.name}</p>
                              <p className="text-[10px] text-slate-400 font-semibold uppercase">{emp.designation}</p>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-slate-600 text-[11px]">{branchText}</td>
                          <td className="py-3 px-4">
                            {todayLog?.checkInTime ? (
                              <div className="flex flex-col">
                                <span className="font-bold text-slate-800 tracking-tight font-mono">{todayLog.checkInTime}</span>
                                {todayLog.checkInGPS && (
                                  <span className={`text-[9px] font-bold uppercase ${
                                    todayLog.checkInGPS.status === 'inside' ? 'text-emerald-500' : 'text-amber-500'
                                  }`}>
                                    ● {todayLog.checkInGPS.status === 'inside' ? 'Inside branch' : 'Outside Branch'} ({todayLog.checkInGPS.distanceFromOffice}m)
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-slate-400">--:--</span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            {todayLog?.checkOutTime ? (
                              <div className="flex flex-col">
                                <span className="font-bold text-slate-800 tracking-tight font-mono">{todayLog.checkOutTime}</span>
                                {todayLog.checkOutGPS && (
                                  <span className={`text-[9px] font-bold uppercase ${
                                    todayLog.checkOutGPS.status === 'inside' ? 'text-emerald-500' : 'text-amber-500'
                                  }`}>
                                    ● {todayLog.checkOutGPS.status === 'inside' ? 'Inside branch' : 'Outside Branch'}
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-slate-400">--:--</span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                              todayLog?.status === 'present' ? 'bg-emerald-50 border-emerald-100 text-emerald-700' :
                              todayLog?.status === 'late' ? 'bg-orange-50 border-orange-100 text-orange-600' :
                              todayLog?.status === 'leave' ? 'bg-amber-50 border-amber-100 text-amber-700' :
                              todayLog?.status === 'work_trip' ? 'bg-sky-50 border-sky-100 text-sky-700' :
                              todayLog?.status === 'remote' ? 'bg-purple-50 border-purple-100 text-purple-700' :
                              'bg-rose-50 border-rose-100 text-rose-500'
                            }`}>
                              {todayLog?.status || 'unmarked'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              onClick={() => {
                                setEmpSearch(emp.name);
                                setActiveSegment('employees');
                              }}
                              className="text-xs font-bold text-indigo-650 hover:text-indigo-800"
                            >
                              Details
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Employees Administration catalogue segment */}
      {activeSegment === 'employees' && (
        <div id="employees-segment" className="space-y-6 animate-fade-in">
          <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-100 shadow-2xs">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Staff Catalog Directory</h3>
              <p className="text-xs text-slate-400">Total {employees.length} accounts configured</p>
            </div>
            <button
              onClick={() => setShowAddEmpModal(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2 px-3.5 rounded-lg flex items-center gap-1.5 transition"
            >
              <Plus className="w-4 h-4" /> Add New Staff
            </button>
          </div>

          {/* Add Employee Form overlay modal dialog */}
          {showAddEmpModal && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-2xl border border-slate-150 p-6 max-w-xl w-full shadow-2xl relative max-h-[90vh] overflow-y-auto">
                <button
                  type="button"
                  onClick={() => setShowAddEmpModal(false)}
                  className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 font-bold text-xs"
                >
                  ✕ Close
                </button>

                <h3 className="font-bold text-slate-900 text-base mb-6 pb-2 border-b">Configure New Staff Profile</h3>
                <form onSubmit={handleAddNewEmployee} className="space-y-4 text-xs">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
                      <input
                        type="text" required placeholder="e.g. Aman Verma"
                        value={newEmpName} onChange={(e) => setNewEmpName(e.target.value)}
                        className="w-full border p-2 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Primary Mobile *</label>
                      <input
                        type="tel" required placeholder="eg. 9560123456"
                        value={newEmpMobile} onChange={(e) => setNewEmpMobile(e.target.value)}
                        className="w-full border p-2 rounded-lg"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Email address</label>
                      <input
                        type="email" placeholder="e.g. aman@company.com"
                        value={newEmpEmail} onChange={(e) => setNewEmpEmail(e.target.value)}
                        className="w-full border p-2 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Assigned Department</label>
                      <input
                        type="text" value={newEmpDept} onChange={(e) => setNewEmpDept(e.target.value)}
                        className="w-full border p-2 rounded-lg"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Designation Title</label>
                      <input
                        type="text" value={newEmpDesignation} onChange={(e) => setNewEmpDesignation(e.target.value)}
                        className="w-full border p-2 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Salary Base Scale</label>
                      <input
                        type="text" value={newEmpSalary} onChange={(e) => setNewEmpSalary(e.target.value)}
                        className="w-full border p-2 rounded-lg"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Administrative Role Mapping</label>
                      <select
                        value={newEmpRole} onChange={(e) => setNewEmpRole(e.target.value as Role)}
                        className="w-full bg-white border p-2 rounded-lg"
                      >
                        <option value="employee">Standard Employee</option>
                        <option value="manager">Reporting Manager</option>
                        <option value="hr">HR Manager</option>
                        <option value="owner">Corporate Owner</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Assigned Branch Location</label>
                      <select
                        value={newEmpBranch} onChange={(e) => setNewEmpBranch(e.target.value)}
                        className="w-full bg-white border p-2 rounded-lg"
                      >
                        {branches.map(b => (
                          <option key={b.id} value={b.id}>{b.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Private Bank accounts routing details</label>
                    <input
                      type="text" placeholder="Axis Bank, Acc: 91401..."
                      value={newEmpBank} onChange={(e) => setNewEmpBank(e.target.value)}
                      className="w-full border p-2 rounded-lg"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-indigo-650 hover:bg-indigo-700 text-white font-bold p-3 rounded-lg"
                  >
                    Register Employee Account
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* Main List Layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {employees.map(emp => {
              const currentStatus = emp.status;
              const branchText = branches.find(b => b.id === emp.branchId)?.name || 'Delhi';

              return (
                <div key={emp.id} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-2xs flex flex-col justify-between text-xs gap-4 relative">
                  <div>
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="h-10 w-10 bg-slate-100 border rounded-lg overflow-hidden flex-shrink-0">
                          {emp.photo ? (
                            <img src={emp.photo} alt="profile" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                          ) : (
                            <div className="h-full w-full bg-indigo-50 text-indigo-600 rounded flex items-center justify-center font-bold text-sm">
                              {emp.name.charAt(0)}
                            </div>
                          )}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-800 text-sm">{emp.name}</h4>
                          <p className="text-slate-400 font-semibold text-[10px] uppercase">{emp.designation}</p>
                        </div>
                      </div>

                      <span className={`px-2 py-0.5 rounded uppercase font-bold text-[9px] border ${
                        currentStatus === 'active' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                        currentStatus === 'paused' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                        'bg-rose-50 text-rose-500 border-rose-100'
                      }`}>
                        {currentStatus}
                      </span>
                    </div>

                    <div className="bg-slate-50 rounded-lg p-2.5 border text-slate-600 space-y-1 my-2">
                      <p><span className="font-extrabold text-slate-500">Branch:</span> {branchText}</p>
                      <p><span className="font-extrabold text-slate-500">Contact:</span> {emp.primaryMobile}</p>
                      <p><span className="font-extrabold text-slate-500">Administrative Role:</span> {emp.role.toUpperCase()}</p>
                      <p><span className="font-extrabold text-slate-500">Department:</span> {emp.department} • <span className="font-bold">Salary:</span> {emp.salary}</p>
                    </div>
                  </div>

                  <div className="flex gap-2 border-t pt-3.5 justify-between">
                    <button
                      onClick={() => setViewingAuditLogEmpId(viewingAuditLogEmpId === emp.id ? null : emp.id)}
                      className="text-xs text-slate-400 hover:text-slate-800 font-bold flex items-center gap-1"
                    >
                      <History className="w-3.5 h-3.5 text-indigo-500" />
                      <span>{viewingAuditLogEmpId === emp.id ? 'Hide History' : 'View Audit Trail'}</span>
                    </button>

                    <button
                      onClick={() => setSelectedInspectingEmp(emp)}
                      className="bg-slate-900 border text-white font-bold px-3 py-1.5 rounded-lg hover:bg-slate-800 cursor-pointer"
                    >
                      Modify Profile (Locked Admin Fields)
                    </button>
                  </div>

                  {/* Audit Logs expand block */}
                  {viewingAuditLogEmpId === emp.id && (
                    <div className="mt-2 bg-slate-50 border rounded-lg p-3 text-[11px] text-slate-600 space-y-2">
                      <p className="font-bold text-slate-700 border-b pb-1">Comprehensive Edits Trail</p>
                      {auditLogs.filter(log => log.employeeId === emp.id).map(log => (
                        <div key={log.id} className="border-b border-dashed border-slate-200 pb-1.5 last:border-0 text-[10px]">
                          <p className="text-slate-400 font-bold">{new Date(log.timestamp).toLocaleString()} • by {log.changedByName}</p>
                          <p className="mt-0.5">
                            Changed Field <b>{log.fieldName}</b>: <span className="line-through opacity-60">{log.oldValue}</span> → <span className="font-bold text-indigo-650">{log.newValue}</span>
                          </p>
                        </div>
                      ))}
                      {auditLogs.filter(log => log.employeeId === emp.id).length === 0 && (
                        <p className="text-slate-400 italic">No previous modifications logged.</p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Inspected/Edit Administrative Modals */}
          {selectedInspectingEmp && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-2xl border border-slate-150 p-6 max-w-lg w-full shadow-2xl relative max-h-[90vh] overflow-y-auto text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setSelectedInspectingEmp(null)}
                  className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 font-bold text-xs cursor-pointer"
                >
                  ✕ Close
                </button>

                <h3 className="font-bold text-slate-900 text-sm mb-4">Modify Restricted Administrative Parameters</h3>
                <p className="text-[10px] text-slate-400 mb-6 font-normal">
                  You are editing sensitive credentials for <b>{selectedInspectingEmp.name}</b>. All modifications will trigger instant ledger audit records logging the old vs new state.
                </p>

                <form onSubmit={handleAdminUpdateEmployee} className="space-y-4">
                  <div>
                    <label className="block text-slate-700 mb-1">Employee Operational Status</label>
                    <select
                      value={selectedInspectingEmp.status}
                      onChange={(e) => setSelectedInspectingEmp(prev => prev ? ({ ...prev, status: e.target.value as EmployeeStatus }) : null)}
                      className="w-full bg-white border p-2 rounded-lg"
                    >
                      <option value="active">Active (Standard)</option>
                      <option value="paused">Paused (Check-In disabled, History safe)</option>
                      <option value="suspended">Suspended (All locks active)</option>
                      <option value="resigned">Resigned</option>
                      <option value="archived">Archived</option>
                    </select>

                    <div className="mt-1 bg-amber-50 p-2 rounded text-[10px] font-normal text-amber-800 flex gap-1.5 border border-amber-100">
                      <Info className="w-3.5 h-3.5 flex-shrink-0 text-amber-600" />
                      <span>
                        Paused employees are completely blocked from registering selfies, check-ins, or other logging states today.
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-700 mb-1">Company Department</label>
                      <input
                        type="text"
                        value={selectedInspectingEmp.department || ''}
                        onChange={(e) => setSelectedInspectingEmp(prev => prev ? ({ ...prev, department: e.target.value }) : null)}
                        className="w-full border p-2 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-700 mb-1">Role Designation title</label>
                      <input
                        type="text"
                        value={selectedInspectingEmp.designation || ''}
                        onChange={(e) => setSelectedInspectingEmp(prev => prev ? ({ ...prev, designation: e.target.value }) : null)}
                        className="w-full border p-2 rounded-lg"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-700 mb-1">Administrative Role Access</label>
                      <select
                        value={selectedInspectingEmp.role}
                        onChange={(e) => setSelectedInspectingEmp(prev => prev ? ({ ...prev, role: e.target.value as any }) : null)}
                        className="w-full bg-white border p-2 rounded-lg"
                      >
                        <option value="employee">Employee</option>
                        <option value="manager">Reporting Manager</option>
                        <option value="hr">HR Manager</option>
                        <option value="owner">Owner</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-700 mb-1">Assign Branch Office</label>
                      <select
                        value={selectedInspectingEmp.branchId}
                        onChange={(e) => setSelectedInspectingEmp(prev => prev ? ({ ...prev, branchId: e.target.value }) : null)}
                        className="w-full bg-white border p-2 rounded-lg"
                      >
                        {branches.map(b => (
                          <option key={b.id} value={b.id}>{b.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-700 mb-1">Private Salary scale</label>
                    <input
                      type="text"
                      value={selectedInspectingEmp.salary || ''}
                      onChange={(e) => setSelectedInspectingEmp(prev => prev ? ({ ...prev, salary: e.target.value }) : null)}
                      className="w-full border p-2 rounded-lg font-mono text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 mb-1">Bank routing Details (Employer control)</label>
                    <textarea
                      rows={2}
                      value={selectedInspectingEmp.bankDetails || ''}
                      onChange={(e) => setSelectedInspectingEmp(prev => prev ? ({ ...prev, bankDetails: e.target.value }) : null)}
                      className="w-full border p-2 rounded-lg font-mono text-xs"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-slate-900 text-white font-bold py-2.5 rounded-lg shadow cursor-pointer transition hover:bg-slate-800"
                  >
                    Confirm restricted administrative updates
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {activeSegment === 'branches' && (
        <div id="branches-segment" className="space-y-6 animate-fade-in">
          <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-100 shadow-2xs">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Branches Configuration Hub</h3>
              <p className="text-xs text-slate-400">Total {branches.length} branches registered</p>
            </div>
            <button
              onClick={() => setShowAddBranchModal(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2 px-3.5 rounded-lg flex items-center gap-1.5 transition"
            >
              <Plus className="w-4 h-4" /> Register New Branch
            </button>
          </div>

          {/* Add Branch overlay Modal dialog */}
          {showAddBranchModal && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-2xl border border-slate-150 p-6 max-w-lg w-full shadow-2xl relative max-h-[90vh] overflow-y-auto text-xs">
                <button
                  type="button"
                  onClick={() => setShowAddBranchModal(false)}
                  className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 font-bold"
                >
                  ✕ Close
                </button>

                <h3 className="font-bold text-slate-900 text-base mb-6">Create New Branch Location</h3>
                <form onSubmit={handleAddNewBranch} className="space-y-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Branch Name Target *</label>
                    <input
                      type="text" required placeholder="e.g. Noida Logistics Hub"
                      value={newBrName} onChange={(e) => setNewBrName(e.target.value)}
                      className="w-full border p-2 rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Physical Address *</label>
                    <input
                      type="text" required placeholder="Full physical postal address for routing lookup"
                      value={newBrAddress} onChange={(e) => setNewBrAddress(e.target.value)}
                      className="w-full border p-2 rounded-lg"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Center Lat</label>
                      <input
                        type="text" required
                        value={newBrLat} onChange={(e) => setNewBrLat(e.target.value)}
                        className="w-full border p-2 rounded-lg font-mono text-[11px]"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Center Lng</label>
                      <input
                        type="text" required
                        value={newBrLng} onChange={(e) => setNewBrLng(e.target.value)}
                        className="w-full border p-2 rounded-lg font-mono text-[11px]"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Radius limit (m)</label>
                      <input
                        type="number" required
                        value={newBrRadius} onChange={(e) => setNewBrRadius(e.target.value)}
                        className="w-full border p-2 rounded-lg font-mono text-[11px]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Morning check-in Anchor</label>
                      <input
                        type="time" required
                        value={newBrInAnchor} onChange={(e) => setNewBrInAnchor(e.target.value)}
                        className="w-full border p-2 rounded-lg font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Evening check-out Anchor</label>
                      <input
                        type="time" required
                        value={newBrOutAnchor} onChange={(e) => setNewBrOutAnchor(e.target.value)}
                        className="w-full border p-2 rounded-lg font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="block font-bold text-slate-700 mb-2">Weekly Off Days</span>
                    <div className="flex flex-wrap gap-1.5">
                      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, i) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => toggleOffDay(i)}
                          className={`px-3 py-1.5 border rounded-lg text-[10px] font-bold uppercase transition ${
                            newBrOffDays.includes(i) ? 'bg-indigo-600 text-white border-indigo-650' : 'bg-transparent text-slate-505 hover:bg-slate-50'
                          }`}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-indigo-650 hover:bg-indigo-700 text-white font-bold p-3 rounded-lg"
                  >
                    Confirm Register Branch Location
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* Branch list grid display */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {branches.map(b => (
              <div key={b.id} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-2xs font-semibold text-xs text-slate-650 flex flex-col justify-between gap-4">
                <div>
                  <h4 className="font-bold text-slate-800 text-sm mb-1.5 flex items-center gap-1.5">
                    <MapPin className="text-indigo-500 w-4 h-4" /> {b.name}
                  </h4>
                  <p className="text-slate-400 font-normal">{b.address}</p>

                  <div className="bg-slate-50 border p-3 rounded-lg my-3 space-y-1 bg-slate-50/50">
                    <p><span className="text-slate-500">Check-In Anchor time:</span> <b className="font-mono text-slate-800">{b.checkInAnchor}</b> (Window: {parseInt(b.checkInAnchor)-1}:00 to {parseInt(b.checkInAnchor)+1}:00)</p>
                    <p><span className="text-slate-500">Check-Out Anchor time:</span> <b className="font-mono text-slate-800">{b.checkOutAnchor}</b> (Window: {parseInt(b.checkOutAnchor)-1}:00 to {parseInt(b.checkOutAnchor)+1}:00)</p>
                    <p><span className="text-slate-500">Center Coordinates:</span> <code className="bg-slate-200/50 px-1 rounded">{b.latitude.toFixed(5)}, {b.longitude.toFixed(5)}</code> (Radius: {b.radius}m)</p>
                    <p><span className="text-slate-500">Weekly Offs:</span><b> {b.weeklyOffDays.map(d => ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d]).join(', ')}</b></p>
                  </div>

                  {/* Registered custom Holidays List */}
                  <div className="border border-indigo-100/40 rounded-lg p-2.5 bg-indigo-50/5/10">
                    <span className="block text-[10px] font-bold uppercase text-slate-400 mb-2">Registered Branch Holidays ({b.holidays?.length || 0})</span>
                    <div className="space-y-1.5 max-h-24 overflow-y-auto">
                      {b.holidays?.map((h, i) => (
                        <div key={i} className="flex justify-between items-center text-[10px] bg-slate-50 border p-1.5 rounded">
                          <span className="font-bold text-slate-800">{h.name}</span>
                          <span className="font-mono text-slate-400">{h.date}</span>
                        </div>
                      ))}
                      {(!b.holidays || b.holidays.length === 0) && (
                        <p className="text-[10px] text-slate-400 font-normal italic">No direct holidays logged.</p>
                      )}
                    </div>

                    {/* Quick inline add holiday tool */}
                    {selectedBranchIdForHoliday === b.id ? (
                      <div className="mt-2.5 border-t pt-2 gap-2 flex flex-col items-end">
                        <div className="grid grid-cols-2 gap-1.5 w-full">
                          <input
                            type="text" required placeholder="eg. Rama Navami"
                            value={newHolidayName} onChange={(e) => setNewHolidayName(e.target.value)}
                            className="w-full bg-white border border-slate-200 text-[10px] p-1.5 rounded"
                          />
                          <input
                            type="date"
                            value={newHolidayDate} onChange={(e) => setNewHolidayDate(e.target.value)}
                            className="w-full bg-white border border-slate-200 text-[10px] p-1 rounded"
                          />
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={() => setSelectedBranchIdForHoliday('')}
                            className="text-[9px] hover:bg-slate-200 text-slate-500 px-2 py-1 rounded"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => handleAddHolidayToBranch(b.id)}
                            className="text-[9px] bg-indigo-600 text-white font-bold px-2 py-1 rounded"
                          >
                            Register
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setSelectedBranchIdForHoliday(b.id)}
                        className="text-[10px] font-bold text-indigo-650 hover:text-indigo-800 mt-2.5 flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> Register holiday
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Approvals and validation pending operations segment */}
      {activeSegment === 'approvals' && (
        <div id="approvals-segment" className="space-y-6 animate-fade-in">
          {/* Upper general indicator */}
          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-2xs font-semibold text-xs text-slate-650">
            <h3 className="font-bold text-slate-800 text-sm">Corporate Action Approvals Center</h3>
            <p className="text-xs text-slate-400 font-normal">Review leave logs, work trips site files, and missed attendance regularization requested by logistics employees</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 text-xs font-semibold">
            {/* Leaves segment */}
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
              <h4 className="font-bold text-slate-800 text-sm pb-1.5 border-b">
                Pending Leaves Queue ({leaves.filter(l => l.status === 'pending').length})
              </h4>

              <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
                {leaves
                  .filter(l => l.status === 'pending')
                  .map(l => (
                    <div key={l.id} className="border border-slate-150 rounded-xl p-4 bg-slate-50/40 text-slate-600 text-xs">
                      <div className="flex justify-between items-start mb-2 border-b pb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="p-1 bg-amber-50 text-amber-700 rounded-md uppercase font-bold text-[9px]">{l.leaveType}</span>
                          <div>
                            <p className="font-bold text-slate-800">{l.employeeName}</p>
                            <span className="text-[10px] text-slate-400 capitalize">{l.leaveCategory} leave</span>
                          </div>
                        </div>
                        <span className="font-mono text-slate-400">{l.startDate} to {l.endDate}</span>
                      </div>

                      <p className="mt-2 text-slate-800"><span className="font-extrabold text-slate-500">Reason:</span> {l.reason}</p>
                      {l.employeeRemarks && (
                        <p className="mt-1 italic text-slate-400"><span className="font-bold text-slate-500">Employee remarks:</span> {l.employeeRemarks}</p>
                      )}

                      <div className="mt-3.5 pt-2 border-t flex flex-col gap-2">
                        <input
                          type="text"
                          placeholder="Add approve/reject Employer remarks..."
                          value={approvalRemarksMap[l.id] || ''}
                          onChange={(e) => handleApprovalRemarksChange(l.id, e.target.value)}
                          className="w-full bg-white border border-slate-200 text-xs p-2 rounded-lg focus:ring-1 focus:ring-amber-500"
                        />
                        <div className="flex justify-end gap-2 text-xs font-bold text-white">
                          <button
                            onClick={() => onRejectLeave(l.id, approvalRemarksMap[l.id] || '')}
                            className="bg-rose-600 hover:bg-rose-700 px-3.5 py-1.5 rounded-lg text-[11px] cursor-pointer"
                          >
                            Reject Leave
                          </button>
                          <button
                            onClick={() => onApproveLeave(l.id, approvalRemarksMap[l.id] || '')}
                            className="bg-emerald-600 hover:bg-emerald-700 px-3.5 py-1.5 rounded-lg text-[11px] cursor-pointer"
                          >
                            Approve Leave
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                {leaves.filter(l => l.status === 'pending').length === 0 && (
                  <p className="text-slate-400 text-center py-10">No pending leave logs.</p>
                )}
              </div>
            </div>

            {/* Work Trips segment */}
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
              <h4 className="font-bold text-slate-800 text-sm pb-1.5 border-b">
                Pending Trips Site Verification ({trips.filter(t => t.status === 'pending').length})
              </h4>

              <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
                {trips
                  .filter(t => t.status === 'pending')
                  .map(t => (
                    <div key={t.id} className="border border-slate-150 rounded-xl p-4 bg-slate-50/40 text-slate-600 text-xs text-slate-600">
                      <div className="flex justify-between items-start mb-2 border-b pb-1.5">
                        <div>
                          <p className="font-bold text-slate-800">{t.employeeName}</p>
                          <span className="text-[10px] text-slate-400">Target Destination: {t.destination}</span>
                        </div>
                        <span className="font-mono text-slate-400">{t.startDate} to {t.endDate}</span>
                      </div>

                      <div className="mt-2.5 space-y-1.5">
                        <p className="text-slate-800"><span className="font-extrabold text-slate-500">Trip Purpose:</span> {t.purpose}</p>
                        <p className="text-slate-800"><span className="font-extrabold text-slate-500">Employee Remarks *</span> {t.employeeRemarks}</p>
                      </div>

                      {t.photo && (
                        <div className="my-3.5 h-44 rounded-lg overflow-hidden border border-slate-200">
                          <img src={t.photo} alt="Verification proof" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                        </div>
                      )}

                      <div className="mt-3.5 pt-2 border-t flex flex-col gap-2">
                        <input
                          type="text"
                          placeholder="Add approve/reject Employer remarks..."
                          value={approvalRemarksMap[t.id] || ''}
                          onChange={(e) => handleApprovalRemarksChange(t.id, e.target.value)}
                          className="w-full bg-white border border-slate-200 text-xs p-2 rounded-lg focus:ring-1 focus:ring-indigo-500"
                        />
                        <div className="flex justify-end gap-2 text-xs font-bold text-white">
                          <button
                            onClick={() => onRejectTrip(t.id, approvalRemarksMap[t.id] || '')}
                            className="bg-rose-600 hover:bg-rose-700 px-3.5 py-1.5 rounded-lg text-[11px] cursor-pointer"
                          >
                            Reject Trip
                          </button>
                          <button
                            onClick={() => onApproveTrip(t.id, approvalRemarksMap[t.id] || '')}
                            className="bg-sky-600 hover:bg-sky-700 px-3.5 py-1.5 rounded-lg text-[11px] cursor-pointer"
                          >
                            Approve Trip
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                {trips.filter(t => t.status === 'pending').length === 0 && (
                  <p className="text-slate-400 text-center py-10">No pending work trip requests.</p>
                )}
              </div>
            </div>

            {/* Attendance Regularization segment */}
            <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
              <h4 className="font-bold text-slate-800 text-sm pb-1.5 border-b">
                Pending Missed Attendance Regularization ({regularizations.filter(r => r.status === 'pending').length})
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto">
                {regularizations
                  .filter(r => r.status === 'pending')
                  .map(r => (
                    <div key={r.id} className="border border-slate-150 rounded-xl p-4 bg-slate-50/40 text-slate-650 text-xs">
                      <div className="flex justify-between items-start mb-2 border-b pb-1.5">
                        <div>
                          <p className="font-bold text-slate-850">{r.employeeName}</p>
                          <span className="text-[10px] text-slate-400 font-mono">Date: {r.date}</span>
                        </div>
                        <span className="bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold px-2 py-0.5 rounded text-[10px] uppercase">
                          {r.type.replace('_',' ')} @ {r.time}
                        </span>
                      </div>

                      <p className="mt-2 text-slate-800 font-normal"><span className="font-extrabold text-slate-500">Reason:</span> {r.reason}</p>

                      <div className="mt-4 pt-2 border-t flex flex-col gap-2">
                        <input
                          type="text"
                          placeholder="Add approval remarks..."
                          value={approvalRemarksMap[r.id] || ''}
                          onChange={(e) => handleApprovalRemarksChange(r.id, e.target.value)}
                          className="w-full bg-white border border-slate-200 text-xs p-2 rounded-lg focus:ring-1 focus:ring-indigo-500"
                        />
                        <div className="flex justify-end gap-2 text-xs font-bold text-white">
                          <button
                            onClick={() => onRejectRegularization(r.id, approvalRemarksMap[r.id] || '')}
                            className="bg-rose-600 hover:bg-rose-700 px-3 py-1 rounded-lg text-[10px] cursor-pointer"
                          >
                            Reject
                          </button>
                          <button
                            onClick={() => {
                              // Standard manual check-in object passed for regularization registration
                              const mockGPS = {
                                latitude: 0,
                                longitude: 0,
                                address: 'Regularized via system override panel',
                                status: 'remote' as const,
                              };

                              onApproveRegularization(r.id, approvalRemarksMap[r.id] || '', {
                                employeeId: r.employeeId,
                                branchId: 'br_delhi', // fallback default
                                date: r.date,
                                checkInTime: r.type === 'check_in' ? `${r.time}:00` : undefined,
                                checkOutTime: r.type === 'check_out' ? `${r.time}:00` : undefined,
                                checkInGPS: r.type === 'check_in' ? mockGPS : undefined,
                                checkOutGPS: r.type === 'check_out' ? mockGPS : undefined,
                                status: 'present',
                              });
                            }}
                            className="bg-emerald-600 hover:bg-emerald-700 px-3 py-1 rounded-lg text-[10px] cursor-pointer"
                          >
                            Approve Override
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>

              {regularizations.filter(r => r.status === 'pending').length === 0 && (
                <p className="text-slate-400 text-center py-6">No missed check-in/out regularizations requested.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
