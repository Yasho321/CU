import { create } from 'zustand';
import { axiosInstance } from '../lib/axios';
import toast from 'react-hot-toast';

export const useAuthStore = create((set) => ({
  authUser: null,
  isSigningUp: false,
  isLoggingIn: false,
  isCheckingAuth: true,
  isLoggedOut: false,

  checkAuth: async () => {
    try {
      set({ isCheckingAuth: true });
      const response = await axiosInstance.get('/user/me');
      set({ authUser: response.data.user, isLoggedOut: false });
    } catch (error) {
      console.error('Check auth error:', error);
      set({ authUser: null, isLoggedOut: true });
    } finally {
      set({ isCheckingAuth: false });
    }
  },

  signup: async (data) => {
    set({ isSigningUp: true });
    try {
      const res = await axiosInstance.post('/user/register', data);
      localStorage.setItem('token', res.data.token);
      set({ authUser: res.data.user, isLoggedOut: false });
      toast.success('Account created successfully!');
      return { success: true };
    } catch (error) {
      console.error('Error signing up', error);
      toast.error(error.response?.data?.message || 'Error signing up');
      return { success: false, error: error.response?.data?.message };
    } finally {
      set({ isSigningUp: false });
    }
  },

  login: async (data) => {
    set({ isLoggingIn: true });
    try {
      const res = await axiosInstance.post('/user/login', data);
      localStorage.setItem('token', res.data.token);
      set({ authUser: res.data.user, isLoggedOut: false });
      toast.success(res.data.message || 'Login successful!');
      return { success: true };
    } catch (error) {
      console.error('Error logging in', error);
      toast.error(error.response?.data?.message || 'Error logging in');
      return { success: false, error: error.response?.data?.message };
    } finally {
      set({ isLoggingIn: false });
    }
  },

  logout: async () => {
    try {
      set({ isCheckingAuth: true });
      await axiosInstance.get('/user/logout');
      localStorage.removeItem('token');
      set({ authUser: null, isLoggedOut: true });
      toast.success('Logout successful');
    } catch (error) {
      console.error('Error logging out', error);
      toast.error('Error logging out');
    } finally {
      set({ isCheckingAuth: false });
    }
  },
}));
