import React, { useState, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ChevronDown,
  ChevronRight,
  LayoutDashboard,
  CalendarDays,
  Inbox,
  Compass,
  Plus,
  ArrowLeft,
} from 'lucide-react';
import { useAllOpportunities, useWorkspaceStore } from '../../store/useWorkspaceStore';
import { getUserTimezone, getTimezoneAbbreviation } from '../../utils/dateUtils';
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
  SidebarCollapseIcon,
  TimezoneClockIcon,
} from '../ui/FigmaIcons';

interface SidebarProps {
  onOpenCreateEvent?: () => void;
}

interface SidebarNavItem {
  label: string;
  path: string;
  matchPaths?: string[];
  icon: React.FC<{ className?: string }>;
  exact: boolean;
  badge?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ onOpenCreateEvent }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const allOpportunities = useAllOpportunities();
  const savedWorkspaces = useWorkspaceStore((state) => state.savedWorkspaces);
  const organizerSubmissions = useWorkspaceStore((state) => state.organizerSubmissions);
  const profile = useWorkspaceStore((state) => state.profile);
  const workspacePrefs = useWorkspaceStore((state) => state.workspacePrefs);
  const setRole = useWorkspaceStore((state) => state.setRole);
  const shouldReduceMotion = useReducedMotion();

  const isOrganizerRoute = location.pathname.startsWith('/organizer');

  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('hackworkspace_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  const [pinnedExpanded, setPinnedExpanded] = useState<boolean>(true);

  useEffect(() => {
    try {
      localStorage.setItem('hackworkspace_sidebar_collapsed', String(isCollapsed));
    } catch {
      // Ignore storage errors
    }
  }, [isCollapsed]);

  const pendingSubmissionsCount = organizerSubmissions.filter(
    (s) => s.status === 'pending'
  ).length;

  const workspaceLabel = profile?.workspaceName || "Diya's Space";

  const builderNavItems: SidebarNavItem[] = [
    {
      label: 'Home',
      path: '/discover',
      matchPaths: ['/discover', '/opportunities'],
      icon: NavHomeIcon,
      exact: false,
    },
    {
      label: 'Saved',
      path: '/saved',
      icon: NavSavedIcon,
      exact: true,
    },
    {
      label: 'Templates',
      path: '/templates',
      icon: NavTemplatesIcon,
      exact: true,
    },
    {
      label: 'Reminders',
      path: '/reminders',
      matchPaths: ['/reminders', '/notifications'],
      icon: NavRemindersIcon,
      exact: true,
    },
    {
      label: 'Winners',
      path: '/winners',
      icon: NavWinnersIcon,
      exact: true,
    },
    {
      label: 'Settings',
      path: '/settings',
      icon: NavSettingsIcon,
      exact: true,
    },
  ];

  const organizerNavItems: SidebarNavItem[] = [
    {
      label: 'Overview',
      path: '/organizer',
      icon: LayoutDashboard,
      exact: true,
    },
    {
      label: 'Hosted Events',
      path: '/organizer/events',
      icon: CalendarDays,
      badge: allOpportunities.length,
      exact: true,
    },
    {
      label: 'Submissions',
      path: '/organizer/submissions',
      icon: Inbox,
      badge: pendingSubmissionsCount > 0 ? pendingSubmissionsCount : undefined,
      exact: true,
    },
    {
      label: 'Public Feed',
      path: '/discover',
      icon: Compass,
      exact: true,
    },
  ];

  const primaryNavItems = isOrganizerRoute ? organizerNavItems : builderNavItems;

  const pinnedList = isOrganizerRoute
    ? allOpportunities.slice(0, 6).map((opp) => ({
        id: opp.id,
        to: `/opportunities/${opp.slug}`,
        title: opp.title,
        type: opp.type,
        initial: opp.title.charAt(0).toUpperCase(),
      }))
    : Object.values(savedWorkspaces)
        .map((ws) => {
          const opp = allOpportunities.find((o) => o.id === ws.opportunityId);
          return {
            id: ws.opportunityId,
            to: `/workspaces/${ws.opportunityId}`,
            title: opp?.title || ws.opportunityId,
            type: opp?.type || 'hackathon',
            initial: (opp?.title || ws.opportunityId).charAt(0).toUpperCase(),
            savedAt: ws.savedAt,
          };
        })
        .sort((a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime())
        .slice(0, 6);

  const tzAbbr = getTimezoneAbbreviation();
  const tzName = profile?.timezone || getUserTimezone();
  const showPinned = workspacePrefs?.showPinned ?? true;

  const isNavItemActive = (item: SidebarNavItem) => {
    if (item.matchPaths) {
      return item.matchPaths.some((p) =>
        item.exact ? location.pathname === p : location.pathname.startsWith(p)
      );
    }
    return item.exact
      ? location.pathname === item.path
      : location.pathname.startsWith(item.path);
  };

  return (
    <aside
      aria-label="Primary Sidebar Navigation"
      className={`hidden md:flex flex-col flex-shrink-0 min-h-[100dvh] bg-[#FDFDFD] select-none transition-[width] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] z-20 ${
        isCollapsed ? 'w-[80px]' : 'w-[240px]'
      }`}
    >
      {/* 1. Brand Header (64px matching Figma 51:898 & 61:1965) */}
      <div className="h-16 px-3.5 flex items-center justify-between">
        {!isCollapsed ? (
          <div className="flex items-center justify-between w-full gap-2">
            <NavLink
              to={isOrganizerRoute ? '/organizer' : '/discover'}
              onClick={() => {
                if (isOrganizerRoute) setRole('organizer');
              }}
              className="flex items-center gap-2.5 rounded-[8px] py-1 min-w-0 group"
            >
              <div
                aria-hidden="true"
                className="w-6 h-6 rounded-[5px] bg-[#DECAFF] flex items-center justify-center flex-shrink-0 text-[#18181B] font-semibold text-[12px] leading-none"
              >
                H
              </div>
              <span className="font-display text-[13px] font-normal text-[#18181B] truncate">
                {isOrganizerRoute ? 'Organizer Studio' : workspaceLabel}
              </span>
            </NavLink>

            <button
              type="button"
              onClick={() => setIsCollapsed(true)}
              className="w-8 h-8 rounded-[8px] text-[#52525B] hover:text-[#18181B] hover:bg-[#EBEBEB] flex items-center justify-center flex-shrink-0 transition-[background-color,color,transform] duration-150"
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
              aria-expanded={true}
            >
              <SidebarCollapseIcon className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-center w-full">
            <button
              type="button"
              onClick={() => setIsCollapsed(false)}
              className="w-10 h-9 rounded-[6px] text-[#52525B] hover:text-[#18181B] hover:bg-[#EBEBEB] flex items-center justify-center transition-[background-color,color,transform] duration-150"
              title={`Expand sidebar (${workspaceLabel})`}
              aria-label="Expand sidebar"
              aria-expanded={false}
            >
              <SidebarCollapseIcon className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Organizer Mode Return Strip */}
      {isOrganizerRoute && !isCollapsed && (
        <div className="px-2.5 pb-2">
          <button
            type="button"
            onClick={() => {
              setRole('developer');
              navigate('/discover');
            }}
            className="w-full flex items-center gap-2 px-3 py-1.5 rounded-[6px] bg-white/80 text-[12px] font-medium text-[#18181B] hover:bg-white"
          >
            <ArrowLeft aria-hidden="true" className="w-3.5 h-3.5" />
            <span>Back to {workspaceLabel}</span>
          </button>
        </div>
      )}

      {/* 2. Primary Navigation (240px/10px pad, 10px row gap, 29px row height, 8px inner left pad, 12px icon + OGARANYA 12px/17px matching 51:1014) */}
      <nav aria-label="Primary pages" className="px-[10px] py-0 flex flex-col gap-[10px]">
        {primaryNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = isNavItemActive(item);

          if (isCollapsed) {
            return (
              <NavLink
                key={item.path}
                to={item.path}
                title={item.label}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex items-center justify-center w-10 h-8 mx-auto rounded-[6px] transition-[transform,background-color,color] duration-150 ${
                  isActive
                    ? 'bg-[#F2F2F2] text-[#18181B]'
                    : 'text-[#52525B] hover:bg-[#EBEBEB] hover:text-[#18181B]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
              </NavLink>
            );
          }

          return (
            <NavLink
              key={item.path}
              to={item.path}
              aria-current={isActive ? 'page' : undefined}
              className={`group flex items-center justify-between px-2 h-[29px] rounded-[6px] font-display text-[12px] leading-[17px] font-normal transition-[transform,background-color,color] duration-150 ${
                isActive
                  ? 'bg-[#F2F2F2] text-[#18181B]'
                  : 'text-[#52525B] hover:text-[#18181B] hover:bg-[#EBEBEB] active:bg-[#E2E2E6]'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <Icon
                  className={`w-3 h-3 flex-shrink-0 transition-colors duration-150 ${
                    isActive
                      ? 'text-[#18181B]'
                      : 'text-[#52525B] group-hover:text-[#18181B]'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </div>

              {item.badge !== undefined && (
                <span className="px-1.5 py-0.5 rounded-[5px] text-[10px] font-sans font-semibold bg-[#DECAFF] text-[#18181B] tabular-nums">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* 3. Tools Navigation Section (visible header even in 80px Variant3 collapsed mode matching 61:2024!) */}
      <div className="px-[10px] pt-2 pb-[7px] flex flex-col gap-1">
        <div
          className={`pt-2.5 pb-1 font-sans text-[12px] leading-[16px] font-semibold text-[#63636B] ${
            isCollapsed ? 'text-center px-1' : 'px-3'
          }`}
        >
          Tools
        </div>

        {isOrganizerRoute ? (
          <>
            {onOpenCreateEvent && (
              <button
                type="button"
                onClick={onOpenCreateEvent}
                className={
                  isCollapsed
                    ? 'flex items-center justify-center w-10 h-8 mx-auto rounded-[6px] text-[#52525B] hover:text-[#18181B] hover:bg-[#EBEBEB] transition-colors duration-150'
                    : 'flex items-center gap-2.5 px-3 h-9 rounded-[12px] font-display text-[13px] leading-[20px] font-normal text-[#52525B] hover:text-[#18181B] hover:bg-[#EBEBEB] text-start transition-colors duration-150'
                }
                title="Publish Event"
              >
                <Plus aria-hidden="true" className="w-4 h-4" />
                {!isCollapsed && <span className="truncate">Publish Event</span>}
              </button>
            )}
            <NavLink
              to="/calendar"
              className={({ isActive }) =>
                isCollapsed
                  ? `flex items-center justify-center w-10 h-8 mx-auto rounded-[6px] transition-colors duration-150 ${
                      isActive ? 'bg-[#F2F2F2] text-[#18181B]' : 'text-[#52525B] hover:text-[#18181B] hover:bg-[#EBEBEB]'
                    }`
                  : `flex items-center gap-2.5 px-3 h-9 font-display text-[13px] leading-[20px] font-normal transition-colors duration-150 ${
                      isActive
                        ? 'bg-[#F2F2F2] text-[#18181B] rounded-[6px]'
                        : 'text-[#52525B] hover:text-[#18181B] hover:bg-[#EBEBEB] rounded-[12px]'
                    }`
              }
            >
              <ToolCalendarIcon className="w-4 h-4 flex-shrink-0" />
              {!isCollapsed && <span className="truncate">Calendar Sync</span>}
            </NavLink>
          </>
        ) : (
          <>
            <NavLink
              to="/vault"
              aria-current={location.pathname === '/vault' ? 'page' : undefined}
              title="Reusable Vault"
              className={({ isActive }) =>
                isCollapsed
                  ? `flex items-center justify-center w-10 h-8 mx-auto rounded-[6px] transition-colors duration-150 ${
                      isActive
                        ? 'bg-[#F2F2F2] text-[#18181B]'
                        : 'text-[#52525B] hover:text-[#18181B] hover:bg-[#EBEBEB]'
                    }`
                  : `flex items-center gap-2.5 px-3 h-9 font-display text-[13px] leading-[20px] font-normal transition-colors duration-150 ${
                      isActive
                        ? 'bg-[#F2F2F2] text-[#18181B] rounded-[6px]'
                        : 'text-[#52525B] hover:text-[#18181B] hover:bg-[#EBEBEB] active:bg-[#E2E2E6] rounded-[12px]'
                    }`
              }
            >
              <ToolVaultIcon className="w-4 h-4 flex-shrink-0" />
              {!isCollapsed && <span className="truncate">Reusable Vault</span>}
            </NavLink>

            <NavLink
              to="/calendar"
              aria-current={location.pathname === '/calendar' ? 'page' : undefined}
              title="Calendar Sync"
              className={({ isActive }) =>
                isCollapsed
                  ? `flex items-center justify-center w-10 h-8 mx-auto rounded-[6px] transition-colors duration-150 ${
                      isActive
                        ? 'bg-[#F2F2F2] text-[#18181B]'
                        : 'text-[#52525B] hover:text-[#18181B] hover:bg-[#EBEBEB]'
                    }`
                  : `flex items-center gap-2.5 px-3 h-9 font-display text-[13px] leading-[20px] font-normal transition-colors duration-150 ${
                      isActive
                        ? 'bg-[#F2F2F2] text-[#18181B] rounded-[6px]'
                        : 'text-[#52525B] hover:text-[#18181B] hover:bg-[#EBEBEB] active:bg-[#E2E2E6] rounded-[12px]'
                    }`
              }
            >
              <ToolCalendarIcon className="w-4 h-4 flex-shrink-0" />
              {!isCollapsed && <span className="truncate">Calendar Sync</span>}
            </NavLink>
          </>
        )}
      </div>

      {/* 4. Collapsible Pinned Workspaces (OGARANYA 12px/16px label visible in BOTH 240px & 80px collapsed mode matching 61:1965!) */}
      <div className="flex-1 px-[10px] py-2 overflow-y-auto no-scrollbar">
        {showPinned && !isCollapsed ? (
          <div className="flex flex-col gap-1">
            <button
              type="button"
              data-no-press
              onClick={() => setPinnedExpanded(!pinnedExpanded)}
              aria-expanded={pinnedExpanded}
              className="flex items-center justify-between w-full h-[28px] px-3 rounded-[8px] font-display text-[12px] leading-[16px] font-normal text-[#63636B] hover:text-[#18181B] hover:bg-[#EBEBEB] transition-colors duration-150"
            >
              <span>{isOrganizerRoute ? 'Live Listings' : 'Pinned'}</span>
              {pinnedExpanded ? (
                <ChevronDown aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
              ) : (
                <ChevronRight aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
              )}
            </button>

            <AnimatePresence initial={false}>
              {pinnedExpanded && (
                <motion.div
                  initial={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, clipPath: 'inset(0% 0% 100% 0%)' }
                  }
                  animate={
                    shouldReduceMotion
                      ? { opacity: 1, transition: { duration: 0.12 } }
                      : {
                          opacity: 1,
                          clipPath: 'inset(0% 0% 0% 0%)',
                          transition: { duration: 0.18, ease: [0.23, 1, 0.32, 1] },
                        }
                  }
                  exit={
                    shouldReduceMotion
                      ? { opacity: 0, transition: { duration: 0.1 } }
                      : {
                          opacity: 0,
                          clipPath: 'inset(0% 0% 100% 0%)',
                          transition: { duration: 0.13, ease: [0.23, 1, 0.32, 1] },
                        }
                  }
                  className="flex flex-col gap-[2px]"
                >
                  {pinnedList.length > 0 ? (
                    pinnedList.map((pin) => {
                      const isPinActive = location.pathname === pin.to;
                      const badgeStyle =
                        CATEGORY_THEMES[pin.type]?.badgeClasses || 'bg-[#EFE6FF] text-[#3B0764]';
                      return (
                        <NavLink
                          key={pin.id}
                          to={pin.to}
                          title={pin.title}
                          aria-current={isPinActive ? 'page' : undefined}
                          className={`group flex items-center gap-2.5 px-3 h-9 font-display text-[13px] leading-[20px] font-normal transition-colors duration-150 ${
                            isPinActive
                              ? 'bg-[#F2F2F2] text-[#18181B] rounded-[6px]'
                              : 'text-[#52525B] hover:text-[#18181B] hover:bg-[#EBEBEB] active:bg-[#E2E2E6] rounded-[12px]'
                          }`}
                        >
                          <div
                            aria-hidden="true"
                            className={`w-5 h-5 rounded-[6px] ${badgeStyle} font-sans font-bold text-[10px] flex items-center justify-center flex-shrink-0`}
                          >
                            {pin.initial}
                          </div>
                          <span className="truncate">{pin.title}</span>
                        </NavLink>
                      );
                    })
                  ) : (
                    <NavLink
                      to="/discover"
                      className="px-3 py-1 font-display text-[13px] leading-[20px] font-normal text-[#52525B] hover:text-[#18181B] text-center transition-colors"
                    >
                      No pinned hackathons yet
                    </NavLink>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : showPinned ? (
          <div className="flex flex-col items-center gap-1 pt-1">
            <div className="h-[28px] flex items-center justify-center font-display text-[12px] leading-[16px] font-normal text-[#63636B]">
              {isOrganizerRoute ? 'Live' : 'Pinned'}
            </div>
            <div className="flex flex-col items-center gap-[2px]">
              {pinnedList.slice(0, 4).map((pin) => {
                const isPinActive = location.pathname === pin.to;
                const badgeStyle =
                  CATEGORY_THEMES[pin.type]?.badgeClasses || 'bg-[#EFE6FF] text-[#3B0764]';
                return (
                  <NavLink
                    key={pin.id}
                    to={pin.to}
                    title={pin.title}
                    aria-label={pin.title}
                    aria-current={isPinActive ? 'page' : undefined}
                    className={`w-11 h-9 rounded-[12px] flex items-center justify-center transition-colors duration-150 ${
                      isPinActive ? 'bg-[#F2F2F2]' : 'hover:bg-[#EBEBEB]'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-[6px] font-sans font-bold text-[10px] flex items-center justify-center ${
                        badgeStyle
                      }`}
                    >
                      {pin.initial}
                    </span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>

      {/* 5. Footer Utility Timezone Pill (#F2F2F2 matching Figma 51:898 & 61:2070) */}
      <div className="p-3">
        {!isCollapsed ? (
          <NavLink
            to="/settings"
            title={`Timezone: ${tzName} (${tzAbbr})`}
            className="px-3 h-[33px] rounded-[6px] bg-[#F2F2F2] hover:bg-[#EBEBEB] text-[11px] text-[#52525B] flex items-center gap-2 min-w-0 transition-colors duration-150"
          >
            <TimezoneClockIcon className="w-3.5 h-3.5 text-[#63636B] flex-shrink-0" />
            <span className="font-semibold text-[#18181B] flex-shrink-0">{tzAbbr}</span>
            <span aria-hidden="true" className="text-[#63636B]">·</span>
            <span className="truncate text-[#52525B]">{tzName}</span>
          </NavLink>
        ) : (
          <NavLink
            to="/settings"
            title={`Timezone: ${tzName} (${tzAbbr})`}
            aria-label={`Timezone settings: ${tzName} (${tzAbbr})`}
            className="flex items-center justify-center gap-1.5 w-12 h-[33px] mx-auto rounded-[6px] bg-[#F2F2F2] hover:bg-[#EBEBEB] text-[#63636B] transition-colors duration-150"
          >
            <TimezoneClockIcon className="w-3.5 h-3.5 flex-shrink-0" />
            <span aria-hidden="true" className="text-[11px]">·</span>
          </NavLink>
        )}
      </div>
    </aside>
  );
};
