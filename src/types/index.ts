export type ItemStatus = 'Active' | 'In Progress' | 'Completed' | 'On Hold';
export type ItemPriority = 'High' | 'Medium' | 'Low';
export type ItemCategory = 'Product' | 'Engineering' | 'Operations' | 'Marketing' | 'Finance' | 'Personal';

export interface WorkspaceItem {
  id: string;
  code: string;
  title: string;
  description: string;
  category: ItemCategory;
  status: ItemStatus;
  priority: ItemPriority;
  dueDate: string;
  budget: number;
  progress: number;
  assignee: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  bio: string;
  avatarInitials: string;
  joinedAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning';
  timestamp: string;
  read: boolean;
}

export interface AppSettings {
  appName: string;
  appPurpose: string;
  theme: 'light' | 'dark';
  emailNotifications: boolean;
  pushNotifications: boolean;
  weeklyDigest: boolean;
  compactDensity: boolean;
}

export type ActiveTab = 'dashboard' | 'workspace' | 'analytics' | 'settings';
