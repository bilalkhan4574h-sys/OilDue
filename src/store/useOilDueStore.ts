import { useCallback, useEffect, useState } from 'react';
import {
  Campaign,
  Customer,
  Invoice,
  Language,
  OilDueState,
  ReminderChannel,
  ServiceCategory,
  ServiceStatus,
  ShopSettings,
  StaffMember,
  Vehicle,
} from '../types';
import { createSeedState } from '../data/seed';
import { addDaysISO, getTodayISO } from '../utils/format';

const STORAGE_KEY = 'oildue_workspace_v1';

function loadInitialState(): OilDueState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as OilDueState;
      if (parsed && Array.isArray(parsed.customers) && Array.isArray(parsed.services)) {
        return parsed;
      }
    }
  } catch {
    // ignore corrupted storage
  }
  return createSeedState();
}

export interface AddServiceInput {
  customerId: string;
  vehicleId: string;
  service: ServiceCategory;
  oilOrParts: string;
  serviceDate: string;
  dueDate: string;
  odometerKm: number;
  nextDueKm: number;
  costPkr: number;
  laborPkr: number;
  status: ServiceStatus;
  staffId: string;
  notes?: string;
  createInvoice: boolean;
}

export function useOilDueStore() {
  const [state, setState] = useState<OilDueState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.dir = state.language === 'ur' ? 'rtl' : 'ltr';
    document.documentElement.lang = state.language === 'ur' ? 'ur' : 'en';
  }, [state.language]);

  const setLanguage = useCallback((language: Language) => {
    setState((prev) => ({ ...prev, language }));
  }, []);

  const addCustomer = useCallback((input: Omit<Customer, 'id' | 'createdAt'>): Customer => {
    const newCustomer: Customer = {
      ...input,
      id: `c-${Date.now()}`,
      createdAt: getTodayISO(),
    };
    setState((prev) => ({ ...prev, customers: [newCustomer, ...prev.customers] }));
    return newCustomer;
  }, []);

  const addVehicle = useCallback((input: Omit<Vehicle, 'id'>): Vehicle => {
    const newVehicle: Vehicle = {
      ...input,
      id: `v-${Date.now()}`,
    };
    setState((prev) => ({ ...prev, vehicles: [newVehicle, ...prev.vehicles] }));
    return newVehicle;
  }, []);

  const addService = useCallback((input: AddServiceInput) => {
    const id = `srv-${Date.now()}`;
    const today = getTodayISO();
    setState((prev) => {
      const nextJobNum = 1041 + prev.services.length + 1;
      const newService = {
        id,
        jobNo: `JOB-${nextJobNum}`,
        customerId: input.customerId,
        vehicleId: input.vehicleId,
        service: input.service,
        oilOrParts: input.oilOrParts,
        serviceDate: input.serviceDate || today,
        dueDate: input.dueDate || addDaysISO(today, prev.settings.defaultOilIntervalMonths * 30),
        odometerKm: input.odometerKm,
        nextDueKm: input.nextDueKm,
        costPkr: input.costPkr,
        laborPkr: input.laborPkr,
        status: input.status,
        staffId: input.staffId,
        reminderSentCount: 0,
        notes: input.notes,
      };

      const updatedVehicles = prev.vehicles.map((v) =>
        v.id === input.vehicleId
          ? {
              ...v,
              odometerKm: Math.max(v.odometerKm, input.odometerKm),
              nextDueKm: input.nextDueKm,
              nextDueDate: input.dueDate,
            }
          : v
      );

      let updatedInvoices = prev.invoices;
      if (input.createInvoice) {
        const invNum = 414 + prev.invoices.length;
        const items = [];
        if (input.costPkr > 0) {
          items.push({
            description: `${input.service}${input.oilOrParts ? ` — ${input.oilOrParts}` : ''}`,
            qty: 1,
            unitPricePkr: input.costPkr,
          });
        }
        if (input.laborPkr > 0) {
          items.push({
            description: 'Service Labor & Inspection',
            qty: 1,
            unitPricePkr: input.laborPkr,
          });
        }
        const total = input.costPkr + input.laborPkr;
        const newInvoice: Invoice = {
          id: `inv-${Date.now()}`,
          invoiceNo: `${prev.settings.invoicePrefix}-2026-0${invNum}`,
          serviceId: id,
          customerId: input.customerId,
          vehicleId: input.vehicleId,
          issuedDate: today,
          dueDate: addDaysISO(today, 3),
          items: items.length ? items : [{ description: input.service, qty: 1, unitPricePkr: 0 }],
          discountPkr: 0,
          taxRatePct: prev.settings.taxEnabled ? prev.settings.taxRatePct : 0,
          paymentStatus: input.status === 'done' ? 'paid' : 'pending',
          paidAmountPkr: input.status === 'done' ? total : 0,
          paymentMethod: input.status === 'done' ? 'Cash' : undefined,
        };
        updatedInvoices = [newInvoice, ...prev.invoices];
      }

      return {
        ...prev,
        services: [newService, ...prev.services],
        vehicles: updatedVehicles,
        invoices: updatedInvoices,
      };
    });
  }, []);

  const updateServiceStatus = useCallback((serviceId: string, status: ServiceStatus) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.map((s) =>
        s.id === serviceId
          ? {
              ...s,
              status,
              serviceDate: status === 'done' ? getTodayISO() : s.serviceDate,
            }
          : s
      ),
    }));
  }, []);

  const sendReminder = useCallback(
    (payload: {
      serviceId: string;
      channel: ReminderChannel;
      language: Language;
      message: string;
    }) => {
      const nowIso = new Date().toISOString();
      setState((prev) => {
        const srv = prev.services.find((s) => s.id === payload.serviceId);
        if (!srv) return prev;
        const newLog = {
          id: `rl-${Date.now()}`,
          serviceId: srv.id,
          customerId: srv.customerId,
          vehicleId: srv.vehicleId,
          channel: payload.channel,
          language: payload.language,
          message: payload.message,
          sentAt: nowIso,
          status: 'delivered' as const,
        };
        return {
          ...prev,
          services: prev.services.map((s) =>
            s.id === srv.id
              ? {
                  ...s,
                  reminderSentCount: s.reminderSentCount + 1,
                  lastReminderAt: nowIso,
                }
              : s
          ),
          reminderLogs: [newLog, ...prev.reminderLogs],
        };
      });
    },
    []
  );

  const toggleReminderRule = useCallback((ruleId: string) => {
    setState((prev) => ({
      ...prev,
      reminderRules: prev.reminderRules.map((r) =>
        r.id === ruleId ? { ...r, enabled: !r.enabled } : r
      ),
    }));
  }, []);

  const updateTemplate = useCallback((templateId: string, lang: Language, body: string) => {
    setState((prev) => ({
      ...prev,
      reminderTemplates: prev.reminderTemplates.map((t) =>
        t.id === templateId ? { ...t, body: { ...t.body, [lang]: body } } : t
      ),
    }));
  }, []);

  const createCampaign = useCallback((input: Omit<Campaign, 'id' | 'repliesCount'>) => {
    const newCampaign: Campaign = {
      ...input,
      id: `cmp-${Date.now()}`,
      repliesCount: 0,
    };
    setState((prev) => ({ ...prev, campaigns: [newCampaign, ...prev.campaigns] }));
  }, []);

  const markInvoicePaid = useCallback(
    (invoiceId: string, method: Invoice['paymentMethod'] = 'Cash') => {
      setState((prev) => ({
        ...prev,
        invoices: prev.invoices.map((inv) => {
          if (inv.id !== invoiceId) return inv;
          const subtotal = inv.items.reduce((sum, it) => sum + it.qty * it.unitPricePkr, 0);
          const taxable = Math.max(0, subtotal - inv.discountPkr);
          const total = Math.round(taxable * (1 + inv.taxRatePct / 100));
          return {
            ...inv,
            paymentStatus: 'paid',
            paidAmountPkr: total,
            paymentMethod: method,
          };
        }),
      }));
    },
    []
  );

  const addStaffMember = useCallback((input: Omit<StaffMember, 'id'>) => {
    setState((prev) => ({
      ...prev,
      staff: [...prev.staff, { ...input, id: `st-${Date.now()}` }],
    }));
  }, []);

  const toggleStaffActive = useCallback((staffId: string) => {
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((m) => (m.id === staffId ? { ...m, active: !m.active } : m)),
    }));
  }, []);

  const updateSettings = useCallback((patch: Partial<ShopSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createSeedState();
    setState(fresh);
  }, []);

  return {
    state,
    setLanguage,
    addCustomer,
    addVehicle,
    addService,
    updateServiceStatus,
    sendReminder,
    toggleReminderRule,
    updateTemplate,
    createCampaign,
    markInvoicePaid,
    addStaffMember,
    toggleStaffActive,
    updateSettings,
    resetDemoData,
  };
}
