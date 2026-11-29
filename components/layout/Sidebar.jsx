'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import {
  LayoutDashboard, User, BookOpen, Briefcase, FileText,
  FolderOpen, DollarSign, Clock, Calendar, BarChart2,
  Bell, Settings, ChevronLeft, ChevronRight, LogOut,
  Zap, Users, Shield, TrendingUp, PieChart, FileBarChart,
  X, Menu, Award, Target
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getInitials } from '@/lib/utils';

const studentNav = [
  { label: 'Overview', href: '/student/dashboard', icon: LayoutDashboard },
  { label: 'My Profile', href: '/student/profile', icon: User },
  {
    group: 'Learning',
    items: [
      { label: 'Training & Skills', href: '/student/training', icon: BookOpen },
    ],
  },
  {
    group: 'Opportunities',
    items: [
      { label: 'Opportunities', href: '/student/opportunities', icon: Briefcase },
      { label: 'My Bids', href: '/student/bids', icon: FileText },
      { label: 'My Projects', href: '/student/projects', icon: FolderOpen },
    ],
  },
  {
    group: 'Earnings',
    items: [
      { label: 'Earnings', href: '/student/earnings', icon: DollarSign },
      { label: 'Work Hours', href: '/student/hours', icon: Clock },
    ],
  },
  {
    group: 'Academic',
    items: [
      { label: 'Academic Calendar', href: '/student/calendar', icon: Calendar },
      { label: 'Performance', href: '/student/performance', icon: BarChart2 },
    ],
  },
  { label: 'Notifications', href: '/student/notifications', icon: Bell },
  { label: 'Settings', href: '/student/settings', icon: Settings },
];

const adminNav = [
  { label: 'Overview', href: '/admin/dashboard', icon: LayoutDashboard },
  {
    group: 'Students',
    items: [
      { label: 'Students', href: '/admin/students', icon: Users },
      { label: 'Capability Tiers', href: '/admin/capabilities', icon: Award },
    ],
  },
  {
    group: 'Learning',
    items: [
      { label: 'Training Management', href: '/admin/training', icon: BookOpen },
    ],
  },
  {
    group: 'Opportunities',
    items: [
      { label: 'Opportunities', href: '/admin/opportunities', icon: Briefcase },
      { label: 'Bid Desk', href: '/admin/bids', icon: Target },
      { label: 'Project Allocation', href: '/admin/projects', icon: FolderOpen },
    ],
  },
  {
    group: 'Finance',
    items: [
      { label: 'Earnings Verification', href: '/admin/earnings', icon: DollarSign },
      { label: 'Work Hour Monitoring', href: '/admin/work-hours', icon: Clock },
    ],
  },
  {
    group: 'Academics',
    items: [
      { label: 'Academic Safeguards', href: '/admin/safeguards', icon: Shield },
    ],
  },
  {
    group: 'Analytics',
    items: [
      { label: 'Programme Analytics', href: '/admin/analytics', icon: TrendingUp },
      { label: 'Reports', href: '/admin/reports', icon: FileBarChart },
    ],
  },
  { label: 'Notifications', href: '/admin/notifications', icon: Bell },
  { label: 'Settings', href: '/admin/settings', icon: Settings },
];

function NavItem({ item, collapsed, pathname }) {
  const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      className={cn(
        isActive ? 'nav-link-active' : 'nav-link',
        collapsed && 'justify-center px-2'
      )}
      title={collapsed ? item.label : undefined}
    >
      <Icon className="w-4 h-4 flex-shrink-0" />
      {!collapsed && <span className="truncate">{item.label}</span>}
    </Link>
  );
}

export function Sidebar({ user, role }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const nav = role === 'admin' ? adminNav : studentNav;

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={cn(
        'flex items-center gap-3 px-4 py-5 border-b border-border',
        collapsed && 'justify-center px-2'
      )}>
        <div className="w-8 h-8 rounded-lg bg-accent-primary flex items-center justify-center flex-shrink-0">
          <Zap className="w-4 h-4 text-bg-main font-bold" />
        </div>
        {!collapsed && (
          <div>
            <span className="font-heading font-bold text-text-main text-lg">SKILLORA</span>
            <p className="text-xs text-text-secondary -mt-0.5">Learn. Earn. Grow.</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-0.5">
        {nav.map((item, idx) => {
          if (item.group) {
            return (
              <div key={idx} className="mb-1">
                {!collapsed && (
                  <p className="text-xs font-medium text-text-secondary/60 uppercase tracking-widest px-3 py-2 mt-3 first:mt-0">
                    {item.group}
                  </p>
                )}
                {collapsed && <div className="border-t border-border/40 my-2" />}
                {item.items.map((subItem) => (
                  <NavItem
                    key={subItem.href}
                    item={subItem}
                    collapsed={collapsed}
                    pathname={pathname}
                  />
                ))}
              </div>
            );
          }
          return (
            <NavItem
              key={item.href}
              item={item}
              collapsed={collapsed}
              pathname={pathname}
            />
          );
        })}
      </nav>

      {/* User Profile */}
      <div className="border-t border-border p-3">
        <div className={cn(
          'flex items-center gap-3',
          collapsed && 'justify-center'
        )}>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-primary to-accent-secondary flex items-center justify-center text-bg-main text-xs font-bold flex-shrink-0">
            {getInitials(user?.name)}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-text-main text-sm font-medium truncate">{user?.name}</p>
              <p className="text-text-secondary text-xs truncate capitalize">{user?.role}</p>
            </div>
          )}
          {!collapsed && (
            <button
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="text-text-secondary hover:text-danger transition-colors p-1 rounded"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:flex flex-col bg-bg-sidebar border-r border-border h-screen sticky top-0 transition-all duration-300 flex-shrink-0',
          collapsed ? 'w-16' : 'w-60'
        )}
      >
        <SidebarContent />

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-bg-card border border-border flex items-center justify-center text-text-secondary hover:text-accent-primary hover:border-accent-primary/40 transition-all z-10"
        >
          {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
        </button>
      </aside>

      {/* Mobile Sidebar */}
      <div className="lg:hidden">
        <button
          onClick={() => setMobileOpen(true)}
          className="fixed top-4 left-4 z-50 w-9 h-9 bg-bg-card border border-border rounded-lg flex items-center justify-center text-text-secondary hover:text-text-main"
        >
          <Menu className="w-4 h-4" />
        </button>

        {/* Overlay */}
        {mobileOpen && (
          <div
            className="fixed inset-0 bg-black/60 z-40"
            onClick={() => setMobileOpen(false)}
          />
        )}

        {/* Drawer */}
        <aside
          className={cn(
            'fixed left-0 top-0 h-full w-64 bg-bg-sidebar border-r border-border z-50 transition-transform duration-300',
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          <button
            onClick={() => setMobileOpen(false)}
            className="absolute top-4 right-4 text-text-secondary hover:text-text-main"
          >
            <X className="w-4 h-4" />
          </button>
          <SidebarContent />
        </aside>
      </div>
    </>
  );
}
