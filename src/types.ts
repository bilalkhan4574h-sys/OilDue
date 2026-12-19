export type Language = 'en' | 'ur' | 'ru';

export type NavTab =
  | 'dashboard'
  | 'customers'
  | 'vehicles'
  | 'services'
  | 'reminders'
  | 'campaigns'
  | 'invoices'
  | 'reports'
  | 'staff'
  | 'settings';

export type ServiceStatus = 'done' | 'due_soon' | 'overdue';

export type ServiceCategory =
  | 'Oil Change'
  | 'Engine Tuning'
  | 'Detailing'
  | 'Brake Service'
  | 'AC Service'
  | 'Wheel Alignment'
  | 'Battery & Electrical'
  | 'Transmission Fluid';

export type ReminderChannel = 'whatsapp' | 'sms';

export interface Customer {
  id: string;
  name: string;
  phone: string;
  city: string;
  area: string;
  email?: string;
  createdAt: string;
  preferredLanguage: Language;
  notes?: string;
}

export interface Vehicle {
  id: string;
  customerId: string;
  make: string;
  model: string;
  year: number;
  plate: string;
  color: string;
  fuelType: 'Petrol' | 'Hybrid' | 'Diesel' | 'CNG';
  odometerKm: number;
  nextDueKm: number;
  nextDueDate: string; // YYYY-MM-DD
  oilSpec?: string;
}

export interface ServiceRecord {
  id: string;
  jobNo: string;
  customerId: string;
  vehicleId: string;
  service: ServiceCategory;
  oilOrParts?: string;
  serviceDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  odometerKm: number;
  nextDueKm: number;
  costPkr: number;
  laborPkr: number;
  status: ServiceStatus;
  staffId: string;
  reminderSentCount: number;
  lastReminderAt?: string;
  notes?: string;
}

export interface ReminderLog {
  id: string;
  serviceId: string;
  customerId: string;
  vehicleId: string;
  channel: ReminderChannel;
  language: Language;
  message: string;
  sentAt: string; // ISO
  status: 'delivered' | 'read' | 'sent';
}

export interface ReminderRule {
  id: string;
  label: string;
  labelUr: string;
  labelRu: string;
  offsetDays: number; // -3 before, 0 on due day, +7 overdue
  channel: ReminderChannel;
  enabled: boolean;
}

export interface ReminderTemplate {
  id: string;
  type: 'due_soon' | 'overdue' | 'completed';
  name: string;
  body: Record<Language, string>;
}

export interface Campaign {
  id: string;
  title: string;
  channel: ReminderChannel;
  audience: 'all' | 'due_soon' | 'overdue' | 'inactive_90' | 'vip';
  message: string;
  recipientsCount: number;
  sentDate: string;
  status: 'sent' | 'scheduled' | 'draft';
  estimatedCostPkr: number;
  repliesCount: number;
}

export interface InvoiceItem {
  description: string;
  qty: number;
  unitPricePkr: number;
}

export interface Invoice {
  id: string;
  invoiceNo: string;
  serviceId: string;
  customerId: string;
  vehicleId: string;
  issuedDate: string;
  dueDate: string;
  items: InvoiceItem[];
  discountPkr: number;
  taxRatePct: number;
  paymentStatus: 'paid' | 'pending' | 'partial';
  paidAmountPkr: number;
  paymentMethod?: 'Cash' | 'JazzCash' | 'EasyPaisa' | 'Bank Transfer' | 'Card';
}

export interface StaffMember {
  id: string;
  name: string;
  role: 'Owner / Manager' | 'Lead Technician' | 'Service Advisor' | 'Oil & Lube Tech' | 'Detailing Specialist' | 'Cashier';
  phone: string;
  shift: 'Morning (9 AM – 6 PM)' | 'Evening (1 PM – 10 PM)' | 'Full Day (9 AM – 8 PM)';
  salaryPkr: number;
  active: boolean;
  avatarUrl?: string;
  specialty: string;
}

export interface ShopSettings {
  shopName: string;
  city: string;
  address: string;
  phone: string;
  whatsappSender: string;
  smsMask: string;
  ntn: string;
  openingHours: string;
  defaultOilIntervalKm: number;
  defaultOilIntervalMonths: number;
  invoicePrefix: string;
  taxEnabled: boolean;
  taxRatePct: number;
  defaultLanguage: Language;
  autoRemindersEnabled: boolean;
}

export interface OilDueState {
  language: Language;
  customers: Customer[];
  vehicles: Vehicle[];
  services: ServiceRecord[];
  reminderLogs: ReminderLog[];
  reminderRules: ReminderRule[];
  reminderTemplates: ReminderTemplate[];
  campaigns: Campaign[];
  invoices: Invoice[];
  staff: StaffMember[];
  settings: ShopSettings;
}
