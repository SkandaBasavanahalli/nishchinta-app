import { Link } from 'react-router-dom';
import { Card, Button } from '../components/ui';
import { Bell, AlertTriangle, Lightbulb, CheckCircle, ArrowLeft, Clock } from 'lucide-react';
import { useApp } from '../context/useApp';

export const Notifications = () => {
  const { state } = useApp();

  const gstData = state.linkedAccounts.accountingData;
  const hasDynamicGST = !!gstData;
  const gstITC = hasDynamicGST ? gstData!.totalITC : 0;
  const gstUnclaimedITC = hasDynamicGST ? Math.round(gstITC * 0.1) : 4200;
  const gstGrossPayable = hasDynamicGST ? Math.max(0, gstData!.totalOutputTax - gstData!.totalITC) : 38000;
  const excessITC = hasDynamicGST ? Math.max(0, gstData!.totalITC - gstData!.totalOutputTax) : 0;
  const payableGST = excessITC > 0 ? '0' : gstGrossPayable.toLocaleString();

  const gstFiled = state.filedObligations.includes('gst-july-2026');
  const pfFiled = state.filedObligations.includes('pf-july-2026');
  const pcbFiled = state.filedObligations.includes('pcb-q3-2026');
  const gstJuneFiled = state.filedObligations.includes('gst-june-2026');

  const finalNotifications: Array<{ id: number, type: string, title: string, message: string, time: string, icon: React.ReactNode, link: string, actionText?: string, read: boolean }> = [];
  let idCounter = 1;

  if (!gstJuneFiled) {
    finalNotifications.push({
      id: idCounter++,
      type: 'urgent',
      title: 'Action Required: GST Return Overdue',
      message: 'Your June 2026 GST return is OVERDUE. Penalties are accumulating at ₹100/day. File immediately.',
      time: 'Just now',
      icon: <AlertTriangle className="text-urgent" size={20} />,
      link: '/gst-breakdown-overdue',
      actionText: 'Review Overdue Return',
      read: false
    });
  }

  if (!gstFiled) {
    if (gstUnclaimedITC > 0 && !state.claimedITC && hasDynamicGST) {
      finalNotifications.push({
        id: idCounter++,
        type: 'insight',
        title: `₹${gstUnclaimedITC.toLocaleString()} Unclaimed ITC Detected`,
        message: 'We found vendor invoices in your accounting software that were not reconciled in GSTR-2B. Claim them now.',
        time: '1 day ago',
        icon: <Lightbulb className="text-teal" size={20} />,
        link: '/gst-breakdown',
        actionText: 'Claim ITC',
        read: false
      });
    }

    finalNotifications.push({
      id: idCounter++,
      type: 'warning',
      title: 'Action Required: GST GSTR-3B due in 4 days',
      message: `Your February 2026 GST return is due soon. We have auto-calculated ₹${payableGST} payable. Please review and approve.`,
      time: '2 hours ago',
      icon: <AlertTriangle className="text-amber" size={20} />,
      link: '/gst-breakdown',
      actionText: 'Review Return',
      read: false
    });
  }

  if (!pfFiled && !state.linkedAccounts.epfoData) {
    finalNotifications.push({
      id: idCounter++,
      type: 'warning',
      title: 'PF Attendance Register Pending',
      message: 'Upload your February attendance CSV to generate your exact ECR challan for EPFO filing.',
      time: '2 days ago',
      icon: <Clock className="text-amber" size={20} />,
      link: '/pf-breakdown',
      actionText: 'Upload CSV',
      read: false
    });
  } else if (!pfFiled && state.linkedAccounts.epfoData) {
    finalNotifications.push({
      id: idCounter++,
      type: 'warning',
      title: 'PF Ready to File',
      message: 'Your ECR challan is ready to be filed. Please review and approve.',
      time: '2 days ago',
      icon: <Clock className="text-amber" size={20} />,
      link: '/pf-breakdown',
      actionText: 'Review PF',
      read: false
    });
  }

  if (pcbFiled) {
     finalNotifications.push({
      id: idCounter++,
      type: 'success',
      title: 'PCB Consent Fee Paid Successfully',
      message: 'Your Q3 2026 fee was submitted. Next payment due in Q4.',
      time: '14 days ago',
      icon: <CheckCircle className="text-success" size={20} />,
      link: '/dashboard',
      read: true
    });
  }

  finalNotifications.push({
    id: idCounter++,
    type: 'success',
    title: 'Company Registration Verified',
    message: 'Your GSTIN and EPFO connections are fully active and compliant.',
    time: '18 days ago',
    icon: <CheckCircle className="text-success" size={20} />,
    link: '/dashboard',
    read: true
  });

  const notifications = finalNotifications;

  return (
    <div className="min-h-screen bg-primary p-4 md:p-8 animate-fade-in max-w-[800px] mx-auto space-y-6">
      
      <div className="flex flex-col gap-2 mb-4">
        <Link to="/dashboard" className="flex items-center gap-2 text-muted hover:text-white transition-colors text-sm w-max">
          <ArrowLeft size={16} /> Dashboard
        </Link>
        <div className="flex items-center gap-3">
          <Bell className="text-white" size={28} />
          <h1 className="text-[28px] font-bold text-white leading-tight">Notifications</h1>
        </div>
      </div>

      <div className="flex justify-between items-center bg-card p-3 rounded-lg border border-border">
        <span className="text-sm font-medium text-white">{notifications.filter(n => !n.read).length} Unread Notifications</span>
        <button className="text-sm text-gold hover:underline">Mark all as read</button>
      </div>

      <div className="space-y-4">
        {notifications.map(notif => (
          <Card 
            key={notif.id} 
            className={`p-5 transition-colors border-l-4 ${
              !notif.read ? 'bg-white/5' : 'bg-card opacity-70'
            } ${
              notif.type === 'urgent' ? 'border-l-urgent' : 
              notif.type === 'success' ? 'border-l-success' : 
              notif.type === 'insight' ? 'border-l-teal' : 'border-l-amber'
            }`}
          >
            <div className="flex flex-col md:flex-row gap-4 items-start">
              <div className={`mt-0.5 p-2 rounded-full ${
                notif.type === 'urgent' ? 'bg-urgent/10' : 
                notif.type === 'success' ? 'bg-success/10' : 
                notif.type === 'insight' ? 'bg-teal/10' : 'bg-amber/10'
              }`}>
                {notif.icon}
              </div>
              
              <div className="flex-1">
                <div className="flex justify-between items-start mb-1">
                  <h3 className={`text-[16px] font-bold ${!notif.read ? 'text-white' : 'text-muted'}`}>
                    {notif.title}
                  </h3>
                  <span className="text-[12px] text-muted whitespace-nowrap ml-4">{notif.time}</span>
                </div>
                
                <p className={`text-sm mb-4 ${!notif.read ? 'text-muted/90' : 'text-muted'}`}>
                  {notif.message}
                </p>
                
                {notif.actionText && (
                  <Link to={notif.link}>
                    <Button 
                      variant={
                        notif.type === 'urgent' ? 'red' : 
                        notif.type === 'insight' ? 'teal' : 
                        'outline'
                      } 
                      className="text-xs h-8 px-4"
                    >
                      {notif.actionText}
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
      
      <div className="text-center pt-8 pb-16">
        <p className="text-sm text-muted">You've reached the end of your notifications.</p>
      </div>
    </div>
  );
};
