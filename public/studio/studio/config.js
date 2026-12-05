/* InspaceCraft Design Studio · settings
   1. submitUrl: paste your Google Sheet link here (the Apps Script "Web app" URL from the setup guide).
      Every time a customer presses "Save as PDF", their details and the PDF go to that sheet.
      Leave it empty and the studio still works; nothing is sent.
   2. Everything else is optional. */
window.IC_CONFIG = {
  submitUrl: '',
  requestApi: 'https://inspace-backender.onrender.com/lead',   // where 3D design requests go (your existing lead backend)
  sendPdf: true,              // also save each customer's PDF in your Google Drive, linked in the sheet
  showRates: true,            // show item rates in the estimate and PDF (amounts are always shown)
  whatsapp: '919031800901',   // number for the "Chat on WhatsApp" link, with country code, no +
  showSetup: true,            // shows the admin setup guide link in the footer; set to false on the live website
  // Employee codes for showing the studio to a client (demo mode). Change them any time.
  // They are visible to anyone who reads the page source, so treat them as a convenience, not as security.
  staffCodes: ['IC101', 'IC202', 'IC303', 'IC404', 'IC505', 'IC606'],
  // The InspaceCraft office (Ekatvam Heights, Kokar). "Use my location" measures the distance from here.
  office: { lat: 23.3712, lng: 85.3478 },
  // Price sheet: the Google Sheet with every price on the site (tabs: Rates, Settings, Offers).
  // Share it as "Anyone with the link can view". Leave empty to use the prices in studio/catalog.js.
  priceSheet: 'https://docs.google.com/spreadsheets/d/1U-q_Ro4922RSBasLMlm5auXSd-djCcCBUun9MPidVw8/edit?usp=sharing'
};
