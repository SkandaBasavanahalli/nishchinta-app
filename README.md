<p align="center">
  <img src="src/assets/logo.png" alt="Nishchinta Logo" width="320" />
</p>

<h3 align="center">Compliance you can finally read.</h3>

<p align="center">
  <strong>An AI-powered compliance intelligence platform for Indian startups and SMBs</strong>
</p>

---

## 🚀 What is Nishchinta?

**Nishchinta** (Hindi: निश्चिंता — "freedom from worry") is an intelligent compliance management platform designed for Indian founders, CAs, and small businesses. It transforms the chaotic landscape of GST filings, PF/ESI contributions, TDS deposits, and environmental clearances into a single, beautiful, and actionable dashboard.

> **Built for the Hackathon** — This project demonstrates a full-stack compliance automation workflow with real payment integration, dynamic data processing, and government-grade receipts.

---

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| 🧾 **GST Return Filing (GSTR-3B)** | Upload invoices via CSV → auto-calculate CGST/SGST/IGST/ITC → file with one click |
| 👥 **PF/ESI Contributions (ECR)** | Upload attendance data → calculate employer + employee contributions → file and pay |
| 💰 **TDS Deposits (ITNS-281)** | Track contractor/professional payments → compute TDS under sections 194C/194J |
| 🏭 **PCB Consent Fee** | Environmental compliance tracking with early payment discounts |
| ⚠️ **Overdue Filing with Penalties** | Automatic late fee (₹100/day) and interest (18% p.a.) calculation for missed deadlines |
| 💳 **Razorpay Payment Integration** | Real payment gateway for filing fees |
| 📄 **PDF Receipt Generation** | Downloadable government-style receipts with blockchain hash verification |
| 🔔 **Smart Notifications** | Context-aware alerts for deadlines, ITC opportunities, and compliance risks |
| 📊 **Audit Trail** | Immutable log of all filings with timestamps and auth methods |
| 🔐 **MFA Authentication** | OTP-based login with device verification |
| 🌙 **Premium Dark Theme** | Elegant gold-accented dark UI designed for professionals |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, TypeScript, Vite 8 |
| **Styling** | Tailwind CSS 3 with custom design tokens |
| **Routing** | React Router v7 |
| **State Management** | React Context API |
| **Payment Gateway** | Razorpay |
| **PDF Generation** | jsPDF |
| **Backend (planned)** | Supabase (PostgreSQL) |
| **Icons** | Lucide React |
| **Data Processing** | Custom CSV parsers for GST/PF/TDS |

---

## 📁 Project Structure

```
nishchinta/
├── public/                          # Static assets & sample data
│   ├── sample_invoices_positive_gst.csv
│   ├── sample_invoices_with_tds.csv
│   ├── sample_attendance_large.csv
│   └── invoice_template.csv
├── src/
│   ├── assets/                      # Logo and images
│   ├── components/                  # Reusable UI components
│   │   ├── Navbar.tsx               # Navigation with search & notifications
│   │   ├── ui.tsx                   # Card, Button, Input primitives
│   │   └── Toast.tsx                # Toast notification system
│   ├── context/                     # Global state management
│   │   └── AppContext.tsx           # Central app state
│   ├── lib/                         # Business logic & utilities
│   │   ├── gst-calc.ts             # GST calculation engine
│   │   ├── pf-calc.ts              # PF/ESI calculation engine
│   │   ├── receipt.ts              # PDF receipt generator
│   │   └── payment.ts             # Razorpay integration
│   ├── pages/                       # Application screens
│   │   ├── Login.tsx                # Authentication
│   │   ├── SignUp.tsx               # User registration
│   │   ├── Dashboard.tsx            # Main compliance dashboard
│   │   ├── GSTBreakdown.tsx         # GST filing workflow
│   │   ├── GSTBreakdownOverdue.tsx  # Overdue GST with penalties
│   │   ├── PFBreakdown.tsx          # PF/ESI filing workflow
│   │   ├── TDSBreakdown.tsx         # TDS deposit workflow
│   │   ├── PCBBreakdown.tsx         # PCB consent fee
│   │   ├── FilingConfirmation.tsx   # Post-filing confirmation
│   │   ├── AuditLog.tsx             # Filing history
│   │   └── Notifications.tsx        # Alerts & insights
│   ├── App.tsx                      # Route definitions
│   └── main.tsx                     # Entry point
├── supabase_schema.sql              # Database schema
├── tailwind.config.js               # Custom theme configuration
├── package.json
└── README.md
```

---

## 🏁 Getting Started

### Prerequisites
- **Node.js** v18+ 
- **npm** v9+

### Installation

```bash
# Clone the repository
git clone https://github.com/SkandaBasavanahalli/nishchinta-app.git
cd nishchinta-app

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at **http://localhost:5173**

### Production Build

```bash
npm run build
```

Output will be in the `dist/` folder, ready for deployment to Netlify, Vercel, or any static host.

---

## 📋 Sample Workflow

1. **Sign Up** → Create an account with your business details and GSTIN
2. **Link Accounts** → Connect GSTN, EPFO portals and upload financial data (CSVs)
3. **Dashboard** → View all compliance obligations at a glance
4. **File Returns** → Click on any obligation → review breakdown → approve & pay via Razorpay
5. **Download Receipt** → Get a professional PDF receipt with government reference numbers
6. **Audit Trail** → View complete history of all filings

### Sample Data Files

The `public/` folder includes sample CSVs you can use to test:
- `sample_invoices_positive_gst.csv` — Invoice data with GST payable
- `sample_invoices_with_tds.csv` — Invoices with TDS deductions
- `sample_attendance_large.csv` — Employee attendance for PF/ESI calculation

---

## 🌐 Deployment

Currently deployed on **Netlify**. For self-deployment:

1. Run `npm run build`
2. Deploy the `dist/` folder to any static hosting provider
3. The `_redirects` file in `public/` ensures SPA routing works on Netlify

---

## 🔮 Roadmap

- [ ] Full Supabase backend integration
- [ ] Direct GSTN API integration for auto-fetch
- [ ] Multi-entity support (manage multiple businesses)
- [ ] CA collaboration features
- [ ] Mobile app (React Native)
- [ ] AI-powered compliance recommendations

---

## 👥 Team

Built with ❤️ for the Hackathon by:

- **Skanda Basavanahalli**
- **Adya Dalmia**
- **Samhitha Basavesh**

---

## 📜 License

MIT License — see [LICENSE](LICENSE) for details.

---

<p align="center">
  <strong>Nishchinta</strong> · Compliance you can finally read. · 🇮🇳 Made in India
</p>
