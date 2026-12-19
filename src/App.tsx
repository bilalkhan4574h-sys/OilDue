import { useState } from 'react';
import { Customer, NavTab, ServiceRecord, ServiceStatus, Vehicle } from './types';
import { useOilDueStore } from './store/useOilDueStore';
import { AppShell } from './components/layout/AppShell';
import { DashboardView } from './components/views/DashboardView';
import { CustomersView } from './components/views/CustomersView';
import { VehiclesView } from './components/views/VehiclesView';
import { ServicesView } from './components/views/ServicesView';
import { RemindersView } from './components/views/RemindersView';
import { CampaignsView } from './components/views/CampaignsView';
import { InvoicesView } from './components/views/InvoicesView';
import { ReportsView } from './components/views/ReportsView';
import { StaffView } from './components/views/StaffView';
import { SettingsView } from './components/views/SettingsView';
import { AddServiceModal } from './components/modals/AddServiceModal';
import { SendReminderModal } from './components/modals/SendReminderModal';
import { Toast } from './components/ui/Shared';

export default function App() {
  const store = useOilDueStore();
  const { state } = store;

  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [servicesFilter, setServicesFilter] = useState<ServiceStatus | 'all'>('all');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);

  const [addServiceOpen, setAddServiceOpen] = useState(false);
  const [presetCustomerId, setPresetCustomerId] = useState<string | undefined>(undefined);
  const [presetVehicleId, setPresetVehicleId] = useState<string | undefined>(undefined);

  const [reminderTarget, setReminderTarget] = useState<ServiceRecord | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const openAddService = (customerId?: string, vehicleId?: string) => {
    setPresetCustomerId(customerId);
    setPresetVehicleId(vehicleId);
    setAddServiceOpen(true);
  };

  const handleNavigate = (tab: NavTab, filter?: ServiceStatus | 'all') => {
    if (filter) setServicesFilter(filter);
    setActiveTab(tab);
  };

  const handleJumpToCustomer = (customer: Customer) => {
    setActiveTab('customers');
    setSelectedCustomerId(customer.id);
    setSearchQuery('');
  };

  const handleJumpToVehicle = (vehicle: Vehicle) => {
    setActiveTab('vehicles');
    setSearchQuery(vehicle.plate);
  };

  const handleMarkDone = (serviceId: string) => {
    store.updateServiceStatus(serviceId, 'done');
    setToastMessage('Service marked as done.');
  };

  return (
    <>
      <AppShell
        activeTab={activeTab}
        onSelectTab={(tab) => setActiveTab(tab)}
        state={state}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onLanguageChange={store.setLanguage}
        onOpenAddService={() => openAddService()}
        onJumpToCustomer={handleJumpToCustomer}
        onJumpToVehicle={handleJumpToVehicle}
      >
        {activeTab === 'dashboard' ? (
          <DashboardView
            state={state}
            searchQuery={searchQuery}
            onSendReminder={(srv) => setReminderTarget(srv)}
            onNavigate={handleNavigate}
            onMarkDone={handleMarkDone}
          />
        ) : null}

        {activeTab === 'customers' ? (
          <CustomersView
            state={state}
            searchQuery={searchQuery}
            selectedCustomerId={selectedCustomerId}
            onSelectCustomer={setSelectedCustomerId}
            onAddCustomer={(c) => {
              store.addCustomer(c);
              setToastMessage(`Added customer ${c.name}.`);
            }}
            onOpenAddServiceForCustomer={openAddService}
            onSendReminder={(srv) => setReminderTarget(srv)}
          />
        ) : null}

        {activeTab === 'vehicles' ? (
          <VehiclesView
            state={state}
            searchQuery={searchQuery}
            onAddVehicle={(v) => {
              store.addVehicle(v);
              setToastMessage(`Added vehicle ${v.plate}.`);
            }}
            onLogService={(cid, vid) => openAddService(cid, vid)}
          />
        ) : null}

        {activeTab === 'services' ? (
          <ServicesView
            key={servicesFilter}
            state={state}
            searchQuery={searchQuery}
            initialFilter={servicesFilter}
            onOpenAddService={() => openAddService()}
            onMarkDone={handleMarkDone}
            onSendReminder={(srv) => setReminderTarget(srv)}
          />
        ) : null}

        {activeTab === 'reminders' ? (
          <RemindersView
            state={state}
            onToggleRule={(id) => {
              store.toggleReminderRule(id);
              setToastMessage('Reminder automation rule updated.');
            }}
            onUpdateTemplate={store.updateTemplate}
            onSendReminder={(srv) => setReminderTarget(srv)}
            onBulkToast={(msg) => setToastMessage(msg)}
          />
        ) : null}

        {activeTab === 'campaigns' ? (
          <CampaignsView
            state={state}
            onCreateCampaign={(cmp) => {
              store.createCampaign(cmp);
              setToastMessage(`Campaign "${cmp.title}" sent to ${cmp.recipientsCount} customers.`);
            }}
          />
        ) : null}

        {activeTab === 'invoices' ? (
          <InvoicesView
            state={state}
            searchQuery={searchQuery}
            onMarkPaid={(id, method) => {
              store.markInvoicePaid(id, method);
              setToastMessage(`Invoice marked as paid (${method}).`);
            }}
          />
        ) : null}

        {activeTab === 'reports' ? <ReportsView state={state} /> : null}

        {activeTab === 'staff' ? (
          <StaffView
            state={state}
            onAddStaff={(m) => {
              store.addStaffMember(m);
              setToastMessage(`Added ${m.name} to staff.`);
            }}
            onToggleActive={(id) => {
              store.toggleStaffActive(id);
              setToastMessage('Staff status updated.');
            }}
          />
        ) : null}

        {activeTab === 'settings' ? (
          <SettingsView
            state={state}
            onUpdateSettings={store.updateSettings}
            onLanguageChange={store.setLanguage}
            onResetDemo={() => {
              store.resetDemoData();
              setToastMessage('Sample workshop data restored.');
            }}
            onToast={(msg) => setToastMessage(msg)}
          />
        ) : null}
      </AppShell>

      <AddServiceModal
        open={addServiceOpen}
        onClose={() => setAddServiceOpen(false)}
        state={state}
        presetCustomerId={presetCustomerId}
        presetVehicleId={presetVehicleId}
        onSubmit={(input) => {
          store.addService(input);
          setToastMessage(`Saved ${input.service} job card.`);
        }}
      />

      <SendReminderModal
        service={reminderTarget}
        state={state}
        onClose={() => setReminderTarget(null)}
        onConfirmSend={(payload) => {
          store.sendReminder(payload);
          setToastMessage(
            `Reminder sent via ${payload.channel === 'whatsapp' ? 'WhatsApp' : 'SMS'}.`
          );
        }}
      />

      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
    </>
  );
}
