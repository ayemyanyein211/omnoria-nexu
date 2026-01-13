
export interface TeamReview {
  id: string;
  clientName: string;
  text: string;
  rating: number;
}

export interface TeamMember {
  id: string;
  name: string;
  position: string;
  bio: string;
  email: string;
  linkedin: string;
  photoUrl?: string;
  reviews?: TeamReview[];
}

export interface ServiceItem {
  id: string;
  name: string;
  price: string;
  description: string;
  availableCountries: string[];
}

export interface PackageItem {
  id: string;
  title: string;
  price: string;
  features: string[];
  availableCountries: string[];
}

export interface University {
  id: string;
  name: string;
  countries: string[];
  description: string;
}

export interface Scholarship {
  id: string;
  name: string;
  countries: string[];
  amount: string;
  deadline: string;
}

export interface GlobalOpportunity {
  id: string;
  jobTitle: string;
  country: string;
  category: string;
  salaryRange: string;
  description: string;
  requirements: string[];
  status: 'Open' | 'Closed';
}

export interface BlogPost {
  id: string;
  title: string;
  date: string;
  content: string;
  imageUrl?: string;
}

export interface SiteData {
  companyName: string;
  logoUrl?: string;
  tagline: string;
  vision: string;
  mission: string[];
  disclaimer: string;
  values: { title: string; description: string }[];
  contact: {
    phone: string[];
    email: string;
    address: string;
    whatsapp: string[];
    socials: {
      facebook: string;
      instagram: string;
      tiktok: string;
      youtube: string;
    };
  };
  policy: {
    servicePolicy: string;
    refundPolicy: string;
    liability: string;
  };
}

export interface AdminSettings {
  email: string;
  secondaryEmail?: string;
  phoneNumber: string; 
  passwordHash: string;
  twoFactorHash: string;
  backupCodeHashes: string[]; // Added for Emergency Codes
}

export interface SecurityLog {
  id: string;
  timestamp: number;
  event: string;
  status: 'success' | 'failure' | 'warning';
  details?: string;
}

export interface LoginResult {
  success: boolean;
  error?: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  is2FAPending: boolean;
  loginStep1: (email: string, password: string) => Promise<LoginResult>;
  loginStep2: (code: string) => Promise<LoginResult>;
  loginEmergency: (backupCode: string) => Promise<LoginResult>; // New Method
  logout: () => void;
  updateCredentials: (currentPassword: string, newSettings: Partial<{ email: string; secondaryEmail: string; password: string; code2FA: string; phoneNumber: string }>) => Promise<LoginResult>;
  sendRecoveryCode: (email: string) => Promise<LoginResult>;
  sendPhoneRecoveryCode: (phone: string) => Promise<LoginResult>;
  resetCredentials: (email: string, otp: string, newPassword: string, new2FACode: string) => Promise<LoginResult>;
  resetCredentialsViaPhone: (otp: string, newPassword: string, new2FACode: string) => Promise<LoginResult>;
  regenerateBackupCodes: () => Promise<string[]>; // New Method
  logs: SecurityLog[];
  adminEmail: string;
  secondaryEmail?: string;
  phoneNumber: string;
  remainingBackupCodes: number; // For UI display
}

export interface AppContextType {
  data: SiteData;
  team: TeamMember[];
  services: ServiceItem[];
  packages: PackageItem[];
  universities: University[];
  scholarships: Scholarship[];
  opportunities: GlobalOpportunity[];
  blog: BlogPost[];
  auth: AuthState;
  updateData: (newData: Partial<SiteData>) => void;
  updateTeam: (newTeam: TeamMember[]) => void;
  updateServices: (newServices: ServiceItem[]) => void;
  updatePackages: (newPackages: PackageItem[]) => void;
  updateUniversities: (newUnis: University[]) => void;
  updateScholarships: (newScholarships: Scholarship[]) => void;
  updateOpportunities: (newOpportunities: GlobalOpportunity[]) => void;
  updateBlog: (newBlog: BlogPost[]) => void;
  // Database Maintenance
  dbStatus: 'Healthy' | 'Error' | 'Warning';
  exportDatabase: () => void;
  importDatabase: (jsonString: string) => Promise<{success: boolean, message: string}>;
}
