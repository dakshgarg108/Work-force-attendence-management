import { Branch, Employee, AttendanceRecord, LeaveRequest, WorkTripRequest, RegularizationRequest, AuditLog, AppNotification } from './types';

export const INITIAL_BRANCHES: Branch[] = [
  {
    id: 'br_delhi',
    name: 'Delhi Headquarters',
    address: 'Connaught Place, Block E, New Delhi, 110001',
    latitude: 28.613939,
    longitude: 77.209015,
    radius: 150, // 150 meters
    checkInAnchor: '09:00',
    checkOutAnchor: '17:30',
    weeklyOffDays: [0, 6], // Sunday, Saturday
    holidays: [
      { date: '2026-01-26', name: 'Republic Day' },
      { date: '2026-08-15', name: 'Independence Day' },
      { date: '2026-10-02', name: 'Gandhi Jayanti' },
      { date: '2026-12-25', name: 'Christmas' },
    ],
  },
  {
    id: 'br_noida',
    name: 'Noida Logistics Hub',
    address: 'Sector 62, Industrial Area, Noida, UP, 201301',
    latitude: 28.6273,
    longitude: 77.3725,
    radius: 250, // 250 meters
    checkInAnchor: '08:30',
    checkOutAnchor: '17:00',
    weeklyOffDays: [0], // Only Sunday off
    holidays: [
      { date: '2026-01-26', name: 'Republic Day' },
      { date: '2026-05-01', name: 'Labour Day' },
      { date: '2026-08-15', name: 'Independence Day' },
    ],
  },
  {
    id: 'br_remote',
    name: 'Remote Digital Team',
    address: 'Virtual Workspace',
    latitude: 0,
    longitude: 0,
    radius: 9999999, // global
    checkInAnchor: '10:00',
    checkOutAnchor: '18:00',
    weeklyOffDays: [0, 6],
    holidays: [
      { date: '2026-01-26', name: 'Republic Day' },
    ],
  },
];

export const INITIAL_EMPLOYEES: Employee[] = [
  {
    id: 'emp_owner',
    name: 'Daksh Owner',
    primaryMobile: '9999988888',
    email: 'daksh.dis08@gmail.com',
    dob: '1990-05-12',
    gender: 'Male',
    bloodGroup: 'O+',
    address: 'South Extension, New Delhi',
    role: 'owner',
    branchId: 'br_delhi',
    department: 'Executive Office',
    designation: 'Managing Director & Owner',
    salary: '₹2,50,000 / month',
    bankDetails: 'HDFC Bank, Acc: 50100012345678, IFSC: HDFC0000101',
    status: 'active',
    joiningDate: '2020-01-10',
    skills: ['Leadership', 'Operations', 'Finance'],
    certifications: ['MBA - FMS Delhi'],
    documents: [
      { id: 'doc_1', name: 'Incorporation_Certificate.pdf', fileType: 'pdf', uploadedAt: '2026-01-11', size: '1.2 MB' }
    ]
  },
  {
    id: 'emp_hr',
    name: 'Priya Sharma',
    primaryMobile: '9876543210',
    email: 'priya.hr@company.com',
    dob: '1994-08-25',
    gender: 'Female',
    bloodGroup: 'A+',
    address: 'Sector 15, Noida',
    role: 'hr',
    branchId: 'br_delhi',
    department: 'Human Resources',
    designation: 'Senior HR Manager',
    salary: '₹85,000 / month',
    bankDetails: 'ICICI Bank, Acc: 000401567890, IFSC: ICIC0000004',
    status: 'active',
    joiningDate: '2022-03-15',
    skills: ['Talent Acquisition', 'Statutory Compliance', 'Conflict Resolution'],
    certifications: ['SHRM-CP', 'HR Analytics Certification'],
    documents: [
      { id: 'doc_2', name: 'Resume_Priya.pdf', fileType: 'pdf', uploadedAt: '2026-02-15', size: '450 KB' }
    ]
  },
  {
    id: 'emp_manager',
    name: 'Rajesh Kumar',
    primaryMobile: '9812345678',
    email: 'rajesh.kumar@company.com',
    dob: '1987-11-04',
    gender: 'Male',
    bloodGroup: 'B+',
    address: 'Dwarka Sector 10, New Delhi',
    role: 'manager',
    branchId: 'br_delhi',
    department: 'Operations & Engineering',
    designation: 'Director of Logistics Operations',
    salary: '₹1,20,000 / month',
    bankDetails: 'SBI, Acc: 30123456789, IFSC: SBIN0001234',
    status: 'active',
    joiningDate: '2021-06-01',
    skills: ['Logistics Management', 'Team Management', 'Agile Operations'],
    certifications: ['PMP Certified', 'Six Sigma Green Belt'],
    documents: []
  },
  {
    id: 'emp_aman',
    name: 'Aman Verma',
    primaryMobile: '9560123456',
    secondaryMobile: '9891123456',
    email: 'aman.verma@company.com',
    dob: '1998-02-18',
    gender: 'Male',
    bloodGroup: 'AB+',
    address: 'Lajpat Nagar, New Delhi',
    emergencyContact: 'Suresh Verma (Father) - 9891000000',
    aadhaarNumber: '1234-5678-9012',
    panNumber: 'ABCDE1234F',
    role: 'employee',
    branchId: 'br_delhi',
    reportingManagerId: 'emp_manager',
    department: 'Logistics',
    designation: 'Senior Logistics Specialist',
    salary: '₹45,000 / month',
    bankDetails: 'Axis Bank, Acc: 9140100456789, IFSC: UTIB0000214',
    status: 'active',
    joiningDate: '2024-02-01',
    skills: ['Fleet Dispatch', 'Supply Chain Coordination', 'Billing'],
    certifications: ['Supply Chain Logistics Foundations'],
    documents: [
      { id: 'doc_3', name: 'Aadhaar_Aman.pdf', fileType: 'pdf', uploadedAt: '2026-02-20', size: '220 KB' }
    ]
  },
  {
    id: 'emp_sneha',
    name: 'Sneha Patel',
    primaryMobile: '9711223344',
    email: 'sneha.patel@company.com',
    dob: '1999-07-31',
    gender: 'Female',
    bloodGroup: 'O-',
    address: 'Indirapuram, Ghaziabad',
    role: 'employee',
    branchId: 'br_noida',
    reportingManagerId: 'emp_manager',
    department: 'Warehouse Operations',
    designation: 'Inventory Coordinator',
    salary: '₹38,000 / month',
    bankDetails: 'HDFC Bank, Acc: 501002234455, IFSC: HDFC0000521',
    status: 'active',
    joiningDate: '2024-09-15',
    skills: ['Inventory Audit', 'WMS Software', 'Barcode Operations'],
    certifications: [],
    documents: []
  },
  {
    id: 'emp_rahul',
    name: 'Rahul Gupta',
    primaryMobile: '9953344556',
    email: 'rahul.gupta@company.com',
    dob: '1995-12-05',
    gender: 'Male',
    role: 'employee',
    branchId: 'br_delhi',
    reportingManagerId: 'emp_manager',
    department: 'Engineering',
    designation: 'Infrastructure Engineer',
    salary: '₹50,000 / month',
    bankDetails: 'Kotak Bank, Acc: 2011234567, IFSC: KKBK0000172',
    status: 'paused', // Paused employees cannot mark attendance
    joiningDate: '2023-11-10',
    skills: ['Network Security', 'Linux Admin'],
    certifications: [],
    documents: []
  },
  {
    id: 'emp_suspended',
    name: 'Vikram Singh',
    primaryMobile: '9822334455',
    email: 'vikram.singh@company.com',
    role: 'employee',
    branchId: 'br_noida',
    reportingManagerId: 'emp_manager',
    department: 'Warehouse Operations',
    designation: 'Warehouse Assistant',
    salary: '₹22,000 / month',
    bankDetails: 'SBI, Acc: 3991234567, IFSC: SBIN0004512',
    status: 'suspended',
    joiningDate: '2025-01-15',
    skills: [],
    certifications: [],
    documents: []
  }
];

// Seed attendance logs for past 15 days (e.g. June 5 to June 19, 2026)
export const generateMockAttendance = (): AttendanceRecord[] => {
  const records: AttendanceRecord[] = [];
  const employeesToLog = ['emp_aman', 'emp_sneha', 'emp_manager', 'emp_hr', 'emp_rahul'];
  
  // Base date June 5 to June 19, 2026
  for (let d = 5; d <= 19; d++) {
    const dayStr = d < 10 ? `0${d}` : `${d}`;
    const date = `2026-06-${dayStr}`;
    const dayOfWeek = new Date(date).getDay(); // 0 Sunday, 6 Saturday

    employeesToLog.forEach(empId => {
      // Find employee details
      const emp = INITIAL_EMPLOYEES.find(e => e.id === empId);
      if (!emp) return;

      const branchId = emp.branchId;
      const isDelhi = branchId === 'br_delhi';
      const isWeekend = isDelhi ? [0, 6].includes(dayOfWeek) : [0].includes(dayOfWeek);

      if (isWeekend) {
        records.push({
          id: `att_${empId}_${date}`,
          employeeId: empId,
          branchId,
          date,
          status: 'weekly_off',
          employeeRemarks: 'Weekend Off',
        });
        return;
      }

      // Rahul Gupta is paused since June 15, before that he was active
      if (empId === 'emp_rahul' && d >= 15) {
        // No logs or marked absent
        records.push({
          id: `att_${empId}_${date}`,
          employeeId: empId,
          branchId,
          date,
          status: 'absent',
          employeeRemarks: 'Account Paused',
        });
        return;
      }

      // Mock random statuses
      // 80% Present on time, 10% Late, 5% Leave, 5% Work Trip
      const rand = Math.random();
      if (rand < 0.75) {
        // Present
        const checkInMin = Math.floor(Math.random() * 20); // 0 to 19 mins
        const checkInTime = `08:${45 + checkInMin}:22`;
        const checkOutTime = `17:${30 + Math.floor(Math.random() * 20)}:45`;
        records.push({
          id: `att_${empId}_${date}`,
          employeeId: empId,
          branchId,
          date,
          checkInTime,
          checkOutTime,
          status: 'present',
          checkInPhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
          checkOutPhoto: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200',
          checkInGPS: {
            latitude: isDelhi ? 28.613945 : 28.62731,
            longitude: isDelhi ? 77.20902 : 77.37252,
            address: isDelhi ? 'Connaught Place Main Circle' : 'Sector 62 Cluster Alpha',
            distanceFromOffice: Math.floor(Math.random() * 15),
            status: 'inside',
          },
          checkOutGPS: {
            latitude: isDelhi ? 28.613955 : 28.62729,
            longitude: isDelhi ? 77.20901 : 77.37255,
            address: isDelhi ? 'Connaught Place Main Circle' : 'Sector 62 Cluster Alpha',
            distanceFromOffice: Math.floor(Math.random() * 20),
            status: 'inside',
          },
        });
      } else if (rand < 0.88) {
        // Late Check-In
        const checkInTime = `09:${45 + Math.floor(Math.random() * 15)}:10`;
        const checkOutTime = `17:40:00`;
        records.push({
          id: `att_${empId}_${date}`,
          employeeId: empId,
          branchId,
          date,
          checkInTime,
          checkOutTime,
          status: 'late',
          checkInPhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
          checkOutPhoto: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200',
          checkInGPS: {
            latitude: isDelhi ? 28.61396 : 28.62734,
            longitude: isDelhi ? 77.2091 : 77.3726,
            address: isDelhi ? 'Connaught Place Crossing' : 'Sector 62 Near Metro Gate',
            distanceFromOffice: Math.floor(Math.random() * 45),
            status: 'inside',
          },
          employeeRemarks: 'Stuck in traffic jam near bypass road',
          employerRemarks: 'Late entry pardoned'
        });
      } else if (rand < 0.94) {
        // Leave
        records.push({
          id: `att_${empId}_${date}`,
          employeeId: empId,
          branchId,
          date,
          status: 'leave',
          employeeRemarks: 'Pre-approved Casual Leave',
        });
      } else {
        // Work Trip
        records.push({
          id: `att_${empId}_${date}`,
          employeeId: empId,
          branchId,
          date,
          status: 'work_trip',
          checkInTime: '09:12:00',
          checkOutTime: '18:30:00',
          checkInPhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
          employeeRemarks: 'Client onboarding meeting at Gurugram Corporate Park',
          employerRemarks: 'Expense reimbursement approved'
        });
      }
    });
  }

  return records;
};

export const INITIAL_LEAVES: LeaveRequest[] = [
  {
    id: 'lv_1',
    employeeId: 'emp_aman',
    employeeName: 'Aman Verma',
    leaveType: 'sick',
    leaveCategory: 'informed',
    startDate: '2026-06-12',
    endDate: '2026-06-12',
    reason: 'Suffering from viral fever. Doctor advised rest.',
    employeeRemarks: 'I will submit prescription later.',
    employerRemarks: 'Get well soon, Aman. Approved.',
    status: 'approved',
    timestamp: '2026-06-11T18:30:00Z',
  },
  {
    id: 'lv_2',
    employeeId: 'emp_sneha',
    employeeName: 'Sneha Patel',
    leaveType: 'casual',
    leaveCategory: 'uninformed',
    startDate: '2026-06-18',
    endDate: '2026-06-18',
    reason: 'Power failure and urgent family emergency.',
    employeeRemarks: 'Informed branch manager in morning.',
    employerRemarks: 'Regularized after offline clarification.',
    status: 'approved',
    timestamp: '2026-06-18T10:15:00Z',
  },
  {
    id: 'lv_3',
    employeeId: 'emp_aman',
    employeeName: 'Aman Verma',
    leaveType: 'casual',
    leaveCategory: 'informed',
    startDate: '2026-06-25',
    endDate: '2026-06-26',
    reason: 'Going to native hometown for sister wedding function.',
    employeeRemarks: 'Will keep my work notifications paused.',
    status: 'pending',
    timestamp: '2026-06-19T14:20:00Z',
  }
];

export const INITIAL_TRIPS: WorkTripRequest[] = [
  {
    id: 'tr_1',
    employeeId: 'emp_aman',
    employeeName: 'Aman Verma',
    destination: 'Cyber City, Gurugram',
    purpose: 'Quarterly supply negotiation with lead freight carriers',
    startDate: '2026-06-15',
    endDate: '2026-06-15',
    photo: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=400',
    employeeRemarks: 'High priority business development trip.',
    employerRemarks: 'Successful negotiation. Keep up the good work.',
    status: 'approved',
    timestamp: '2026-06-14T09:00:00Z',
  },
  {
    id: 'tr_2',
    employeeId: 'emp_sneha',
    employeeName: 'Sneha Patel',
    destination: 'Faridabad Regional Vault',
    purpose: 'Physical inventory audit and barcode matching verification',
    startDate: '2026-06-22',
    endDate: '2026-06-23',
    photo: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=400',
    employeeRemarks: 'Mandatory annual audit requested by corporate.',
    status: 'pending',
    timestamp: '2026-06-19T11:45:00Z',
  }
];

export const INITIAL_REGULARIZATIONS: RegularizationRequest[] = [
  {
    id: 'reg_1',
    employeeId: 'emp_aman',
    employeeName: 'Aman Verma',
    date: '2026-06-08',
    type: 'check_out',
    time: '18:15',
    reason: 'Power outage in office shut down routers and GPS tagging failed',
    status: 'approved',
    employerRemarks: 'Approved based on team coordinator confirmation',
    modifiedBy: 'Priya Sharma (HR)',
    timestamp: '2026-06-09T09:30:00Z'
  },
  {
    id: 'reg_2',
    employeeId: 'emp_sneha',
    employeeName: 'Sneha Patel',
    date: '2026-06-19',
    type: 'check_in',
    time: '08:45',
    reason: 'Forgotten phone in car, marked attendance 1.5 hours later outside window',
    status: 'pending',
    timestamp: '2026-06-19T16:00:00Z'
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'aud_1',
    employeeId: 'emp_aman',
    changedBy: 'emp_owner',
    changedByName: 'Daksh Owner',
    timestamp: '2026-06-01T10:00:00Z',
    fieldName: 'Salary',
    oldValue: '₹42,000 / month',
    newValue: '₹45,000 / month'
  },
  {
    id: 'aud_2',
    employeeId: 'emp_aman',
    changedBy: 'emp_hr',
    changedByName: 'Priya Sharma',
    timestamp: '2026-06-05T11:22:00Z',
    fieldName: 'Designation',
    oldValue: 'Logistics Associate',
    newValue: 'Senior Logistics Specialist'
  },
  {
    id: 'aud_3',
    employeeId: 'emp_rahul',
    changedBy: 'emp_owner',
    changedByName: 'Daksh Owner',
    timestamp: '2026-06-14T17:00:00Z',
    fieldName: 'Status',
    oldValue: 'active',
    newValue: 'paused'
  }
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'not_1',
    recipientId: 'emp_aman',
    title: 'Work Trip Approved',
    message: 'Your work trip request to Cyber City Gurugram was approved.',
    timestamp: '2026-06-14T12:00:00Z',
    status: 'read'
  },
  {
    id: 'not_2',
    recipientId: 'emp_manager',
    title: 'New Leave Request',
    message: 'Aman Verma has requested Casual Leave from June 25 to June 26.',
    timestamp: '2026-06-19T14:20:00Z',
    status: 'unread'
  },
  {
    id: 'not_3',
    recipientId: 'emp_owner',
    title: 'Leave Request Uploaded',
    message: 'Aman Verma has requested Casual Leave from June 25 to June 26.',
    timestamp: '2026-06-19T14:20:00Z',
    status: 'unread'
  }
];

export function getOrInitializeLocalStorage() {
  const getItem = (key: string) => localStorage.getItem(`wt_${key}`);
  const setItem = (key: string, val: any) => localStorage.setItem(`wt_${key}`, JSON.stringify(val));

  if (!localStorage.getItem('wt_initialized')) {
    localStorage.setItem('wt_initialized', 'true');
    setItem('branches', INITIAL_BRANCHES);
    setItem('employees', INITIAL_EMPLOYEES);
    setItem('attendance', generateMockAttendance());
    setItem('leaves', INITIAL_LEAVES);
    setItem('trips', INITIAL_TRIPS);
    setItem('regularizations', INITIAL_REGULARIZATIONS);
    setItem('audit_logs', INITIAL_AUDIT_LOGS);
    setItem('notifications', INITIAL_NOTIFICATIONS);
    localStorage.setItem('wt_current_user_id', 'emp_owner'); // default logged-in view is Owner so they see everything first!
  }

  return {
    branches: JSON.parse(getItem('branches') || '[]') as Branch[],
    employees: JSON.parse(getItem('employees') || '[]') as Employee[],
    attendance: JSON.parse(getItem('attendance') || '[]') as AttendanceRecord[],
    leaves: JSON.parse(getItem('leaves') || '[]') as LeaveRequest[],
    trips: JSON.parse(getItem('trips') || '[]') as WorkTripRequest[],
    regularizations: JSON.parse(getItem('regularizations') || '[]') as RegularizationRequest[],
    audit_logs: JSON.parse(getItem('audit_logs') || '[]') as AuditLog[],
    notifications: JSON.parse(getItem('notifications') || '[]') as AppNotification[],
    currentUserId: localStorage.getItem('wt_current_user_id') || 'emp_owner',
  };
}

export function saveToLocalStorage(key: string, data: any) {
  localStorage.setItem(`wt_${key}`, JSON.stringify(data));
}
