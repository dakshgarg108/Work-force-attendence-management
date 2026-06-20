import React, { useState, useEffect } from 'react';
import {
  getOrInitializeLocalStorage,
  saveToLocalStorage
} from './mockData';
import {
  Branch,
  Employee,
  AttendanceRecord,
  LeaveRequest,
  WorkTripRequest,
  RegularizationRequest,
  AuditLog,
  AppNotification,
  Role,
} from './types';
import IdentityBar from './components/IdentityBar';
import EmployeeView from './components/EmployeeView';
import OwnerHRView from './components/OwnerHRView';
import ReportingManagerView from './components/ReportingManagerView';
import AnalyticsView from './components/AnalyticsView';
import ReportsView from './components/ReportsView';
import {
  Bell,
  Clock,
  Shield,
  BarChart,
  FileText,
  User,
  LogOut,
  AlertCircle,
  Menu,
} from 'lucide-react';

export default function App() {
  const [db, setDb] = useState(() => getOrInitializeLocalStorage());

  // Global States
  const [branches, setBranches] = useState<Branch[]>(db.branches);
  const [employees, setEmployees] = useState<Employee[]>(db.employees);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(db.attendance);
  const [leaves, setLeaves] = useState<LeaveRequest[]>(db.leaves);
  const [trips, setTrips] = useState<WorkTripRequest[]>(db.trips);
  const [regularizations, setRegularizations] = useState<RegularizationRequest[]>(db.regularizations);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(db.audit_logs);
  const [notifications, setNotifications] = useState<AppNotification[]>(db.notifications);
  const [currentUserId, setCurrentUserId] = useState<string>(db.currentUserId);

  // Active workspace perspective tab for administrative/supervisor roles
  // 'admin' | 'employee' | 'analytics' | 'reports' | 'manager'
  const [activePortal, setActivePortal] = useState<'admin' | 'employee' | 'analytics' | 'reports' | 'manager'>('employee');

  const currentUserObj = employees.find(e => e.id === currentUserId) || employees[0];

  // Set default view tab based on switcher
  useEffect(() => {
    localStorage.setItem('wt_current_user_id', currentUserId);
    const updatedUserObj = employees.find(e => e.id === currentUserId) || employees[0];
    if (updatedUserObj) {
      if (updatedUserObj.role === 'owner' || updatedUserObj.role === 'hr') {
        setActivePortal('admin');
      } else if (updatedUserObj.role === 'manager') {
        setActivePortal('manager');
      } else {
        setActivePortal('employee');
      }
    }
  }, [currentUserId, employees]);

  // Sync state back to local storage
  const syncToLocal = (key: string, data: any) => {
    saveToLocalStorage(key, data);
  };

  // Helper adding automated notification
  const triggerSystemNotification = (recipientId: string, title: string, message: string) => {
    const newNotif: AppNotification = {
      id: `not_${Math.random().toString(36).substr(2, 9)}`,
      recipientId,
      title,
      message,
      timestamp: new Date().toISOString(),
      status: 'unread',
    };
    const updatedNotifs = [newNotif, ...notifications];
    setNotifications(updatedNotifs);
    syncToLocal('notifications', updatedNotifs);
  };

  // Helper log administrative audit trail
  const triggerAuditRecord = (empId: string, authorId: string, authorName: string, field: string, oldV: string, newV: string) => {
    const newAudit: AuditLog = {
      id: `aud_${Math.random().toString(36).substr(2, 9)}`,
      employeeId: empId,
      changedBy: authorId,
      changedByName: authorName,
      timestamp: new Date().toISOString(),
      fieldName: field,
      oldValue: oldV,
      newValue: newV,
    };
    const updatedLogs = [newAudit, ...auditLogs];
    setAuditLogs(updatedLogs);
    syncToLocal('audit_logs', updatedLogs);
  };

  // State update actions
  const handleAddBranch = (br: Branch) => {
    const revised = [...branches, br];
    setBranches(revised);
    syncToLocal('branches', revised);
  };

  const handleUpdateBranch = (id: string, updates: Partial<Branch>) => {
    const revised = branches.map(b => b.id === id ? { ...b, ...updates } : b);
    setBranches(revised);
    syncToLocal('branches', revised);
  };

  const handleAddEmployee = (emp: Employee) => {
    const revised = [...employees, emp];
    setEmployees(revised);
    syncToLocal('employees', revised);

    // Trigger Notification to HR
    triggerSystemNotification('emp_hr', 'New Account Registered', `${emp.name} was registered under branch id ${emp.branchId}.`);
  };

  const handleUpdateEmployee = (
    id: string,
    updates: Partial<Employee>,
    auditChanges?: Omit<AuditLog, 'id' | 'employeeId' | 'changedBy' | 'changedByName' | 'timestamp'>[]
  ) => {
    const revised = employees.map(emp => emp.id === id ? { ...emp, ...updates } : emp);
    setEmployees(revised);
    syncToLocal('employees', revised);

    // Log tracking elements
    if (auditChanges && auditChanges.length > 0) {
      auditChanges.forEach(ch => {
        triggerAuditRecord(id, currentUserObj.id, currentUserObj.name, ch.fieldName, ch.oldValue, ch.newValue);
      });
    }
  };

  const handleAddAttendance = (record: AttendanceRecord) => {
    const revised = [record, ...attendance];
    setAttendance(revised);
    syncToLocal('attendance', revised);

    // If late, notify HR
    if (record.status === 'late') {
      triggerSystemNotification('emp_hr', 'Late check-in Registered', `${currentUserObj.name} checked in late today.`);
    }
  };

  const handleUpdateAttendance = (id: string, updates: Partial<AttendanceRecord>) => {
    const revised = attendance.map(att => att.id === id ? { ...att, ...updates } : att);
    setAttendance(revised);
    syncToLocal('attendance', revised);
  };

  // Submissions Flow
  const handleLeaveSubmit = (data: Omit<LeaveRequest, 'id' | 'employeeName' | 'status' | 'timestamp'>) => {
    const req: LeaveRequest = {
      ...data,
      id: `lv_${Math.random().toString(36).substr(2, 9)}`,
      employeeName: currentUserObj.name,
      status: 'pending',
      timestamp: new Date().toISOString(),
    };
    const revised = [req, ...leaves];
    setLeaves(revised);
    syncToLocal('leaves', revised);

    // Notify Owner & manager
    triggerSystemNotification('emp_owner', 'New Leave Request', `${currentUserObj.name} requested leave.`);
    if (currentUserObj.reportingManagerId) {
      triggerSystemNotification(currentUserObj.reportingManagerId, 'New Leave Request', `${currentUserObj.name} requested leave.`);
    }
  };

  const handleTripSubmit = (data: Omit<WorkTripRequest, 'id' | 'employeeName' | 'status' | 'timestamp'>) => {
    const req: WorkTripRequest = {
      ...data,
      id: `tr_${Math.random().toString(36).substr(2, 9)}`,
      employeeName: currentUserObj.name,
      status: 'pending',
      timestamp: new Date().toISOString(),
    };
    const revised = [req, ...trips];
    setTrips(revised);
    syncToLocal('trips', revised);

    // Notify Owner & manager
    triggerSystemNotification('emp_owner', 'Work Trip Submitted', `${currentUserObj.name} logged work trip.`);
    if (currentUserObj.reportingManagerId) {
      triggerSystemNotification(currentUserObj.reportingManagerId, 'Work Trip Submitted', `${currentUserObj.name} logged work trip.`);
    }
  };

  const handleRegularizationSubmit = (data: Omit<RegularizationRequest, 'id' | 'employeeName' | 'status' | 'timestamp'>) => {
    const req: RegularizationRequest = {
      ...data,
      id: `reg_${Math.random().toString(36).substr(2, 9)}`,
      employeeName: currentUserObj.name,
      status: 'pending',
      timestamp: new Date().toISOString(),
    };
    const revised = [req, ...regularizations];
    setRegularizations(revised);
    syncToLocal('regularizations', revised);

    // Notify HR
    triggerSystemNotification('emp_hr', 'Missed Attendance Regularization requested', `${currentUserObj.name} registered correction details.`);
  };

  // Approvals operations
  const handleApproveLeave = (id: string, remarks: string) => {
    const req = leaves.find(l => l.id === id);
    if (!req) return;

    const revisedLeaves = leaves.map(l => l.id === id ? { ...l, status: 'approved' as const, employerRemarks: remarks } : l);
    setLeaves(revisedLeaves);
    syncToLocal('leaves', revisedLeaves);

    // Create a matching Attendance Leave record log
    const dateRange = getDatesBetween(req.startDate, req.endDate);
    const updatedAttendance = [...attendance];

    dateRange.forEach(date => {
      const attId = `att_${req.employeeId}_${date}`;
      const existingIdx = updatedAttendance.findIndex(r => r.id === attId);
      const leaveRec: AttendanceRecord = {
        id: attId,
        employeeId: req.employeeId,
        branchId: 'br_delhi', // default cp
        date,
        status: 'leave',
        employeeRemarks: `Leave Approved: ${req.reason}`,
        employerRemarks: remarks
      };

      if (existingIdx > -1) {
        updatedAttendance[existingIdx] = leaveRec;
      } else {
        updatedAttendance.push(leaveRec);
      }
    });

    setAttendance(updatedAttendance);
    syncToLocal('attendance', updatedAttendance);

    triggerSystemNotification(req.employeeId, 'Absence request approved', `Your leave from ${req.startDate} to ${req.endDate} was approved.`);
  };

  const handleRejectLeave = (id: string, remarks: string) => {
    const req = leaves.find(l => l.id === id);
    if (!req) return;

    const revisedLeaves = leaves.map(l => l.id === id ? { ...l, status: 'rejected' as const, employerRemarks: remarks } : l);
    setLeaves(revisedLeaves);
    syncToLocal('leaves', revisedLeaves);

    triggerSystemNotification(req.employeeId, 'Absence request REJECTED', `Your leave from ${req.startDate} was rejected: ${remarks}`);
  };

  const handleApproveTrip = (id: string, remarks: string) => {
    const req = trips.find(t => t.id === id);
    if (!req) return;

    const revisedTrips = trips.map(t => t.id === id ? { ...t, status: 'approved' as const, employerRemarks: remarks } : t);
    setTrips(revisedTrips);
    syncToLocal('trips', revisedTrips);

    // Set Trip status in Attendance logs
    const dateRange = getDatesBetween(req.startDate, req.endDate);
    const updatedAttendance = [...attendance];

    dateRange.forEach(date => {
      const attId = `att_${req.employeeId}_${date}`;
      const existingIdx = updatedAttendance.findIndex(r => r.id === attId);
      const tripRec: AttendanceRecord = {
        id: attId,
        employeeId: req.employeeId,
        branchId: 'br_delhi',
        date,
        status: 'work_trip',
        checkInTime: '09:00:00',
        checkOutTime: '18:00:00',
        checkInPhoto: req.photo,
        employeeRemarks: `Work Trip: ${req.purpose}`,
        employerRemarks: remarks
      };

      if (existingIdx > -1) {
        updatedAttendance[existingIdx] = tripRec;
      } else {
        updatedAttendance.push(tripRec);
      }
    });

    setAttendance(updatedAttendance);
    syncToLocal('attendance', updatedAttendance);

    triggerSystemNotification(req.employeeId, 'Work Trip approved', `Your trip to ${req.destination} is verified and logged.`);
  };

  const handleRejectTrip = (id: string, remarks: string) => {
    const req = trips.find(t => t.id === id);
    if (!req) return;

    const revisedTrips = trips.map(t => t.id === id ? { ...t, status: 'rejected' as const, employerRemarks: remarks } : t);
    setTrips(revisedTrips);
    syncToLocal('trips', revisedTrips);

    triggerSystemNotification(req.employeeId, 'Work Trip REJECTED', `Trip to ${req.destination} was rejected.`);
  };

  const handleApproveRegularization = (id: string, remarks: string, approvedRec?: Omit<AttendanceRecord, 'id'>) => {
    const req = regularizations.find(r => r.id === id);
    if (!req) return;

    const revisedRegs = regularizations.map(r => r.id === id ? { ...r, status: 'approved' as const, employerRemarks: remarks } : r);
    setRegularizations(revisedRegs);
    syncToLocal('regularizations', revisedRegs);

    if (approvedRec) {
      const attId = `att_${req.employeeId}_${req.date}`;
      const existing = attendance.find(r => r.id === attId);

      let updatedRecord: AttendanceRecord;
      if (existing) {
        updatedRecord = {
          ...existing,
          ...(req.type === 'check_in' ? {
            checkInTime: approvedRec.checkInTime,
            checkInGPS: approvedRec.checkInGPS
          } : {
            checkOutTime: approvedRec.checkOutTime,
            checkOutGPS: approvedRec.checkOutGPS
          }),
          employerRemarks: remarks,
          status: 'present',
        };
      } else {
        updatedRecord = {
          id: attId,
          employeeId: req.employeeId,
          branchId: 'br_delhi',
          date: req.date,
          checkInTime: req.type === 'check_in' ? approvedRec.checkInTime : undefined,
          checkInGPS: req.type === 'check_in' ? approvedRec.checkInGPS : undefined,
          checkOutTime: req.type === 'check_out' ? approvedRec.checkOutTime : undefined,
          checkOutGPS: req.type === 'check_out' ? approvedRec.checkOutGPS : undefined,
          status: 'present',
          employerRemarks: remarks,
        };
      }

      const updatedAttendance = attendance.map(att => att.id === attId ? updatedRecord : att);
      if (!attendance.some(att => att.id === attId)) {
        updatedAttendance.push(updatedRecord);
      }

      setAttendance(updatedAttendance);
      syncToLocal('attendance', updatedAttendance);
    }

    triggerSystemNotification(req.employeeId, 'Regularization Approved', `Your misses ${req.type.replace('_',' ')} on ${req.date} was approved.`);
  };

  const handleRejectRegularization = (id: string, remarks: string) => {
    const req = regularizations.find(r => r.id === id);
    if (!req) return;

    const revisedRegs = regularizations.map(r => r.id === id ? { ...r, status: 'rejected' as const, employerRemarks: remarks } : r);
    setRegularizations(revisedRegs);
    syncToLocal('regularizations', revisedRegs);

    triggerSystemNotification(req.employeeId, 'Regularization Rejected', `${req.type.replace('_',' ')} corrections on ${req.date} rejected: ${remarks}`);
  };

  // Manager endorsement methods
  const handleRecommendLeave = (leaveId: string, endorsement: string) => {
    const revisedLeaves = leaves.map(l => l.id === leaveId ? { ...l, employerRemarks: endorsement } : l);
    setLeaves(revisedLeaves);
    syncToLocal('leaves', revisedLeaves);

    // Notify corporate Owner to final sign-off
    triggerSystemNotification('emp_owner', 'Manager Leave Endorsement', `Rajesh recommended leave for ${revisedLeaves.find(l=>l.id===leaveId)?.employeeName}`);
  };

  const handleRecommendTrip = (tripId: string, endorsement: string) => {
    const revisedTrips = trips.map(t => t.id === tripId ? { ...t, employerRemarks: endorsement } : t);
    setTrips(revisedTrips);
    syncToLocal('trips', revisedTrips);

    // Notify owner
    triggerSystemNotification('emp_owner', 'Manager Trip Endorsement', `Rajesh recommended work trip for ${revisedTrips.find(t=>t.id===tripId)?.employeeName}`);
  };

  const handleAddEvaluationRemarks = (attId: string, remarksText: string) => {
    const revised = attendance.map(att => att.id === attId ? { ...att, employerRemarks: remarksText } : att);
    setAttendance(revised);
    syncToLocal('attendance', revised);
  };

  // Dates Range Generator Helper
  function getDatesBetween(startDateStr: string, endDateStr: string): string[] {
    const dates: string[] = [];
    const curr = new Date(startDateStr);
    const end = new Date(endDateStr);
    while (curr <= end) {
      dates.push(curr.toISOString().split('T')[0]);
      curr.setDate(curr.getDate() + 1);
    }
    return dates;
  }

  // Permissions switches matching criteria
  const isOwner = currentUserObj.role === 'owner';
  const isHR = currentUserObj.role === 'hr';
  const isManager = currentUserObj.role === 'manager';

  const userActiveBranch = branches.find(b => b.id === currentUserObj.branchId) || branches[0];

  return (
    <div id="application-wrapper" className="min-h-screen bg-slate-50 flex flex-col justify-between selection:bg-indigo-600 selection:text-white print:bg-white pb-12">
      {/* Test Sandbox Identity Swapper Header */}
      <IdentityBar
        employees={employees}
        currentUserId={currentUserId}
        onUserChange={setCurrentUserId}
      />

      {/* Main Enterprise Visual Header */}
      <header id="enterprise-main-header" className="bg-white border-b border-slate-200 py-3.5 px-6 flex items-center justify-between sticky top-0 z-40 shadow-xs print:hidden">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 bg-indigo-600 text-white rounded-xl shadow flex items-center justify-center font-bold text-lg tracking-tight">
            W
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 tracking-tight leading-none">Internal Operations</h2>
            <span className="text-[10px] text-slate-400 font-semibold tracking-wide uppercase">Company Attendance System</span>
          </div>
        </div>

        {/* Workspace Portal Navigation */}
        <div id="corporate-portal-navigation" className="flex items-center gap-4">
          {(isOwner || isHR) && (
            <>
              <button
                onClick={() => setActivePortal('admin')}
                className={`text-xs font-bold px-3 py-2 rounded-lg cursor-pointer transition flex items-center gap-1 ${
                  activePortal === 'admin' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-505 hover:bg-slate-100'
                }`}
              >
                <Shield className="w-4 h-4" />
                <span className="hidden sm:inline">Admin Desk</span>
              </button>
            </>
          )}

          {isManager && (
            <button
              onClick={() => setActivePortal('manager')}
              className={`text-xs font-bold px-3 py-2 rounded-lg cursor-pointer transition flex items-center gap-1 ${
                activePortal === 'manager' ? 'bg-amber-50 text-amber-700' : 'text-slate-505 hover:bg-slate-100'
              }`}
            >
              <Shield className="w-4 h-4" />
              <span className="hidden sm:inline">Manager desk</span>
            </button>
          )}

          <button
            onClick={() => setActivePortal('employee')}
            className={`text-xs font-bold px-3 py-2 rounded-lg cursor-pointer transition flex items-center gap-1 ${
              activePortal === 'employee' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-505 hover:bg-slate-100'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span className="hidden sm:inline">My Self-Service Clock</span>
          </button>

          {(isOwner || isHR || isManager) && (
            <>
              <button
                onClick={() => setActivePortal('analytics')}
                className={`text-xs font-bold px-3 py-2 rounded-lg cursor-pointer transition flex items-center gap-1 ${
                  activePortal === 'analytics' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-505 hover:bg-slate-100'
                }`}
              >
                <BarChart className="w-4 h-4" />
                <span className="hidden sm:inline">Analytics</span>
              </button>

              <button
                onClick={() => setActivePortal('reports')}
                className={`text-xs font-bold px-3 py-2 rounded-lg cursor-pointer transition flex items-center gap-1 ${
                  activePortal === 'reports' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-505 hover:bg-slate-100'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span className="hidden sm:inline">Reports</span>
              </button>
            </>
          )}

          {/* User notification panel bell */}
          <div className="relative cursor-pointer" title="In-App Realtime Alerts">
            <span className="p-2 text-slate-500 hover:bg-slate-100 rounded-full block">
              <Bell className="w-4.5 h-4.5" />
            </span>
            {notifications.filter(n => n.recipientId === currentUserId && n.status === 'unread').length > 0 && (
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-indigo-600 animate-ping"></span>
            )}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main id="workspace-viewport" className="flex-1">
        {activePortal === 'employee' && (
          <EmployeeView
            employee={currentUserObj}
            branch={userActiveBranch}
            attendance={attendance}
            leaves={leaves}
            trips={trips}
            regularizations={regularizations}
            onAddAttendance={handleAddAttendance}
            onUpdateAttendance={handleUpdateAttendance}
            onSubmitLeave={handleLeaveSubmit}
            onSubmitTrip={handleTripSubmit}
            onSubmitRegularization={handleRegularizationSubmit}
            onSaveProfile={(updatedEmployee, auditChanges) => handleUpdateEmployee(updatedEmployee.id, updatedEmployee, auditChanges)}
          />
        )}

        {activePortal === 'admin' && (isOwner || isHR) && (
          <OwnerHRView
            currentUser={currentUserObj}
            employees={employees}
            branches={branches}
            attendance={attendance}
            leaves={leaves}
            trips={trips}
            regularizations={regularizations}
            auditLogs={auditLogs}
            onAddBranch={handleAddBranch}
            onUpdateBranch={handleUpdateBranch}
            onAddEmployee={handleAddEmployee}
            onUpdateEmployee={handleUpdateEmployee}
            onApproveLeave={handleApproveLeave}
            onRejectLeave={handleRejectLeave}
            onApproveTrip={handleApproveTrip}
            onRejectTrip={handleRejectTrip}
            onApproveRegularization={handleApproveRegularization}
            onRejectRegularization={handleRejectRegularization}
          />
        )}

        {activePortal === 'manager' && isManager && (
          <ReportingManagerView
            currentManager={currentUserObj}
            employees={employees}
            branches={branches}
            attendance={attendance}
            leaves={leaves}
            trips={trips}
            onAddEmployerRemarks={handleAddEvaluationRemarks}
            onRecommendLeave={handleRecommendLeave}
            onRecommendTrip={handleRecommendTrip}
          />
        )}

        {activePortal === 'analytics' && (isOwner || isHR || isManager) && (
          <AnalyticsView
            employees={employees}
            branches={branches}
            attendance={attendance}
            leaves={leaves}
          />
        )}

        {activePortal === 'reports' && (isOwner || isHR || isManager) && (
          <ReportsView
            employees={employees}
            branches={branches}
            attendance={attendance}
          />
        )}
      </main>
    </div>
  );
}
