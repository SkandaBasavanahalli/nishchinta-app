import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Lock, CheckCircle, User, Building2, FileText, Users, ArrowRight, ShieldCheck } from 'lucide-react';
import { Card, Input, Button } from '../components/ui';
import { useToast } from '../components/useToast';
import logo from '../assets/logo.png';

interface SignUpData {
  email: string;
  password: string;
  founderName: string;
  companyName: string;
  gstin: string;
  epfoCode: string;
}

export const SignUp = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState<1 | 2>(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState<SignUpData>({
    email: '',
    password: '',
    founderName: '',
    companyName: '',
    gstin: '',
    epfoCode: '',
  });
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const updateField = (field: keyof SignUpData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user types
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateStep1 = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    if (formData.password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    // Check if email already exists
    const existingUsers = JSON.parse(localStorage.getItem('nishchinta_users') || '[]');
    if (existingUsers.some((u: { email: string }) => u.email === formData.email.trim().toLowerCase())) {
      newErrors.email = 'An account with this email already exists';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.founderName.trim()) {
      newErrors.founderName = 'Founder name is required';
    }
    if (!formData.companyName.trim()) {
      newErrors.companyName = 'Company name is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateStep1()) {
      setStep(2);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep2()) return;

    setIsLoading(true);
    
    // Simulate a brief network delay
    await new Promise(r => setTimeout(r, 1000));

    // Store user in localStorage
    const userData = {
      email: formData.email.trim().toLowerCase(),
      password: formData.password, // In production, this would be hashed
      founderName: formData.founderName.trim(),
      companyName: formData.companyName.trim(),
      gstin: formData.gstin.trim(),
      epfoCode: formData.epfoCode.trim(),
      createdAt: new Date().toISOString(),
    };

    const existingUsers = JSON.parse(localStorage.getItem('nishchinta_users') || '[]');
    existingUsers.push(userData);
    localStorage.setItem('nishchinta_users', JSON.stringify(existingUsers));

    setIsLoading(false);
    toast(`✓ Account created successfully! Welcome, ${formData.founderName.trim()}`, 'success');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-primary flex items-center justify-center p-4 animate-fade-in relative">
      <Card className="w-full max-w-[520px] p-8 md:p-12 relative z-10 overflow-hidden">
        
        {/* Background glow */}
        <div className="absolute -top-20 -right-20 w-48 h-48 bg-gold/10 blur-[80px] rounded-full pointer-events-none" />

        <div className="text-center mb-6 flex flex-col items-center">
          <img src={logo} alt="Nishchinta Logo" className="h-16 w-auto mb-2" />
          <p className="text-muted text-base italic -mt-2">Compliance you can finally read.</p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className={`flex items-center gap-2 text-sm font-medium ${step === 1 ? 'text-gold' : 'text-success'}`}>
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 ${step === 1 ? 'border-gold text-gold' : 'border-success bg-success text-white'}`}>
              {step > 1 ? <CheckCircle size={14} /> : '1'}
            </div>
            Credentials
          </div>
          <div className={`w-12 h-[2px] ${step === 2 ? 'bg-gold' : 'bg-border'} transition-colors`} />
          <div className={`flex items-center gap-2 text-sm font-medium ${step === 2 ? 'text-gold' : 'text-muted'}`}>
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 ${step === 2 ? 'border-gold text-gold' : 'border-border text-muted'}`}>
              2
            </div>
            Business Info
          </div>
        </div>

        {step === 1 ? (
          <form onSubmit={handleStep1Submit} className="space-y-5 animate-fade-in">
            {/* Email */}
            <div>
              <label className="flex items-center gap-2 mb-2">
                <ShieldCheck size={15} className="text-gold" />
                <span className="text-sm font-medium text-white">Business Email</span>
              </label>
              <Input
                type="email"
                placeholder="founder@company.com"
                value={formData.email}
                onChange={e => updateField('email', e.target.value)}
                className={errors.email ? 'border-urgent focus:border-urgent' : ''}
              />
              {errors.email && <p className="text-urgent text-xs mt-1">{errors.email}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="flex items-center gap-2 mb-2">
                <Lock size={15} className="text-gold" />
                <span className="text-sm font-medium text-white">Password</span>
              </label>
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="At least 6 characters"
                  value={formData.password}
                  onChange={e => updateField('password', e.target.value)}
                  className={errors.password ? 'border-urgent focus:border-urgent pr-10' : 'pr-10'}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p className="text-urgent text-xs mt-1">{errors.password}</p>}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="flex items-center gap-2 mb-2">
                <Lock size={15} className="text-gold" />
                <span className="text-sm font-medium text-white">Confirm Password</span>
              </label>
              <div className="relative">
                <Input
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={e => { setConfirmPassword(e.target.value); if (errors.confirmPassword) setErrors(prev => ({ ...prev, confirmPassword: '' })); }}
                  className={errors.confirmPassword ? 'border-urgent focus:border-urgent pr-10' : 'pr-10'}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.confirmPassword && <p className="text-urgent text-xs mt-1">{errors.confirmPassword}</p>}
            </div>

            <Button type="submit" variant="gold" fullWidth className="mt-6 h-12 text-base flex items-center justify-center gap-2">
              Continue <ArrowRight size={18} />
            </Button>
          </form>
        ) : (
          <form onSubmit={handleSignUp} className="space-y-5 animate-fade-in">
            {/* Founder Name */}
            <div>
              <label className="flex items-center gap-2 mb-2">
                <User size={15} className="text-gold" />
                <span className="text-sm font-medium text-white">Founder / Admin Name</span>
              </label>
              <Input
                type="text"
                placeholder="e.g. Arjun Mehta"
                value={formData.founderName}
                onChange={e => updateField('founderName', e.target.value)}
                className={errors.founderName ? 'border-urgent focus:border-urgent' : ''}
              />
              {errors.founderName && <p className="text-urgent text-xs mt-1">{errors.founderName}</p>}
            </div>

            {/* Company Name */}
            <div>
              <label className="flex items-center gap-2 mb-2">
                <Building2 size={15} className="text-gold" />
                <span className="text-sm font-medium text-white">Company / Business Name</span>
              </label>
              <Input
                type="text"
                placeholder="e.g. Arjun's SaaS Solutions Pvt. Ltd."
                value={formData.companyName}
                onChange={e => updateField('companyName', e.target.value)}
                className={errors.companyName ? 'border-urgent focus:border-urgent' : ''}
              />
              {errors.companyName && <p className="text-urgent text-xs mt-1">{errors.companyName}</p>}
            </div>

            {/* GSTIN */}
            <div>
              <label className="flex items-center gap-2 mb-2">
                <FileText size={15} className="text-gold" />
                <span className="text-sm font-medium text-white">GSTIN <span className="text-muted font-normal">(optional — add later)</span></span>
              </label>
              <Input
                type="text"
                placeholder="e.g. 29AABCB0505B1ZG"
                value={formData.gstin}
                maxLength={15}
                onChange={e => updateField('gstin', e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
              />
              <p className="text-[12px] text-muted mt-1.5">15-character GSTIN from your registration certificate</p>
            </div>

            {/* EPFO Code */}
            <div>
              <label className="flex items-center gap-2 mb-2">
                <Users size={15} className="text-gold" />
                <span className="text-sm font-medium text-white">EPFO Code <span className="text-muted font-normal">(optional — add later)</span></span>
              </label>
              <Input
                type="text"
                placeholder="e.g. KR/KN/12345/ENF"
                value={formData.epfoCode}
                onChange={e => updateField('epfoCode', e.target.value)}
              />
            </div>

            <div className="flex gap-3 mt-6">
              <Button type="button" variant="outline" className="flex-shrink-0" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button type="submit" variant="gold" fullWidth className="h-12 text-base flex items-center justify-center gap-2" disabled={isLoading}>
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                    Creating Account...
                  </div>
                ) : (
                  <>Create Account <ArrowRight size={18} /></>
                )}
              </Button>
            </div>
          </form>
        )}

        <div className="mt-6 text-center">
          <p className="text-sm text-muted">
            Already have an account?{' '}
            <Link to="/login" className="text-gold hover:underline font-medium">Log in</Link>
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

      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gold/5 blur-[120px] rounded-full pointer-events-none" />
    </div>
  );
};
