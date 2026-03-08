import { create } from 'zustand';
import api from '../api/client';

export const useWorkspaceStore = create((set, get) => ({
  workspaces: [],
  activeWorkspace: null,
  channels: [],
  activeChannel: null,
  messages: [],
  tasks: [],
  notifications: [],
  searchResults: null,
  loading: false,
  saving: false,
  error: null,

  fetchWorkspaces: async () => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.get('/workspaces');
      set({ workspaces: data.data, loading: false });
      if (data.data.length > 0 && !get().activeWorkspace) {
        get().setActiveWorkspace(data.data[0]);
      }
    } catch (err) {
      set({ loading: false, error: err.response?.data?.error || 'Failed to load workspaces' });
    }
  },

  createWorkspace: async ({ name, description = '' }) => {
    if (!name?.trim()) return false;

    set({ saving: true, error: null });
    try {
      const { data } = await api.post('/workspaces', {
        name: name.trim(),
        description: description.trim(),
      });
      set((state) => ({
        workspaces: [...state.workspaces, data.data],
        saving: false,
      }));
      get().setActiveWorkspace(data.data);
      return true;
    } catch (err) {
      set({ saving: false, error: err.response?.data?.error || 'Failed to create workspace' });
      return false;
    }
  },

  setActiveWorkspace: (workspace) => {
    set({
      activeWorkspace: workspace,
      activeChannel: null,
      channels: [],
      messages: [],
      tasks: [],
      searchResults: null,
    });
    get().fetchChannels(workspace._id);
    get().fetchTasks();
  },

  fetchChannels: async (workspaceId) => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.get(`/workspaces/${workspaceId}/channels`);
      set({ channels: data.data, loading: false });
      if (data.data.length > 0) {
        get().setActiveChannel(data.data[0]);
      } else {
        set({ activeChannel: null, messages: [] });
      }
    } catch (err) {
      set({ loading: false, error: err.response?.data?.error || 'Failed to load channels' });
    }
  },

  createChannel: async (name) => {
    const { activeWorkspace } = get();
    if (!activeWorkspace || !name?.trim()) return false;

    set({ saving: true, error: null });
    try {
      await api.post(`/workspaces/${activeWorkspace._id}/channels`, { name: name.trim() });
      await get().fetchChannels(activeWorkspace._id);
      set({ saving: false });
      return true;
    } catch (err) {
      set({ saving: false, error: err.response?.data?.error || 'Failed to create channel' });
      return false;
    }
  },

  setActiveChannel: (channel) => {
    set({ activeChannel: channel, messages: [] });
    get().fetchMessages(channel._id);
  },

  fetchMessages: async (channelId) => {
    try {
      const { data } = await api.get(`/channels/${channelId}/messages?limit=100`);
      set({ messages: data.data.reverse() });
    } catch (err) {
      set({ error: err.response?.data?.error || 'Failed to fetch messages' });
    }
  },

  addMessage: (message) => {
    set((state) => {
      const exists = state.messages.some((entry) => entry._id === message._id);
      return exists ? state : { messages: [...state.messages, message] };
    });
  },

  sendMessage: async ({ content, files = [] }) => {
    const { activeWorkspace, activeChannel } = get();
    if (!activeWorkspace || !activeChannel) return false;

    try {
      if (files.length > 0) {
        const formData = new FormData();
        formData.append('content', content);
        formData.append('workspaceId', activeWorkspace._id);
        files.forEach((file) => formData.append('files', file));
        await api.post(`/channels/${activeChannel._id}/messages`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        await api.post(`/channels/${activeChannel._id}/messages`, {
          content,
          workspaceId: activeWorkspace._id,
        });
      }
      return true;
    } catch (err) {
      set({ error: err.response?.data?.error || 'Failed to send message' });
      return false;
    }
  },

  fetchTasks: async () => {
    const { activeWorkspace } = get();
    if (!activeWorkspace) return;
    try {
      const { data } = await api.get(`/workspaces/${activeWorkspace._id}/tasks`);
      set({ tasks: data.data });
    } catch (err) {
      set({ error: err.response?.data?.error || 'Failed to fetch tasks' });
    }
  },

  createTask: async ({ title, description = '', status = 'todo' }) => {
    const { activeWorkspace } = get();
    if (!activeWorkspace || !title?.trim()) return false;

    set({ saving: true, error: null });
    try {
      await api.post(`/workspaces/${activeWorkspace._id}/tasks`, {
        title: title.trim(),
        description: description.trim(),
        status,
      });
      await get().fetchTasks();
      set({ saving: false });
      return true;
    } catch (err) {
      set({ saving: false, error: err.response?.data?.error || 'Failed to create task' });
      return false;
    }
  },

  updateTaskStatus: async (taskId, status) => {
    try {
      await api.put(`/tasks/${taskId}`, { status });
      await get().fetchTasks();
    } catch (err) {
      set({ error: err.response?.data?.error || 'Failed to update task' });
    }
  },

  fetchNotifications: async () => {
    try {
      const { data } = await api.get('/notifications');
      set({ notifications: data.data });
    } catch (err) {
      set({ error: err.response?.data?.error || 'Failed to load notifications' });
    }
  },

  markNotificationRead: async (notificationId) => {
    try {
      await api.put(`/notifications/${notificationId}/read`);
      set((state) => ({
        notifications: state.notifications.map((note) =>
          note._id === notificationId ? { ...note, read: true } : note
        ),
      }));
    } catch (err) {
      set({ error: err.response?.data?.error || 'Failed to update notification' });
    }
  },

  searchWorkspace: async (query) => {
    const { activeWorkspace } = get();
    if (!activeWorkspace || !query?.trim()) {
      set({ searchResults: null });
      return;
    }

    try {
      const { data } = await api.get('/search', {
        params: {
          q: query.trim(),
          workspaceId: activeWorkspace._id,
          type: 'all',
        },
      });
      set({ searchResults: data.data });
    } catch (err) {
      set({ error: err.response?.data?.error || 'Search failed' });
    }
  },

  clearSearch: () => set({ searchResults: null }),
  clearError: () => set({ error: null }),
}));
