import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Lock, CheckCircle } from 'lucide-react';
import { Card, Input, Button } from '../components/ui';
import { useApp } from '../context/useApp';
import { useToast } from '../components/useToast';
import logo from '../assets/logo.png';

export const Login = () => {
  const navigate = useNavigate();
  const { setState } = useApp();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({ email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let valid = true;
    const newErrors = { email: '', password: '' };

    if (!email) {
      newErrors.email = 'Email is required';
      valid = false;
    }
    if (!password) {
      newErrors.password = 'Password is required';
      valid = false;
    }

    setErrors(newErrors);
    if (!valid) return;

    setIsLoading(true);
    
    // Simulate network delay
    await new Promise(r => setTimeout(r, 800));

    // Look up user in localStorage
    const storedUsers = JSON.parse(localStorage.getItem('nishchinta_users') || '[]');
    const user = storedUsers.find(
      (u: { email: string }) => u.email === email.trim().toLowerCase()
    );

    if (!user) {
      setErrors({ email: 'No account found with this email', password: '' });
      setIsLoading(false);
      return;
    }

    if (user.password !== password) {
      setErrors({ email: '', password: 'Incorrect password' });
      setIsLoading(false);
      return;
    }

    // Login successful — populate app state with stored user data
    const stateCode = user.gstin ? user.gstin.substring(0, 2) : '29';
    const stateMap: Record<string, string> = { '29': 'Karnataka', '27': 'Maharashtra', '07': 'Delhi', '33': 'Tamil Nadu', '36': 'Telangana', '06': 'Haryana', '09': 'Uttar Pradesh', '24': 'Gujarat' };

    setState(prev => ({
      ...prev,
      isLoggedIn: true,
      isFirstLogin: false,
      userEmail: email.trim().toLowerCase(),
      userName: user.founderName,
      companyName: user.companyName,
      companyGstin: user.gstin || '',
      linkedAccounts: {
        ...prev.linkedAccounts,
        gst: !!user.gstin,
        gstData: user.gstin ? {
          lgnm: user.companyName,
          tradeNam: user.companyName,
          gstin: user.gstin,
          pradr: { addr: { stcd: stateMap[stateCode] || 'Karnataka' } },
          rgdt: "12/03/2022",
          dty: "Regular",
          sts: "Active"
        } : null,
        epfoCode: user.epfoCode || '',
      }
    }));

    toast(`✓ Welcome back, ${user.founderName}!`, 'success');
    setIsLoading(false);
    
    // Always navigate to /link-accounts after login so the user can upload their current month's files
    // The dashboard now depends on these dynamic files, so we prompt for upload every session.
    navigate('/link-accounts');
  };

  return (
    <div className="min-h-screen bg-primary flex items-center justify-center p-4 animate-fade-in relative">
      <Card className="w-full max-w-[440px] p-8 md:p-12 relative z-10">
        <div className="text-center mb-8 flex flex-col items-center">
          <img src={logo} alt="Nishchinta Logo" className="h-24 w-auto mb-2" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Input
              type="email"
              placeholder="Enter your business email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={errors.email ? 'border-urgent focus:border-urgent' : ''}
            />
            {errors.email && <p className="text-urgent text-xs mt-1">{errors.email}</p>}
          </div>

          <div className="relative">
            <Input
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={errors.password ? 'border-urgent focus:border-urgent pr-10' : 'pr-10'}
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
            {errors.password && <p className="text-urgent text-xs mt-1">{errors.password}</p>}
          </div>

          <Button type="submit" variant="red" fullWidth className="mt-8 relative" disabled={isLoading}>
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              'Login'
            )}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-muted">
            Don't have an account?{' '}
            <Link to="/signup" className="text-gold hover:underline font-medium">Sign up</Link>
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-border/50 rounded-full text-[12px] text-muted whitespace-nowrap">
            <Lock size={12} /> 256-bit encrypted
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-border/50 rounded-full text-[12px] text-muted whitespace-nowrap">
            <span className="text-[12px]">🇮🇳</span> India data residency
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-border/50 rounded-full text-[12px] text-muted whitespace-nowrap">
            <CheckCircle size={12} /> DPDP 2023 compliant
          </div>
        </div>

      </Card>
      
      {/* Background glow effects and illustrative art */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        {/* Top right gradient blob */}
        <div className="absolute -top-[20%] -right-[10%] w-[60vw] h-[60vw] max-w-[800px] max-h-[800px] bg-gold/5 blur-[120px] rounded-full animate-pulse-slow" />
        
        {/* Bottom left gradient blob */}
        <div className="absolute -bottom-[20%] -left-[10%] w-[50vw] h-[50vw] max-w-[600px] max-h-[600px] bg-red-900/10 blur-[100px] rounded-full animate-pulse-slow delay-1000" />
        
        {/* Decorative Grid */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMSIgZmlsbD0icmdiYSgyNTUsIDI1NSwgMjU1LCAwLjAzKSIvPjwvc3ZnPg==')] opacity-50" />
        
        {/* Floating abstract compliance elements (shields/documents/coins) */}
        <div className="absolute top-[15%] left-[10%] animate-float opacity-20">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#D4AF37" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
        </div>
        
        <div className="absolute top-[25%] right-[15%] animate-float" style={{ animationDelay: '2s' }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#D4AF37" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="opacity-20">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
            <polyline points="10 9 9 9 8 9"/>
          </svg>
        </div>
        
        <div className="absolute bottom-[20%] right-[10%] animate-float" style={{ animationDelay: '4s' }}>
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#D4AF37" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="opacity-20">
            <path d="M6 3h12" />
            <path d="M6 8h12" />
            <path d="M6 13h8.5l-5 8" />
            <path d="M6 13h3" />
            <path d="M9 13c6.667 0 6.667-10 0-10" />
          </svg>
        </div>
        
        <div className="absolute bottom-[10%] left-[20%] animate-float" style={{ animationDelay: '1.5s' }}>
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#D4AF37" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="opacity-20">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
            <polyline points="22 4 12 14.01 9 11.01"/>
          </svg>
        </div>
      </div>
    </div>
  );
};
