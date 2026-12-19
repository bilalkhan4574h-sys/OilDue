import { Language, NavTab, ServiceCategory, ServiceStatus } from './types';

export const navLabels: Record<NavTab, Record<Language, string>> = {
  dashboard: { en: 'Dashboard', ur: 'ڈیش بورڈ', ru: 'Dashboard' },
  customers: { en: 'Customers', ur: 'کسٹمرز', ru: 'Customers' },
  vehicles: { en: 'Vehicles', ur: 'گاڑیاں', ru: 'Gaariyan' },
  services: { en: 'Services', ur: 'سروسز', ru: 'Services' },
  reminders: { en: 'Reminders', ur: 'یاددہانیاں', ru: 'Reminders' },
  campaigns: { en: 'Campaigns', ur: 'مہمات', ru: 'Campaigns' },
  invoices: { en: 'Invoices', ur: 'انوائسز', ru: 'Invoices' },
  reports: { en: 'Reports', ur: 'رپورٹس', ru: 'Reports' },
  staff: { en: 'Staff', ur: 'عملہ', ru: 'Staff' },
  settings: { en: 'Settings', ur: 'ترتیبات', ru: 'Settings' },
};

export const statusLabels: Record<ServiceStatus, Record<Language, string>> = {
  done: { en: 'Done', ur: 'مکمل', ru: 'Mukammal' },
  due_soon: { en: 'Due Soon', ur: 'جلد واجب', ru: 'Jald Due' },
  overdue: { en: 'Overdue', ur: 'تاخیر شدہ', ru: 'Overdue' },
};

export const categoryLabels: Record<ServiceCategory, Record<Language, string>> = {
  'Oil Change': { en: 'Oil Change', ur: 'آئل چینج', ru: 'Oil Change' },
  'Engine Tuning': { en: 'Engine Tuning', ur: 'انجن ٹیوننگ', ru: 'Engine Tuning' },
  Detailing: { en: 'Detailing', ur: 'ڈیٹیلنگ', ru: 'Detailing' },
  'Brake Service': { en: 'Brake Service', ur: 'بریک سروس', ru: 'Brake Service' },
  'AC Service': { en: 'AC Service', ur: 'اے سی سروس', ru: 'AC Service' },
  'Wheel Alignment': { en: 'Wheel Alignment', ur: 'وہیل الائنمنٹ', ru: 'Wheel Alignment' },
  'Battery & Electrical': { en: 'Battery & Electrical', ur: 'بیٹری و الیکٹریکل', ru: 'Battery aur Bijli' },
  'Transmission Fluid': { en: 'Transmission Fluid', ur: 'گیئر آئل', ru: 'Gear Oil' },
};

export const uiText = {
  searchPlaceholder: {
    en: 'Search by plate or phone...',
    ur: 'نمبر پلیٹ یا فون سے تلاش کریں...',
    ru: 'Plate ya phone se dhoondein...',
  },
  addService: {
    en: 'Add Service',
    ur: 'نئی سروس',
    ru: 'Nayi Service',
  },
  sendReminder: {
    en: 'Send reminder',
    ur: 'یاددہانی بھیجیں',
    ru: 'Reminder bhejein',
  },
  reminderSent: {
    en: 'Sent again',
    ur: 'دوبارہ بھیجیں',
    ru: 'Dobara bhejein',
  },
  stats: {
    dueThisWeek: { en: 'Due this week', ur: 'اس ہفتے واجب', ru: 'Is hafte due' },
    overdue: { en: 'Overdue', ur: 'تاخیر شدہ', ru: 'Overdue' },
    todaysJobs: { en: "Today's jobs", ur: 'آج کے کام', ru: 'Aaj ke kaam' },
    revenueThisMonth: { en: 'Revenue this month', ur: 'اس ماہ کی آمدنی', ru: 'Is maah ki kamai' },
    vsLastMonth: { en: 'vs last month', ur: 'گزشتہ ماہ کے مقابلے', ru: 'pichle maah se' },
    needFollowUp: { en: 'Need WhatsApp follow-up', ur: 'واٹس ایپ فالو اپ درکار', ru: 'WhatsApp follow-up zaroori' },
    scheduledDays: { en: 'Next 7 days', ur: 'اگلے 7 دن', ru: 'Agle 7 din' },
    inWorkshop: { en: 'Completed / active today', ur: 'آج مکمل اور جاری', ru: 'Aaj mukammal aur jaari' },
  },
  dashboard: {
    heading: { en: 'Workshop Overview', ur: 'ورکشاپ کا جائزہ', ru: 'Workshop ka Jaiza' },
    subheading: {
      en: 'Upcoming service reminders and monthly revenue snapshot',
      ur: 'آنے والی سروس یاددہانیاں اور ماہانہ آمدنی کا خلاصہ',
      ru: 'Aanay wali service reminders aur mahana kamai',
    },
    upcomingTitle: { en: 'Upcoming Due Services', ur: 'آنے والی واجب سروسز', ru: 'Aanay Wali Due Services' },
    upcomingSubtitle: {
      en: 'Customers needing oil change, tuning, or workshop checkups',
      ur: 'جن کسٹمرز کی آئل چینج یا ٹیوننگ قریب یا تاخیر شدہ ہے',
      ru: 'Jin customers ki oil change ya tuning qareeb ya overdue hai',
    },
    revenueChartTitle: { en: 'Monthly Revenue', ur: 'ماہانہ آمدنی', ru: 'Mahana Kamai' },
    revenueChartSubtitle: { en: 'PKR billed across workshop bays', ur: 'ورکشاپ سے کل بل شدہ رقم (روپے)', ru: 'Workshop se total bill (PKR)' },
    recentRemindersTitle: { en: 'Recent Reminders', ur: 'حالیہ یاددہانیاں', ru: 'Haaliya Reminders' },
    viewAll: { en: 'View all', ur: 'سب دیکھیں', ru: 'Sab dekhein' },
    monthly: { en: '6 Months', ur: '6 ماہ', ru: '6 Maah' },
    weekly: { en: '6 Weeks', ur: '6 ہفتے', ru: '6 Haftay' },
  },
  table: {
    customer: { en: 'Customer', ur: 'کسٹمر', ru: 'Customer' },
    car: { en: 'Car', ur: 'گاڑی', ru: 'Gaari' },
    plate: { en: 'Plate', ur: 'پلیٹ', ru: 'Plate' },
    service: { en: 'Service', ur: 'سروس', ru: 'Service' },
    dueDate: { en: 'Due date', ur: 'مقررہ تاریخ', ru: 'Due date' },
    status: { en: 'Status', ur: 'حالت', ru: 'Status' },
    action: { en: 'Action', ur: 'عمل', ru: 'Action' },
    all: { en: 'All', ur: 'سب', ru: 'Sab' },
    amount: { en: 'Amount', ur: 'رقم', ru: 'Raqam' },
    odometer: { en: 'Odometer', ur: 'اوڈومیٹر', ru: 'Meter Reading' },
    phone: { en: 'Phone', ur: 'فون', ru: 'Phone' },
    city: { en: 'Area / City', ur: 'علاقہ / شہر', ru: 'Ilaqa / Shehar' },
    noResults: {
      en: 'No matching services found',
      ur: 'کوئی سروس نہیں ملی',
      ru: 'Koi matching service nahi mili',
    },
  },
  common: {
    save: { en: 'Save', ur: 'محفوظ کریں', ru: 'Save karein' },
    cancel: { en: 'Cancel', ur: 'منسوخ کریں', ru: 'Cancel' },
    close: { en: 'Close', ur: 'بند کریں', ru: 'Band karein' },
    markDone: { en: 'Mark done', ur: 'مکمل کریں', ru: 'Done karein' },
    markPaid: { en: 'Mark paid', ur: 'ادا شدہ کریں', ru: 'Paid karein' },
    print: { en: 'Print', ur: 'پرنٹ کریں', ru: 'Print karein' },
    exportCsv: { en: 'Export CSV', ur: 'CSV ڈاؤن لوڈ', ru: 'CSV Export' },
    filter: { en: 'Filter', ur: 'فلٹر', ru: 'Filter' },
    addCustomer: { en: 'Add Customer', ur: 'نیا کسٹمر', ru: 'Naya Customer' },
    addVehicle: { en: 'Add Vehicle', ur: 'نئی گاڑی', ru: 'Nayi Gaari' },
    newCampaign: { en: 'New Campaign', ur: 'نئی مہم', ru: 'Nayi Campaign' },
    addStaff: { en: 'Add Staff', ur: 'نیا رکن', ru: 'Naya Staff' },
    today: { en: 'Today', ur: 'آج', ru: 'Aaj' },
    daysOverdue: { en: 'days overdue', ur: 'دن تاخیر', ru: 'din overdue' },
    daysLeft: { en: 'days left', ur: 'دن باقی', ru: 'din baqi' },
  },
};

export function interpolateTemplate(
  template: string,
  vars: Record<string, string | number>
): string {
  return template.replace(/\{(\w+)\}/g, (_, key) =>
    vars[key] !== undefined ? String(vars[key]) : `{${key}}`
  );
}
