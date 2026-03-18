import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { RecaptchaVerifier, signInWithPhoneNumber, type ConfirmationResult } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { useApp } from '../context/useApp';
import { useToast } from '../components/useToast';
import { Card, Button, Input } from '../components/ui';

// ========================================================
// DEV MODE — Set to true to bypass Firebase entirely.
// Any 10-digit number works, and OTP is always "123456".
// Set to false when deploying with real Firebase SMS.
// ========================================================
const DEV_MODE = false;

export const OTP = () => {
  const navigate = useNavigate();
  const { state, setState } = useApp();
  const { toast } = useToast();
  
  const [phase, setPhase] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(30);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    let timer: number;
    if (phase === 'otp' && countdown > 0) {
      timer = window.setInterval(() => setCountdown(prev => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [phase, countdown]);

  const setupRecaptcha = () => {
    const win = window as unknown as Record<string, unknown>;
    if (!win.recaptchaVerifier) {
      win.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        size: 'invisible'
      });
    }
  };

  const handleSendOTP = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (phone.length !== 10) {
      toast("Please enter a valid 10-digit mobile number", "error");
      return;
    }

    setIsLoading(true);

    if (DEV_MODE) {
      // ---- DEV bypass: skip Firebase, just move to OTP phase ----
      await new Promise(r => setTimeout(r, 800)); // simulate network delay
      toast("✓ OTP sent to +91" + phone + " (DEV MODE)", "success");
      setPhase('otp');
      setCountdown(30);
      setIsLoading(false);
      return;
    }

    // ---- PRODUCTION: real Firebase flow ----
    try {
      setupRecaptcha();
      const appVerifier = (window as unknown as Record<string, unknown>).recaptchaVerifier as RecaptchaVerifier;
      const result = await signInWithPhoneNumber(auth, '+91' + phone, appVerifier);
      setConfirmationResult(result);
      setPhase('otp');
      setCountdown(30);
    } catch (error) {
      console.error(error);
      toast("Failed to send OTP — please try again", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) value = value.slice(value.length - 1);
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const loginSuccess = () => {
    setState(prev => ({ 
      ...prev, 
      isLoggedIn: true,
      userPhone: '+91' + phone
    }));
    
    if (state.isFirstLogin) {
      navigate('/onboarding');
    } else {
      navigate('/dashboard');
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    const otpCode = otp.join('');
    if (otpCode.length !== 6) return;

    setIsLoading(true);

    if (DEV_MODE) {
      // ---- DEV bypass: accept "123456" as OTP ----
      await new Promise(r => setTimeout(r, 800));
      if (otpCode === '123456') {
        toast("✓ Verified successfully (DEV MODE)", "success");
        loginSuccess();
      } else {
        toast("Invalid OTP — use 123456 in DEV MODE", "error");
        setOtp(['', '', '', '', '', '']);
        otpRefs.current[0]?.focus();
      }
      setIsLoading(false);
      return;
    }

    // ---- PRODUCTION: real Firebase verify ----
    try {
      if (confirmationResult) {
        await confirmationResult.confirm(otpCode);
        loginSuccess();
      } else {
        throw new Error('No confirmation result');
      }
    } catch (error) {
      console.error(error);
      toast("Invalid OTP — please try again", "error");
      setOtp(['', '', '', '', '', '']);
      otpRefs.current[0]?.focus();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-primary flex items-center justify-center p-4 animate-fade-in">
      <Card className="w-full max-w-[440px] p-8 md:p-12 relative overflow-hidden">
        
        <Link to="/login" className="absolute top-6 left-6 text-muted hover:text-white transition-colors">
          <ArrowLeft size={24} />
        </Link>
        
        <div className="text-center mb-8 flex flex-col items-center">
          <ShieldCheck className="h-14 w-14 text-gold mb-6" />
          <h2 className="text-[28px] font-bold text-white leading-tight mb-2">Verify your identity</h2>
          <p className="text-sm text-muted">
            {phase === 'phone' 
              ? "Enter your mobile number to receive a verification code"
              : "Enter the code sent to your mobile device"
            }
          </p>
        </div>

        {phase === 'phone' ? (
          <form onSubmit={handleSendOTP} className="space-y-6 animate-fade-in">
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-white font-medium">
                +91
              </div>
              <Input
                type="tel"
                placeholder="Enter 10-digit mobile number"
                className="pl-12"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
              />
            </div>

            <Button type="submit" variant="gold" fullWidth disabled={isLoading}>
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  Sending OTP...
                </div>
              ) : (
                'Send OTP'
              )}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOTP} className="space-y-6 animate-fade-in">
            <div className="text-success text-center text-sm font-medium">
              OTP sent to +91{phone} ✓
            </div>
            
            <div className="flex justify-center gap-3">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={el => { otpRefs.current[index] = el; }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(index, e)}
                  className="w-[52px] h-[52px] rounded-lg bg-primary border border-border text-center text-xl text-white font-bold focus:outline-none focus:border-gold transition-colors"
                />
              ))}
            </div>

            <Button type="submit" variant="gold" fullWidth disabled={isLoading || otp.join('').length !== 6}>
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  Verifying...
                </div>
              ) : (
                'Verify & Continue'
              )}
            </Button>

            <div className="text-center pt-2">
              {countdown > 0 ? (
                <span className="text-sm text-muted">Resend code in 00:{countdown.toString().padStart(2, '0')}</span>
              ) : (
                <button 
                  type="button" 
                  onClick={() => handleSendOTP()}
                  className="text-sm text-gold hover:underline"
                >
                  Resend OTP
                </button>
              )}
            </div>
          </form>
        )}

      </Card>
      
      {/* Recaptcha container for production mode */}
      <div id="recaptcha-container"></div>

      {/* Dev mode banner */}
      {DEV_MODE && (
        <div className="fixed bottom-0 left-0 right-0 bg-gold text-primary font-bold text-xs py-2 text-center z-50">
          🔧 DEV MODE — Any 10-digit number works · OTP is always <span className="bg-primary/20 px-2 py-0.5 rounded mx-1">123456</span>
        </div>
      )}
    </div>
  );
};
