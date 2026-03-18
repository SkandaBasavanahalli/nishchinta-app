import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/useApp';
import { Search, BellRing, FileText, Settings, ShieldAlert, CreditCard, Activity, ArrowRight } from 'lucide-react';
import logo from '../assets/logo.png';

const SEARCH_LINKS = [
  { title: "Dashboard Overview", path: "/dashboard", icon: Activity, keywords: ["home", "main"] },
  { title: "GST Returns (GSTR-3B)", path: "/gst-breakdown", icon: FileText, keywords: ["tax", "invoice", "overdue"] },
  { title: "PF Contribution (ECR)", path: "/pf-breakdown", icon: ShieldAlert, keywords: ["provident", "esi", "attendance", "employees"] },
  { title: "TDS Deposit (ITNS 281)", path: "/tds-breakdown", icon: CreditCard, keywords: ["contractors", "professionals", "194c", "194j"] },
  { title: "Pollution Control Board Fee", path: "/pcb-breakdown", icon: FileText, keywords: ["renewal", "kspcb", "consent"] },
  { title: "Linked Accounts & Integrations", path: "/link-accounts", icon: Settings, keywords: ["tally", "zoho", "epfo", "gstn"] },
  { title: "Audit Trail & Blockchain Logs", path: "/audit-log", icon: Activity, keywords: ["history", "ledger", "receipts"] }
];

export const Navbar = () => {
  const { state, resetState } = useApp();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // If not logged in, don't show the full navbar
  if (!state.isLoggedIn) {
    return null; // The design implies navbar is on dashboard routes
  }

  const handleLogout = () => {
    resetState();
    navigate('/login');
  };

  const businessName = state.linkedAccounts.gstData?.lgnm || state.linkedAccounts.gstData?.tradeNam || state.companyName || 'Your Business';
  const gstin = state.linkedAccounts.gst ? state.linkedAccounts.gstData?.gstin || 'Not set' : 'Not connected';
  const firstName = state.userName ? state.userName.split(' ')[0] : 'User';
  const initial = firstName.charAt(0).toUpperCase() || 'U';
  const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

  const filteredLinks = SEARCH_LINKS.filter(
    link => 
      link.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      link.keywords.some(k => k.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const gstFiled = state.filedObligations.includes('gst-july-2026');
  const pfFiled = state.filedObligations.includes('pf-july-2026');
  const gstJuneFiled = state.filedObligations.includes('gst-june-2026');

  // Notification logic should match Notifications page count
  const gstData = state.linkedAccounts.accountingData;
  const hasDynamicGST = !!gstData;
  const gstITC = hasDynamicGST ? gstData!.totalITC : 0;
  const gstUnclaimedITC = hasDynamicGST ? Math.round(gstITC * 0.1) : 4200;

  let notificationCount = 0;
  if (!gstJuneFiled) notificationCount++;
  if (!gstFiled) {
    notificationCount++; // For pending return
    if (gstUnclaimedITC > 0 && !state.claimedITC && hasDynamicGST) {
      notificationCount++; // For ITC insight
    }
  }
  if (!pfFiled) notificationCount++;

  return (
    <nav className="sticky top-0 z-50 bg-navbar border-b border-border h-16 w-full">
      <div className="h-full px-4 md:px-8 mx-auto flex items-center justify-between">
        
        <div className="flex-shrink-0">
          <Link to="/dashboard" className="flex items-center">
            <img src={logo} alt="Nishchinta Logo" className="h-10 w-auto" />
          </Link>
        </div>

        <div className="hidden md:flex flex-1 max-w-xl mx-8 relative" ref={searchRef}>
          <div className="relative w-full group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted h-4 w-4 group-focus-within:text-gold transition-colors" />
            <input 
              type="text" 
              placeholder="Search obligations, insights, history (try 'GST')..." 
              className="w-full h-10 bg-card border border-border rounded-md pl-10 pr-4 text-sm text-white focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold/50 placeholder:text-muted transition-all"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearchDropdown(e.target.value.length > 0);
              }}
              onFocus={() => {
                if (searchQuery.length > 0) setShowSearchDropdown(true);
              }}
            />
            {/* Keyboard shortcut hint */}
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 pointer-events-none opacity-50">
              <span className="text-[10px] border border-border rounded px-1.5 py-0.5 bg-primary">⌘/Ctrl</span>
              <span className="text-[10px] border border-border rounded px-1.5 py-0.5 bg-primary">K</span>
            </div>
          </div>

          {showSearchDropdown && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-xl shadow-xl shadow-black/50 overflow-hidden z-50 animate-fade-in origin-top">
              {filteredLinks.length > 0 ? (
                <div className="py-2">
                  <div className="px-4 py-2 text-xs font-bold text-muted uppercase tracking-wider bg-primary/50">Suggested Results</div>
                  {filteredLinks.map((link, idx) => {
                    const Icon = link.icon;
                    return (
                      <Link 
                        key={idx}
                        to={link.path}
                        onClick={() => {
                          setSearchQuery("");
                          setShowSearchDropdown(false);
                        }}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors group"
                      >
                        <div className="bg-primary p-2 rounded-lg text-muted group-hover:text-gold group-hover:bg-gold/10 transition-colors">
                          <Icon size={16} />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-white group-hover:text-gold transition-colors">{link.title}</p>
                          <p className="text-[11px] text-muted capitalize truncate">{link.keywords.slice(0, 3).join(" · ")}</p>
                        </div>
                        <ArrowRight size={14} className="text-muted opacity-0 group-hover:opacity-100 group-hover:text-gold -translate-x-2 group-hover:translate-x-0 transition-all" />
                      </Link>
                    )
                  })}
                </div>
              ) : (
                <div className="p-8 text-center flex flex-col items-center justify-center">
                  <Search size={32} className="text-muted mb-3 opacity-20" />
                  <p className="text-sm text-white font-medium mb-1">No results found for "{searchQuery}"</p>
                  <p className="text-xs text-muted">Try searching for GST, PF, TDS, or Settings</p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden lg:block text-sm text-white">
            <span className="text-muted">Good morning, {firstName} · </span>{today}
          </div>
          
          <Link to="/notifications" className="relative p-2 text-muted hover:text-white transition-colors" aria-label="Notifications">
            <BellRing className="h-5 w-5" />
            {notificationCount > 0 && (
              <span className="absolute top-1 right-1.5 h-4 w-4 bg-urgent text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {notificationCount}
              </span>
            )}
          </Link>

          <div className="relative">
            <button 
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="h-8 w-8 rounded-full bg-gold/20 border border-gold text-gold font-bold flex items-center justify-center hover:bg-gold/30 transition-colors"
            >
              {initial}
            </button>
            
            {dropdownOpen && (
              <>
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => setDropdownOpen(false)} 
                />
                <div className="absolute right-0 mt-2 w-64 bg-card border border-border rounded-xl shadow-lg z-50 py-2 animate-fade-in">
                  <div className="px-4 py-3 border-b border-border">
                    <p className="font-bold text-white truncate">{businessName}</p>
                    <p className="text-xs text-muted truncate mt-1">GSTIN: {gstin}</p>
                    {state.userEmail && <p className="text-xs text-muted truncate mt-0.5">{state.userEmail}</p>}
                  </div>
                  
                  <div className="py-2">
                    <Link 
                      to="/link-accounts" 
                      onClick={() => setDropdownOpen(false)}
                      className="block px-4 py-2 text-sm text-white hover:bg-white/5 transition-colors"
                    >
                      Linked Accounts →
                    </Link>
                    <Link 
                      to="/audit-log" 
                      onClick={() => setDropdownOpen(false)}
                      className="block px-4 py-2 text-sm text-white hover:bg-white/5 transition-colors"
                    >
                      Audit Trail →
                    </Link>
                  </div>
                  
                  <div className="border-t border-border py-2">
                    <button 
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-urgent hover:bg-urgent/10 transition-colors"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
