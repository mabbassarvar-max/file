export type UserRole = 'patient' | 'doctor';

export interface UserProfile {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  age?: string;
  gender?: string;
  bloodGroup?: string;
  address?: string;
  degree?: string;
  sharingEnabled?: boolean;
  createdAt: any;
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  fileURL: string;
  type: 'prescription' | 'report';
  fileName: string;
  createdAt: any;
}

export interface Reminder {
  id: string;
  patientId: string;
  title: string;
  time: string;
  days?: string[];
  active: boolean;
  createdAt: any;
}
