export type Role = 'owner' | 'hr' | 'manager' | 'employee';

export type EmployeeStatus = 'active' | 'paused' | 'suspended' | 'resigned' | 'archived';

export interface Branch {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  radius: number; // in meters
  checkInAnchor: string; // e.g. "09:00"
  checkOutAnchor: string; // e.g. "17:00"
  weeklyOffDays: number[]; // 0 for Sunday, 6 for Saturday etc.
  holidays: { date: string; name: string }[];
}

export interface EmployeeDocument {
  id: string;
  name: string;
  fileType: string;
  uploadedAt: string;
  size: string;
}

export interface Employee {
  id: string;
  name: string;
  primaryMobile: string;
  secondaryMobile?: string;
  email?: string;
  photo?: string;
  dob?: string;
  gender?: string;
  bloodGroup?: string;
  address?: string;
  emergencyContact?: string;
  aadhaarNumber?: string;
  panNumber?: string;
  passportNumber?: string;
  drivingLicense?: string;
  joiningDate?: string;
  skills?: string[];
  certifications?: string[];
  documents?: EmployeeDocument[];
  notes?: string;
  role: Role;
  branchId: string;
  department: string;
  designation: string;
  salary: string;
  bankDetails: string;
  status: EmployeeStatus;
  reportingManagerId?: string; // Shows supervisor for reporting
}

export interface AuditLog {
  id: string;
  employeeId: string;
  changedBy: string;
  changedByName: string;
  timestamp: string;
  fieldName: string;
  oldValue: string;
  newValue: string;
}

export interface GPSData {
  latitude: number;
  longitude: number;
  address: string;
  distanceFromOffice?: number; // in meters
  status: 'inside' | 'outside' | 'remote' | 'work_trip';
}

export type AttendanceStatus =
  | 'present'
  | 'leave'
  | 'work_trip'
  | 'remote'
  | 'late'
  | 'absent'
  | 'weekly_off'
  | 'holiday';

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  branchId: string;
  date: string; // YYYY-MM-DD
  checkInTime?: string; // HH:MM:SS
  checkInPhoto?: string; // Base64 image
  checkInGPS?: GPSData;
  checkOutTime?: string; // HH:MM:SS
  checkOutPhoto?: string; // Base64 image
  checkOutGPS?: GPSData;
  status: AttendanceStatus;
  employeeRemarks?: string;
  employerRemarks?: string;
}

export interface RegularizationRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string; // YYYY-MM-DD
  type: 'check_in' | 'check_out';
  time: string; // HH:MM
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  employerRemarks?: string;
  modifiedBy?: string;
  timestamp: string;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  leaveType: 'casual' | 'sick' | 'other';
  leaveCategory: 'informed' | 'uninformed';
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  reason: string;
  employeeRemarks?: string;
  employerRemarks?: string;
  status: 'pending' | 'approved' | 'rejected';
  timestamp: string;
}

export interface WorkTripRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  destination: string;
  purpose: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  photo: string; // Base64 (mandatory)
  employeeRemarks: string; // (mandatory)
  employerRemarks?: string;
  status: 'pending' | 'approved' | 'rejected';
  timestamp: string;
}

export interface AppNotification {
  id: string;
  recipientId: string;
  title: string;
  message: string;
  timestamp: string;
  status: 'unread' | 'read';
}
