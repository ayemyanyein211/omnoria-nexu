
import React, { useState, useMemo } from 'react';
import { useData } from '../services/dataContext';
import { useNavigate } from 'react-router-dom';
import { Save, Plus, Trash, Edit, X, Check, Globe, Briefcase, GraduationCap, Users, FileText, Lock, ShieldCheck, Mail, Smartphone, Image as ImageIcon, Upload, Loader2, AlertTriangle, Key, Shield, Clock, Eye, EyeOff, Star, MessageSquare, Unlock, Send, RefreshCw, DollarSign, UploadCloud, Power, Phone, ShieldAlert, Copy, AlertOctagon, Download, Database, HardDrive, CheckCircle2, Sparkles, Bot, Zap, Activity, Calendar, ArrowUpRight, TrendingUp, ExternalLink, FilePlus, Layout } from 'lucide-react';
import { AiService } from '../services/aiService';

// --- Helper Components ---

const AdminSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="bg-white p-6 rounded-lg shadow-md border border-stone-100 mb-6 transition-all hover:shadow-lg">
    <h2 className="text-xl font-bold text-stone-800 mb-6 border-b pb-2 flex items-center">
      {title}
    </h2>
    {children}
  </div>
);

interface InputFieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  list?: string;
}

const InputField: React.FC<InputFieldProps> = ({ label, value, onChange, type = "text", placeholder, list }) => (
  <div className="mb-4">
    <label className="block text-sm font-semibold text-stone-700 mb-1">{label}</label>
    {type === "textarea" ? (
      <textarea 
        className="w-full p-3 border border-stone-300 rounded-lg focus:ring-2 focus:ring-brand-red focus:border-transparent outline-none transition-all"
        rows={4}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    ) : (
      <input 
        type={type}
        list={list}
        className="w-full p-3 border border-stone-300 rounded-lg focus:ring-2 focus:ring-brand-red focus:border-transparent outline-none transition-all"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    )}
  </div>
);

// --- Image Upload Component ---
const ImageUploadField: React.FC<{ label: string; value?: string; onChange: (val: string) => void }> = ({ label, value, onChange }) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("File is too large. Please choose an image under 2MB.");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        onChange(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="mb-4">
      <label className="block text-sm font-semibold text-stone-700 mb-1">{label}</label>
      <div className="flex items-start gap-4 p-4 border border-stone-200 border-dashed rounded-lg bg-stone-50">
        <div className="flex-1">
          <label className="cursor-pointer flex items-center gap-2 px-4 py-2 bg-white border border-stone-300 rounded-lg hover:bg-stone-100 transition-colors w-fit shadow-sm">
            <Upload size={16} className="text-brand-red" />
            <span className="text-sm font-medium text-stone-700">Choose Image</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
          <p className="text-xs text-stone-500 mt-2">Supported formats: JPG, PNG. Max size: 2MB.</p>
        </div>
        
        {value ? (
          <div className="w-24 h-24 border border-stone-300 rounded-lg overflow-hidden relative group bg-white shadow-sm flex-shrink-0">
             <img src={value} alt="Preview" className="w-full h-full object-cover" />
             <button
               onClick={() => onChange('')}
               className="absolute top-1 right-1 bg-red-600 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
               title="Remove Image"
             >
               <X size={12} />
             </button>
          </div>
        ) : (
          <div className="w-24 h-24 border border-stone-200 rounded-lg bg-stone-100 flex items-center justify-center text-stone-300">
             <ImageIcon size={32} />
          </div>
        )}
      </div>
    </div>
  );
};

// --- Smart Country Tag Input ---
const CountryTagInput: React.FC<{ value: string[]; onChange: (v: string[]) => void; list?: string }> = ({ value = [], onChange, list }) => {
  const [input, setInput] = useState('');

  const addTag = (tag: string) => {
    const trimmed = tag.trim();
    if (trimmed && !value.includes(trimmed)) {
      onChange([...value, trimmed]);
      setInput('');
    } else {
      setInput(''); // Clear if duplicate or empty
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(input);
    } else if (e.key === 'Backspace' && !input && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  const handleBlur = () => {
    if (input) addTag(input);
  };

  const removeTag = (tagToRemove: string) => {
    onChange(value.filter(tag => tag !== tagToRemove));
  };

  return (
    <div className="mb-4">
      <label className="block text-sm font-semibold text-stone-700 mb-1">
        Available Countries <span className="text-stone-400 font-normal text-xs ml-1">(Type and press Enter)</span>
      </label>
      <div 
        className="flex flex-wrap gap-2 p-2 border border-stone-300 rounded-lg focus-within:ring-2 focus-within:ring-brand-red bg-white min-h-[50px] items-center"
      >
        {value.map(tag => (
          <span key={tag} className="flex items-center bg-stone-100 text-brand-brown px-3 py-1 rounded-full text-sm border border-stone-200 shadow-sm animate-fadeIn">
            <Globe size={12} className="mr-2 text-brand-red" />
            {tag}
            <button onClick={() => removeTag(tag)} className="ml-2 text-stone-400 hover:text-red-600 transition-colors">
              <X size={14} />
            </button>
          </span>
        ))}
        <input
          type="text"
          list={list}
          className="flex-1 outline-none bg-transparent min-w-[150px] text-sm py-1 ml-1"
          placeholder={value.length === 0 ? "e.g. Romania, Thailand..." : ""}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
        />
      </div>
    </div>
  );
};

// --- Shared Data Hook for Autocomplete ---
const useCountryList = () => {
    const { services, packages, universities, scholarships } = useData();
    
    return useMemo(() => {
        const all = new Set([
            ...services.flatMap(s => s.availableCountries || []),
            ...packages.flatMap(p => p.availableCountries || []),
            ...universities.flatMap(u => u.countries || []),
            ...scholarships.flatMap(s => s.countries || [])
        ]);
        return Array.from(all).sort();
    }, [services, packages, universities, scholarships]);
};

const CountryDatalist = ({ countries }: { countries: string[] }) => (
    <datalist id="global-country-list">
        {countries.map(c => <option key={c} value={c} />)}
    </datalist>
);

// --- Admin Login Page ---
export const AdminLogin: React.FC = () => {
  const { auth } = useData();
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);
  const [isRecovery, setIsRecovery] = useState(false);
  const [isEmergency, setIsEmergency] = useState(false);
  const [recoveryMethod, setRecoveryMethod] = useState<'email' | 'phone'>('email');
  const [recoveryStep, setRecoveryStep] = useState<1 | 2>(1);
  const [loading, setLoading] = useState(false);
  
  // Login Form
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [backupCode, setBackupCode] = useState('');
  
  // Recovery Form
  const [recEmail, setRecEmail] = useState('');
  const [recPhone, setRecPhone] = useState('');
  const [recCode, setRecCode] = useState('');
  const [recNewPass, setRecNewPass] = useState('');
  const [recNew2FA, setRecNew2FA] = useState('');
  
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleStep1 = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    await new Promise(r => setTimeout(r, 800));
    try {
        const result = await auth.loginStep1(email, password);
        if (result.success) setStep(2);
        else setError(result.error || 'Authentication failed.');
    } catch (err) { setError("An unexpected error occurred."); } 
    finally { setLoading(false); }
  };

  const handleStep2 = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    await new Promise(r => setTimeout(r, 600));
    try {
        const result = await auth.loginStep2(code);
        if (result.success) navigate('/admin');
        else setError(result.error || 'Verification failed.');
    } catch (err) { setError("An unexpected error occurred."); } 
    finally { setLoading(false); }
  };

  const handleEmergencyLogin = async (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);
      setError('');
      await new Promise(r => setTimeout(r, 1000));
      try {
          const result = await auth.loginEmergency(backupCode);
          if (result.success) {
             navigate('/admin');
          } else {
             setError(result.error || 'Invalid backup code.');
          }
      } catch (err) { setError("An unexpected error occurred."); }
      finally { setLoading(false); }
  };

  const handleSendRecoveryCode = async (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);
      setError('');
      await new Promise(r => setTimeout(r, 1000));
      try {
          let result;
          if (recoveryMethod === 'email') {
              result = await auth.sendRecoveryCode(recEmail);
          } else {
              result = await auth.sendPhoneRecoveryCode(recPhone);
          }

          if (result.success) {
              setRecoveryStep(2);
              setSuccessMsg(recoveryMethod === 'email' ? "Code sent! Check your email." : "SMS sent! Check your phone.");
          } else {
              setError(result.error || "Failed to send code.");
          }
      } catch (err) { setError("Error sending code."); }
      finally { setLoading(false); }
  };

  const handleResetCredentials = async (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);
      setError('');
      
      // Basic validation
      if (recNewPass && recNewPass.length < 8) {
        setError('Password must be at least 8 characters long.');
        setLoading(false);
        return;
      }

      await new Promise(r => setTimeout(r, 1000));
      try {
          let result;
          if (recoveryMethod === 'email') {
              result = await auth.resetCredentials(recEmail, recCode, recNewPass, recNew2FA);
          } else {
              result = await auth.resetCredentialsViaPhone(recCode, recNewPass, recNew2FA);
          }

          if (result.success) {
              setSuccessMsg("Credentials reset successfully. Please login.");
              setIsRecovery(false);
              setRecoveryStep(1);
              setStep(1);
              setEmail(recEmail);
              setPassword('');
          } else {
              setError(result.error || "Reset failed.");
          }
      } catch (err) { setError("Error resetting credentials."); }
      finally { setLoading(false); }
  };

  if (isEmergency) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-brand-red/90 p-4">
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md border-4 border-red-500 relative">
                 <button 
                    onClick={() => { setIsEmergency(false); setError(''); }}
                    className="absolute top-4 right-4 text-stone-400 hover:text-stone-600 transition-colors"
                >
                    <X size={24} />
                </button>
                <div className="text-center mb-6">
                    <div className="inline-block p-4 bg-red-100 rounded-full mb-4 shadow-sm border border-red-200">
                        <ShieldAlert className="w-10 h-10 text-red-600" />
                    </div>
                    <h1 className="text-2xl font-bold text-red-700">Emergency Access</h1>
                    <p className="text-stone-500 text-sm mt-2">Use a one-time Backup Code (e.g. ON-xxxx-x)</p>
                </div>
                
                <form onSubmit={handleEmergencyLogin} className="space-y-4">
                    <div className="bg-red-50 p-4 rounded-lg border border-red-100 text-sm text-red-800 mb-4">
                        <p className="font-bold flex items-center mb-1"><AlertOctagon size={14} className="mr-1"/> Warning</p>
                        Using this code will trigger an immediate security alert to the admin email. The code will be permanently invalidated.
                    </div>
                    <InputField label="Backup Code" type="text" value={backupCode} onChange={setBackupCode} placeholder="ON-1234-A" />
                    
                    {error && <div className="p-3 bg-red-50 text-red-600 text-xs rounded-lg flex items-center"><AlertTriangle className="w-4 h-4 mr-2"/>{error}</div>}
                    
                    <button type="submit" disabled={loading} className="w-full bg-red-600 text-white py-3 rounded-lg font-bold hover:bg-red-700 transition-all shadow-md flex items-center justify-center">
                        {loading ? <Loader2 className="animate-spin w-5 h-5"/> : "Unlock Admin Panel"}
                    </button>
                </form>
            </div>
        </div>
      );
  }

  if (isRecovery) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-stone-100 p-4">
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md border border-stone-200">
                <div className="text-center mb-6">
                    <div className="inline-block p-4 bg-brand-red rounded-full mb-4 shadow-lg"><RefreshCw className="w-8 h-8 text-white" /></div>
                    <h1 className="text-2xl font-bold text-stone-800">Account Recovery</h1>
                    <p className="text-stone-500 text-sm mt-2">Reset Password & 2FA</p>
                    
                    {/* Method Toggle */}
                    {recoveryStep === 1 && (
                        <div className="flex bg-stone-100 p-1 rounded-lg mt-4">
                            <button 
                                onClick={() => { setRecoveryMethod('email'); setError(''); setSuccessMsg(''); }}
                                className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${recoveryMethod === 'email' ? 'bg-white shadow text-brand-brown' : 'text-stone-500 hover:text-stone-700'}`}
                            >
                                Via Email
                            </button>
                            <button 
                                onClick={() => { setRecoveryMethod('phone'); setError(''); setSuccessMsg(''); }}
                                className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${recoveryMethod === 'phone' ? 'bg-white shadow text-brand-brown' : 'text-stone-500 hover:text-stone-700'}`}
                            >
                                Via Phone
                            </button>
                        </div>
                    )}
                </div>

                {recoveryStep === 1 ? (
                    <form onSubmit={handleSendRecoveryCode} className="space-y-4">
                        {recoveryMethod === 'email' ? (
                            <>
                                <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 text-sm text-blue-800 mb-4">Enter your registered admin email or secondary recovery email.</div>
                                <InputField label="Recovery Email" type="email" value={recEmail} onChange={setRecEmail} placeholder="Enter Email Address" />
                            </>
                        ) : (
                            <>
                                <div className="bg-green-50 p-4 rounded-lg border border-green-100 text-sm text-green-800 mb-4">
                                    <p className="font-bold flex items-center mb-1"><Smartphone size={14} className="mr-1"/> SMS Recovery</p>
                                    Enter your registered mobile number to receive a one-time password.
                                </div>
                                <InputField label="Phone Number" type="tel" value={recPhone} onChange={setRecPhone} placeholder="+95 9..." />
                            </>
                        )}
                        
                        {error && <div className="p-3 bg-red-50 text-red-600 text-xs rounded-lg flex items-center"><AlertTriangle className="w-4 h-4 mr-2"/>{error}</div>}
                        <button type="submit" disabled={loading} className="w-full bg-brand-red text-white py-3 rounded-lg font-bold hover:bg-red-700 transition-all shadow-md flex items-center justify-center">{loading ? <Loader2 className="animate-spin w-5 h-5"/> : <><Send size={18} className="mr-2"/> Send Verification Code</>}</button>
                    </form>
                ) : (
                    <form onSubmit={handleResetCredentials} className="space-y-4">
                         <div className="bg-green-50 p-3 rounded-lg border border-green-100 text-sm text-green-800 mb-4 flex items-center"><Check size={16} className="mr-2"/> Code Sent to {recoveryMethod === 'email' ? recEmail : recPhone}</div>
                        <InputField label="6-Digit OTP Code" value={recCode} onChange={setRecCode} placeholder="123456" />
                        <div className="border-t border-stone-100 pt-4 mt-4">
                            <p className="text-xs font-bold text-stone-400 uppercase mb-3">Set New Credentials</p>
                            <InputField label="New Password" type="password" value={recNewPass} onChange={setRecNewPass} placeholder="New Password" />
                            <InputField label="New 2FA Code (6-digits)" value={recNew2FA} onChange={setRecNew2FA} placeholder="New 2FA Code" />
                        </div>
                        {error && <div className="p-3 bg-red-50 text-red-600 text-xs rounded-lg flex items-center"><AlertTriangle className="w-4 h-4 mr-2"/>{error}</div>}
                         <button type="submit" disabled={loading} className="w-full bg-brand-brown text-white py-3 rounded-lg font-bold hover:bg-stone-800 transition-all shadow-md flex items-center justify-center">{loading ? <Loader2 className="animate-spin w-5 h-5"/> : "Reset Password & 2FA"}</button>
                    </form>
                )}
                <button type="button" onClick={() => { setIsRecovery(false); setRecoveryStep(1); }} className="w-full text-sm text-stone-500 hover:text-stone-700 mt-4">Back to Login</button>
            </div>
        </div>
      );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-stone-100 p-4 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
            <div className="absolute top-10 left-10 w-64 h-64 bg-brand-red rounded-full filter blur-3xl"></div>
            <div className="absolute bottom-10 right-10 w-64 h-64 bg-brand-brown rounded-full filter blur-3xl"></div>
        </div>
      <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md border border-stone-200 relative z-10 transition-all">
        <div className="text-center mb-8">
          <div className="inline-block p-4 bg-brand-brown rounded-full mb-4 shadow-lg">{step === 1 ? <Lock className="w-8 h-8 text-white" /> : <ShieldCheck className="w-8 h-8 text-white" />}</div>
          <h1 className="text-2xl font-bold text-stone-800">Admin Portal</h1>
          <p className="text-stone-500 text-sm mt-2">{step === 1 ? "Secure Login Required" : "Two-Factor Authentication"}</p>
        </div>
        {successMsg && <div className="mb-4 p-3 bg-green-50 text-green-700 text-sm rounded-lg flex items-center animate-fadeIn"><Check className="w-4 h-4 mr-2"/> {successMsg}</div>}
        {step === 1 && (
            <form onSubmit={handleStep1} className="space-y-5">
              <div className="relative"><Mail className="absolute left-3 top-3.5 text-stone-400 w-5 h-5" /><input type="email" placeholder="Admin Email" className="w-full pl-10 pr-4 py-3 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-red transition-all disabled:bg-stone-50" value={email} onChange={e => { setEmail(e.target.value); setError(''); }} required disabled={loading} /></div>
              <div className="relative"><Lock className="absolute left-3 top-3.5 text-stone-400 w-5 h-5" /><input type="password" placeholder="Password" className="w-full pl-10 pr-4 py-3 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-red transition-all disabled:bg-stone-50" value={password} onChange={e => { setPassword(e.target.value); setError(''); }} required disabled={loading} /></div>
              {error && <div className="p-3 bg-red-50 text-red-600 text-xs rounded-lg flex items-center animate-fadeIn"><AlertTriangle className="w-4 h-4 mr-2 flex-shrink-0"/>{error}</div>}
              <button type="submit" className="w-full bg-brand-red text-white py-3 rounded-lg font-bold hover:bg-red-800 transition-all shadow-md active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center" disabled={loading}>{loading ? <Loader2 className="animate-spin w-5 h-5" /> : "Continue"}</button>
              
              <div className="flex flex-col gap-3 mt-4">
                  <div className="flex justify-between items-center">
                    <button type="button" onClick={() => { setIsRecovery(true); setRecoveryMethod('email'); }} className="text-xs text-stone-400 hover:text-brand-red">Forgot Password?</button>
                    <button type="button" onClick={() => { setIsRecovery(true); setRecoveryMethod('phone'); }} className="text-xs text-brand-brown font-bold hover:underline flex items-center">
                        <Smartphone size={12} className="mr-1"/> Recover via Phone
                    </button>
                  </div>
                  
                  <button 
                    type="button" 
                    onClick={() => { setIsEmergency(true); }}
                    className="w-full py-2 bg-red-50 text-red-600 rounded-lg border border-red-100 hover:bg-red-100 transition-colors text-xs font-bold flex items-center justify-center gap-2"
                  >
                     <ShieldAlert size={14} /> Emergency Access
                  </button>
              </div>
            </form>
        )}
        {step === 2 && (
            <form onSubmit={handleStep2} className="space-y-5 animate-fadeIn">
              <div className="text-center mb-4 p-4 bg-blue-50 rounded-lg border border-blue-100"><p className="text-xs text-blue-800">Enter your 6-digit security code.</p></div>
              <div className="relative"><Smartphone className="absolute left-3 top-3.5 text-stone-400 w-5 h-5" /><input type="text" placeholder="Enter 6-digit Code" className="w-full pl-10 pr-4 py-3 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-red tracking-widest text-lg font-mono disabled:bg-stone-50" value={code} maxLength={6} onChange={e => { setCode(e.target.value); setError(''); }} autoFocus required disabled={loading} /></div>
              {error && <div className="p-3 bg-red-50 text-red-600 text-xs rounded-lg flex items-center animate-fadeIn"><AlertTriangle className="w-4 h-4 mr-2 flex-shrink-0"/>{error}</div>}
              <button type="submit" className="w-full bg-brand-brown text-white py-3 rounded-lg font-bold hover:bg-stone-800 transition-all shadow-md active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center" disabled={loading}>{loading ? <Loader2 className="animate-spin w-5 h-5" /> : "Verify & Login"}</button>
              <button type="button" onClick={() => { setStep(1); setCode(''); setError(''); }} className="w-full text-sm text-stone-500 hover:text-stone-700 mt-2" disabled={loading}>Back to Login</button>
            </form>
        )}
        <div className="mt-8 text-center border-t border-stone-100 pt-4"><a href="/" className="text-sm text-stone-400 hover:text-stone-600 flex items-center justify-center gap-1"><Globe size={14} /> Back to Omnoria Nexus</a></div>
      </div>
    </div>
  );
};

// --- Dashboard ---
export const AdminDashboard: React.FC = () => {
  const { services, packages, team, universities, scholarships, blog, opportunities, dbStatus, auth } = useData();
  const navigate = useNavigate();

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 18 ? 'Good Afternoon' : 'Good Evening';
  const openOpportunities = opportunities.filter(op => op.status === 'Open').length;

  // Modern Stat Card Component
  const ModernStatCard = ({ title, count, subtext, icon: Icon, color, bg }: any) => (
    <div className={`bg-white p-6 rounded-2xl shadow-md border border-stone-100 transition-all hover:shadow-lg hover:-translate-y-1 relative overflow-hidden group`}>
        <div className={`absolute top-0 right-0 w-24 h-24 ${bg} rounded-full -mr-8 -mt-8 opacity-20 group-hover:scale-110 transition-transform`}></div>
        <div className="flex justify-between items-start mb-4 relative z-10">
            <div className={`p-3 rounded-xl ${bg} ${color}`}>
                <Icon size={24} />
            </div>
            {/* Optional Trend Indicator (Static for now) */}
            <div className="text-xs font-bold bg-green-50 text-green-600 px-2 py-1 rounded-full flex items-center gap-1">
                <TrendingUp size={12}/> Active
            </div>
        </div>
        <h3 className="text-3xl font-extrabold text-stone-800 mb-1 relative z-10">{count}</h3>
        <p className="text-stone-500 text-sm font-medium relative z-10">{title}</p>
        <p className="text-xs text-stone-400 mt-2 relative z-10">{subtext}</p>
    </div>
  );

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-10">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-4 border-b border-stone-100 pb-6">
        <div>
            <div className="flex items-center gap-2 text-stone-500 text-sm font-bold mb-1 uppercase tracking-wider">
                <Calendar size={14}/> 
                {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
            <h1 className="text-4xl font-extrabold text-stone-800 tracking-tight">
                {greeting}, <span className="text-brand-brown">Admin</span>
            </h1>
        </div>
        <div className={`px-5 py-2.5 rounded-full flex items-center gap-3 font-bold shadow-sm border transition-colors ${dbStatus === 'Healthy' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-red-50 text-red-700 border-red-100'}`}>
            <div className="relative flex h-3 w-3">
              {dbStatus === 'Healthy' && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>}
              <span className={`relative inline-flex rounded-full h-3 w-3 ${dbStatus === 'Healthy' ? 'bg-green-500' : 'bg-red-500'}`}></span>
            </div>
            System Status: {dbStatus}
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <ModernStatCard 
            title="Total Offerings" 
            count={services.length + packages.length} 
            subtext="Services & Packages"
            icon={Briefcase} 
            color="text-brand-red" 
            bg="bg-red-100" 
        />
        <ModernStatCard 
            title="Team Members" 
            count={team.length} 
            subtext="Active Staff & Admins"
            icon={Users} 
            color="text-blue-600" 
            bg="bg-blue-100" 
        />
        <ModernStatCard 
            title="Job Openings" 
            count={opportunities.length} 
            subtext={`${openOpportunities} Active / ${opportunities.length - openOpportunities} Closed`}
            icon={Globe} 
            color="text-purple-600" 
            bg="bg-purple-100" 
        />
        <ModernStatCard 
            title="Database Entries" 
            count={universities.length + scholarships.length} 
            subtext="Universities & Scholarships"
            icon={Database} 
            color="text-orange-600" 
            bg="bg-orange-100" 
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
         {/* Main Column */}
         <div className="lg:col-span-2 space-y-8">
            
            {/* Quick Actions */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-stone-200">
               <h3 className="font-bold text-stone-800 text-lg mb-6 flex items-center gap-2">
                   <Zap size={20} className="text-yellow-500 fill-yellow-500"/> Quick Actions
               </h3>
               <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <button onClick={() => navigate('/admin/blog')} className="p-4 rounded-xl bg-stone-50 hover:bg-stone-100 border border-stone-100 hover:border-stone-200 transition-all text-center group">
                      <div className="w-10 h-10 mx-auto bg-white rounded-full flex items-center justify-center shadow-sm mb-3 group-hover:scale-110 transition-transform">
                          <FilePlus size={20} className="text-brand-red"/>
                      </div>
                      <span className="text-xs font-bold text-stone-600">Write Blog Post</span>
                  </button>
                  <button onClick={() => navigate('/admin/opportunities')} className="p-4 rounded-xl bg-stone-50 hover:bg-stone-100 border border-stone-100 hover:border-stone-200 transition-all text-center group">
                      <div className="w-10 h-10 mx-auto bg-white rounded-full flex items-center justify-center shadow-sm mb-3 group-hover:scale-110 transition-transform">
                          <Globe size={20} className="text-blue-600"/>
                      </div>
                      <span className="text-xs font-bold text-stone-600">Add Opportunity</span>
                  </button>
                  <button onClick={() => navigate('/admin/security')} className="p-4 rounded-xl bg-stone-50 hover:bg-stone-100 border border-stone-100 hover:border-stone-200 transition-all text-center group">
                      <div className="w-10 h-10 mx-auto bg-white rounded-full flex items-center justify-center shadow-sm mb-3 group-hover:scale-110 transition-transform">
                          <ShieldCheck size={20} className="text-green-600"/>
                      </div>
                      <span className="text-xs font-bold text-stone-600">Security Audit</span>
                  </button>
                  <button onClick={() => navigate('/admin/team')} className="p-4 rounded-xl bg-stone-50 hover:bg-stone-100 border border-stone-100 hover:border-stone-200 transition-all text-center group">
                      <div className="w-10 h-10 mx-auto bg-white rounded-full flex items-center justify-center shadow-sm mb-3 group-hover:scale-110 transition-transform">
                          <Users size={20} className="text-purple-600"/>
                      </div>
                      <span className="text-xs font-bold text-stone-600">Manage Team</span>
                  </button>
               </div>
            </div>

            {/* Highlights Section */}
            <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-gradient-to-br from-stone-800 to-stone-900 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10"><Briefcase size={80}/></div>
                    <h3 className="font-bold text-lg mb-1">Recruitment Status</h3>
                    <p className="text-stone-400 text-sm mb-6">Overview of active positions</p>
                    <div className="flex items-end gap-2 mb-2">
                        <span className="text-4xl font-extrabold">{openOpportunities}</span>
                        <span className="text-sm font-medium mb-1 text-green-400">Open Roles</span>
                    </div>
                    <div className="w-full bg-stone-700 h-2 rounded-full overflow-hidden">
                        <div className="bg-green-500 h-full" style={{ width: `${(openOpportunities / (opportunities.length || 1)) * 100}%` }}></div>
                    </div>
                    <div className="mt-4 flex justify-between text-xs text-stone-400">
                        <span>Total: {opportunities.length}</span>
                        <button onClick={() => navigate('/admin/opportunities')} className="text-white hover:underline flex items-center gap-1">Manage <ArrowUpRight size={10}/></button>
                    </div>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-200 flex flex-col">
                    <div className="flex justify-between items-start mb-4">
                        <h3 className="font-bold text-stone-800 flex items-center gap-2"><Layout size={18} className="text-brand-brown"/> Latest Insight</h3>
                        <span className="text-xs bg-brand-light text-brand-brown px-2 py-1 rounded">Blog</span>
                    </div>
                    {blog.length > 0 ? (
                        <>
                            <h4 className="font-bold text-lg text-stone-800 mb-2 line-clamp-1">{blog[0].title}</h4>
                            <p className="text-sm text-stone-500 line-clamp-2 mb-4 flex-1">{blog[0].content}</p>
                            <div className="flex items-center justify-between mt-auto pt-4 border-t border-stone-100">
                                <span className="text-xs text-stone-400 flex items-center gap-1"><Clock size={10}/> {blog[0].date}</span>
                                <button onClick={() => navigate('/admin/blog')} className="text-xs font-bold text-brand-red hover:text-red-700 flex items-center gap-1">Edit Post <Edit size={10}/></button>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-stone-400 text-sm">
                            <FileText size={32} className="mb-2 opacity-20"/>
                            <p>No blog posts yet.</p>
                            <button onClick={() => navigate('/admin/blog')} className="mt-2 text-brand-brown font-bold hover:underline">Create First Post</button>
                        </div>
                    )}
                </div>
            </div>
         </div>

         {/* Sidebar Column */}
         <div className="space-y-8">
            {/* Recent Activity Feed */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200 h-full">
               <div className="flex justify-between items-center mb-6">
                   <h3 className="font-bold text-stone-800 flex items-center gap-2"><Activity size={18} className="text-brand-red"/> Recent Activity</h3>
                   <span className="text-xs text-stone-400">Live Log</span>
               </div>
               
               <div className="space-y-6 relative">
                   {/* Vertical Line */}
                   <div className="absolute left-2.5 top-2 bottom-2 w-0.5 bg-stone-100"></div>

                   {auth.logs.slice(0, 5).map((log, index) => (
                       <div key={log.id} className="flex gap-4 relative">
                           <div className={`w-5 h-5 rounded-full border-2 border-white shadow-sm flex-shrink-0 z-10 ${log.status === 'success' ? 'bg-green-500' : log.status === 'warning' ? 'bg-orange-400' : 'bg-red-500'}`}></div>
                           <div className="flex-1">
                               <p className="text-sm font-bold text-stone-800 leading-none mb-1">{log.event}</p>
                               <p className="text-xs text-stone-500 mb-1">{log.details}</p>
                               <p className="text-[10px] text-stone-400">{new Date(log.timestamp).toLocaleTimeString()}</p>
                           </div>
                       </div>
                   ))}
                   {auth.logs.length === 0 && (
                       <p className="text-center text-stone-400 text-sm py-4">No recent activity recorded.</p>
                   )}
               </div>
               <div className="mt-6 pt-4 border-t border-stone-100 text-center">
                   <button onClick={() => navigate('/admin/security')} className="text-xs font-bold text-stone-500 hover:text-stone-800 flex items-center justify-center gap-1">View Full Logs <ArrowUpRight size={12}/></button>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};

// --- General Pages ---
export const AdminPages: React.FC = () => {
  const { data, updateData } = useData();
  const [formData, setFormData] = useState(data);
  const handleSave = () => { updateData(formData); alert('Site content updated successfully!'); };
  return (
    <div className="p-8 pb-32 max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-8 sticky top-0 bg-stone-100 py-4 z-10 backdrop-blur-sm bg-opacity-90"><div><h1 className="text-2xl font-bold text-stone-800">General Content</h1><p className="text-sm text-stone-500">Edit core website information</p></div><button onClick={handleSave} className="flex items-center bg-brand-red text-white px-6 py-3 rounded-lg hover:bg-red-800 shadow-md transition-all active:scale-95"><Save className="w-5 h-5 mr-2" /> Save Changes</button></div>
      <AdminSection title="Company Identity">
        <div className="grid md:grid-cols-2 gap-6"><InputField label="Company Name" value={formData.companyName} onChange={v => setFormData({...formData, companyName: v})} /><InputField label="Tagline" value={formData.tagline} onChange={v => setFormData({...formData, tagline: v})} /></div>
        <div className="mt-4"><ImageUploadField label="Company Logo" value={formData.logoUrl} onChange={v => setFormData({...formData, logoUrl: v})} /></div>
      </AdminSection>
      <AdminSection title="Vision & Mission"><InputField type="textarea" label="Vision Statement" value={formData.vision} onChange={v => setFormData({...formData, vision: v})} /></AdminSection>
      <AdminSection title="Contact Information">
        <div className="grid md:grid-cols-2 gap-6"><InputField label="Email Address" value={formData.contact.email} onChange={v => setFormData({...formData, contact: {...formData.contact, email: v}})} /><InputField label="Physical Address" value={formData.contact.address} onChange={v => setFormData({...formData, contact: {...formData.contact, address: v}})} /></div>
        <InputField label="Phone Numbers (comma separated)" value={formData.contact.phone.join(', ')} onChange={v => setFormData({...formData, contact: {...formData.contact, phone: v.split(',').map(s => s.trim())}})} />
        <div className="mt-4 border-t pt-4"><h3 className="text-sm font-bold text-stone-700 mb-3">Social Media Links</h3>
             <div className="grid md:grid-cols-2 gap-4"><InputField label="Facebook" value={formData.contact.socials.facebook} onChange={v => setFormData({...formData, contact: {...formData.contact, socials: {...formData.contact.socials, facebook: v}}})} /><InputField label="Instagram" value={formData.contact.socials.instagram} onChange={v => setFormData({...formData, contact: {...formData.contact, socials: {...formData.contact.socials, instagram: v}}})} /><InputField label="TikTok" value={formData.contact.socials.tiktok} onChange={v => setFormData({...formData, contact: {...formData.contact, socials: {...formData.contact.socials, tiktok: v}}})} /><InputField label="YouTube" value={formData.contact.socials.youtube} onChange={v => setFormData({...formData, contact: {...formData.contact, socials: {...formData.contact.socials, youtube: v}}})} /></div>
        </div>
      </AdminSection>
      <AdminSection title="Legal & Policy"><InputField type="textarea" label="Service Policy" value={formData.policy.servicePolicy} onChange={v => setFormData({...formData, policy: {...formData.policy, servicePolicy: v}})} /><InputField type="textarea" label="Refund Policy" value={formData.policy.refundPolicy} onChange={v => setFormData({...formData, policy: {...formData.policy, refundPolicy: v}})} /></AdminSection>
    </div>
  );
};

// --- Services ---
export const AdminServices: React.FC = () => {
  const { services, updateServices } = useData();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});
  const allCountries = useCountryList();
  const startEdit = (service: any) => { setEditingId(service.id); setEditForm({...service}); };
  const saveEdit = () => { 
      if (!editForm.name || !editForm.name.trim()) { alert("Service Name is required"); return; }
      if (!editForm.price || !editForm.price.trim()) { alert("Price is required"); return; }
      updateServices(services.map(s => s.id === editingId ? editForm : s)); 
      setEditingId(null); 
  };
  const addNew = () => { const newItem = { id: `s${Date.now()}`, name: "New Service", price: "0 Euro", description: "Description", availableCountries: ["Global"] }; updateServices([...services, newItem]); startEdit(newItem); };
  const remove = (id: string) => { if(window.confirm("Delete?")) updateServices(services.filter(s => s.id !== id)); };

  return (
    <div className="p-8 max-w-6xl mx-auto"><CountryDatalist countries={allCountries} /><div className="flex justify-between items-center mb-8"><div><h1 className="text-2xl font-bold text-stone-800">Services</h1><p className="text-stone-500">Manage individual service offerings</p></div><button onClick={addNew} className="flex items-center bg-brand-brown text-white px-5 py-2.5 rounded-lg hover:bg-stone-800 shadow transition-colors"><Plus className="w-5 h-5 mr-2" /> Add Service</button></div>
      <div className="space-y-4">{services.map(service => (<div key={service.id} className="bg-white p-6 rounded-xl shadow-sm border border-stone-200 transition-all hover:shadow-md">{editingId === service.id ? (<div className="space-y-4 animate-fadeIn"><InputField label="Service Name" value={editForm.name} onChange={v => setEditForm({...editForm, name: v})} /><div className="grid md:grid-cols-2 gap-6"><InputField label="Price" value={editForm.price} onChange={v => setEditForm({...editForm, price: v})} /><div className="mt-0"><CountryTagInput value={editForm.availableCountries} onChange={v => setEditForm({...editForm, availableCountries: v})} list="global-country-list"/></div></div><InputField label="Description" value={editForm.description} onChange={v => setEditForm({...editForm, description: v})} /><div className="flex gap-3 pt-4 border-t border-stone-100"><button onClick={saveEdit} className="bg-green-600 text-white px-6 py-2 rounded-lg flex items-center hover:bg-green-700 font-medium"><Check className="w-4 h-4 mr-2"/> Save</button><button onClick={() => setEditingId(null)} className="bg-stone-200 text-stone-700 px-6 py-2 rounded-lg flex items-center hover:bg-stone-300 font-medium"><X className="w-4 h-4 mr-2"/> Cancel</button></div></div>) : (<div className="flex justify-between items-start"><div><h3 className="font-bold text-xl text-brand-brown">{service.name}</h3><p className="text-brand-red font-bold text-lg mb-2">{service.price}</p><p className="text-stone-600 mb-3">{service.description}</p><div className="flex gap-2 flex-wrap">{service.availableCountries.map((c: string, i: number) => (<span key={i} className="text-xs font-medium bg-stone-100 text-stone-600 border border-stone-200 px-2.5 py-1 rounded-full flex items-center"><Globe size={10} className="mr-1.5 text-stone-400" />{c}</span>))}</div></div><div className="flex gap-2 ml-4"><button onClick={() => startEdit(service)} className="text-stone-400 hover:text-blue-600 p-2 hover:bg-blue-50 rounded-full transition-all"><Edit size={20}/></button><button onClick={() => remove(service.id)} className="text-stone-400 hover:text-red-600 p-2 hover:bg-red-50 rounded-full transition-all"><Trash size={20}/></button></div></div>)}</div>))}</div>
    </div>
  );
};

// --- Packages ---
export const AdminPackages: React.FC = () => {
  const { packages, updatePackages } = useData();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});
  const allCountries = useCountryList();
  const startEdit = (pkg: any) => { setEditingId(pkg.id); setEditForm({...pkg}); };
  const saveEdit = () => { 
      if (!editForm.title || !editForm.title.trim()) { alert("Package Title is required"); return; }
      updatePackages(packages.map(p => p.id === editingId ? editForm : p)); 
      setEditingId(null); 
  };
  const addNew = () => { const newItem = { id: `p${Date.now()}`, title: "New Package", price: "0 EURO", features: ["Feature 1"], availableCountries: ["Global"] }; updatePackages([...packages, newItem]); startEdit(newItem); };
  const remove = (id: string) => { if(window.confirm("Delete?")) updatePackages(packages.filter(p => p.id !== id)); };

  return (
    <div className="p-8 max-w-6xl mx-auto"><CountryDatalist countries={allCountries} /><div className="flex justify-between items-center mb-8"><div><h1 className="text-2xl font-bold text-stone-800">Packages</h1><p className="text-stone-500">Manage bundled service packages</p></div><button onClick={addNew} className="flex items-center bg-brand-brown text-white px-5 py-2.5 rounded-lg hover:bg-stone-800 shadow transition-colors"><Plus className="w-5 h-5 mr-2" /> Add Package</button></div>
      <div className="grid gap-6">{packages.map(pkg => (<div key={pkg.id} className="bg-white p-6 rounded-xl shadow-sm border border-stone-200">{editingId === pkg.id ? (<div className="space-y-4 animate-fadeIn"><div className="grid md:grid-cols-2 gap-6"><InputField label="Package Title" value={editForm.title} onChange={v => setEditForm({...editForm, title: v})} /><InputField label="Price" value={editForm.price} onChange={v => setEditForm({...editForm, price: v})} /></div><CountryTagInput value={editForm.availableCountries} onChange={v => setEditForm({...editForm, availableCountries: v})} list="global-country-list"/><div><label className="block text-sm font-semibold text-stone-700 mb-1">Features <span className="text-stone-400 font-normal text-xs">(One per line)</span></label><textarea className="w-full p-3 border border-stone-300 rounded-lg focus:ring-2 focus:ring-brand-red outline-none" rows={5} value={editForm.features.join('\n')} onChange={e => setEditForm({...editForm, features: e.target.value.split('\n')})}/></div><div className="flex gap-3 pt-4 border-t border-stone-100"><button onClick={saveEdit} className="bg-green-600 text-white px-6 py-2 rounded-lg flex items-center hover:bg-green-700 font-medium"><Check className="w-4 h-4 mr-2"/> Save</button><button onClick={() => setEditingId(null)} className="bg-stone-200 text-stone-700 px-6 py-2 rounded-lg flex items-center hover:bg-stone-300 font-medium"><X className="w-4 h-4 mr-2"/> Cancel</button></div></div>) : (<div><div className="flex justify-between items-start mb-4"><div><h3 className="font-bold text-xl text-brand-brown">{pkg.title}</h3><p className="text-brand-red font-bold text-lg">{pkg.price}</p></div><div className="flex gap-2 ml-4"><button onClick={() => startEdit(pkg)} className="text-stone-400 hover:text-blue-600 p-2 hover:bg-blue-50 rounded-full transition-all"><Edit size={20}/></button><button onClick={() => remove(pkg.id)} className="text-stone-400 hover:text-red-600 p-2 hover:bg-red-50 rounded-full transition-all"><Trash size={20}/></button></div></div><div className="grid md:grid-cols-2 gap-6 bg-stone-50 p-4 rounded-lg"><div><h4 className="font-bold text-xs uppercase text-stone-400 mb-3 tracking-wider">Included Features</h4><ul className="space-y-1">{pkg.features.map((f: string, i: number) => (<li key={i} className="text-sm text-stone-700 flex items-start"><span className="w-1.5 h-1.5 bg-brand-red rounded-full mt-1.5 mr-2 flex-shrink-0"></span>{f}</li>))}</ul></div><div><h4 className="font-bold text-xs uppercase text-stone-400 mb-3 tracking-wider">Availability</h4><div className="flex flex-wrap gap-2">{pkg.availableCountries.map((c: string, i: number) => (<span key={i} className="text-xs bg-white text-stone-600 border border-stone-200 px-2.5 py-1 rounded-full flex items-center"><Globe size={10} className="mr-1.5 text-stone-400" />{c}</span>))}</div></div></div></div>)}</div>))}</div>
    </div>
  );
};

// --- Opportunities ---
export const AdminOpportunities: React.FC = () => {
  const { opportunities, updateOpportunities } = useData();
  const [editForm, setEditForm] = useState<any>({ 
      id: '', jobTitle: '', country: '', category: 'General', salaryRange: '', description: '', requirements: [], status: 'Open' 
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const handlePublish = () => {
      console.log(JSON.stringify(opportunities, null, 2));
      alert("Data logged to console (JSON format). In a real app, this would push to a server.");
  };

  const resetForm = () => {
      setEditForm({ id: '', jobTitle: '', country: '', category: 'General', salaryRange: '', description: '', requirements: [], status: 'Open' });
      setIsEditing(false);
  };

  const handleSave = () => {
      if (!editForm.jobTitle || !editForm.jobTitle.trim()) { alert("Job Title is required."); return; }
      if (!editForm.country || !editForm.country.trim()) { alert("Country is required."); return; }

      if (isEditing) {
          updateOpportunities(opportunities.map(o => o.id === editForm.id ? editForm : o));
      } else {
          const newItem = { ...editForm, id: `op${Date.now()}` };
          updateOpportunities([newItem, ...opportunities]);
      }
      resetForm();
  };

  const handleAiEnhance = async () => {
      if (!editForm.description) return alert("Please enter a rough description first.");
      setIsGenerating(true);
      const enhanced = await AiService.enhanceDescription(editForm.description);
      if (enhanced) setEditForm({...editForm, description: enhanced});
      setIsGenerating(false);
  };

  const handleEdit = (op: any) => {
      setEditForm({ ...op });
      setIsEditing(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id: string) => {
      if (window.confirm("Are you sure you want to delete this opportunity?")) {
          updateOpportunities(opportunities.filter(o => o.id !== id));
      }
  };

  const categories = ["Hospitality", "Construction", "Healthcare", "Education", "Technology", "General", "Other"];

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
            <h1 className="text-2xl font-bold text-stone-800">Global Opportunities Management</h1>
            <p className="text-stone-500">Add, edit, and manage job listings</p>
        </div>
        <button 
            onClick={handlePublish}
            className="flex items-center bg-green-600 text-white px-5 py-2.5 rounded-lg hover:bg-green-700 shadow-md transition-colors font-medium"
        >
            <UploadCloud className="w-5 h-5 mr-2" /> Publish Updates
        </button>
      </div>

      {/* Add / Edit Form Section */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-stone-200 mb-10">
          <h2 className="text-lg font-bold text-stone-800 mb-4 flex items-center">
              {isEditing ? <Edit className="mr-2 text-brand-red w-5 h-5"/> : <Plus className="mr-2 text-brand-red w-5 h-5"/>}
              {isEditing ? "Edit Opportunity" : "Add New Opportunity"}
          </h2>
          
          <div className="grid md:grid-cols-2 gap-6">
              <InputField label="Job Title" value={editForm.jobTitle} onChange={v => setEditForm({...editForm, jobTitle: v})} placeholder="e.g. Senior Nurse" />
              <InputField label="Country" value={editForm.country} onChange={v => setEditForm({...editForm, country: v})} placeholder="e.g. Germany" />
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-4">
              <div>
                  <label className="block text-sm font-semibold text-stone-700 mb-1">Category</label>
                  <select 
                      className="w-full p-3 border border-stone-300 rounded-lg focus:ring-2 focus:ring-brand-red outline-none"
                      value={editForm.category}
                      onChange={e => setEditForm({...editForm, category: e.target.value})}
                  >
                      {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
              </div>
              <InputField label="Salary Range" value={editForm.salaryRange} onChange={v => setEditForm({...editForm, salaryRange: v})} placeholder="e.g. $2000 - $3000" />
              
              <div className="flex items-center h-full pt-6">
                  <label className="flex items-center cursor-pointer select-none">
                      <div className="relative">
                          <input 
                              type="checkbox" 
                              className="sr-only" 
                              checked={editForm.status === 'Open'}
                              onChange={() => setEditForm({...editForm, status: editForm.status === 'Open' ? 'Closed' : 'Open'})}
                          />
                          <div className={`block w-14 h-8 rounded-full transition-colors ${editForm.status === 'Open' ? 'bg-green-500' : 'bg-stone-300'}`}></div>
                          <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${editForm.status === 'Open' ? 'transform translate-x-6' : ''}`}></div>
                      </div>
                      <div className="ml-3 font-medium text-stone-700">
                          Status: <span className={`${editForm.status === 'Open' ? 'text-green-600' : 'text-red-500'}`}>{editForm.status}</span>
                      </div>
                  </label>
              </div>
          </div>

          <div className="relative">
             <InputField type="textarea" label="Full Job Description" value={editForm.description} onChange={v => setEditForm({...editForm, description: v})} placeholder="Detailed description of the role..." />
             <button 
                onClick={handleAiEnhance}
                disabled={isGenerating}
                className="absolute top-0 right-0 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-3 py-1 text-xs rounded-full font-bold shadow-md hover:shadow-lg hover:scale-105 transition-all flex items-center gap-1 disabled:opacity-50"
             >
                {isGenerating ? <Loader2 size={12} className="animate-spin"/> : <Sparkles size={12}/>}
                Enhance with AI
             </button>
          </div>
          
          <div className="mb-6">
              <label className="block text-sm font-semibold text-stone-700 mb-1">Requirements <span className="text-stone-400 font-normal text-xs">(One requirement per line)</span></label>
              <textarea 
                  className="w-full p-3 border border-stone-300 rounded-lg focus:ring-2 focus:ring-brand-red outline-none transition-all"
                  rows={4}
                  value={Array.isArray(editForm.requirements) ? editForm.requirements.join('\n') : ''}
                  onChange={e => setEditForm({...editForm, requirements: e.target.value.split('\n')})}
                  placeholder="- Must have valid passport&#10;- 2 years experience"
              />
          </div>

          <div className="flex gap-3">
              <button onClick={handleSave} className="bg-brand-brown text-white px-8 py-3 rounded-lg hover:bg-stone-800 shadow-md font-bold flex items-center transition-all">
                  <Save className="w-5 h-5 mr-2" /> {isEditing ? "Update Opportunity" : "Save Opportunity"}
              </button>
              {isEditing && (
                  <button onClick={resetForm} className="bg-stone-200 text-stone-700 px-6 py-3 rounded-lg hover:bg-stone-300 font-bold transition-all">
                      Cancel
                  </button>
              )}
          </div>
      </div>

      {/* Data Table Section */}
      <div className="bg-white rounded-xl shadow-sm border border-stone-200 overflow-hidden">
          <div className="p-6 border-b border-stone-100 bg-stone-50">
              <h3 className="font-bold text-stone-800">Existing Opportunities Database</h3>
          </div>
          <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                  <thead>
                      <tr className="bg-stone-50 text-stone-500 text-sm uppercase tracking-wider">
                          <th className="p-4 font-semibold border-b border-stone-100">Status</th>
                          <th className="p-4 font-semibold border-b border-stone-100">Job Title</th>
                          <th className="p-4 font-semibold border-b border-stone-100">Country</th>
                          <th className="p-4 font-semibold border-b border-stone-100">Category</th>
                          <th className="p-4 font-semibold border-b border-stone-100 text-right">Actions</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-sm">
                      {opportunities.map((op) => (
                          <tr key={op.id} className="hover:bg-stone-50 transition-colors">
                              <td className="p-4">
                                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${op.status === 'Open' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                      {op.status}
                                  </span>
                              </td>
                              <td className="p-4 font-bold text-stone-800">{op.jobTitle}</td>
                              <td className="p-4 text-stone-600">{op.country}</td>
                              <td className="p-4 text-stone-500">
                                  <span className="bg-stone-100 px-2 py-1 rounded border border-stone-200">{op.category}</span>
                              </td>
                              <td className="p-4 text-right">
                                  <div className="flex justify-end gap-2">
                                      <button onClick={() => handleEdit(op)} className="p-2 text-stone-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-all" title="Edit">
                                          <Edit size={18} />
                                      </button>
                                      <button onClick={() => handleDelete(op.id)} className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-all" title="Delete">
                                          <Trash size={18} />
                                      </button>
                                  </div>
                              </td>
                          </tr>
                      ))}
                      {opportunities.length === 0 && (
                          <tr>
                              <td colSpan={5} className="p-8 text-center text-stone-400">No opportunities found. Add one above!</td>
                          </tr>
                      )}
                  </tbody>
              </table>
          </div>
      </div>
    </div>
  );
};

// --- Team ---
export const AdminTeam: React.FC = () => {
    const { team, updateTeam } = useData();
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editForm, setEditForm] = useState<any>({});
    const [newReview, setNewReview] = useState<{clientName: string, text: string, rating: number}>({clientName: '', text: '', rating: 5});
    const startEdit = (member: any) => { setEditingId(member.id); setEditForm({...member}); setNewReview({clientName: '', text: '', rating: 5}); };
    const saveEdit = () => { 
        if (!editForm.name || !editForm.name.trim()) { alert("Name is required"); return; }
        updateTeam(team.map(t => t.id === editingId ? editForm : t)); 
        setEditingId(null); 
    };
    const addNew = () => { const newItem = { id: `t${Date.now()}`, name: "New Member", position: "Position", bio: "Bio", email: "", linkedin: "", photoUrl: "", reviews: [] }; updateTeam([...team, newItem]); startEdit(newItem); };
    const remove = (id: string) => { if(window.confirm("Remove?")) updateTeam(team.filter(t => t.id !== id)); };
    const addReview = () => { if (!newReview.clientName || !newReview.text) return; const review = { id: `r${Date.now()}`, ...newReview }; setEditForm({ ...editForm, reviews: [...(editForm.reviews || []), review] }); setNewReview({clientName: '', text: '', rating: 5}); };
    const removeReview = (reviewId: string) => { setEditForm({ ...editForm, reviews: (editForm.reviews || []).filter((r: any) => r.id !== reviewId) }); };
    const updateReview = (reviewId: string, field: string, value: any) => { setEditForm({ ...editForm, reviews: (editForm.reviews || []).map((r: any) => r.id === reviewId ? { ...r, [field]: value } : r ) }); };

    return (
        <div className="p-8 max-w-6xl mx-auto"><div className="flex justify-between items-center mb-8"><div><h1 className="text-2xl font-bold text-stone-800">Team Management</h1><p className="text-stone-500">Add or edit team member profiles</p></div><button onClick={addNew} className="flex items-center bg-brand-brown text-white px-5 py-2.5 rounded-lg hover:bg-stone-800 shadow transition-colors"><Plus className="w-5 h-5 mr-2" /> Add Member</button></div>
             <div className="grid gap-4">{team.map(t => (<div key={t.id} className="bg-white p-6 rounded-xl shadow-sm border border-stone-200">{editingId === t.id ? (<div className="space-y-4 animate-fadeIn"><div className="grid md:grid-cols-2 gap-6"><InputField label="Full Name" value={editForm.name} onChange={v => setEditForm({...editForm, name: v})} /><InputField label="Position / Title" value={editForm.position} onChange={v => setEditForm({...editForm, position: v})} /></div><InputField label="Email Address" value={editForm.email} onChange={v => setEditForm({...editForm, email: v})} /><ImageUploadField label="Profile Photo" value={editForm.photoUrl} onChange={v => setEditForm({...editForm, photoUrl: v})} /><InputField type="textarea" label="Bio / Description" value={editForm.bio} onChange={v => setEditForm({...editForm, bio: v})} /><div className="mt-6 border-t border-stone-100 pt-6"><h3 className="font-bold text-stone-800 mb-4 flex items-center"><MessageSquare size={18} className="mr-2 text-brand-red"/> Client Reviews (Editable)</h3><div className="space-y-3 mb-6">{(editForm.reviews || []).length === 0 && <p className="text-sm text-stone-400 italic">No reviews yet.</p>}{(editForm.reviews || []).map((r: any) => (<div key={r.id} className="bg-stone-50 p-3 rounded-lg border border-stone-200"><div className="flex justify-between items-start mb-2"><div className="flex-1 mr-4 space-y-2"><div className="flex gap-2"><input className="text-sm font-bold text-stone-800 bg-white border border-stone-300 rounded px-2 py-1 w-1/2" value={r.clientName} onChange={(e) => updateReview(r.id, 'clientName', e.target.value)} placeholder="Client Name" /><div className="flex items-center gap-1"><input type="number" min="1" max="5" className="text-xs bg-white border border-stone-300 rounded px-2 py-1 w-12" value={r.rating} onChange={(e) => updateReview(r.id, 'rating', parseInt(e.target.value))} /><Star size={12} className="fill-yellow-500 text-yellow-500"/></div></div><textarea className="text-sm text-stone-600 italic bg-white border border-stone-300 rounded px-2 py-1 w-full" rows={2} value={r.text} onChange={(e) => updateReview(r.id, 'text', e.target.value)} placeholder="Review Text" /></div><button onClick={() => removeReview(r.id)} className="text-stone-400 hover:text-red-500 p-1"><Trash size={16} /></button></div></div>))}</div><div className="bg-stone-50 p-4 rounded-lg border border-stone-200"><h4 className="text-sm font-bold text-stone-700 mb-2">Add New Review</h4><div className="grid md:grid-cols-3 gap-4 mb-2"><input className="p-2 border border-stone-300 rounded text-sm w-full" placeholder="Client Name" value={newReview.clientName} onChange={e => setNewReview({...newReview, clientName: e.target.value})} /><div className="flex items-center gap-2"><span className="text-sm text-stone-500">Rating:</span><select className="p-2 border border-stone-300 rounded text-sm flex-1" value={newReview.rating} onChange={e => setNewReview({...newReview, rating: parseInt(e.target.value)})}>{[5,4,3,2,1].map(n => <option key={n} value={n}>{n} Stars</option>)}</select></div></div><textarea className="w-full p-2 border border-stone-300 rounded text-sm mb-2" placeholder="Review text..." rows={2} value={newReview.text} onChange={e => setNewReview({...newReview, text: e.target.value})} /><button type="button" onClick={addReview} className="text-sm bg-stone-200 hover:bg-stone-300 text-stone-800 px-4 py-2 rounded transition-colors w-full">Add Review</button></div></div><div className="flex gap-3 pt-4 border-t border-stone-200"><button onClick={saveEdit} className="bg-green-600 text-white px-6 py-2 rounded-lg flex items-center hover:bg-green-700 font-medium"><Check className="w-4 h-4 mr-2"/> Save</button><button onClick={() => setEditingId(null)} className="bg-stone-200 text-stone-700 px-6 py-2 rounded-lg flex items-center hover:bg-stone-300 font-medium"><X className="w-4 h-4 mr-2"/> Cancel</button></div></div>) : (<div className="flex items-start justify-between"><div className="flex items-center gap-5">{t.photoUrl ? (<img src={t.photoUrl} alt={t.name} className="w-16 h-16 rounded-full object-cover shadow-md" />) : (<div className="w-16 h-16 bg-gradient-to-br from-brand-red to-red-900 text-white rounded-full flex items-center justify-center font-bold text-2xl shadow-md">{t.name.charAt(0)}</div>)}<div><h4 className="font-bold text-lg text-stone-800">{t.name}</h4><p className="text-sm text-brand-red font-semibold uppercase tracking-wide">{t.position}</p><p className="text-sm text-stone-500 mt-1">{t.email}</p>{(t.reviews?.length || 0) > 0 && (<div className="flex items-center gap-1 mt-2 text-xs text-stone-400 bg-stone-50 px-2 py-1 rounded w-fit"><MessageSquare size={12}/> {t.reviews?.length} Reviews</div>)}</div></div><div className="flex gap-2"><button onClick={() => startEdit(t)} className="text-stone-400 hover:text-blue-600 p-2 hover:bg-blue-50 rounded-full transition-all"><Edit size={20}/></button><button onClick={() => remove(t.id)} className="text-stone-400 hover:text-red-600 p-2 hover:bg-red-50 rounded-full transition-all"><Trash size={20}/></button></div></div>)}</div>))}</div></div>
    )
}

// --- Database ---
export const AdminDatabase: React.FC = () => {
  const { universities, updateUniversities, scholarships, updateScholarships, exportDatabase, importDatabase, dbStatus } = useData();
  const [activeTab, setActiveTab] = useState<'universities' | 'scholarships' | 'maintenance'>('universities');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});
  const allCountries = useCountryList();
  
  // Maintenance State
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  // ... CRUD Handlers ...
  const startEdit = (item: any) => { setEditingId(item.id); setEditForm({...item}); };
  const cancelEdit = () => { setEditingId(null); setEditForm({}); };
  const saveUniversity = () => { 
      if (!editForm.name || !editForm.name.trim()) { alert("University Name is required"); return; }
      updateUniversities(universities.map(u => u.id === editingId ? editForm : u)); 
      cancelEdit(); 
  };
  const addUniversity = () => { const newItem = { id: `u${Date.now()}`, name: "New University", countries: ["Romania"], description: "Description" }; updateUniversities([...universities, newItem]); startEdit(newItem); };
  const deleteUniversity = (id: string) => { if(window.confirm("Delete?")) updateUniversities(universities.filter(u => u.id !== id)); };
  const saveScholarship = () => { 
      if (!editForm.name || !editForm.name.trim()) { alert("Scholarship Name is required"); return; }
      updateScholarships(scholarships.map(s => s.id === editingId ? editForm : s)); 
      cancelEdit(); 
  };
  const addScholarship = () => { const newItem = { id: `sc${Date.now()}`, name: "New Scholarship", countries: ["Romania"], amount: "Amount", deadline: "Deadline" }; updateScholarships([...scholarships, newItem]); startEdit(newItem); };
  const deleteScholarship = (id: string) => { if(window.confirm("Delete?")) updateScholarships(scholarships.filter(s => s.id !== id)); };

  // Maintenance Handlers
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if(!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
        setIsImporting(true);
        const text = event.target?.result as string;
        const result = await importDatabase(text);
        setImportStatus(result.message);
        setIsImporting(false);
        if(result.success) {
            // Optional: reset input
            e.target.value = ''; 
        }
    };
    reader.readAsText(file);
  };

  return (
    <div className="p-8 max-w-6xl mx-auto"><CountryDatalist countries={allCountries} />
      <div className="flex justify-between items-end mb-8">
        <div>
            <h1 className="text-2xl font-bold text-stone-800">Database & Maintenance</h1>
            <p className="text-stone-500">Manage Universities, Scholarships, and Backups</p>
        </div>
        <div className="flex bg-stone-200 p-1 rounded-lg">
            <button onClick={() => { setActiveTab('universities'); cancelEdit(); }} className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'universities' ? 'bg-white text-brand-red shadow-sm' : 'text-stone-600 hover:text-stone-800'}`}>Universities</button>
            <button onClick={() => { setActiveTab('scholarships'); cancelEdit(); }} className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'scholarships' ? 'bg-white text-brand-red shadow-sm' : 'text-stone-600 hover:text-stone-800'}`}>Scholarships</button>
            <button onClick={() => { setActiveTab('maintenance'); cancelEdit(); }} className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'maintenance' ? 'bg-white text-brand-red shadow-sm' : 'text-stone-600 hover:text-stone-800'}`}><Database size={14}/> Maintenance</button>
        </div>
      </div>

      {activeTab === 'universities' && (<div><button onClick={addUniversity} className="mb-6 flex items-center bg-brand-brown text-white px-5 py-2.5 rounded-lg hover:bg-stone-800 shadow transition-colors"><Plus className="w-5 h-5 mr-2" /> Add University</button><div className="space-y-4">{universities.map(uni => (<div key={uni.id} className="bg-white p-6 rounded-xl shadow-sm border border-stone-200">{editingId === uni.id ? (<div className="space-y-4 animate-fadeIn"><div className="grid md:grid-cols-2 gap-6"><InputField label="University Name" value={editForm.name} onChange={v => setEditForm({...editForm, name: v})} /><CountryTagInput value={editForm.countries || []} onChange={v => setEditForm({...editForm, countries: v})} list="global-country-list"/></div><InputField type="textarea" label="Description" value={editForm.description} onChange={v => setEditForm({...editForm, description: v})} /><div className="flex gap-3 pt-2"><button onClick={saveUniversity} className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 font-medium">Save</button><button onClick={cancelEdit} className="bg-stone-200 text-stone-700 px-6 py-2 rounded-lg hover:bg-stone-300 font-medium">Cancel</button></div></div>) : (<div className="flex justify-between items-start"><div><div className="flex items-center gap-3 mb-2"><h3 className="font-bold text-lg text-stone-800">{uni.name}</h3><div className="flex flex-wrap gap-1">{uni.countries && uni.countries.map((c: string) => (<span key={c} className="text-xs bg-stone-100 text-stone-600 border border-stone-200 px-2.5 py-0.5 rounded-full flex items-center font-medium"><Globe size={12} className="mr-1.5 text-brand-red" />{c}</span>))}</div></div><p className="text-stone-600">{uni.description}</p></div><div className="flex gap-2 ml-4"><button onClick={() => startEdit(uni)} className="text-stone-400 hover:text-blue-600 p-2 hover:bg-blue-50 rounded-full transition-all"><Edit size={20}/></button><button onClick={() => deleteUniversity(uni.id)} className="text-stone-400 hover:text-red-600 p-2 hover:bg-red-50 rounded-full transition-all"><Trash size={20}/></button></div></div>)}</div>))}</div></div>)}
      
      {activeTab === 'scholarships' && (<div><button onClick={addScholarship} className="mb-6 flex items-center bg-brand-brown text-white px-5 py-2.5 rounded-lg hover:bg-stone-800 shadow transition-colors"><Plus className="w-5 h-5 mr-2" /> Add Scholarship</button><div className="space-y-4">{scholarships.map(sch => (<div key={sch.id} className="bg-white p-6 rounded-xl shadow-sm border border-stone-200">{editingId === sch.id ? (<div className="space-y-4 animate-fadeIn"><div className="grid md:grid-cols-2 gap-6"><InputField label="Scholarship Name" value={editForm.name} onChange={v => setEditForm({...editForm, name: v})} /><CountryTagInput value={editForm.countries || []} onChange={v => setEditForm({...editForm, countries: v})} list="global-country-list"/></div><InputField label="Amount/Coverage" value={editForm.amount} onChange={v => setEditForm({...editForm, amount: v})} /><InputField label="Deadline" value={editForm.deadline} onChange={v => setEditForm({...editForm, deadline: v})} /><div className="flex gap-3 pt-2"><button onClick={saveScholarship} className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 font-medium">Save</button><button onClick={cancelEdit} className="bg-stone-200 text-stone-700 px-6 py-2 rounded-lg hover:bg-stone-300 font-medium">Cancel</button></div></div>) : (<div className="flex justify-between items-start"><div><h3 className="font-bold text-lg text-stone-800">{sch.name}</h3><div className="flex gap-2 my-2 items-center"><div className="flex flex-wrap gap-1">{sch.countries && sch.countries.map((c: string) => (<span key={c} className="text-xs bg-stone-100 text-stone-600 border border-stone-200 px-2.5 py-0.5 rounded-full flex items-center font-medium"><Globe size={12} className="mr-1.5 text-brand-red" />{c}</span>))}</div><span className="text-xs bg-red-50 text-red-700 px-2.5 py-0.5 rounded border border-red-100">Deadline: {sch.deadline}</span></div><p className="text-sm text-stone-600"><strong>Coverage:</strong> {sch.amount}</p></div><div className="flex gap-2 ml-4"><button onClick={() => startEdit(sch)} className="text-stone-400 hover:text-blue-600 p-2 hover:bg-blue-50 rounded-full transition-all"><Edit size={20}/></button><button onClick={() => deleteScholarship(sch.id)} className="text-stone-400 hover:text-red-600 p-2 hover:bg-red-50 rounded-full transition-all"><Trash size={20}/></button></div></div>)}</div>))}</div></div>)}

      {/* Database Maintenance Section */}
      {activeTab === 'maintenance' && (
          <div className="grid md:grid-cols-2 gap-8 animate-fadeIn">
              {/* Status Card */}
              <div className="md:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-stone-200 flex items-center justify-between">
                  <div>
                      <h3 className="font-bold text-lg text-stone-800 flex items-center gap-2"><HardDrive size={20} className="text-stone-400"/> Database Status</h3>
                      <p className="text-stone-500 text-sm mt-1">Local Storage connection status.</p>
                  </div>
                  <div className={`flex items-center gap-3 px-4 py-2 rounded-full font-bold text-sm ${dbStatus === 'Healthy' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      <div className={`w-3 h-3 rounded-full ${dbStatus === 'Healthy' ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                      {dbStatus === 'Healthy' ? 'System Healthy' : 'Storage Error'}
                  </div>
              </div>

              {/* Export Tool */}
              <div className="bg-white p-8 rounded-xl shadow-sm border border-stone-200">
                  <div className="flex items-center gap-3 mb-4">
                      <div className="p-3 bg-blue-50 rounded-full text-blue-600"><Download size={24}/></div>
                      <h3 className="font-bold text-xl text-stone-800">Export Backup</h3>
                  </div>
                  <p className="text-stone-600 text-sm mb-6 leading-relaxed">
                      Download a complete copy of your database including all services, packages, opportunities, team members, and settings.
                      <br/><span className="text-xs text-stone-400 mt-2 block">* File format: .JSON</span>
                  </p>
                  <button 
                    onClick={exportDatabase}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-colors shadow-md"
                  >
                      <Download size={18}/> Download Backup File
                  </button>
              </div>

              {/* Import Tool */}
              <div className="bg-white p-8 rounded-xl shadow-sm border border-stone-200">
                  <div className="flex items-center gap-3 mb-4">
                      <div className="p-3 bg-orange-50 rounded-full text-orange-600"><UploadCloud size={24}/></div>
                      <h3 className="font-bold text-xl text-stone-800">Restore Database</h3>
                  </div>
                  <p className="text-stone-600 text-sm mb-6">
                      Upload a previously saved <strong>.json</strong> backup file to restore the system state.
                      <br/><span className="text-xs text-red-500 font-bold mt-2 block">* Warning: This will overwrite current data.</span>
                  </p>
                  
                  <div className="relative">
                      <input 
                        type="file" 
                        accept=".json"
                        onChange={handleFileUpload}
                        className="hidden" 
                        id="backup-upload"
                        disabled={isImporting}
                      />
                      <label 
                        htmlFor="backup-upload" 
                        className={`w-full border-2 border-dashed border-stone-300 hover:border-orange-400 bg-stone-50 hover:bg-orange-50 text-stone-600 font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer ${isImporting ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                          {isImporting ? <Loader2 className="animate-spin"/> : <Upload size={18}/>}
                          {isImporting ? "Restoring..." : "Select Backup File"}
                      </label>
                  </div>
                  
                  {importStatus && (
                      <div className={`mt-4 p-3 rounded-lg text-xs flex items-center gap-2 font-bold ${importStatus.includes('success') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'} animate-fadeIn`}>
                          {importStatus.includes('success') ? <CheckCircle2 size={14}/> : <AlertTriangle size={14}/>}
                          {importStatus}
                      </div>
                  )}
              </div>
          </div>
      )}
    </div>
  );
};

// --- Blog ---
export const AdminBlog: React.FC = () => {
  const { blog, updateBlog } = useData();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});
  const [isGenerating, setIsGenerating] = useState(false);
  
  const startEdit = (post: any) => { setEditingId(post.id); setEditForm({...post}); };
  const cancelEdit = () => { setEditingId(null); setEditForm({}); };
  
  const savePost = () => {
    if (!editForm.title) { alert("Title is required"); return; }
    if (editingId === 'new') {
        updateBlog([{ ...editForm, id: `b${Date.now()}` }, ...blog]);
    } else {
        updateBlog(blog.map(b => b.id === editingId ? editForm : b));
    }
    cancelEdit();
  };

  const handleAiWrite = async () => {
      if (!editForm.title) return alert("Please enter a title first.");
      setIsGenerating(true);
      const content = await AiService.generateBlog(editForm.title);
      if (content) setEditForm({...editForm, content: content});
      setIsGenerating(false);
  };

  const addNew = () => {
    setEditForm({ title: '', date: new Date().toISOString().split('T')[0], content: '', imageUrl: '' });
    setEditingId('new');
  };

  const deletePost = (id: string) => {
    if (window.confirm("Delete this post?")) {
      updateBlog(blog.filter(b => b.id !== id));
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-stone-800">Blog Management</h1>
          <p className="text-stone-500">Manage news and articles</p>
        </div>
        <button onClick={addNew} className="flex items-center bg-brand-brown text-white px-5 py-2.5 rounded-lg hover:bg-stone-800 shadow transition-colors">
          <Plus className="w-5 h-5 mr-2" /> Add Post
        </button>
      </div>

      {editingId && (
        <div className="bg-white p-6 rounded-xl shadow-md border border-stone-200 mb-8 animate-fadeIn">
          <h2 className="text-lg font-bold mb-4">{editingId === 'new' ? 'New Post' : 'Edit Post'}</h2>
          <div className="space-y-4">
            <div className="relative">
                <InputField label="Title" value={editForm.title} onChange={v => setEditForm({...editForm, title: v})} />
                <button 
                    onClick={handleAiWrite}
                    disabled={isGenerating}
                    className="absolute top-0 right-0 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-3 py-1 text-xs rounded-full font-bold shadow-md hover:shadow-lg hover:scale-105 transition-all flex items-center gap-1 disabled:opacity-50"
                >
                    {isGenerating ? <Loader2 size={12} className="animate-spin"/> : <Sparkles size={12}/>}
                    Write with AI
                </button>
            </div>
            <InputField label="Date (YYYY-MM-DD)" value={editForm.date} type="date" onChange={v => setEditForm({...editForm, date: v})} />
            <ImageUploadField label="Cover Image" value={editForm.imageUrl} onChange={v => setEditForm({...editForm, imageUrl: v})} />
            <InputField label="Content" type="textarea" value={editForm.content} onChange={v => setEditForm({...editForm, content: v})} />
            <div className="flex gap-3">
              <button onClick={savePost} className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 font-bold shadow-sm">Save</button>
              <button onClick={cancelEdit} className="bg-stone-200 text-stone-700 px-6 py-2 rounded-lg hover:bg-stone-300 font-bold">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-6">
        {blog.map(post => (
          <div key={post.id} className="bg-white p-6 rounded-xl shadow-sm border border-stone-200 flex flex-col md:flex-row gap-6 hover:shadow-md transition-shadow">
            <div className="w-full md:w-48 h-32 bg-stone-100 rounded-lg overflow-hidden flex-shrink-0 border border-stone-200">
               {post.imageUrl ? (
                 <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover" />
               ) : (
                 <div className="w-full h-full flex items-center justify-center text-stone-400"><ImageIcon size={32}/></div>
               )}
            </div>
            <div className="flex-1">
               <div className="flex justify-between items-start mb-2">
                 <h3 className="font-bold text-lg text-brand-brown">{post.title}</h3>
                 <div className="flex gap-2">
                   <button onClick={() => startEdit(post)} className="text-stone-400 hover:text-blue-600 p-2 hover:bg-blue-50 rounded-full transition-colors"><Edit size={18}/></button>
                   <button onClick={() => deletePost(post.id)} className="text-stone-400 hover:text-red-600 p-2 hover:bg-red-50 rounded-full transition-colors"><Trash size={18}/></button>
                 </div>
               </div>
               <div className="flex items-center gap-2 text-xs text-stone-500 mb-3">
                   <Clock size={12}/> {post.date}
               </div>
               <p className="text-sm text-stone-600 line-clamp-2">{post.content}</p>
            </div>
          </div>
        ))}
        {blog.length === 0 && <div className="text-center p-8 text-stone-400 italic">No blog posts found.</div>}
      </div>
    </div>
  );
};

// --- Security ---
export const AdminSecurity: React.FC = () => {
    const { auth } = useData();
    const [currentPass, setCurrentPass] = useState('');
    const [newEmail, setNewEmail] = useState(auth.adminEmail);
    const [newPhone, setNewPhone] = useState(auth.phoneNumber);
    const [newPass, setNewPass] = useState('');
    const [new2FA, setNew2FA] = useState('');
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState({ type: '', text: '' });
    const [backupCodes, setBackupCodes] = useState<string[]>([]);

    const handleUpdate = async () => {
        if (!currentPass) { setMsg({type: 'error', text: 'Current password required'}); return; }
        setLoading(true);
        setMsg({type: '', text: ''});
        
        const updates: any = {};
        if (newEmail !== auth.adminEmail) updates.email = newEmail;
        if (newPhone !== auth.phoneNumber) updates.phoneNumber = newPhone;
        if (newPass) updates.password = newPass;
        if (new2FA) updates.code2FA = new2FA;

        if (Object.keys(updates).length === 0) {
             setLoading(false);
             setMsg({type: 'info', text: 'No changes detected'});
             return;
        }

        const res = await auth.updateCredentials(currentPass, updates);
        setLoading(false);
        if (res.success) {
            setMsg({type: 'success', text: 'Credentials updated successfully'});
            setCurrentPass('');
            setNewPass('');
            setNew2FA('');
        } else {
            setMsg({type: 'error', text: res.error || 'Update failed'});
        }
    };

    const handleRegenerateCodes = async () => {
        if (window.confirm("This will invalidate all previous backup codes. Continue?")) {
            const codes = await auth.regenerateBackupCodes();
            setBackupCodes(codes);
        }
    };

    return (
        <div className="p-8 max-w-5xl mx-auto space-y-8">
            <h1 className="text-2xl font-bold text-stone-800 mb-6 flex items-center gap-2">
                <ShieldCheck className="text-brand-red"/> Security Settings
            </h1>

            <div className="grid md:grid-cols-2 gap-8">
                {/* Credentials Form */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-stone-200">
                    <h2 className="text-lg font-bold text-stone-700 mb-4 flex items-center gap-2"><Key size={18}/> Access Credentials</h2>
                    
                    <div className="space-y-4">
                        <div className="p-4 bg-stone-50 rounded-lg border border-stone-100 mb-4">
                            <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Current Password (Required for changes)</label>
                            <input type="password" className="w-full p-2 border border-stone-300 rounded bg-white" value={currentPass} onChange={e => setCurrentPass(e.target.value)} />
                        </div>
                        
                        <InputField label="Admin Email" value={newEmail} onChange={setNewEmail} />
                        <InputField label="Recovery Phone" value={newPhone} onChange={setNewPhone} />
                        
                        <div className="border-t border-stone-100 pt-4 mt-4">
                            <p className="text-xs text-stone-400 font-bold uppercase mb-2">Change Password & 2FA</p>
                            <InputField label="New Password" type="password" value={newPass} onChange={setNewPass} placeholder="Leave empty to keep current" />
                            <InputField label="New 2FA Code" value={new2FA} onChange={setNew2FA} placeholder="Leave empty to keep current" />
                        </div>

                        {msg.text && (
                            <div className={`p-3 rounded-lg text-sm ${msg.type === 'error' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                                {msg.text}
                            </div>
                        )}

                        <button onClick={handleUpdate} disabled={loading} className="w-full bg-brand-brown text-white py-3 rounded-lg font-bold hover:bg-stone-800 transition-colors disabled:opacity-50">
                            {loading ? 'Updating...' : 'Update Credentials'}
                        </button>
                    </div>
                </div>

                <div className="space-y-8">
                    {/* Backup Codes */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-stone-200">
                         <h2 className="text-lg font-bold text-stone-700 mb-4 flex items-center gap-2"><Lock size={18}/> Emergency Access</h2>
                         <div className="flex justify-between items-center mb-4">
                             <div>
                                 <p className="text-sm text-stone-600">Active Backup Codes</p>
                                 <p className="text-2xl font-bold text-brand-red">{auth.remainingBackupCodes} Remaining</p>
                             </div>
                             <button onClick={handleRegenerateCodes} className="px-4 py-2 bg-red-50 text-red-600 rounded-lg text-sm font-bold hover:bg-red-100 border border-red-100">Regenerate Codes</button>
                         </div>
                         <p className="text-xs text-stone-400">Regenerating codes will verify your identity on next login if 2FA is lost.</p>
                         
                         {backupCodes.length > 0 && (
                             <div className="mt-4 p-4 bg-stone-900 text-green-400 font-mono text-sm rounded-lg">
                                 <p className="mb-2 text-stone-400 text-xs uppercase">Save these codes securely:</p>
                                 <ul className="grid grid-cols-2 gap-2">
                                     {backupCodes.map(c => <li key={c}>{c}</li>)}
                                 </ul>
                                 <p className="mt-2 text-xs text-red-400 flex items-center"><AlertTriangle size={12} className="mr-1"/> They will not be shown again.</p>
                             </div>
                         )}
                    </div>

                    {/* Logs Preview */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-stone-200 max-h-[400px] overflow-y-auto">
                        <h2 className="text-lg font-bold text-stone-700 mb-4 flex items-center gap-2"><Clock size={18}/> Activity Log</h2>
                        <div className="space-y-3">
                            {auth.logs.map(log => (
                                <div key={log.id} className="text-sm border-b border-stone-100 pb-2 last:border-0">
                                    <div className="flex justify-between">
                                        <span className="font-bold text-stone-700">{log.event}</span>
                                        <span className={`text-xs px-2 py-0.5 rounded-full ${log.status === 'success' ? 'bg-green-100 text-green-700' : log.status === 'warning' ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'}`}>{log.status}</span>
                                    </div>
                                    <div className="flex justify-between mt-1 text-xs text-stone-400">
                                        <span>{log.details}</span>
                                        <span>{new Date(log.timestamp).toLocaleString()}</span>
                                    </div>
                                </div>
                            ))}
                            {auth.logs.length === 0 && <p className="text-stone-400 text-sm">No logs found.</p>}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
