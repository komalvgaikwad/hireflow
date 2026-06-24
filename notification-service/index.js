require('dotenv').config();
const express    = require('express');
const nodemailer = require('nodemailer');
const cors       = require('cors');

const app  = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// ── Email transporter ────────────────────────────────────────────────────────
const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST || 'sandbox.smtp.mailtrap.io',
  port: parseInt(process.env.MAIL_PORT) || 2525,
  auth: {
    user: process.env.MAIL_USER || '',
    pass: process.env.MAIL_PASS || '',
  },
});

transporter.verify(err => {
  if (err) console.warn('⚠️  Email transporter not configured:', err.message);
  else     console.log('✅ Email transporter ready');
});

// ── Auth middleware ───────────────────────────────────────────────────────────
const authMiddleware = (req, res, next) => {
  const key = req.headers['x-service-key'];
  if (key !== (process.env.SERVICE_KEY || 'hireflow_notif_secret_2026')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
};

// ── Shared CSS ────────────────────────────────────────────────────────────────
const baseStyle = `
  font-family: 'Segoe UI', Arial, sans-serif;
  max-width: 620px;
  margin: 0 auto;
  background: #ffffff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 24px rgba(0,0,0,0.1);
`;

const headerHtml = `
  <div style="background:linear-gradient(135deg,#0f172a,#2D5BE3);padding:36px 40px;text-align:center">
    <h1 style="color:#fff;margin:0;font-size:26px;font-weight:800;letter-spacing:1px">
      Hire<span style="color:#F59E0B">Flow</span>
    </h1>
    <p style="color:rgba(255,255,255,.6);font-size:12px;margin:4px 0 0">Recruitment Management Portal</p>
  </div>
`;

const footerHtml = `
  <div style="padding:24px 40px;background:#f8fafc;text-align:center;border-top:1px solid #e2e8f0">
    <p style="color:#94a3b8;font-size:11px;margin:0">
      © ${new Date().getFullYear()} ${process.env.COMPANY_NAME || 'HireFlow Technologies Pvt. Ltd.'} |
      <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}" style="color:#2D5BE3;text-decoration:none">${process.env.COMPANY_WEBSITE || 'www.hireflow.com'}</a>
    </p>
    <p style="color:#cbd5e1;font-size:10px;margin:6px 0 0">This is an automated email. Please do not reply to this message.</p>
  </div>
`;

// ── Email templates ───────────────────────────────────────────────────────────
const templates = {

  // Welcome on registration
  welcome: ({ name, email, role }) => ({
    to: email,
    subject: `👋 Welcome to HireFlow, ${name}!`,
    html: `<div style="${baseStyle}">
      ${headerHtml}
      <div style="padding:40px">
        <h2 style="color:#0f172a;margin:0 0 16px">Welcome aboard, ${name}! 🎉</h2>
        <p style="color:#374151;line-height:1.7;margin:0 0 16px">
          Your HireFlow account has been created successfully as a <strong style="color:#2D5BE3;text-transform:capitalize">${role.replace('_',' ')}</strong>.
        </p>
        ${role === 'candidate'
          ? `<p style="color:#374151;line-height:1.7">Start exploring top job opportunities and apply with just a few clicks. Complete your profile to improve your chances!</p>
             <a href="${process.env.FRONTEND_URL}/jobs" style="display:inline-block;background:#2D5BE3;color:#fff;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:600;margin:20px 0">Browse Jobs →</a>`
          : `<p style="color:#374151;line-height:1.7">You can now post jobs, manage applications, schedule interviews, and generate offer letters from your dashboard.</p>
             <a href="${process.env.FRONTEND_URL}/hr" style="display:inline-block;background:#2D5BE3;color:#fff;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:600;margin:20px 0">Go to Dashboard →</a>`
        }
        <p style="color:#94a3b8;font-size:13px;margin:24px 0 0">Need help? Contact us at hr@hireflow.com</p>
      </div>
      ${footerHtml}
    </div>`,
  }),

  // Application received confirmation
  application_received: ({ name, email, job_title, company }) => ({
    to: email,
    subject: `✅ Application Received — ${job_title}`,
    html: `<div style="${baseStyle}">
      ${headerHtml}
      <div style="padding:40px">
        <h2 style="color:#0f172a;margin:0 0 16px">Application Received!</h2>
        <p style="color:#374151;line-height:1.7">Hi <strong>${name}</strong>,</p>
        <p style="color:#374151;line-height:1.7;margin:0 0 16px">
          Thank you for applying! We have received your application for:
        </p>
        <div style="background:#EEF2FF;border-left:4px solid #2D5BE3;padding:16px 20px;border-radius:8px;margin:16px 0">
          <strong style="color:#0f172a;font-size:1.1em">${job_title}</strong><br>
          <span style="color:#64748b;font-size:13px">${company || 'HireFlow Technologies'}</span>
        </div>
        <p style="color:#374151;line-height:1.7">Our team will review your application and get back to you soon. You can track your application status from your dashboard.</p>
        <a href="${process.env.FRONTEND_URL}/my-applications" style="display:inline-block;background:#2D5BE3;color:#fff;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:600;margin:20px 0">Track Application →</a>
        <p style="color:#64748b;font-size:13px;margin-top:24px">Best of luck! 🤞</p>
      </div>
      ${footerHtml}
    </div>`,
  }),

  // Application stage changed
  stage_changed: ({ name, email, job_title, stage }) => ({
    to: email,
    subject: `📋 Application Update — ${job_title}`,
    html: `<div style="${baseStyle}">
      ${headerHtml}
      <div style="padding:40px">
        <h2 style="color:#0f172a;margin:0 0 16px">Application Status Update</h2>
        <p style="color:#374151;line-height:1.7">Hi <strong>${name}</strong>,</p>
        <p style="color:#374151;line-height:1.7">Your application for <strong>${job_title}</strong> has been updated:</p>
        <div style="background:#f0fdf4;border:2px solid #86efac;border-radius:10px;padding:20px;text-align:center;margin:20px 0">
          <div style="font-size:13px;color:#64748b;margin-bottom:4px">Current Stage</div>
          <div style="font-size:1.4em;font-weight:800;color:#0f172a;text-transform:capitalize">${stage}</div>
        </div>
        <p style="color:#374151;line-height:1.7">
          ${stage.toLowerCase() === 'hired'
            ? '🎉 Congratulations! You have been selected. Please check your email for the offer letter.'
            : stage.toLowerCase() === 'rejected'
            ? 'We appreciate your interest and effort. We will keep your profile for future opportunities.'
            : 'Keep going! Log in to your dashboard to check the latest updates and any next steps.'}
        </p>
        <a href="${process.env.FRONTEND_URL}/my-applications" style="display:inline-block;background:#2D5BE3;color:#fff;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:600;margin:20px 0">View Application →</a>
      </div>
      ${footerHtml}
    </div>`,
  }),

  // Interview scheduled
  interview_scheduled: ({ name, email, job_title, round_name, scheduled_at, location_or_link, duration }) => ({
    to: email,
    subject: `📅 Interview Scheduled — ${job_title}`,
    html: `<div style="${baseStyle}">
      ${headerHtml}
      <div style="padding:40px">
        <h2 style="color:#0f172a;margin:0 0 16px">Interview Scheduled! 🗓️</h2>
        <p style="color:#374151;line-height:1.7">Hi <strong>${name}</strong>,</p>
        <p style="color:#374151;line-height:1.7;margin:0 0 16px">Your interview for <strong>${job_title}</strong> has been scheduled:</p>
        <table style="width:100%;border-collapse:collapse;margin:16px 0">
          <tr style="background:#f8fafc"><td style="padding:10px 16px;border:1px solid #e2e8f0;font-weight:600;color:#374151;width:40%">Round</td><td style="padding:10px 16px;border:1px solid #e2e8f0;color:#0f172a">${round_name}</td></tr>
          <tr><td style="padding:10px 16px;border:1px solid #e2e8f0;font-weight:600;color:#374151">Date & Time</td><td style="padding:10px 16px;border:1px solid #e2e8f0;color:#0f172a"><strong>${scheduled_at}</strong></td></tr>
          <tr style="background:#f8fafc"><td style="padding:10px 16px;border:1px solid #e2e8f0;font-weight:600;color:#374151">Duration</td><td style="padding:10px 16px;border:1px solid #e2e8f0;color:#0f172a">${duration || 60} minutes</td></tr>
          ${location_or_link ? `<tr><td style="padding:10px 16px;border:1px solid #e2e8f0;font-weight:600;color:#374151">Link / Location</td><td style="padding:10px 16px;border:1px solid #e2e8f0"><a href="${location_or_link}" style="color:#2D5BE3">${location_or_link.startsWith('http') ? 'Join Video Call' : location_or_link}</a></td></tr>` : ''}
        </table>
        <div style="background:#fffbeb;border:1px solid #fcd34d;border-radius:8px;padding:14px 18px;margin:16px 0;font-size:13px;color:#92400e">
          <strong>Tips:</strong> Please join 5 minutes early, ensure your internet and camera are working, and keep a copy of your resume handy.
        </div>
        <a href="${process.env.FRONTEND_URL}/my-interviews" style="display:inline-block;background:#2D5BE3;color:#fff;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:600;margin:20px 0">Confirm Attendance →</a>
      </div>
      ${footerHtml}
    </div>`,
  }),

  // Interview reminder (24h before)
  interview_reminder: ({ name, email, job_title, round_name, scheduled_at, location_or_link }) => ({
    to: email,
    subject: `⏰ Interview Reminder — Tomorrow: ${round_name}`,
    html: `<div style="${baseStyle}">
      ${headerHtml}
      <div style="padding:40px">
        <div style="background:#fef3c7;border-radius:10px;padding:20px;text-align:center;margin-bottom:24px">
          <div style="font-size:2em">⏰</div>
          <div style="font-weight:700;color:#92400e;font-size:1.1em">Interview Reminder</div>
          <div style="color:#b45309;font-size:13px">Don't forget — your interview is coming up!</div>
        </div>
        <p style="color:#374151;line-height:1.7">Hi <strong>${name}</strong>, this is a reminder for your upcoming interview:</p>
        <div style="background:#EEF2FF;border-radius:10px;padding:20px;margin:16px 0">
          <div style="color:#64748b;font-size:12px;margin-bottom:4px">POSITION</div>
          <div style="font-weight:700;font-size:1.1em;color:#0f172a;margin-bottom:12px">${job_title}</div>
          <div style="color:#64748b;font-size:12px;margin-bottom:4px">ROUND</div>
          <div style="font-weight:600;color:#2D5BE3;margin-bottom:12px">${round_name}</div>
          <div style="color:#64748b;font-size:12px;margin-bottom:4px">SCHEDULED AT</div>
          <div style="font-weight:700;color:#0f172a">${scheduled_at}</div>
          ${location_or_link ? `<div style="margin-top:12px"><a href="${location_or_link}" style="display:inline-block;background:#2D5BE3;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;font-size:13px;font-weight:600">${location_or_link.startsWith('http') ? '🎥 Join Video Call' : '📍 ' + location_or_link}</a></div>` : ''}
        </div>
        <p style="color:#64748b;font-size:13px">Best of luck! You've got this! 💪</p>
      </div>
      ${footerHtml}
    </div>`,
  }),

  // Offer letter notification
  offer_letter: ({ name, email, job_title, offer_number, salary_ctc, joining_date, expires_at }) => ({
    to: email,
    subject: `🎉 Offer Letter — ${job_title}`,
    html: `<div style="${baseStyle}">
      ${headerHtml}
      <div style="padding:40px">
        <div style="text-align:center;margin-bottom:28px">
          <div style="font-size:3em">🎉</div>
          <h2 style="color:#0f172a;margin:8px 0">Congratulations, ${name}!</h2>
          <p style="color:#64748b;margin:0">You have received an offer letter</p>
        </div>
        <p style="color:#374151;line-height:1.7">We are pleased to offer you the position of <strong>${job_title}</strong>. Please find the offer details below:</p>
        <table style="width:100%;border-collapse:collapse;margin:16px 0">
          <tr style="background:#EEF2FF"><td style="padding:12px 16px;border:1px solid #c7d2fe;font-weight:600;color:#374151;width:40%">Offer Number</td><td style="padding:12px 16px;border:1px solid #c7d2fe;color:#2D5BE3;font-weight:600">${offer_number}</td></tr>
          <tr><td style="padding:12px 16px;border:1px solid #e2e8f0;font-weight:600;color:#374151">Position</td><td style="padding:12px 16px;border:1px solid #e2e8f0;color:#0f172a">${job_title}</td></tr>
          <tr style="background:#f8fafc"><td style="padding:12px 16px;border:1px solid #e2e8f0;font-weight:600;color:#374151">Annual CTC</td><td style="padding:12px 16px;border:1px solid #e2e8f0"><strong style="color:#10b981;font-size:1.1em">₹${Number(salary_ctc).toLocaleString('en-IN')}/- per annum</strong></td></tr>
          <tr><td style="padding:12px 16px;border:1px solid #e2e8f0;font-weight:600;color:#374151">Joining Date</td><td style="padding:12px 16px;border:1px solid #e2e8f0;color:#0f172a">${joining_date || 'To be confirmed'}</td></tr>
          <tr style="background:#fff7ed"><td style="padding:12px 16px;border:1px solid #fed7aa;font-weight:600;color:#c2410c">Offer Valid Until</td><td style="padding:12px 16px;border:1px solid #fed7aa;color:#c2410c;font-weight:600">${expires_at || 'Please respond at the earliest'}</td></tr>
        </table>
        <p style="color:#374151;line-height:1.7">Please log in to HireFlow to review the complete offer letter (PDF) and submit your response.</p>
        <a href="${process.env.FRONTEND_URL}/my-offers" style="display:inline-block;background:#10b981;color:#fff;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:600;margin:20px 0">Review & Accept Offer →</a>
        <p style="color:#94a3b8;font-size:12px;margin-top:16px">This offer is confidential. Please do not share the details with others.</p>
      </div>
      ${footerHtml}
    </div>`,
  }),

  // Application rejection (compassionate)
  rejected: ({ name, email, job_title }) => ({
    to: email,
    subject: `Update on Your Application — ${job_title}`,
    html: `<div style="${baseStyle}">
      ${headerHtml}
      <div style="padding:40px">
        <h2 style="color:#0f172a;margin:0 0 16px">Thank You for Your Interest</h2>
        <p style="color:#374151;line-height:1.7">Hi <strong>${name}</strong>,</p>
        <p style="color:#374151;line-height:1.7">Thank you for taking the time to apply for <strong>${job_title}</strong> and for going through our selection process.</p>
        <p style="color:#374151;line-height:1.7">After careful consideration, we have decided to move forward with other candidates whose qualifications more closely match our current needs. This was a competitive process and the decision was difficult.</p>
        <p style="color:#374151;line-height:1.7">We will keep your profile in our database and may reach out for future opportunities that better match your skills and experience.</p>
        <a href="${process.env.FRONTEND_URL}/jobs" style="display:inline-block;background:#2D5BE3;color:#fff;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:600;margin:20px 0">Explore Other Jobs →</a>
        <p style="color:#64748b;font-size:13px;margin-top:16px">We wish you all the best in your job search. Keep going — the right opportunity is out there! 💪</p>
      </div>
      ${footerHtml}
    </div>`,
  }),

};

// ── Routes ────────────────────────────────────────────────────────────────────

// Health check (public)
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'HireFlow Notification Service', time: new Date().toISOString() });
});

// Main notification endpoint — called by Laravel
app.post('/notify', authMiddleware, async (req, res) => {
  const { userId, type, title, body, email, ...extra } = req.body;

  console.log(`📬 [${new Date().toLocaleTimeString()}] Notification [${type}] → User ${userId}: ${title}`);

  // If email is provided and we have a template for this type, send email
  if (email && templates[type]) {
    try {
      const mailOptions = templates[type]({ name: extra.name || title, email, ...extra });
      await transporter.sendMail({
        from: `"${process.env.MAIL_FROM_NAME || 'HireFlow'}" <${process.env.MAIL_FROM || 'noreply@hireflow.com'}>`,
        ...mailOptions,
      });
      console.log(`  ✅ Email sent to ${email} [${type}]`);
      return res.json({ status: 'sent', email, type });
    } catch (err) {
      console.error(`  ❌ Email failed:`, err.message);
      return res.json({ status: 'logged', note: 'Email failed — check SMTP config', error: err.message });
    }
  }

  // In-app notification is already stored by Laravel — just acknowledge
  res.json({ status: 'logged', note: 'In-app notification stored by Laravel' });
});

// Batch interview reminders (called by a cron job or scheduler)
app.post('/send-reminders', authMiddleware, async (req, res) => {
  const { interviews } = req.body;
  if (!Array.isArray(interviews) || interviews.length === 0) {
    return res.status(400).json({ error: 'interviews array required' });
  }

  const results = [];
  for (const iv of interviews) {
    try {
      const mail = templates.interview_reminder(iv);
      await transporter.sendMail({
        from: `"${process.env.MAIL_FROM_NAME}" <${process.env.MAIL_FROM}>`,
        ...mail,
      });
      results.push({ email: iv.email, status: 'sent' });
    } catch (err) {
      results.push({ email: iv.email, status: 'failed', error: err.message });
    }
  }
  res.json({ status: 'done', sent: results.filter(r => r.status === 'sent').length, failed: results.filter(r => r.status === 'failed').length, results });
});

// Test email (for verifying SMTP config)
app.post('/test-email', authMiddleware, async (req, res) => {
  const { to } = req.body;
  if (!to) return res.status(400).json({ error: '"to" email is required' });
  try {
    await transporter.sendMail({
      from: `"HireFlow Test" <${process.env.MAIL_FROM}>`,
      to,
      subject: '✅ HireFlow Notification Service — Test Email',
      html: `<div style="font-family:Arial;max-width:500px;margin:auto;padding:40px;background:#fff;border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,.1)"><h2 style="color:#2D5BE3">Test Email Working! ✅</h2><p style="color:#374151">Your HireFlow notification service is configured and running correctly.</p><p style="color:#64748b;font-size:13px">Sent at: ${new Date().toLocaleString()}</p></div>`,
    });
    res.json({ status: 'sent', to });
  } catch (err) {
    res.status(500).json({ status: 'failed', error: err.message });
  }
});

// ── Start server ──────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 HireFlow Notification Service`);
  console.log(`   Running at: http://localhost:${PORT}`);
  console.log(`   Health:     http://localhost:${PORT}/health`);
  console.log(`   Auth Key:   ${process.env.SERVICE_KEY}`);
  console.log(`   Mail Host:  ${process.env.MAIL_HOST}\n`);
});
