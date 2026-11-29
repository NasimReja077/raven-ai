// export const EMAIL_TYPES = Object.freeze({
//   VERIFY_EMAIL: "verify-email",
//   WELCOME: "welcome",
//   PASSWORD_RESET: "password-reset",
//   PASSWORD_RESET_SUCCESS: "password-reset-success",
// });

// const esc = (v) =>
//   String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
// const C = {
//   page: "#07060f",
//   card: "#0f0d1f",
//   border: "#2a2448",
//   heading: "#ffffff",
//   text: "#c9c3e6",
//   muted: "#7c6eaa",
//   accent: "#7c3aed",
//   accentLight: "#c4b5fd",
// };



// src/templates/emailTemplates.js
//
// Table-based, inline-styled HTML (renders in Gmail, Outlook, Apple Mail, mobile).
// Every dynamic value is HTML-escaped — usernames can come from Google profiles.
// Each template returns { subject, html, text } so the plain-text part is always sent too.

const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );

const APP = () => process.env.EMAIL_FROM_TEAM_NAME || "Raven AI Team";
const FRONTEND = () => (process.env.FRONTEND_URL || "").replace(/\/+$/, "");

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const MONO = "'SF Mono',SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace";

const button = (href, label) => `
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:28px auto 8px;">
    <tr>
      <td align="center" bgcolor="#6d28d9" style="border-radius:10px;">
        <a href="${esc(href)}" target="_blank"
           style="display:inline-block;padding:14px 32px;font-family:${FONT};font-size:16px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:10px;">
          ${esc(label)}
        </a>
      </td>
    </tr>
  </table>`;

const notice = (html, tone = "info") => {
  const tones = {
    info: ["#f5f3ff", "#ddd6fe", "#4c1d95"],
    warn: ["#fffbeb", "#fde68a", "#78350f"],
  }[tone];
  return `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0 0;">
    <tr>
      <td style="background:${tones[0]};border:1px solid ${tones[1]};border-radius:10px;padding:14px 16px;font-family:${FONT};font-size:13px;line-height:1.6;color:${tones[2]};">
        ${html}
      </td>
    </tr>
  </table>`;
};

const layout = ({ preheader, heading, body, footer }) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="color-scheme" content="light only">
  <meta name="supported-color-schemes" content="light only">
  <title>${esc(heading)}</title>
</head>
<body style="margin:0;padding:0;background:#0b0b12;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${esc(preheader)}&#8199;&#847;&#8199;&#847;&#8199;&#847;</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0b0b12" style="background:#0b0b12;">
    <tr>
      <td align="center" style="padding:32px 12px;">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;border-radius:18px;overflow:hidden;background:#ffffff;">
          <tr>
            <td align="center" bgcolor="#4f46e5" style="background:#5b3df0;background-image:linear-gradient(135deg,#4f46e5 0%,#7c3aed 100%);padding:34px 24px;">
              <div style="font-family:${FONT};font-size:30px;font-weight:800;letter-spacing:-0.5px;color:#ffffff;">&#128420;&#128038; Raven&nbsp;AI</div>
              <div style="font-family:${FONT};font-size:13px;color:#e0d9ff;margin-top:6px;">Raven remembers everything.</div>
            </td>
          </tr>
          <tr>
            <td style="padding:36px 36px 32px;font-family:${FONT};color:#1f2937;">
              <h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;color:#111827;">${esc(heading)}</h1>
              ${body}
            </td>
          </tr>
          <tr>
            <td style="background:#f9fafb;border-top:1px solid #eef0f4;padding:20px 36px;font-family:${FONT};font-size:12px;line-height:1.6;color:#6b7280;">
              ${footer || ""}
              <div style="margin-top:8px;">&copy; ${new Date().getFullYear()} ${esc(APP())}. All rights reserved.</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

const p = (html) =>
  `<p style="margin:0 0 14px;font-size:15px;line-height:1.7;color:#374151;">${html}</p>`;

export const emailTemplates = {
  // ── 1. Verify email (OTP) ────────────────────────────────────────────────
  otp: ({ username, otp, expiresInMinutes = 10 }) => ({
    subject: `${otp} is your Raven AI verification code`,
    text:
      `Hi ${username || "there"},\n\n` +
      `Your Raven AI verification code is: ${otp}\n\n` +
      `It expires in ${expiresInMinutes} minutes. Never share this code with anyone.\n` +
      `If you didn't create a Raven AI account, you can safely ignore this email.\n`,
    html: layout({
      preheader: `Your verification code is ${otp}. It expires in ${expiresInMinutes} minutes.`,
      heading: "Verify your email address",
      body:
        p(`Hi <strong>${esc(username || "there")}</strong>,`) +
        p("Use the code below to finish creating your Raven&nbsp;AI account:") +
        `<table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0" style="margin:26px auto;">
          <tr>
            <td align="center" style="background:#f5f3ff;border:2px dashed #a78bfa;border-radius:14px;padding:18px 30px 18px 42px;font-family:${MONO};font-size:38px;font-weight:700;letter-spacing:12px;color:#4c1d95;">${esc(otp)}</td>
          </tr>
        </table>` +
        `<p style="margin:0;text-align:center;font-size:14px;color:#6b7280;">&#9201;&#65039; This code expires in <strong>${esc(expiresInMinutes)} minutes</strong>.</p>` +
        notice(
          "&#128274; <strong>Never share this code.</strong> Raven AI will never ask for it by phone, chat or email. If you didn't sign up, just ignore this message &mdash; no account will be created.",
          "warn",
        ),
      footer: "You received this email because someone used this address to sign up for Raven&nbsp;AI.",
    }),
  }),

  // ── 2. Welcome ───────────────────────────────────────────────────────────
  welcome: ({ username }) => ({
    subject: "Welcome to Raven AI — your vault is ready",
    text:
      `Welcome to Raven AI, ${username || "there"}!\n\n` +
      `Your email is verified. Save articles, videos, PDFs, tweets and repos — Raven organizes and connects them for you.\n\n` +
      `Open your vault: ${FRONTEND()}\n`,
    html: layout({
      preheader: "Your email is verified — start saving to your vault.",
      heading: `Welcome aboard, ${username || "there"}!`,
      body:
        p("Your email is verified and your vault is ready. Here&rsquo;s what Raven can do for you:") +
        `<ul style="margin:0 0 6px;padding-left:20px;font-size:15px;line-height:1.9;color:#374151;">
          <li><strong>Save anything</strong> &mdash; articles, YouTube, PDFs, tweets, GitHub repos, images</li>
          <li><strong>Search by meaning</strong> &mdash; not just keywords</li>
          <li><strong>See connections</strong> &mdash; your knowledge graph builds itself</li>
        </ul>` +
        (FRONTEND() ? button(FRONTEND(), "Open my vault") : ""),
      footer: "You received this email because you verified your Raven&nbsp;AI account.",
    }),
  }),

  // ── 3. Password reset request ────────────────────────────────────────────
  passwordReset: ({ username, resetUrl, expiresInMinutes = 30 }) => ({
    subject: "Reset your Raven AI password",
    text:
      `Hi ${username || "there"},\n\n` +
      `We received a request to reset your password. Open this link within ${expiresInMinutes} minutes:\n${resetUrl}\n\n` +
      `If you didn't ask for this, ignore this email — your password stays the same.\n`,
    html: layout({
      preheader: `Reset your password — this link expires in ${expiresInMinutes} minutes.`,
      heading: "Reset your password",
      body:
        p(`Hi <strong>${esc(username || "there")}</strong>,`) +
        p(`We received a request to reset your Raven&nbsp;AI password. Click the button below to choose a new one. The link works once and expires in <strong>${esc(expiresInMinutes)} minutes</strong>.`) +
        button(resetUrl, "Reset password") +
        `<p style="margin:18px 0 0;font-size:12px;line-height:1.6;color:#6b7280;word-break:break-all;">Button not working? Paste this link into your browser:<br><a href="${esc(resetUrl)}" style="color:#6d28d9;">${esc(resetUrl)}</a></p>` +
        notice(
          "&#128737;&#65039; <strong>Didn&rsquo;t request this?</strong> You can safely ignore this email &mdash; your password won&rsquo;t change unless you open the link.",
          "warn",
        ),
      footer: "You received this email because a password reset was requested for your Raven&nbsp;AI account.",
    }),
  }),

  // ── 4. Password changed ──────────────────────────────────────────────────
  passwordResetSuccess: ({ username }) => ({
    subject: "Your Raven AI password was changed",
    text:
      `Hi ${username || "there"},\n\n` +
      `Your password was just changed and you've been signed out of all devices.\n` +
      `If this wasn't you, reset your password immediately: ${FRONTEND()}/forgot-password\n`,
    html: layout({
      preheader: "Your password was changed and all devices were signed out.",
      heading: "Password changed successfully",
      body:
        p(`Hi <strong>${esc(username || "there")}</strong>,`) +
        p("Your password was just changed, and for your safety we signed you out of all devices.") +
        (FRONTEND() ? button(`${FRONTEND()}/login`, "Log in") : "") +
        notice(
          "&#9888;&#65039; <strong>Wasn&rsquo;t you?</strong> Someone else may have access to your email. " +
            (FRONTEND()
              ? `<a href="${esc(FRONTEND())}/forgot-password" style="color:#78350f;font-weight:600;">Reset your password again</a> right away.`
              : "Reset your password again right away."),
          "warn",
        ),
      footer: "This is a security notification for your Raven&nbsp;AI account.",
    }),
  }),
};

export const renderEmail = (type, data) => {
  const template = emailTemplates[type];
  if (!template) throw new Error(`Unknown email template: ${type}`);
  return template(data);
};


// export const VERIFICATION_EMAIL_TEMPLATE = `
// <!DOCTYPE html>
// <html>
// <head>
//   <meta charset="UTF-8">
//   <style>
//     body {
//       font-family: 'Segoe UI', system-ui, sans-serif;
//       background: #0a0a0a;
//       color: #e5e5e5;
//       margin: 0;
//       padding: 0;
//     }
//     .container {
//       max-width: 600px;
//       margin: 40px auto;
//       background: #121212;
//       border-radius: 16px;
//       overflow: hidden;
//       box-shadow: 0 20px 40px rgba(0, 0, 0, 0.6);
//     }
//     .header {
//       background: linear-gradient(135deg, #4f46e5, #7c3aed);
//       padding: 40px 30px;
//       text-align: center;
//       color: white;
//     }
//     .logo {
//       font-size: 32px;
//       font-weight: 800;
//       letter-spacing: -1px;
//       margin-bottom: 8px;
//     }
//     .content {
//       padding: 40px 30px;
//       line-height: 1.7;
//     }
//     .otp-box {
//       background: #1a1a1a;
//       border: 2px dashed #6366f1;
//       padding: 28px;
//       text-align: center;
//       border-radius: 12px;
//       margin: 25px 0;
//     }
//     .otp-code {
//       font-size: 38px;
//       font-weight: 700;
//       letter-spacing: 8px;
//       color: #a5b4fc;
//       margin: 12px 0;
//     }
//     .footer {
//       text-align: center;
//       padding: 25px;
//       font-size: 13px;
//       color: #666;
//       border-top: 1px solid #27272a;
//     }
//     .highlight {
//       color: #c4b5fd;
//       font-weight: 600;
//     }
//   </style>
// </head>
// <body>
//   <div class="container">
//     <div class="header">
//       <div class="logo">Raven</div>
//       <p style="opacity: 0.9; font-size: 15px;">Your Second Brain</p>
//     </div>
    
//     <div class="content">
//       <h2 style="margin-bottom: 8px;">Hello {username} 👋</h2>
//       <p>Welcome to <span class="highlight">Raven</span> — where nothing you save is ever lost.</p>
//       <p>Please verify your email using the OTP below:</p>

//       <div class="otp-box">
//         <p style="margin-bottom: 8px; color: #a1a1aa; font-size: 14px;">Your Verification Code</p>
//         <div class="otp-code">{otp}</div>
//         <p style="font-size: 13px; color: #71717a;">This code expires in 10 minutes</p>
//       </div>

//       <p>If you didn’t request this, you can safely ignore this email.</p>
//     </div>
    
//     <div class="footer">
//       © 2026 Raven • Made with ❤️ for curious minds
//     </div>
//   </div>
// </body>
// </html>
// `;

// export const WELCOME_EMAIL_TEMPLATE = `
// <!DOCTYPE html>
// <html>
// <head>
//   <meta charset="UTF-8">
//   <style>
//     body { font-family: 'Segoe UI', system-ui, sans-serif; background: #0a0a0a; color: #e5e5e5; margin: 0; padding: 0; }
//     .container {
//       max-width: 600px;
//       margin: 40px auto;
//       background: #121212;
//       border-radius: 16px;
//       overflow: hidden;
//       box-shadow: 0 20px 40px rgba(0,0,0,0.6);
//     }
//     .header {
//       background: linear-gradient(135deg, #4f46e5, #7c3aed);
//       padding: 50px 30px;
//       text-align: center;
//       color: white;
//     }
//     .logo { font-size: 36px; font-weight: 800; letter-spacing: -1.5px; }
//     .content {
//       padding: 40px 30px;
//       text-align: center;
//       line-height: 1.8;
//     }
//     .button {
//       display: inline-block;
//       background: #a5b4fc;
//       color: #1e1b4b;
//       padding: 14px 32px;
//       border-radius: 8px;
//       text-decoration: none;
//       font-weight: 600;
//       margin: 20px 0;
//       box-shadow: 0 4px 15px rgba(165, 180, 252, 0.3);
//     }
//     .footer {
//       text-align: center;
//       padding: 25px;
//       font-size: 13px;
//       color: #666;
//       border-top: 1px solid #27272a;
//     }
//   </style>
// </head>
// <body>
//   <div class="container">
//     <div class="header">
//       <div class="logo">Raven</div>
//     </div>
    
//     <div class="content">
//       <h2>Welcome to Raven, {username} 🎉</h2>
//       <p>Your email has been successfully verified.</p>
//       <p>You're now part of a smarter way to save and rediscover knowledge.</p>
      
//       <a href="{frontendUrl}" class="button">Enter Your Raven Dashboard</a>
      
//       <p style="margin-top: 30px; font-size: 15px;">
//         <strong>Raven remembers everything.</strong><br>
//         Start saving links, articles, videos, PDFs — and watch magic happen.
//       </p>
//     </div>
    
//     <div class="footer">
//       © 2026 Raven • Your personal knowledge vault
//     </div>
//   </div>
// </body>
// </html>
// `;

// export const PASSWORD_RESET_REQUEST_TEMPLATE = `
// <!DOCTYPE html>
// <html>
// <head>
//   <meta charset="UTF-8">
//   <style>
//     body { font-family: 'Segoe UI', system-ui, sans-serif; background: #0a0a0a; color: #e5e5e5; }
//     .container {
//       max-width: 600px;
//       margin: 40px auto;
//       background: #121212;
//       border-radius: 16px;
//       overflow: hidden;
//     }
//     .header {
//       background: linear-gradient(135deg, #ef4444, #f87171);
//       padding: 40px;
//       text-align: center;
//       color: white;
//     }
//     .content {
//       padding: 40px 30px;
//       text-align: center;
//     }
//     .button {
//       background: #f87171;
//       color: white;
//       padding: 14px 32px;
//       border-radius: 8px;
//       text-decoration: none;
//       font-weight: 600;
//       display: inline-block;
//       margin: 20px 0;
//     }
//     .footer {
//       text-align: center;
//       padding: 20px;
//       font-size: 13px;
//       color: #666;
//     }
//   </style>
// </head>
// <body>
//   <div class="container">
//     <div class="header">
//       <h1>🔐 Password Reset</h1>
//     </div>
//     <div class="content">
//       <h2>Hello {username}</h2>
//       <p>You requested to reset your password.</p>
//       <a href="{resetUrl}" class="button">Reset Your Password</a>
//       <p style="font-size: 13px; color: #aaa;">This link will expire in 1 hour.</p>
//     </div>
//     <div class="footer">
//       If you didn't request this, please ignore this email.<br>
//       © 2026 Raven
//     </div>
//   </div>
// </body>
// </html>
// `;

// export const PASSWORD_RESET_SUCCESS_TEMPLATE = `
// <!DOCTYPE html>
// <html>
// <head>
//   <meta charset="UTF-8">
//   <style>
//     body { font-family: 'Segoe UI', system-ui, sans-serif; background: #0a0a0a; color: #e5e5e5; }
//     .container {
//       max-width: 600px;
//       margin: 40px auto;
//       background: #121212;
//       border-radius: 16px;
//       overflow: hidden;
//     }
//     .header {
//       background: linear-gradient(135deg, #22c55e, #4ade80);
//       padding: 40px;
//       text-align: center;
//       color: white;
//     }
//     .content {
//       padding: 40px 30px;
//       text-align: center;
//     }
//     .footer {
//       text-align: center;
//       padding: 25px;
//       font-size: 13px;
//       color: #666;
//     }
//   </style>
// </head>
// <body>
//   <div class="container">
//     <div class="header">
//       <h1>✅ Password Reset Successful</h1>
//     </div>
//     <div class="content">
//       <h2>Hello {username}</h2>
//       <p>Your password has been successfully updated.</p>
//       <p>If this wasn't you, please contact support immediately.</p>
//     </div>
//     <div class="footer">
//       © 2026 Raven • Secure by default
//     </div>
//   </div>
// </body>
// </html>
// `;
