import { WorkspaceItem, UserProfile, NotificationItem, AppSettings } from '../types';
import { DEMO_USER, INITIAL_ITEMS, INITIAL_NOTIFICATIONS, INITIAL_SETTINGS } from '../data/sampleData';

const KEYS = {
  USER: 'flowspace_user_v1',
  TOKEN: 'flowspace_auth_token_v1',
  ITEMS: 'flowspace_items_v1',
  NOTIFICATIONS: 'flowspace_notifications_v1',
  SETTINGS: 'flowspace_settings_v1',
};

export const storageService = {
  getUser(): UserProfile | null {
    try {
      const raw = localStorage.getItem(KEYS.USER);
      return raw ? JSON.parse(raw) : DEMO_USER;
    } catch {
      return DEMO_USER;
    }
  },

  setUser(user: UserProfile | null, token?: string) {
    try {
      if (user) {
        localStorage.setItem(KEYS.USER, JSON.stringify(user));
      } else {
        localStorage.removeItem(KEYS.USER);
      }
      if (token) {
        localStorage.setItem(KEYS.TOKEN, token);
      } else if (user === null) {
        localStorage.removeItem(KEYS.TOKEN);
      }
    } catch (err) {
      console.error('Failed to persist user session:', err);
    }
  },

  getToken(): string | null {
    try {
      return localStorage.getItem(KEYS.TOKEN);
    } catch {
      return null;
    }
  },

  getItems(): WorkspaceItem[] {
    try {
      const raw = localStorage.getItem(KEYS.ITEMS);
      if (!raw) {
        localStorage.setItem(KEYS.ITEMS, JSON.stringify(INITIAL_ITEMS));
        return INITIAL_ITEMS;
      }
      return JSON.parse(raw);
    } catch {
      return INITIAL_ITEMS;
    }
  },

  saveItems(items: WorkspaceItem[]) {
    try {
      localStorage.setItem(KEYS.ITEMS, JSON.stringify(items));
      const token = this.getToken();
      fetch('/api/items/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ items }),
      }).catch(() => {
        // Offline / local fallback already handled by localStorage
      });
    } catch (err) {
      console.error('Error saving items:', err);
    }
  },

  getNotifications(): NotificationItem[] {
    try {
      const raw = localStorage.getItem(KEYS.NOTIFICATIONS);
      if (!raw) {
        localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(INITIAL_NOTIFICATIONS));
        return INITIAL_NOTIFICATIONS;
      }
      return JSON.parse(raw);
    } catch {
      return INITIAL_NOTIFICATIONS;
    }
  },

  saveNotifications(notifications: NotificationItem[]) {
    try {
      localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(notifications));
    } catch (err) {
      console.error('Error saving notifications:', err);
    }
  },

  getSettings(): AppSettings {
    try {
      const raw = localStorage.getItem(KEYS.SETTINGS);
      if (!raw) {
        localStorage.setItem(KEYS.SETTINGS, JSON.stringify(INITIAL_SETTINGS));
        return INITIAL_SETTINGS;
      }
      return { ...INITIAL_SETTINGS, ...JSON.parse(raw) };
    } catch {
      return INITIAL_SETTINGS;
    }
  },

  saveSettings(settings: AppSettings) {
    try {
      localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
    } catch (err) {
      console.error('Error saving settings:', err);
    }
  },

  resetToDemo(): {
    items: WorkspaceItem[];
    notifications: NotificationItem[];
    settings: AppSettings;
  } {
    localStorage.setItem(KEYS.ITEMS, JSON.stringify(INITIAL_ITEMS));
    localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(INITIAL_NOTIFICATIONS));
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(INITIAL_SETTINGS));
    return {
      items: INITIAL_ITEMS,
      notifications: INITIAL_NOTIFICATIONS,
      settings: INITIAL_SETTINGS,
    };
  },
};
