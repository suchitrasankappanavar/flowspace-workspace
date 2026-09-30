import React, { useState, useEffect, useRef } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import {
  WorkspaceItem,
  UserProfile,
  NotificationItem,
  AppSettings,
  ActiveTab,
} from './types';
import { storageService } from './services/storageService';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { AuthScreen } from './components/AuthScreen';
import { DashboardView } from './components/DashboardView';
import { WorkspaceView } from './components/WorkspaceView';
import { AnalyticsView } from './components/AnalyticsView';
import { ProfileSettingsView } from './components/ProfileSettingsView';
import { ItemModal } from './components/ItemModal';
import { NotificationPanel } from './components/NotificationPanel';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(() => storageService.getUser());
  const [items, setItems] = useState<WorkspaceItem[]>(() => storageService.getItems());
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    storageService.getNotifications()
  );
  const [settings, setSettings] = useState<AppSettings>(() => storageService.getSettings());

  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<WorkspaceItem | null>(null);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Sync dark mode class on root HTML element
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Sync document title when appName changes
  useEffect(() => {
    document.title = `${settings.appName} — Modern Workspace Application`;
  }, [settings.appName]);

  // Global '/' shortcut to jump to search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        setActiveTab('workspace');
        setTimeout(() => {
          searchInputRef.current?.focus();
        }, 50);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const pushNotification = (
    title: string,
    message: string,
    type: NotificationItem['type'] = 'info'
  ) => {
    if (!settings.pushNotifications) return;
    const newNotif: NotificationItem = {
      id: 'notif-' + Date.now(),
      title,
      message,
      type,
      timestamp: 'Just now',
      read: false,
    };
    setNotifications((prev) => {
      const updated = [newNotif, ...prev];
      storageService.saveNotifications(updated);
      return updated;
    });
  };

  // Auth Handlers
  const handleLoginSuccess = (loggedInUser: UserProfile, token?: string) => {
    setUser(loggedInUser);
    storageService.setUser(loggedInUser, token);
    showToast(`Signed in as ${loggedInUser.name}`);
  };

  const handleLogout = () => {
    setUser(null);
    storageService.setUser(null);
  };

  // Item CRUD Handlers
  const handleSaveItem = (
    itemData: Omit<WorkspaceItem, 'id' | 'code' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => {
    const today = new Date().toISOString().split('T')[0];

    if (existingId) {
      const updated = items.map((item) =>
        item.id === existingId ? { ...item, ...itemData, updatedAt: today } : item
      );
      setItems(updated);
      storageService.saveItems(updated);
      pushNotification(
        'Record Updated',
        `"${itemData.title}" was updated (${itemData.status}).`,
        'info'
      );
      showToast('Record updated');
    } else {
      const nextNum = 101 + items.length;
      const prefix = settings.appName
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .toUpperCase()
        .slice(0, 3) || 'FS';

      const newItem: WorkspaceItem = {
        ...itemData,
        id: 'itm-' + Date.now(),
        code: `${prefix}-${nextNum}`,
        createdAt: today,
        updatedAt: today,
      };
      const updated = [newItem, ...items];
      setItems(updated);
      storageService.saveItems(updated);
      pushNotification(
        'New Record Created',
        `Added "${newItem.title}" (${newItem.code}) under ${newItem.category}.`,
        'success'
      );
      showToast(`Created ${newItem.code}`);
    }
    setEditingItem(null);
  };

  const handleQuickAdd = (title: string) => {
    const today = new Date().toISOString().split('T')[0];
    const nextNum = 101 + items.length;
    const newItem: WorkspaceItem = {
      id: 'itm-' + Date.now(),
      code: `FS-${nextNum}`,
      title,
      description: 'Quickly captured from dashboard overview. Click edit to add scope details.',
      category: 'Product',
      status: 'Active',
      priority: 'Medium',
      dueDate: '2026-10-30',
      budget: 2500,
      progress: 0,
      assignee: user?.name || 'Alex Rivera',
      createdAt: today,
      updatedAt: today,
    };
    const updated = [newItem, ...items];
    setItems(updated);
    storageService.saveItems(updated);
    pushNotification('Quick Record Added', `"${newItem.title}" added to your queue.`, 'success');
    showToast(`Added "${newItem.title}"`);
  };

  const handleToggleComplete = (id: string) => {
    const target = items.find((i) => i.id === id);
    if (!target) return;
    const nextCompleted = target.status !== 'Completed';
    const updated = items.map((item) =>
      item.id === id
        ? {
            ...item,
            status: (nextCompleted ? 'Completed' : 'Active') as WorkspaceItem['status'],
            progress: nextCompleted ? 100 : Math.min(item.progress, 80),
            updatedAt: new Date().toISOString().split('T')[0],
          }
        : item
    );
    setItems(updated);
    storageService.saveItems(updated);

    if (nextCompleted) {
      pushNotification(
        'Record Completed',
        `"${target.title}" (${target.code}) marked 100% complete.`,
        'success'
      );
      showToast(`Completed ${target.code}`);
    } else {
      showToast(`Reopened ${target.code}`);
    }
  };

  const handleDuplicateItem = (item: WorkspaceItem) => {
    const today = new Date().toISOString().split('T')[0];
    const nextNum = 101 + items.length;
    const copy: WorkspaceItem = {
      ...item,
      id: 'itm-' + Date.now(),
      code: `FS-${nextNum}`,
      title: `${item.title} (Copy)`,
      createdAt: today,
      updatedAt: today,
    };
    const updated = [copy, ...items];
    setItems(updated);
    storageService.saveItems(updated);
    showToast(`Duplicated as ${copy.code}`);
  };

  const handleDeleteItem = (id: string) => {
    const target = items.find((i) => i.id === id);
    const updated = items.filter((i) => i.id !== id);
    setItems(updated);
    storageService.saveItems(updated);
    if (target) {
      pushNotification(
        'Record Deleted',
        `Removed "${target.title}" (${target.code}) from workspace.`,
        'warning'
      );
      showToast(`Deleted ${target.code}`);
    }
  };

  // Notification Handlers
  const handleMarkAsRead = (id: string) => {
    const updated = notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
    setNotifications(updated);
    storageService.saveNotifications(updated);
  };

  const handleMarkAllAsRead = () => {
    const updated = notifications.map((n) => ({ ...n, read: true }));
    setNotifications(updated);
    storageService.saveNotifications(updated);
    showToast('All notifications marked read');
  };

  const handleDeleteNotification = (id: string) => {
    const updated = notifications.filter((n) => n.id !== id);
    setNotifications(updated);
    storageService.saveNotifications(updated);
  };

  const handleClearNotifications = () => {
    setNotifications([]);
    storageService.saveNotifications([]);
    showToast('Notifications cleared');
  };

  // Settings & Profile Handlers
  const handleUpdateUser = (updatedUser: UserProfile) => {
    setUser(updatedUser);
    storageService.setUser(updatedUser);
    showToast('Profile saved');
  };

  const handleUpdateSettings = (updatedSettings: AppSettings) => {
    setSettings(updatedSettings);
    storageService.saveSettings(updatedSettings);
  };

  const handleResetDemoData = () => {
    const restored = storageService.resetToDemo();
    setItems(restored.items);
    setNotifications(restored.notifications);
    setSettings(restored.settings);
    showToast('Restored initial sample data');
  };

  // Render Auth Screen if signed out
  if (!user) {
    return (
      <AuthScreen
        appName={settings.appName}
        appPurpose={settings.appPurpose}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  const unreadCount = notifications.filter((n) => !n.read).length;
  const completedCount = items.filter((i) => i.status === 'Completed').length;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Top Bar Contract + Mobile Bottom Nav */}
      <Navbar
        appName={settings.appName}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        unreadCount={unreadCount}
        onToggleNotifications={() => setIsNotificationsOpen(true)}
        onOpenNewItem={() => {
          setEditingItem(null);
          setIsItemModalOpen(true);
        }}
      />

      {/* Main Workspace Container */}
      <div className="flex-1 flex">
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          user={user}
          theme={settings.theme}
          onToggleTheme={() =>
            handleUpdateSettings({
              ...settings,
              theme: settings.theme === 'dark' ? 'light' : 'dark',
            })
          }
          onLogout={handleLogout}
          totalItems={items.length}
          completedItems={completedCount}
          onQuickSearch={() => {
            setActiveTab('workspace');
            setTimeout(() => searchInputRef.current?.focus(), 50);
          }}
        />

        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-10 py-6 sm:py-8 max-w-7xl mx-auto w-full">
          {activeTab === 'dashboard' && (
            <DashboardView
              user={user}
              appName={settings.appName}
              appPurpose={settings.appPurpose}
              items={items}
              onNavigate={setActiveTab}
              onOpenNewItem={() => {
                setEditingItem(null);
                setIsItemModalOpen(true);
              }}
              onQuickAdd={handleQuickAdd}
              onEditItem={(item) => {
                setEditingItem(item);
                setIsItemModalOpen(true);
              }}
              onToggleComplete={handleToggleComplete}
              onDeleteItem={handleDeleteItem}
            />
          )}

          {activeTab === 'workspace' && (
            <WorkspaceView
              items={items}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onOpenNewItem={() => {
                setEditingItem(null);
                setIsItemModalOpen(true);
              }}
              onEditItem={(item) => {
                setEditingItem(item);
                setIsItemModalOpen(true);
              }}
              onDeleteItem={handleDeleteItem}
              onDuplicateItem={handleDuplicateItem}
              onToggleComplete={handleToggleComplete}
              searchInputRef={searchInputRef}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsView items={items} appName={settings.appName} />
          )}

          {activeTab === 'settings' && (
            <ProfileSettingsView
              user={user}
              settings={settings}
              items={items}
              onUpdateUser={handleUpdateUser}
              onUpdateSettings={handleUpdateSettings}
              onResetDemoData={handleResetDemoData}
            />
          )}
        </main>
      </div>

      {/* Add / Edit Record Modal */}
      <ItemModal
        isOpen={isItemModalOpen}
        onClose={() => {
          setIsItemModalOpen(false);
          setEditingItem(null);
        }}
        onSave={handleSaveItem}
        editingItem={editingItem}
        defaultAssignee={user.name}
      />

      {/* Slide-over Notification Panel */}
      <NotificationPanel
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        notifications={notifications}
        onMarkAsRead={handleMarkAsRead}
        onMarkAllAsRead={handleMarkAllAsRead}
        onDeleteNotification={handleDeleteNotification}
        onClearAll={handleClearNotifications}
      />

      {/* Non-intrusive Action Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-16 md:bottom-6 right-4 sm:right-6 z-40 flex items-center gap-2.5 px-4 py-2.5 bg-slate-900 dark:bg-slate-800 text-white text-xs font-medium rounded-lg shadow-lg border border-slate-700"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Dismiss notification"
            className="p-0.5 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
