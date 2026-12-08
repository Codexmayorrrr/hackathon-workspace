import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Menu, Plus, X } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { CalendarSyncModal } from '../calendar/CalendarSyncModal';
import { ReusableVaultModal } from '../vault/ReusableVaultModal';
import { CreateOpportunityModal } from '../organizer/CreateOpportunityModal';
import { AccessibleModal } from '../ui/AccessibleModal';
import { useAllOpportunities, useWorkspaceStore } from '../../store/useWorkspaceStore';
import { CATEGORY_THEMES } from '../../utils/categoryTheme';
import {
  NavHomeIcon,
  NavSavedIcon,
  NavTemplatesIcon,
  NavRemindersIcon,
  NavWinnersIcon,
  NavSettingsIcon,
  ToolVaultIcon,
  ToolCalendarIcon,
} from '../ui/FigmaIcons';

export const AppShell: React.FC = () => {
  const [calendarModalOpen, setCalendarModalOpen] = useState(false);
  const [vaultModalOpen, setVaultModalOpen] = useState(false);
  const [createEventModalOpen, setCreateEventModalOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const mobileScrollRef = useRef<HTMLDivElement | null>(null);

  const location = useLocation();
  const allOpportunities = useAllOpportunities();
  const savedWorkspaces = useWorkspaceStore((state) => state.savedWorkspaces);
  const profile = useWorkspaceStore((state) => state.profile);

  useEffect(() => {
    if (mobileScrollRef.current) {
      mobileScrollRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const activeSavedCount = Object.values(savedWorkspaces).filter(
    (w) => w.stage === 'saved' || w.stage === 'preparing'
  ).length;

  const isOrganizerRoute = location.pathname.startsWith('/organizer');
  const workspaceLabel = profile?.workspaceName || "Diya's Space";

  useEffect(() => {
    const path = location.pathname;
    let pageTitle = "Diya's Space · HackWorkspace";
    if (path === '/discover') {
      pageTitle = "Discover Opportunities · HackWorkspace";
    } else if (path.startsWith('/discover/')) {
      pageTitle = 'Explore Track · HackWorkspace';
    } else if (path.startsWith('/opportunities/')) {
      const slug = path.replace('/opportunities/', '');
      const opp = allOpportunities.find((o) => o.slug === slug);
      pageTitle = opp ? `${opp.title} · HackWorkspace` : 'Opportunity Details · HackWorkspace';
    } else if (path === '/saved') {
      pageTitle = 'Saved Opportunities · HackWorkspace';
    } else if (path === '/templates') {
      pageTitle = 'Templates · HackWorkspace';
    } else if (path === '/reminders' || path === '/notifications') {
      pageTitle = 'Reminders · HackWorkspace';
    } else if (path === '/winners') {
      pageTitle = 'Winners · HackWorkspace';
    } else if (path === '/settings') {
      pageTitle = 'Settings · HackWorkspace';
    } else if (path === '/vault') {
      pageTitle = 'Reusable Vault · HackWorkspace';
    } else if (path === '/calendar') {
      pageTitle = 'Calendar Sync · HackWorkspace';
    } else if (path.startsWith('/workspaces/')) {
      const id = path.replace('/workspaces/', '');
      const opp = allOpportunities.find((o) => o.id === id);
      pageTitle = opp ? `${opp.title} · Workspace · HackWorkspace` : 'Workspace · HackWorkspace';
    } else if (path.startsWith('/organizer')) {
      pageTitle = 'Organizer Studio · HackWorkspace';
    }
    document.title = pageTitle;
  }, [location.pathname, allOpportunities]);

  const mobileNavLinks = [
    {
      label: 'Home',
      path: '/discover',
      icon: NavHomeIcon,
      exact: false,
    },
    {
      label: 'Saved',
      path: '/saved',
      icon: NavSavedIcon,
      badge: activeSavedCount > 0 ? activeSavedCount : undefined,
      exact: true,
    },
    {
      label: 'Reminders',
      path: '/reminders',
      icon: NavRemindersIcon,
      exact: true,
    },
  ];

  const mobileDrawerLinks = [
    { label: 'Templates', path: '/templates', icon: NavTemplatesIcon },
    { label: 'Winners & Playbooks', path: '/winners', icon: NavWinnersIcon },
    { label: 'Reusable Vault', path: '/vault', icon: ToolVaultIcon },
    { label: 'Calendar Sync', path: '/calendar', icon: ToolCalendarIcon },
    { label: 'Settings', path: '/settings', icon: NavSettingsIcon },
  ];

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to main content
      </a>

      <div
        id="app-shell-root"
        className="max-md:h-[100dvh] max-md:overflow-hidden md:min-h-[100dvh] text-[#18181B] flex flex-col md:flex-row antialiased bg-[#FFFFFF]"
      >
        <Sidebar onOpenCreateEvent={() => setCreateEventModalOpen(true)} />

        <div
          id="mobile-scroll-region"
          ref={mobileScrollRef}
          className="flex-1 flex flex-col min-w-0 min-h-0 max-md:overflow-y-auto max-md:overscroll-y-contain md:min-h-[100dvh] md:overflow-visible bg-[#FFFFFF]"
        >
          {/* Mobile Header (< 768px) — aligned with Figma v2 #FDFDFD navigation chrome */}
          <header className="md:hidden flex items-center justify-between gap-2 min-h-[calc(3.5rem+env(safe-area-inset-top,0px))] pt-[env(safe-area-inset-top)] ps-[max(1rem,env(safe-area-inset-left))] pe-[max(1rem,env(safe-area-inset-right))] bg-[#FDFDFD]/95 backdrop-blur-xl sticky top-0 z-30 border-b border-[#E4E4E7]">
            <NavLink
              to="/discover"
              className="flex items-center gap-2 min-w-0 rounded-[6px] py-1 active:scale-[0.96] transition-transform duration-150"
            >
              <div
                aria-hidden="true"
                className="w-6 h-6 rounded-[4px] bg-[#DECAFF] flex items-center justify-center text-[#18181B] font-bold text-xs flex-shrink-0"
              >
                H
              </div>
              <span className="text-[13px] font-semibold tracking-tight text-[#18181B] truncate">
                {workspaceLabel}
              </span>
            </NavLink>

            <div className="flex items-center gap-1.5 flex-shrink-0">
              {isOrganizerRoute && (
                <button
                  type="button"
                  onClick={() => setCreateEventModalOpen(true)}
                  aria-label="Publish new event"
                  className="w-9 h-9 rounded-[6px] btn-tactile-primary flex items-center justify-center"
                >
                  <Plus aria-hidden="true" className="w-4 h-4" />
                </button>
              )}
              <NavLink
                to="/vault"
                aria-label="Reusable Vault"
                className="w-9 h-9 rounded-[6px] bg-[#F3F3F6] text-[#18181B] flex items-center justify-center hover:bg-[#EBEBEB] transition-colors"
              >
                <ToolVaultIcon className="w-4 h-4" />
              </NavLink>
              <NavLink
                to="/calendar"
                aria-label="Calendar Sync"
                className="w-9 h-9 rounded-[6px] bg-[#F3F3F6] text-[#18181B] flex items-center justify-center hover:bg-[#EBEBEB] transition-colors"
              >
                <ToolCalendarIcon className="w-4 h-4" />
              </NavLink>
            </div>
          </header>

          {/* Main Content Container matched to 1040px Figma canvas (944px content measure at 48px padding) */}
          <main
            id="main"
            tabIndex={-1}
            className="max-md:flex-none md:flex-1 w-full min-w-0 max-w-[1040px] mx-auto px-4 sm:px-8 lg:px-12 py-6 sm:py-10 pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))] md:pb-12 focus-visible:outline-none"
          >
            <Outlet />
          </main>
        </div>

        {/* Soft bottom scroll-edge fade behind floating iOS pill (< 768px) */}
        <div
          aria-hidden="true"
          className="md:hidden fixed bottom-0 inset-x-0 h-[calc(2.5rem+env(safe-area-inset-bottom,0px))] bg-gradient-to-t from-[#FFFFFF] from-35% via-[#FFFFFF]/85 to-transparent pointer-events-none z-30 [transform:translateZ(0)]"
        />

        {/* Mobile Bottom Nav (< 768px) — iOS-styled floating rounded capsule dock */}
        <div className="md:hidden fixed bottom-0 inset-x-0 z-40 pointer-events-none flex justify-center ps-[max(0.875rem,env(safe-area-inset-left))] pe-[max(0.875rem,env(safe-area-inset-right))] pb-[max(0.75rem,env(safe-area-inset-bottom))] [transform:translateZ(0)]">
          <nav
            aria-label="Primary mobile navigation"
            className="ios-tabbar pointer-events-auto w-full max-w-[368px] rounded-full p-1.5 flex items-center gap-1"
          >
            {mobileNavLinks.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.path === '/reminders'
                  ? location.pathname === '/reminders' || location.pathname === '/notifications'
                  : item.exact
                  ? location.pathname === item.path
                  : location.pathname.startsWith(item.path);

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex-1 min-w-0 min-h-[48px] flex flex-col items-center justify-center gap-0.5 py-1 px-1.5 rounded-full transition-[transform,background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] relative active:scale-[0.94] ${
                    isActive
                      ? 'text-[#18181B] bg-[#FFFFFF]'
                      : 'text-[#52525B] hover:text-[#18181B] hover:bg-[#FFFFFF]/60 active:bg-[#FFFFFF]/80'
                  }`}
                >
                  <div className="relative">
                    <Icon
                      className={`w-[18px] h-[18px] ${
                        isActive ? 'text-[#18181B]' : 'text-[#52525B]'
                      }`}
                    />
                    {item.badge !== undefined && (
                      <span
                        className={`absolute -top-1.5 -end-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#DECAFF] border-[1.5px] ${
                          isActive ? 'border-[#FFFFFF]' : 'border-[#F3F3F6]'
                        } text-[#18181B] text-[10px] font-bold flex items-center justify-center tabular-nums leading-none`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span
                    className={`font-sans text-[10.5px] leading-[13px] tracking-[-0.01em] truncate max-w-full ${
                      isActive ? 'font-semibold' : 'font-medium'
                    }`}
                  >
                    {item.label}
                  </span>
                </NavLink>
              );
            })}

            {(() => {
              const isMoreActive =
                mobileMoreOpen ||
                ['/templates', '/winners', '/vault', '/calendar', '/settings'].includes(
                  location.pathname
                ) ||
                location.pathname.startsWith('/organizer');
              return (
                <button
                  type="button"
                  onClick={() => setMobileMoreOpen(true)}
                  aria-label="Open full workspace menu"
                  aria-expanded={mobileMoreOpen}
                  className={`flex-1 min-w-0 min-h-[48px] flex flex-col items-center justify-center gap-0.5 py-1 px-1.5 rounded-full transition-[transform,background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.94] ${
                    isMoreActive
                      ? 'text-[#18181B] bg-[#FFFFFF]'
                      : 'text-[#52525B] hover:text-[#18181B] hover:bg-[#FFFFFF]/60 active:bg-[#FFFFFF]/80'
                  }`}
                >
                  <Menu
                    aria-hidden="true"
                    className={`w-[18px] h-[18px] ${
                      isMoreActive ? 'text-[#18181B]' : 'text-[#52525B]'
                    }`}
                  />
                  <span
                    className={`font-sans text-[10.5px] leading-[13px] tracking-[-0.01em] ${
                      isMoreActive ? 'font-semibold' : 'font-medium'
                    }`}
                  >
                    More
                  </span>
                </button>
              );
            })()}
          </nav>
        </div>
      </div>

      {/* Mobile Full Navigation Drawer — mirrors Desktop Sidebar v2 hierarchy */}
      <AccessibleModal
        isOpen={mobileMoreOpen}
        onClose={() => setMobileMoreOpen(false)}
        title="Workspace Menu"
        size="sm"
      >
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            {mobileDrawerLinks.map((entry) => {
              const Icon = entry.icon;
              const active = location.pathname === entry.path;
              return (
                <NavLink
                  key={entry.path}
                  to={entry.path}
                  onClick={() => setMobileMoreOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-[6px] font-display text-[13px] transition-colors ${
                    active
                      ? 'bg-[#F2F2F2] text-[#18181B]'
                      : 'text-[#52525B] hover:text-[#18181B] hover:bg-[#EBEBEB]'
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span>{entry.label}</span>
                </NavLink>
              );
            })}
          </div>

          {Object.keys(savedWorkspaces).length > 0 && (
            <div className="pt-2 border-t border-[#E8E8ED] space-y-1">
              <div className="px-3 py-1 text-[12px] font-semibold text-[#63636B]">
                Pinned
              </div>
              {allOpportunities
                .filter((o) => savedWorkspaces[o.id])
                .slice(0, 4)
                .map((pin) => {
                  const targetPath = `/workspaces/${pin.id}`;
                  const isPinActive = location.pathname === targetPath;
                  const badgeStyle =
                    CATEGORY_THEMES[pin.type]?.badgeClasses || 'bg-[#EFE6FF] text-[#3B0764]';
                  return (
                    <NavLink
                      key={pin.id}
                      to={targetPath}
                      onClick={() => setMobileMoreOpen(false)}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-[6px] font-display text-[13px] transition-colors ${
                        isPinActive
                          ? 'bg-[#F2F2F2] text-[#18181B]'
                          : 'text-[#52525B] hover:text-[#18181B] hover:bg-[#EBEBEB]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`w-5 h-5 rounded-[6px] ${badgeStyle} font-sans font-bold text-[10px] flex items-center justify-center flex-shrink-0`}
                      >
                        {pin.title.trim().charAt(0).toUpperCase()}
                      </span>
                      <span className="truncate">{pin.title}</span>
                    </NavLink>
                  );
                })}
            </div>
          )}

          <div className="pt-2 border-t border-[#E8E8ED]">
            <NavLink
              to="/organizer"
              onClick={() => setMobileMoreOpen(false)}
              className="flex items-center justify-between px-3 py-2.5 rounded-[6px] bg-[#F3F3F6] hover:bg-[#EBEBEB] text-[13px] font-medium text-[#18181B] transition-colors"
            >
              <span>Switch to Organizer Studio</span>
              <X aria-hidden="true" className="hidden" />
            </NavLink>
          </div>
        </div>
      </AccessibleModal>

      <CalendarSyncModal
        isOpen={calendarModalOpen}
        onClose={() => setCalendarModalOpen(false)}
      />

      <ReusableVaultModal
        isOpen={vaultModalOpen}
        onClose={() => setVaultModalOpen(false)}
      />

      <CreateOpportunityModal
        isOpen={createEventModalOpen}
        onClose={() => setCreateEventModalOpen(false)}
      />
    </>
  );
};
