# BMS v2 — Banking Management System

A distributed, full-stack banking platform with customer onboarding, KYC, loans, portfolio management, and real-time interbank transfers.

---

## Quick Start

```bash
# 1. Frontend
copy .env.bank-a .env.local
npm install
npm run dev             # http://localhost:5173

# 2. Email Server (optional)
cd server
cp .env.example .env    # fill in Gmail credentials
npm install
npm run dev             # http://localhost:3001
```

---

## Features

### Customer
- Self-registration with document upload
- KYC submission and status tracking
- Multiple accounts (savings/current)
- Money transfer (IMPS/NEFT/Internal)
- Loan application with EMI calculator + repayment schedule
- Portfolio dashboard with charts
- Transaction history and CSV statements
- Real-time notifications

### Staff (Admin/Manager/Teller)
- Application review — Approve / Hold / Reject with email notifications
- KYC document review
- Account management — freeze/unfreeze, transfer limits
- Loan management — approve with custom interest rate
- Transaction monitoring
- Interbank transfer with live progress tracker
- Staff management (admin only)
- Bank settings and directory (admin only)
- Audit logs (append-only)
- Hub sync (admin only)

---

## Firebase Setup

### Required Projects
1. `sri-bank` — private project for Sri Bank
2. `sharedhub-75b02` — shared hub (same for all banks)

### Staff Admin User
In `sri-bank` → Authentication → Add User, then create Firestore document:

**Collection:** `staff` | **Document ID:** exact Firebase Auth UID

```
uid:       {firebase_auth_uid}
name:      Admin User
email:     srimcatwork@gmail.com
role:      admin          ← lowercase required
bankId:    bank_a         ← underscore required
isActive:  true           ← boolean not string
createdAt: (timestamp)
```

### Hub Service User
In `sharedhub-75b02` → Authentication → Add User:
```
Email:    banka@sharedhub.local
Password: BankA@Hub2026!
```

Then in hub Firestore → `hub_users/{uid}`:
```
bankId:  bank_a
email:   banka@sharedhub.local
```

### Firestore Rules
- Deploy `firestore.rules.private` to `sri-bank`
- Deploy `firestore.rules.hub` to `sharedhub-75b02`
- For development, set hub rules to `allow read, write: if true`

---

## User Roles

| Role | Permissions |
|---|---|
| teller | Read customers/accounts, send money, view transactions, notifications |
| manager | + Approve applications, KYC review, loan management, audit logs |
| admin | + Staff management, bank settings, hub sync, transfer limits |
| customer | Self-service portal — accounts, transfers, loans, portfolio |

---

## Login

**Staff Login:** `/login` → select "Staff" tab
**Customer Login:** `/login` → select "Customer" tab
**New Customer Registration:** `/register`

---

## Transfer Flow

1. Staff/Customer fills transfer form
2. Source account debited via `runTransaction()`
3. If interbank: written to hub `interbank_transfers`
4. Destination bank's `onSnapshot` listener fires
5. Destination credits account, updates hub status
6. Source bank listener detects completion
7. Live progress tracker updates in real-time

---

## Email Notifications

Triggered automatically on:
- Application approved / held / rejected
- Loan approved / rejected
- KYC approved / rejected

Requires `server/` to be running with Gmail App Password.

---

## Collections

**Private (sri-bank):** staff, customers, customer_applications, accounts, transactions, loans, loan_schedules, kyc_requests, notifications, audit_logs, banks_master

**Hub (sharedhub-75b02):** interbank_transfers, public_accounts, banks, hub_users

---

## Known Limitations

1. No Cloud Functions — private debit and hub write are not globally atomic
2. Hub listener requires open browser tab
3. Single currency (INR/paise only)
4. No pagination on large collections
