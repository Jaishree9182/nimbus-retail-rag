import type { LucideIcon } from 'lucide-react';
import {
  Bot,
  FileText,
  FolderSync,
  LayoutDashboard,
  Settings,
} from 'lucide-react';

export interface NavItem {
  path: string;
  label: string;
  description: string;
  breadcrumb: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  {
    path: '/',
    label: 'AI Assistant',
    description: 'Ask grounded questions across your Nimbus Retail documents.',
    breadcrumb: 'Workspace / AI Assistant',
    icon: Bot,
  },
  {
    path: '/dashboard',
    label: 'Dashboard',
    description: 'Overview of indexed knowledge, sync activity, and system health.',
    breadcrumb: 'Workspace / Dashboard',
    icon: LayoutDashboard,
  },
  {
    path: '/knowledge-base',
    label: 'Knowledge Base',
    description: 'Browse and inspect documents indexed from Google Drive.',
    breadcrumb: 'Workspace / Knowledge Base',
    icon: FileText,
  },
  {
    path: '/drive-sync',
    label: 'Drive Sync',
    description: 'Synchronize PDF, TXT, and Google Docs into the vector index.',
    breadcrumb: 'Workspace / Drive Sync',
    icon: FolderSync,
  },
  {
    path: '/settings',
    label: 'Settings',
    description: 'Configure API connectivity, model details, and workspace preferences.',
    breadcrumb: 'Workspace / Settings',
    icon: Settings,
  },
];
