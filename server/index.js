require('dotenv').config()
const express = require('express')
const cors = require('cors')
const nodemailer = require('nodemailer')

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }))
app.use(express.json())

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS },
})

const baseStyle = `font-family:Poppins,Arial,sans-serif;max-width:600px;margin:0 auto;padding:32px;background:#f9fafb;border-radius:12px`
const cardStyle = `background:white;padding:32px;border-radius:8px;border:1px solid #e5e7eb`

function getTemplate(action, data) {
  const { customerName='Customer', accountNumber='', bankName='Sri Bank', reason='' } = data
  const footer = `<hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0 16px"/><p style="margin:0;font-size:12px;color:#9ca3af">Automated message from ${bankName}. Do not reply.</p>`
  const reasonBox = reason ? `<div style="background:#f3f4f6;border-radius:8px;padding:16px;margin:16px 0"><p style="margin:0;font-size:12px;color:#6b7280">Note from bank</p><p style="margin:4px 0 0;color:#374151">${reason}</p></div>` : ''

  const templates = {
    approved: {
      subject: `Account Approved — ${bankName}`,
      html: `<div style="${baseStyle}"><div style="${cardStyle}"><h2 style="margin:0 0 8px;color:#111827">${bankName}</h2><hr style="border:none;border-top:1px solid #e5e7eb;margin:16px 0"/>
        <div style="background:#ecfdf5;border:1px solid #6ee7b7;border-radius:8px;padding:16px;margin-bottom:24px"><p style="margin:0;color:#065f46;font-weight:600">✓ Your account has been approved</p></div>
        <p style="color:#374151">Dear <strong>${customerName}</strong>,</p>
        <p style="color:#374151">Your bank account application has been <strong>approved</strong>. Welcome to ${bankName}!</p>
        <div style="background:#f3f4f6;border-radius:8px;padding:16px;margin:24px 0"><p style="margin:0 0 8px;font-size:12px;color:#6b7280;text-transform:uppercase;letter-spacing:0.05em">Account Number</p><p style="margin:0;font-size:20px;font-weight:700;letter-spacing:0.1em;color:#111827;font-family:monospace">${accountNumber}</p></div>
        <p style="color:#374151">Your initial deposit of ₹1,000 has been credited. You can now log in to manage your account.</p>
        ${footer}</div></div>`,
    },
    hold: {
      subject: `Application On Hold — ${bankName}`,
      html: `<div style="${baseStyle}"><div style="${cardStyle}"><h2 style="margin:0 0 8px;color:#111827">${bankName}</h2><hr style="border:none;border-top:1px solid #e5e7eb;margin:16px 0"/>
        <div style="background:#fffbeb;border:1px solid #fcd34d;border-radius:8px;padding:16px;margin-bottom:24px"><p style="margin:0;color:#92400e;font-weight:600">⚠ Your application is on hold</p></div>
        <p style="color:#374151">Dear <strong>${customerName}</strong>,</p>
        <p style="color:#374151">Your account application is currently <strong>on hold</strong> pending additional review.</p>
        ${reasonBox}<p style="color:#374151">We will contact you within 3-5 business days. Additional documentation may be required.</p>
        ${footer}</div></div>`,
    },
    rejected: {
      subject: `Application Rejected — ${bankName}`,
      html: `<div style="${baseStyle}"><div style="${cardStyle}"><h2 style="margin:0 0 8px;color:#111827">${bankName}</h2><hr style="border:none;border-top:1px solid #e5e7eb;margin:16px 0"/>
        <div style="background:#fef2f2;border:1px solid #fca5a5;border-radius:8px;padding:16px;margin-bottom:24px"><p style="margin:0;color:#991b1b;font-weight:600">✕ Application not approved</p></div>
        <p style="color:#374151">Dear <strong>${customerName}</strong>,</p>
        <p style="color:#374151">We regret to inform you that your account application has been <strong>rejected</strong>.</p>
        ${reasonBox}<p style="color:#374151">To appeal or for more information, please contact our support team.</p>
        ${footer}</div></div>`,
    },
    approved: {
      subject: `Account Approved — ${bankName}`,
      html: `<div style="${baseStyle}"><div style="${cardStyle}"><h2 style="margin:0;color:#111827">${bankName}</h2><hr style="border:none;border-top:1px solid #e5e7eb;margin:16px 0"/>
        <div style="background:#ecfdf5;border:1px solid #6ee7b7;border-radius:8px;padding:16px;margin-bottom:24px"><p style="margin:0;color:#065f46;font-weight:600">✓ Account Approved</p></div>
        <p style="color:#374151">Dear <strong>${customerName}</strong>, your account is now active.</p>
        <div style="background:#f3f4f6;border-radius:8px;padding:16px;margin:16px 0"><p style="font-size:12px;color:#6b7280;margin:0 0 4px">Account Number</p><p style="font-size:18px;font-weight:700;color:#111827;font-family:monospace;margin:0">${accountNumber}</p></div>
        ${footer}</div></div>`,
    },
    loan_approved: {
      subject: `Loan Approved — ${bankName}`,
      html: `<div style="${baseStyle}"><div style="${cardStyle}"><h2 style="margin:0;color:#111827">${bankName}</h2><hr style="border:none;border-top:1px solid #e5e7eb;margin:16px 0"/>
        <div style="background:#ecfdf5;border:1px solid #6ee7b7;border-radius:8px;padding:16px;margin-bottom:24px"><p style="margin:0;color:#065f46;font-weight:600">✓ Loan Approved & Disbursed</p></div>
        <p style="color:#374151">Dear <strong>${customerName}</strong>, your loan has been approved and the amount has been disbursed to your account.</p>
        ${footer}</div></div>`,
    },
    loan_rejected: {
      subject: `Loan Rejected — ${bankName}`,
      html: `<div style="${baseStyle}"><div style="${cardStyle}"><h2 style="margin:0;color:#111827">${bankName}</h2><hr style="border:none;border-top:1px solid #e5e7eb;margin:16px 0"/>
        <div style="background:#fef2f2;border:1px solid #fca5a5;border-radius:8px;padding:16px;margin-bottom:24px"><p style="margin:0;color:#991b1b;font-weight:600">✕ Loan Not Approved</p></div>
        <p style="color:#374151">Dear <strong>${customerName}</strong>, we regret that your loan application was not approved.</p>
        ${reasonBox}${footer}</div></div>`,
    },
    approved: {
      subject: `KYC Approved — ${bankName}`,
      html: `<div style="${baseStyle}"><div style="${cardStyle}"><p style="color:#374151">Dear <strong>${customerName}</strong>, your KYC has been verified successfully.</p>${footer}</div></div>`,
    },
    rejected: {
      subject: `KYC Rejected — ${bankName}`,
      html: `<div style="${baseStyle}"><div style="${cardStyle}"><p style="color:#374151">Dear <strong>${customerName}</strong>, your KYC documents were not approved. ${reason ? 'Reason: ' + reason : ''} Please re-submit.</p>${footer}</div></div>`,
    },
  }

  // Build final templates map cleanly
  const tplMap = {
    approved: {
      subject: `Account Approved — ${bankName}`,
      html: `<div style="${baseStyle}"><div style="${cardStyle}"><h2 style="margin:0 0 16px;color:#111827">${bankName}</h2><div style="background:#ecfdf5;border:1px solid #6ee7b7;border-radius:8px;padding:16px;margin-bottom:16px"><p style="margin:0;color:#065f46;font-weight:600">✓ Your account has been approved</p></div><p style="color:#374151">Dear <strong>${customerName}</strong>, welcome to ${bankName}! Your account number is: <strong>${accountNumber}</strong>. Your initial deposit of ₹1,000 has been credited.</p>${footer}</div></div>`,
    },
    hold: {
      subject: `Application On Hold — ${bankName}`,
      html: `<div style="${baseStyle}"><div style="${cardStyle}"><h2 style="margin:0 0 16px;color:#111827">${bankName}</h2><div style="background:#fffbeb;border:1px solid #fcd34d;border-radius:8px;padding:16px;margin-bottom:16px"><p style="margin:0;color:#92400e;font-weight:600">⚠ Application On Hold</p></div><p style="color:#374151">Dear <strong>${customerName}</strong>, your application requires additional review. ${reason ? 'Note: ' + reason : ''} We will contact you within 3-5 business days.</p>${footer}</div></div>`,
    },
    rejected: {
      subject: `Application Rejected — ${bankName}`,
      html: `<div style="${baseStyle}"><div style="${cardStyle}"><h2 style="margin:0 0 16px;color:#111827">${bankName}</h2><div style="background:#fef2f2;border:1px solid #fca5a5;border-radius:8px;padding:16px;margin-bottom:16px"><p style="margin:0;color:#991b1b;font-weight:600">✕ Application Not Approved</p></div><p style="color:#374151">Dear <strong>${customerName}</strong>, we regret your application was not approved. ${reason ? 'Reason: ' + reason : ''}</p>${footer}</div></div>`,
    },
    loan_approved: {
      subject: `Loan Approved — ${bankName}`,
      html: `<div style="${baseStyle}"><div style="${cardStyle}"><p style="color:#374151">Dear <strong>${customerName}</strong>, your loan has been approved and disbursed.</p>${footer}</div></div>`,
    },
    loan_rejected: {
      subject: `Loan Rejected — ${bankName}`,
      html: `<div style="${baseStyle}"><div style="${cardStyle}"><p style="color:#374151">Dear <strong>${customerName}</strong>, your loan was not approved. ${reason || ''}</p>${footer}</div></div>`,
    },
    kyc_approved: {
      subject: `KYC Verified — ${bankName}`,
      html: `<div style="${baseStyle}"><div style="${cardStyle}"><p style="color:#374151">Dear <strong>${customerName}</strong>, your KYC documents have been verified.</p>${footer}</div></div>`,
    },
    kyc_rejected: {
      subject: `KYC Not Approved — ${bankName}`,
      html: `<div style="${baseStyle}"><div style="${cardStyle}"><p style="color:#374151">Dear <strong>${customerName}</strong>, your KYC submission was not approved. ${reason || ''} Please re-submit.</p>${footer}</div></div>`,
    },
  }
  return tplMap[action] || null
}

app.get('/health', (_, res) => res.json({ status: 'ok' }))

async function sendEmail(req, res) {
  const { action, customerEmail, ...rest } = req.body
  if (!action || !customerEmail) return res.status(400).json({ error: 'action and customerEmail required' })
  const tpl = getTemplate(action, rest)
  if (!tpl) return res.status(400).json({ error: `Unknown action: ${action}` })
  try {
    await transporter.sendMail({ from: process.env.MAIL_FROM, to: customerEmail, subject: tpl.subject, html: tpl.html })
    console.log(`[email] ${action} → ${customerEmail}`)
    res.json({ success: true })
  } catch (err) {
    console.error('[email error]', err.message)
    res.status(500).json({ error: err.message })
  }
}

app.post('/api/email/account-status', sendEmail)
app.post('/api/email/loan-status',    sendEmail)
app.post('/api/email/kyc-status',     sendEmail)

app.listen(PORT, () => console.log(`BMS Email Server → http://localhost:${PORT}`))
