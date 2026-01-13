
import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { AppContextType, SiteData, TeamMember, ServiceItem, PackageItem, University, Scholarship, BlogPost, LoginResult, AdminSettings, SecurityLog, GlobalOpportunity } from '../types';
import { INITIAL_DATA, INITIAL_TEAM, INITIAL_SERVICES, INITIAL_PACKAGES, INITIAL_UNIVERSITIES, INITIAL_SCHOLARSHIPS, INITIAL_BLOG, ADMIN_CREDENTIALS, INITIAL_OPPORTUNITIES } from '../constants';

const DataContext = createContext<AppContextType | undefined>(undefined);

// --- Cryptography Helper ---
async function hashString(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// --- Constants ---
const MAX_ATTEMPTS = 3;
const LOCKOUT_DURATION = 5 * 60 * 1000; // 5 minutes
const SESSION_DURATION = 60 * 60 * 1000; // 60 minutes
const INACTIVITY_LIMIT = 15 * 60 * 1000; // 15 minutes of inactivity

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Helper to load from localStorage or fall back to initial
  const loadState = <T,>(key: string, fallback: T): T => {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  };

  const [data, setData] = useState<SiteData>(() => loadState('omnoria_data', INITIAL_DATA));
  const [team, setTeam] = useState<TeamMember[]>(() => loadState('omnoria_team', INITIAL_TEAM));
  const [services, setServices] = useState<ServiceItem[]>(() => loadState('omnoria_services', INITIAL_SERVICES));
  const [packages, setPackages] = useState<PackageItem[]>(() => loadState('omnoria_packages', INITIAL_PACKAGES));
  const [universities, setUniversities] = useState<University[]>(() => loadState('omnoria_universities', INITIAL_UNIVERSITIES));
  const [scholarships, setScholarships] = useState<Scholarship[]>(() => loadState('omnoria_scholarships', INITIAL_SCHOLARSHIPS));
  const [opportunities, setOpportunities] = useState<GlobalOpportunity[]>(() => loadState('omnoria_opportunities', INITIAL_OPPORTUNITIES));
  const [blog, setBlog] = useState<BlogPost[]>(() => loadState('omnoria_blog', INITIAL_BLOG));

  // --- Auth State ---
  const [adminSettings, setAdminSettings] = useState<AdminSettings>(() => loadState('omnoria_admin_settings', ADMIN_CREDENTIALS));
  const [securityLogs, setSecurityLogs] = useState<SecurityLog[]>(() => loadState('omnoria_security_logs', []));
  
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [is2FAPending, setIs2FAPending] = useState<boolean>(false);
  
  // Rate Limiting State
  const [loginAttempts, setLoginAttempts] = useState<number>(() => loadState('omnoria_auth_attempts', 0));
  const [lockoutUntil, setLockoutUntil] = useState<number>(() => loadState('omnoria_auth_lockout', 0));
  const [lastActivity, setLastActivity] = useState<number>(Date.now());
  
  // Recovery OTP State (Transient)
  const [recoveryOtpHash, setRecoveryOtpHash] = useState<string>('');
  const [recoveryOtpExpiry, setRecoveryOtpExpiry] = useState<number>(0);

  // Database Status
  const [dbStatus, setDbStatus] = useState<'Healthy' | 'Error' | 'Warning'>('Healthy');

  // Persistence Effects
  useEffect(() => localStorage.setItem('omnoria_data', JSON.stringify(data)), [data]);
  useEffect(() => localStorage.setItem('omnoria_team', JSON.stringify(team)), [team]);
  useEffect(() => localStorage.setItem('omnoria_services', JSON.stringify(services)), [services]);
  useEffect(() => localStorage.setItem('omnoria_packages', JSON.stringify(packages)), [packages]);
  useEffect(() => localStorage.setItem('omnoria_universities', JSON.stringify(universities)), [universities]);
  useEffect(() => localStorage.setItem('omnoria_scholarships', JSON.stringify(scholarships)), [scholarships]);
  useEffect(() => localStorage.setItem('omnoria_opportunities', JSON.stringify(opportunities)), [opportunities]);
  useEffect(() => localStorage.setItem('omnoria_blog', JSON.stringify(blog)), [blog]);
  useEffect(() => localStorage.setItem('omnoria_admin_settings', JSON.stringify(adminSettings)), [adminSettings]);
  useEffect(() => localStorage.setItem('omnoria_security_logs', JSON.stringify(securityLogs)), [securityLogs]);
  useEffect(() => localStorage.setItem('omnoria_auth_attempts', JSON.stringify(loginAttempts)), [loginAttempts]);
  useEffect(() => localStorage.setItem('omnoria_auth_lockout', JSON.stringify(lockoutUntil)), [lockoutUntil]);

  // Database Health Check (Simple LocalStorage check)
  useEffect(() => {
    try {
      localStorage.setItem('omnoria_health_check', 'ok');
      localStorage.removeItem('omnoria_health_check');
      setDbStatus('Healthy');
    } catch (e) {
      setDbStatus('Error');
      console.error("Storage Error:", e);
    }
  }, []);

  // Initial Backup Code Generation (Simulating first account creation)
  useEffect(() => {
    const initializeBackupCodes = async () => {
      if (!adminSettings.backupCodeHashes || adminSettings.backupCodeHashes.length === 0) {
        // Generate 5 codes
        const plainCodes = [];
        const hashes = [];
        for (let i = 0; i < 5; i++) {
          const num = Math.floor(1000 + Math.random() * 9000);
          const char = String.fromCharCode(65 + Math.floor(Math.random() * 26));
          const code = `ON-${num}-${char}`;
          plainCodes.push(code);
          hashes.push(await hashString(code));
        }
        
        // Update settings silently
        setAdminSettings(prev => ({ ...prev, backupCodeHashes: hashes }));
        
        // For Simulation/Demo purposes only, log these to console so the user can test
        console.group("ADMIN ACCOUNT INITIALIZATION");
        console.log("%cEMERGENCY BACKUP CODES GENERATED:", "color: red; font-weight: bold;");
        console.table(plainCodes);
        console.log("Please save these. They are hashed in storage.");
        console.groupEnd();
      }
    };
    initializeBackupCodes();
  }, [adminSettings.backupCodeHashes]);

  // Helper to add logs
  const addLog = useCallback((event: string, status: 'success' | 'failure' | 'warning', details?: string) => {
    const newLog: SecurityLog = {
      id: Date.now().toString() + Math.random().toString().slice(2, 5),
      timestamp: Date.now(),
      event,
      status,
      details
    };
    setSecurityLogs(prev => [newLog, ...prev].slice(0, 50)); // Keep last 50 logs
  }, []);

  const logout = useCallback((reason = 'Manual Logout') => {
    setIsAuthenticated(false);
    setIs2FAPending(false);
    sessionStorage.removeItem('omnoria_auth_token');
    sessionStorage.removeItem('omnoria_session_expiry');
    addLog('Session Ended', 'success', reason);
  }, [addLog]);

  // --- Inactivity Timer ---
  useEffect(() => {
    if (!isAuthenticated) return;

    const handleActivity = () => {
      setLastActivity(Date.now());
    };

    const interval = setInterval(() => {
      if (Date.now() - lastActivity > INACTIVITY_LIMIT) {
        logout('Auto-logout due to inactivity');
      }
    }, 10000); // Check every 10 seconds

    window.addEventListener('mousemove', handleActivity);
    window.addEventListener('keydown', handleActivity);
    window.addEventListener('click', handleActivity);

    return () => {
      clearInterval(interval);
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      window.removeEventListener('click', handleActivity);
    };
  }, [isAuthenticated, lastActivity, logout]);


  // Initialize Auth from Session
  useEffect(() => {
    const storedToken = sessionStorage.getItem('omnoria_auth_token');
    const storedExpiry = sessionStorage.getItem('omnoria_session_expiry');

    if (storedToken && storedExpiry) {
      const expiryTime = parseInt(storedExpiry, 10);
      if (Date.now() < expiryTime) {
        setIsAuthenticated(true);
        setLastActivity(Date.now()); // Reset activity on load
      } else {
        // Session expired
        sessionStorage.removeItem('omnoria_auth_token');
        sessionStorage.removeItem('omnoria_session_expiry');
        addLog('Session Expired', 'warning');
      }
    }
  }, [addLog]);

  // Step 1: Check credentials with Rate Limiting and Hashing
  const loginStep1 = async (email: string, password: string): Promise<LoginResult> => {
    // Check Rate Limit
    if (Date.now() < lockoutUntil) {
      const remaining = Math.ceil((lockoutUntil - Date.now()) / 1000 / 60);
      addLog('Login Blocked', 'failure', `Attempt while locked out (${remaining}m left)`);
      return { success: false, error: `Too many attempts. Try again in ${remaining} minutes.` };
    }

    // Reset attempts if lockout has passed
    if (loginAttempts >= MAX_ATTEMPTS && Date.now() > lockoutUntil) {
      setLoginAttempts(0);
      setLockoutUntil(0);
    }

    const hashedInput = await hashString(password);

    if (email === adminSettings.email && hashedInput === adminSettings.passwordHash) {
      // Success: Reset attempts, move to step 2
      setLoginAttempts(0);
      setLockoutUntil(0);
      setIs2FAPending(true);
      addLog('Login Step 1 Success', 'success', 'Credentials verified');
      return { success: true };
    } else {
      // Failure: Increment attempts
      const newAttempts = loginAttempts + 1;
      setLoginAttempts(newAttempts);
      
      addLog('Login Failed', 'failure', `Invalid credentials attempt ${newAttempts}/${MAX_ATTEMPTS}`);

      if (newAttempts >= MAX_ATTEMPTS) {
        setLockoutUntil(Date.now() + LOCKOUT_DURATION);
        addLog('System Lockdown', 'warning', 'Max attempts exceeded');
        return { success: false, error: "Maximum attempts exceeded. Locked out for 5 minutes." };
      }
      
      return { success: false, error: "Invalid email or password." };
    }
  };

  // Step 2: Check 2FA Code with Hashing
  const loginStep2 = async (code: string): Promise<LoginResult> => {
    const hashedCode = await hashString(code);
    
    if (hashedCode === adminSettings.twoFactorHash) {
      setIsAuthenticated(true);
      setIs2FAPending(false);
      setLastActivity(Date.now());
      
      // Set Session with Strong Random Token
      const array = new Uint8Array(32);
      crypto.getRandomValues(array);
      const sessionToken = Array.from(array).map(b => b.toString(16).padStart(2, '0')).join('');
      
      sessionStorage.setItem('omnoria_auth_token', sessionToken);
      sessionStorage.setItem('omnoria_session_expiry', (Date.now() + SESSION_DURATION).toString());
      
      addLog('Login Complete', 'success', '2FA verified');
      return { success: true };
    }
    
    addLog('2FA Failed', 'failure', 'Invalid code provided');
    return { success: false, error: "Invalid 2FA code." };
  };

  // --- EMERGENCY BACKUP LOGIN ---
  const loginEmergency = async (backupCode: string): Promise<LoginResult> => {
      // Input sanitation
      const code = backupCode.trim().toUpperCase();
      const hashedInput = await hashString(code);

      // Check if code exists in stored hashes
      if (adminSettings.backupCodeHashes.includes(hashedInput)) {
          // BURN THE CODE: Remove it from the list
          const remainingHashes = adminSettings.backupCodeHashes.filter(h => h !== hashedInput);
          setAdminSettings(prev => ({ ...prev, backupCodeHashes: remainingHashes }));

          // Authenticate immediately (bypass 2FA)
          setIsAuthenticated(true);
          setIs2FAPending(false);
          setLastActivity(Date.now());
          
          const array = new Uint8Array(32);
          crypto.getRandomValues(array);
          const sessionToken = Array.from(array).map(b => b.toString(16).padStart(2, '0')).join('');
          sessionStorage.setItem('omnoria_auth_token', sessionToken);
          sessionStorage.setItem('omnoria_session_expiry', (Date.now() + SESSION_DURATION).toString());

          // LOG AND ALERT
          addLog('Emergency Access', 'warning', 'Backup Code Used');
          
          // Simulate Email Alert
          console.log(`%c[Omnoria Security Alert] To: ${adminSettings.email} | Subject: Emergency Access Used | Body: A one-time backup code was just used to access your admin panel. If this wasn't you, secure your account immediately.`, "color: red; font-weight: bold; font-size: 14px; border: 2px solid red; padding: 4px;");
          alert("Emergency Access Granted. An alert has been sent to the admin email.");

          return { success: true };
      }

      addLog('Emergency Failed', 'failure', 'Invalid Backup Code');
      return { success: false, error: "Invalid or already used backup code." };
  };

  const regenerateBackupCodes = async (): Promise<string[]> => {
      const plainCodes = [];
      const hashes = [];
      for (let i = 0; i < 5; i++) {
          const num = Math.floor(1000 + Math.random() * 9000);
          const char = String.fromCharCode(65 + Math.floor(Math.random() * 26));
          const code = `ON-${num}-${char}`;
          plainCodes.push(code);
          hashes.push(await hashString(code));
      }
      setAdminSettings(prev => ({ ...prev, backupCodeHashes: hashes }));
      addLog('Backup Codes Regenerated', 'warning', 'Old codes invalidated');
      return plainCodes;
  };

  const updateCredentials = async (currentPassword: string, newSettings: Partial<{ email: string; secondaryEmail: string; password: string; code2FA: string; phoneNumber: string }>): Promise<LoginResult> => {
      // 1. Verify Current Password
      const hashedCurrent = await hashString(currentPassword);
      if (hashedCurrent !== adminSettings.passwordHash) {
          addLog('Credential Update Failed', 'failure', 'Wrong current password');
          return { success: false, error: "Current password incorrect." };
      }

      const updated = { ...adminSettings };
      let changes = [];

      // Update fields
      if (newSettings.email) { updated.email = newSettings.email; changes.push('Email'); }
      if (newSettings.secondaryEmail !== undefined) { updated.secondaryEmail = newSettings.secondaryEmail; changes.push('Secondary Email'); }
      if (newSettings.phoneNumber) { updated.phoneNumber = newSettings.phoneNumber; changes.push('Phone Number'); }
      if (newSettings.password) { updated.passwordHash = await hashString(newSettings.password); changes.push('Password'); }
      if (newSettings.code2FA) { updated.twoFactorHash = await hashString(newSettings.code2FA); changes.push('2FA Code'); }

      setAdminSettings(updated);
      addLog('Credentials Updated', 'success', `Changed: ${changes.join(', ')}`);
      return { success: true };
  };

  // --- EMAIL RECOVERY SYSTEM (SIMULATED) ---
  const sendRecoveryCode = async (email: string): Promise<LoginResult> => {
      const normalizedInput = email.toLowerCase().trim();
      const normalizedPrimary = adminSettings.email.toLowerCase();
      const normalizedSecondary = (adminSettings.secondaryEmail || "").toLowerCase();

      if (normalizedInput !== normalizedPrimary && (normalizedSecondary === "" || normalizedInput !== normalizedSecondary)) {
          return { success: false, error: "Email address not found in system." };
      }

      const code = Math.floor(100000 + Math.random() * 900000).toString();
      const hashed = await hashString(code);
      setRecoveryOtpHash(hashed);
      setRecoveryOtpExpiry(Date.now() + 10 * 60 * 1000);

      console.log(`%c[Omnoria Mail Service] To: ${email} | Recovery Code: ${code}`, "color: #b91c1c; font-weight: bold; font-size: 14px;");
      setTimeout(() => { alert(`[SIMULATION]\n\nEmail sent to ${email}.\nRecovery Code: ${code}`); }, 500);

      addLog('Recovery Code Sent', 'success', `To ${email}`);
      return { success: true };
  };

  // --- PHONE RECOVERY SYSTEM (SIMULATED FIREBASE) ---
  const sendPhoneRecoveryCode = async (phone: string): Promise<LoginResult> => {
      // Basic normalization removing spaces and dashes
      const normalizedInput = phone.replace(/[\s-]/g, '');
      const storedPhone = adminSettings.phoneNumber.replace(/[\s-]/g, '');

      if (normalizedInput !== storedPhone) {
        addLog('Phone Recovery Failed', 'failure', `Attempted with ${phone}`);
        return { success: false, error: "Phone number not registered." };
      }

      // Generate 6-digit OTP
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      const hashed = await hashString(code);
      
      setRecoveryOtpHash(hashed);
      setRecoveryOtpExpiry(Date.now() + 5 * 60 * 1000); // 5 minutes for SMS

      // SIMULATE FIREBASE SMS
      console.log(`%c[Omnoria SMS Gateway] To: ${phone} | SMS Code: ${code}`, "color: #1d4ed8; font-weight: bold; font-size: 14px;");
      setTimeout(() => { 
          alert(`[SIMULATION]\n\nSMS sent to ${phone}.\nOTP Code: ${code}`); 
      }, 500);

      addLog('Phone OTP Sent', 'success', `To ${phone}`);
      return { success: true };
  };

  const resetCredentials = async (email: string, otp: string, newPassword: string, new2FACode: string): Promise<LoginResult> => {
      const normalizedInput = email.toLowerCase().trim();
      const normalizedPrimary = adminSettings.email.toLowerCase();
      const normalizedSecondary = (adminSettings.secondaryEmail || "").toLowerCase();

      if (normalizedInput !== normalizedPrimary && (normalizedSecondary === "" || normalizedInput !== normalizedSecondary)) {
         return { success: false, error: "Email mismatch." };
      }
      
      if (Date.now() > recoveryOtpExpiry) return { success: false, error: "Recovery code has expired." };

      const hashedOtp = await hashString(otp);
      if (hashedOtp !== recoveryOtpHash) {
          addLog('Recovery Failed', 'failure', 'Invalid OTP entered');
          return { success: false, error: "Invalid Recovery Code." };
      }

      const updated = { ...adminSettings };
      updated.passwordHash = await hashString(newPassword);
      updated.twoFactorHash = await hashString(new2FACode);
      setAdminSettings(updated);
      setRecoveryOtpHash('');
      setRecoveryOtpExpiry(0);

      addLog('Account Recovered', 'warning', 'Reset via Email OTP');
      return { success: true };
  };

  const resetCredentialsViaPhone = async (otp: string, newPassword: string, new2FACode: string): Promise<LoginResult> => {
      if (Date.now() > recoveryOtpExpiry) return { success: false, error: "OTP has expired." };

      const hashedOtp = await hashString(otp);
      if (hashedOtp !== recoveryOtpHash) {
          addLog('Phone Recovery Failed', 'failure', 'Invalid OTP');
          return { success: false, error: "Invalid SMS Code." };
      }

      const updated = { ...adminSettings };
      updated.passwordHash = await hashString(newPassword);
      updated.twoFactorHash = await hashString(new2FACode);
      setAdminSettings(updated);
      setRecoveryOtpHash('');
      setRecoveryOtpExpiry(0);

      addLog('Account Recovered', 'warning', 'Reset via Phone OTP');
      return { success: true };
  };

  const updateData = (newData: Partial<SiteData>) => setData(prev => ({ ...prev, ...newData }));
  const updateTeam = (newTeam: TeamMember[]) => setTeam(newTeam);
  const updateServices = (newServices: ServiceItem[]) => setServices(newServices);
  const updatePackages = (newPackages: PackageItem[]) => setPackages(newPackages);
  const updateUniversities = (newUniversities: University[]) => setUniversities(newUniversities);
  const updateScholarships = (newScholarships: Scholarship[]) => setScholarships(newScholarships);
  const updateOpportunities = (newOpportunities: GlobalOpportunity[]) => setOpportunities(newOpportunities);
  const updateBlog = (newBlog: BlogPost[]) => setBlog(newBlog);

  // --- Database Maintenance Functions ---
  const exportDatabase = () => {
    const backup = {
      meta: {
        version: "1.0",
        date: new Date().toISOString(),
        generatedBy: "OmnoriaNexus Admin",
        description: "Full Backup: Data, Team, Services, Packages, Universities, Scholarships, Opportunities, Blog"
      },
      payload: {
        data,
        team,
        services,
        packages,
        universities,
        scholarships,
        opportunities,
        blog
      }
    };

    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `omnoria_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    addLog('Database Export', 'success', 'Full backup downloaded');
  };

  const importDatabase = async (jsonString: string): Promise<{success: boolean, message: string}> => {
    try {
      const parsed = JSON.parse(jsonString);
      
      // Basic validation
      if (!parsed.meta || !parsed.payload) {
        addLog('Database Restore Failed', 'failure', 'Invalid JSON format');
        return { success: false, message: "Invalid backup file format. Missing meta or payload." };
      }

      const { payload } = parsed;
      
      // Batch updates
      if (payload.data) setData(payload.data);
      if (payload.team) setTeam(payload.team);
      if (payload.services) setServices(payload.services);
      if (payload.packages) setPackages(payload.packages);
      if (payload.universities) setUniversities(payload.universities);
      if (payload.scholarships) setScholarships(payload.scholarships);
      if (payload.opportunities) setOpportunities(payload.opportunities);
      if (payload.blog) setBlog(payload.blog);

      addLog('Database Restored', 'warning', `Restored from backup dated ${parsed.meta.date}`);
      return { success: true, message: "Database restored successfully." };
    } catch (e) {
      console.error(e);
      addLog('Database Restore Failed', 'failure', 'JSON parsing error');
      return { success: false, message: "Failed to parse JSON file." };
    }
  };

  return (
    <DataContext.Provider value={{
      data, team, services, packages, universities, scholarships, opportunities, blog,
      auth: { 
          isAuthenticated, 
          is2FAPending, 
          loginStep1, 
          loginStep2, 
          loginEmergency,
          logout, 
          updateCredentials, 
          sendRecoveryCode,
          sendPhoneRecoveryCode,
          resetCredentials,
          resetCredentialsViaPhone,
          regenerateBackupCodes,
          logs: securityLogs,
          adminEmail: adminSettings.email,
          secondaryEmail: adminSettings.secondaryEmail,
          phoneNumber: adminSettings.phoneNumber,
          remainingBackupCodes: adminSettings.backupCodeHashes?.length || 0
      },
      updateData, updateTeam, updateServices, updatePackages, updateUniversities, updateScholarships, updateOpportunities, updateBlog,
      dbStatus, exportDatabase, importDatabase
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error("useData must be used within DataProvider");
  return context;
};
