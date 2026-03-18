export const initiatePayment = async (amountInRupees: number, description: string, userEmail: string, userName: string) => {
  return new Promise((resolve, reject) => {
    // Hackathon Simulation: Create a mock secure payment overlay that looks like Razorpay
    const overlay = document.createElement('div');
    overlay.style.position = 'fixed';
    overlay.style.top = '0';
    overlay.style.left = '0';
    overlay.style.width = '100vw';
    overlay.style.height = '100vh';
    overlay.style.backgroundColor = 'rgba(0,0,0,0.7)';
    overlay.style.zIndex = '9999';
    overlay.style.display = 'flex';
    overlay.style.alignItems = 'center';
    overlay.style.justifyContent = 'center';
    overlay.style.backdropFilter = 'blur(4px)';

    const modal = document.createElement('div');
    modal.style.backgroundColor = '#1C1C22'; 
    modal.style.border = '1px solid #333';
    modal.style.borderRadius = '12px';
    modal.style.width = '100%';
    modal.style.maxWidth = '400px';
    modal.style.padding = '24px';
    modal.style.color = 'white';
    modal.style.fontFamily = 'Inter, sans-serif';
    modal.style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.5)';

    modal.innerHTML = `
      <div style="text-align: center; margin-bottom: 24px;">
        <h2 style="margin: 0; font-size: 20px; font-weight: bold; color: #D4AF37;">Nishchinta Secure Checkout</h2>
        <p style="margin: 8px 0 0; font-size: 14px; color: #999;">${description}</p>
        <div style="font-size: 32px; font-weight: bold; margin-top: 16px;">₹${amountInRupees.toLocaleString()}</div>
      </div>
      <div style="margin-bottom: 24px; padding: 12px; background: rgba(0,0,0,0.3); border-radius: 8px;">
        <div style="font-size: 12px; color: #999; margin-bottom: 4px;">Paying on behalf of</div>
        <div style="font-size: 14px; font-weight: 500;">${userName}</div>
        <div style="font-size: 12px; color: #999;">${userEmail}</div>
      </div>
      <button id="mock-pay-btn" style="width: 100%; padding: 14px; background-color: #D4AF37; color: black; font-weight: bold; border: none; border-radius: 8px; cursor: pointer; font-size: 16px; transition: opacity 0.2s;">
        Pay Now
      </button>
      <button id="mock-cancel-btn" style="width: 100%; padding: 14px; background-color: transparent; color: #999; border: none; cursor: pointer; font-size: 14px; margin-top: 8px;">
        Cancel Payment
      </button>
      <div style="text-align: center; margin-top: 16px; font-size: 10px; color: #666;">
        Secured by Mock Gateway (Hackathon Mode)
      </div>
    `;

    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    const payBtn = document.getElementById('mock-pay-btn');
    const cancelBtn = document.getElementById('mock-cancel-btn');

    if (payBtn) {
      payBtn.onclick = () => {
        payBtn.innerHTML = 'Processing Payment...';
        payBtn.style.opacity = '0.7';
        setTimeout(() => {
          document.body.removeChild(overlay);
          resolve({ razorpay_payment_id: 'pay_mock_' + Math.floor(Math.random() * 1000000) });
        }, 1500);
      };
    }

    if (cancelBtn) {
      cancelBtn.onclick = () => {
        document.body.removeChild(overlay);
        reject(new Error("Payment window was closed by the user"));
      };
    }
  });
};
