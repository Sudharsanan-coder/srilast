import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(6,'Min 6 characters'),
})

export const staffRegistrationSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().regex(/^[6-9]\d{9}$/,'Invalid mobile'),
  pan: z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,'Invalid PAN'),
  aadhaarLast4: z.string().regex(/^\d{4}$/,'Enter last 4 digits'),
  dob: z.string().min(1,'Required'),
  address: z.string().min(10,'Enter full address'),
  city: z.string().min(2),
  state: z.string().min(2),
  pincode: z.string().regex(/^\d{6}$/,'Invalid pincode'),
  nomineeName: z.string().min(2,'Required'),
  nomineeRelation: z.string().min(2,'Required'),
  accountType: z.enum(['savings','current']),
  initialDeposit: z.string().refine(v => parseFloat(v)>=1000,'Minimum ₹1,000'),
})

export const sendMoneySchema = z.object({
  fromAccountId: z.string().min(1,'Select account'),
  destinationBankId: z.string().min(1,'Select bank'),
  toAccountNumber: z.string().min(8,'Enter account number'),
  amount: z.string().refine(v => parseFloat(v)>0,'Enter valid amount'),
  mode: z.enum(['internal','imps','neft']),
  remarks: z.string().max(100).optional(),
})

export const loanSchema = z.object({
  accountId: z.string().min(1,'Select account'),
  loanType: z.enum(['personal','home','vehicle','education','gold']),
  amountRupees: z.string().refine(v => parseFloat(v)>=10000,'Minimum ₹10,000'),
  tenureMonths: z.string().refine(v => parseInt(v)>=3,'Minimum 3 months'),
  purpose: z.string().min(10,'Describe purpose'),
})

export const createStaffSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8).regex(/[A-Z]/,'Need uppercase').regex(/[0-9]/,'Need number'),
  role: z.enum(['teller','manager','admin']),
})
