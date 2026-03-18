import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/useApp';
import { useToast } from '../components/useToast';
import { Card, Button, Input } from '../components/ui';
import { User, Building2, FileText, ArrowRight } from 'lucide-react';
import logo from '../assets/logo.png';

export const Onboarding = () => {
  const navigate = useNavigate();
  const { setState } = useApp();
  const { toast } = useToast();

  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [gstin, setGstin] = useState('');
  const [errors, setErrors] = useState({ name: '', company: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors = { name: '', company: '' };
    let valid = true;

    if (!name.trim()) {
      newErrors.name = 'Please enter your name';
      valid = false;
    }
    if (!company.trim()) {
      newErrors.company = 'Please enter your company name';
      valid = false;
    }

    setErrors(newErrors);
    if (!valid) return;

    // Store user data in global state
    setState(prev => ({
      ...prev,
      userName: name.trim(),
      companyName: company.trim(),
      companyGstin: gstin.trim()
    }));

    toast(`Welcome, ${name.trim()}! Let's set up your compliance.`, 'success');
    navigate('/link-accounts');
  };

  return (
    <div className="min-h-screen bg-primary flex items-center justify-center p-4 animate-fade-in relative">
      <Card className="w-full max-w-[520px] p-8 md:p-12 relative z-10 overflow-hidden">
        
        {/* Background glow */}
        <div className="absolute -top-20 -right-20 w-48 h-48 bg-gold/10 blur-[80px] rounded-full pointer-events-none" />

        <div className="text-center mb-10 flex flex-col items-center">
          <img src={logo} alt="Nishchinta Logo" className="h-16 w-auto mb-3" />
          <p className="text-muted text-sm italic -mt-2">Compliance you can finally read.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Name */}
          <div>
            <label className="flex items-center gap-2 mb-2">
              <User size={16} className="text-gold" />
              <span className="text-sm font-medium text-white">Your Name</span>
            </label>
            <Input
              type="text"
              placeholder="e.g. Arjun Mehta"
              value={name}
              onChange={e => setName(e.target.value)}
              className={errors.name ? 'border-urgent focus:border-urgent' : ''}
            />
            {errors.name && <p className="text-urgent text-xs mt-1">{errors.name}</p>}
          </div>

          {/* Company Name */}
          <div>
            <label className="flex items-center gap-2 mb-2">
              <Building2 size={16} className="text-gold" />
              <span className="text-sm font-medium text-white">Company / Business Name</span>
            </label>
            <Input
              type="text"
              placeholder="e.g. Arjun's SaaS Solutions Pvt. Ltd."
              value={company}
              onChange={e => setCompany(e.target.value)}
              className={errors.company ? 'border-urgent focus:border-urgent' : ''}
            />
            {errors.company && <p className="text-urgent text-xs mt-1">{errors.company}</p>}
          </div>

          {/* GSTIN (Optional) */}
          <div>
            <label className="flex items-center gap-2 mb-2">
              <FileText size={16} className="text-gold" />
              <span className="text-sm font-medium text-white">GSTIN <span className="text-muted font-normal">(optional — you can add later)</span></span>
            </label>
            <Input
              type="text"
              placeholder="e.g. 29AABCB0505B1ZG"
              value={gstin}
              maxLength={15}
              onChange={e => setGstin(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
            />
            <p className="text-[12px] text-muted mt-1.5">15-character GSTIN — Will be used to fetch your GST profile</p>
          </div>

          <Button type="submit" variant="gold" fullWidth className="mt-8 h-12 text-lg flex items-center justify-center gap-2">
            Continue <ArrowRight size={18} />
          </Button>
        </form>

        <p className="text-[12px] text-muted text-center mt-6">Your data stays on Indian servers · DPDP 2023 compliant</p>
      </Card>

      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gold/5 blur-[120px] rounded-full pointer-events-none" />
    </div>
  );
};
