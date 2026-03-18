import React, { createContext, useState, type ReactNode } from 'react';
import type { EmployeeRecord } from '../lib/pf-calc';
import type { GSTSummary } from '../lib/gst-calc';

export interface GstData {
  lgnm: string;
  tradeNam: string;
  gstin: string;
  pradr?: { addr?: { stcd?: string } };
  rgdt?: string;
  dty?: string;
  sts?: string;
}

export interface AppState {
  isLoggedIn: boolean;
  isFirstLogin: boolean;
  userPhone: string;
  userEmail: string;
  userName: string;
  companyName: string;
  companyGstin: string;
  linkedAccounts: {
    gst: boolean;
    gstData: GstData | null;
    epfo: boolean;
    epfoCode: string;
    epfoData: EmployeeRecord[] | null;
    accounting: boolean;
    accountingType: string;
    accountingData: GSTSummary | null;
  };
  filedObligations: string[];
  claimedITC: boolean;
  earlyPCBPayment: boolean;
  filingPeriod: string; // e.g. "February 2026"
}

interface AppContextType {
  state: AppState;
  setState: React.Dispatch<React.SetStateAction<AppState>>;
  updateLinkedAccount: (key: keyof AppState['linkedAccounts'], value: unknown) => void;
  resetState: () => void;
}

const initialState: AppState = {
  isLoggedIn: false,
  isFirstLogin: true,
  userPhone: '',
  userEmail: '',
  userName: '',
  companyName: '',
  companyGstin: '',
  linkedAccounts: {
    gst: false,
    gstData: null,
    epfo: false,
    epfoCode: '',
    epfoData: null,
    accounting: false,
    accountingType: '',
    accountingData: null,
  },
  filedObligations: [],
  claimedITC: false,
  earlyPCBPayment: false,
  filingPeriod: 'February 2026',
};

export const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(initialState);

  const updateLinkedAccount = (key: keyof AppState['linkedAccounts'], value: unknown) => {
    setState(prev => ({
      ...prev,
      linkedAccounts: {
        ...prev.linkedAccounts,
        [key]: value
      }
    }));
  };

  const resetState = () => {
    setState(initialState);
  };

  return (
    <AppContext.Provider value={{ state, setState, updateLinkedAccount, resetState }}>
      {children}
    </AppContext.Provider>
  );
}
