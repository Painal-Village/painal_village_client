export interface Member {
  id: string;
  name: string;
  hindiName: string;
  dob: string; // ISO format: YYYY-MM-DD
  role: string;
  hindiRole: string;
  avatarSeed: string;
  gender: 'Male' | 'Female' | 'Other';
}

export interface Family {
  id: string;
  name: string;
  hindiName: string;
  headName: string;
  members: Member[];
}

export interface PrimaryFamilyDTO {
  id: number;
  parentId: number | null;
  parentName: string | null;
  name: string;
  hindiName: string;
  birthYear: string;
  profilePhoto: string | null;
  hasChildren: boolean;
  lastUpdated: string | null;
}

export interface PageResponse<T> {
  content: T[];
  last: boolean;
  first: boolean;
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface MemberUpdatePayload {
  name: string;
  hindiName: string;
  birthYear?: string;
}

export interface MemberReportPayload {
  memberId: number;
  incorrectEnglishName: boolean;
  correctEnglishName: string | null;
  incorrectHindiName: boolean;
  correctHindiName: string | null;
  incorrectDob: boolean;
  correctDob: string | null;
  incorrectProfilePhoto: boolean;
}

export interface ChildRequestPayload {
  memberId: number;
  childName: string;
  childDob: string;
}
