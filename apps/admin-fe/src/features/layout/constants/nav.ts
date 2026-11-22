import type { LucideIcon } from 'lucide-react';
import { Building2, ClipboardList, LayoutDashboard, Package, Users } from 'lucide-react';

export interface NavItem {
  to: '/' | '/candidates' | '/companies' | '/specs' | '/builds';
  label: string;
  icon: LucideIcon;
}

export interface NavGroup {
  label: string;
  items: readonly NavItem[];
}

export const NAV_GROUPS: readonly NavGroup[] = [
  {
    label: '개요',
    items: [{ to: '/', label: '대시보드', icon: LayoutDashboard }],
  },
  {
    label: '평가',
    items: [{ to: '/candidates', label: '지원자', icon: Users }],
  },
  {
    label: '과제',
    items: [
      { to: '/companies', label: '회사', icon: Building2 },
      { to: '/specs', label: '명세', icon: ClipboardList },
      { to: '/builds', label: '빌드', icon: Package },
    ],
  },
];
