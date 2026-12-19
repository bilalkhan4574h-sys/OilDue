import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
  BarChart3,
  BellRing,
  Car,
  FileText,
  LayoutDashboard,
  Megaphone,
  Menu,
  Plus,
  Search,
  Settings,
  UserCog,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { Customer, Language, NavTab, OilDueState, Vehicle } from '../../types';
import { navLabels, uiText } from '../../i18n';
import { Avatar, OilDueLogo, PlateTag } from '../ui/Shared';

const NAV_ITEMS: { id: NavTab; Icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', Icon: LayoutDashboard },
  { id: 'customers', Icon: Users },
  { id: 'vehicles', Icon: Car },
  { id: 'services', Icon: Wrench },
  { id: 'reminders', Icon: BellRing },
  { id: 'campaigns', Icon: Megaphone },
  { id: 'invoices', Icon: FileText },
  { id: 'reports', Icon: BarChart3 },
  { id: 'staff', Icon: UserCog },
  { id: 'settings', Icon: Settings },
];

interface AppShellProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  state: OilDueState;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onLanguageChange: (lang: Language) => void;
  onOpenAddService: () => void;
  onJumpToCustomer: (customer: Customer) => void;
  onJumpToVehicle: (vehicle: Vehicle) => void;
  children: React.ReactNode;
}

export function AppShell({
  activeTab,
  onSelectTab,
  state,
  searchQuery,
  onSearchChange,
  onLanguageChange,
  onOpenAddService,
  onJumpToCustomer,
  onJumpToVehicle,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  const lang = state.language;
  const overdueCount = useMemo(
    () => state.services.filter((s) => s.status === 'overdue').length,
    [state.services]
  );

  const owner = state.staff[0];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { vehicles: [] as Vehicle[], customers: [] as Customer[] };
    const qDigits = q.replace(/\D/g, '');
    const matchedVehicles = state.vehicles
      .filter((v) => {
        const cust = state.customers.find((c) => c.id === v.customerId);
        return (
          v.plate.toLowerCase().includes(q) ||
          `${v.make} ${v.model}`.toLowerCase().includes(q) ||
          (cust && cust.name.toLowerCase().includes(q)) ||
          (qDigits && cust && cust.phone.replace(/\D/g, '').includes(qDigits))
        );
      })
      .slice(0, 4);
    const matchedCustomers = state.customers
      .filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q) ||
          (qDigits && c.phone.replace(/\D/g, '').includes(qDigits))
      )
      .slice(0, 4);
    return { vehicles: matchedVehicles, customers: matchedCustomers };
  }, [searchQuery, state.vehicles, state.customers]);

  const showDropdown =
    searchFocused &&
    searchQuery.trim().length > 0 &&
    (searchResults.vehicles.length > 0 || searchResults.customers.length > 0);

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#14213D] text-white">
      <div className="h-[68px] flex items-center justify-between px-5 shrink-0 border-b border-white/10">
        <button
          type="button"
          onClick={() => {
            onSelectTab('dashboard');
            setMobileMenuOpen(false);
          }}
          className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F28C28] rounded-lg"
        >
          <OilDueLogo light />
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 text-slate-300 hover:text-white rounded-lg"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Main navigation">
        {NAV_ITEMS.map(({ id, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                onSelectTab(id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-[10px] text-sm font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-[#F28C28] text-white shadow-sm'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span className="truncate">{navLabels[id][lang]}</span>
              </span>
              {id === 'reminders' && overdueCount > 0 ? (
                <span
                  className={`text-[11px] font-semibold tabular-nums px-1.5 py-0.5 rounded-md ${
                    isActive ? 'bg-white/25 text-white' : 'bg-[#F28C28]/20 text-[#F7B267]'
                  }`}
                >
                  {overdueCount}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 shrink-0">
        <button
          type="button"
          onClick={() => {
            onSelectTab('settings');
            setMobileMenuOpen(false);
          }}
          className="w-full flex items-center gap-3 rounded-[10px] p-2 hover:bg-white/10 transition-colors text-start"
        >
          <Avatar name={owner?.name || 'Tariq Mehmood'} src={owner?.avatarUrl} size="sm" />
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-white truncate">
              {state.settings.shopName}
            </div>
            <div className="text-[11px] text-slate-400 truncate">
              {owner?.name || 'Tariq Mehmood'} · {state.settings.city}
            </div>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F3F5F9] text-[#14213D]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[248px] shrink-0 sticky top-0 h-screen no-print">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen ? (
        <div
          className="fixed inset-0 z-50 lg:hidden flex no-print"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-[#0E172B]/55 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-[264px] max-w-[82vw] h-full shadow-2xl z-10">
            {SidebarContent}
          </div>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-[68px] bg-white/95 backdrop-blur border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 sm:gap-4 no-print">
          <div className="flex items-center gap-3 flex-1 min-w-0 max-w-xl">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ms-1 rounded-lg text-[#14213D] hover:bg-slate-100 shrink-0"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="relative flex-1 min-w-0" ref={searchBoxRef}>
              <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={uiText.searchPlaceholder[lang]}
                className="w-full h-10 ps-10 pe-8 rounded-[10px] bg-[#F3F5F9] text-sm text-[#14213D] placeholder:text-slate-400 border border-transparent focus:border-[#F28C28] focus:bg-white focus:outline-none transition-colors"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#14213D]"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : null}

              {showDropdown ? (
                <div className="absolute top-[calc(100%+6px)] start-0 end-0 bg-white rounded-[12px] shadow-xl border border-slate-200/80 overflow-hidden z-40">
                  {searchResults.vehicles.length > 0 ? (
                    <div className="p-2">
                      <div className="px-2.5 py-1 text-[11px] font-semibold text-slate-400">
                        {navLabels.vehicles[lang]}
                      </div>
                      {searchResults.vehicles.map((v) => {
                        const ownerCust = state.customers.find((c) => c.id === v.customerId);
                        return (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => {
                              onJumpToVehicle(v);
                              setSearchFocused(false);
                            }}
                            className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg hover:bg-[#F3F5F9] text-start transition-colors"
                          >
                            <div className="min-w-0">
                              <div className="text-sm font-medium text-[#14213D] truncate">
                                {v.make} {v.model}
                              </div>
                              <div className="text-xs text-slate-500 truncate">
                                {ownerCust?.name} · {ownerCust?.phone}
                              </div>
                            </div>
                            <PlateTag plate={v.plate} />
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                  {searchResults.customers.length > 0 ? (
                    <div className="p-2 border-t border-slate-100">
                      <div className="px-2.5 py-1 text-[11px] font-semibold text-slate-400">
                        {navLabels.customers[lang]}
                      </div>
                      {searchResults.customers.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            onJumpToCustomer(c);
                            setSearchFocused(false);
                          }}
                          className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg hover:bg-[#F3F5F9] text-start transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-[#14213D] truncate">{c.name}</div>
                            <div className="text-xs text-slate-500 font-mono tabular-nums">
                              {c.phone}
                            </div>
                          </div>
                          <span className="text-xs text-slate-400 truncate">{c.area}</span>
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {/* Language Switcher: English / Urdu / Roman Urdu */}
            <div
              className="inline-flex items-center bg-[#F3F5F9] p-1 rounded-[10px] border border-slate-200/70"
              role="group"
              aria-label="Language selector"
            >
              {(
                [
                  { code: 'en', label: 'EN' },
                  { code: 'ur', label: 'اردو' },
                  { code: 'ru', label: 'Roman' },
                ] as { code: Language; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onLanguageChange(opt.code)}
                  className={`px-2 sm:px-2.5 py-1 text-xs font-semibold rounded-[7px] transition-colors whitespace-nowrap shrink-0 ${
                    lang === opt.code
                      ? 'bg-white text-[#14213D] shadow-sm'
                      : 'text-slate-500 hover:text-[#14213D]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Primary Add Service Button */}
            <button
              type="button"
              onClick={onOpenAddService}
              className="inline-flex items-center gap-1.5 h-10 px-3.5 sm:px-4 rounded-[10px] bg-[#F28C28] hover:bg-[#DC7A19] text-white text-sm font-semibold shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{uiText.addService[lang]}</span>
            </button>
          </div>
        </header>

        {/* Active View Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
