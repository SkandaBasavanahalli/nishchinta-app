-- Copy and paste this entirely into the Supabase SQL Editor to set up your database automatically

-- 1. Create Users Table
CREATE TABLE public.companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    founder_name TEXT NOT NULL,
    company_name TEXT NOT NULL,
    gstin TEXT UNIQUE,
    epfo_code TEXT UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Turn on Row Level Security (RLS) so users can only access their own data
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only select their own company data" ON public.companies FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own company data" ON public.companies FOR UPDATE USING (auth.uid() = id);

-- 2. Create Audit Logs Table (Blockchain-style immutable ledger)
CREATE TABLE public.audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES public.companies(id) NOT NULL,
    action TEXT NOT NULL,
    period TEXT NOT NULL,
    auth_method TEXT NOT NULL,
    status TEXT NOT NULL,
    crypto_hash TEXT NOT NULL,
    payload JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only read their own logs" ON public.audit_logs FOR SELECT USING (auth.uid() = company_id);
-- Insert only policy (Immutable Ledger! No updates or deletes allowed)
CREATE POLICY "Users can insert their own logs" ON public.audit_logs FOR INSERT WITH CHECK (auth.uid() = company_id);

-- 3. Create Tax Obligations Table
CREATE TABLE public.tax_obligations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES public.companies(id) NOT NULL,
    tax_type TEXT NOT NULL, -- 'GST', 'PF', 'TDS', 'PCB'
    period TEXT NOT NULL,   -- e.g. 'July 2025'
    due_date TIMESTAMP WITH TIME ZONE NOT NULL,
    amount_due NUMERIC(10, 2) NOT NULL,
    is_filed BOOLEAN DEFAULT FALSE,
    late_fee NUMERIC(10, 2) DEFAULT 0,
    interest NUMERIC(10, 2) DEFAULT 0,
    filed_at TIMESTAMP WITH TIME ZONE,
    receipt_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.tax_obligations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users control their own obligations" ON public.tax_obligations FOR ALL USING (auth.uid() = company_id);

-- 4. Create Secure Storage Bucket for uploaded files (Invoices, Attendance registers)
INSERT INTO storage.buckets (id, name, public) VALUES ('secure_uploads', 'secure_uploads', false);

-- Set Storage RLS rules
CREATE POLICY "Users can upload files to their folder" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'secure_uploads' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can read their own files" ON storage.objects FOR SELECT USING (bucket_id = 'secure_uploads' AND auth.uid()::text = (storage.foldername(name))[1]);
