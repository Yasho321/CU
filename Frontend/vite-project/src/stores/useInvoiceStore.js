import { create } from 'zustand';
import { axiosInstance } from '../lib/axios';
import toast from 'react-hot-toast';

export const useInvoiceStore = create((set, get) => ({
  invoices: [],
  rejectedInvoices: [],
  currentInvoice: null,
  humanReviewInvoices: [],
  isLoading: false,
  isApproving: false,
  isRejecting: false,

  // Fetch all invoices
  fetchInvoices: async () => {
    set({ isLoading: true });
    try {
      const response = await axiosInstance.get('/invoices');
      set({ invoices: response.data.data });
      return { success: true, data: response.data.data };
    } catch (error) {
      console.error('Error fetching invoices:', error);
      toast.error(error.response?.data?.message || 'Error fetching invoices');
      return { success: false };
    } finally {
      set({ isLoading: false });
    }
  },

  // Fetch invoice by ID
  fetchInvoiceById: async (id) => {
    set({ isLoading: true });
    try {
      const response = await axiosInstance.get(`/invoices/${id}`);
      set({ currentInvoice: response.data.data });
      return { success: true, data: response.data.data };
    } catch (error) {
      console.error('Error fetching invoice:', error);
      toast.error(error.response?.data?.message || 'Error fetching invoice');
      return { success: false };
    } finally {
      set({ isLoading: false });
    }
  },

  // Fetch rejected invoices
  fetchRejectedInvoices: async () => {
    set({ isLoading: true });
    try {
      const response = await axiosInstance.get('/invoices/rejected');
      set({ rejectedInvoices: response.data.data });
      return { success: true, data: response.data.data };
    } catch (error) {
      console.error('Error fetching rejected invoices:', error);
      toast.error(error.response?.data?.message || 'Error fetching rejected invoices');
      return { success: false };
    } finally {
      set({ isLoading: false });
    }
  },

  // Fetch human review invoices
  fetchHumanReviewInvoices: async () => {
    set({ isLoading: true });
    try {
      const response = await axiosInstance.get('/invoices/humanreview');
      set({ humanReviewInvoices: response.data.invoice || [] });
      return { success: true, data: response.data.invoice };
    } catch (error) {
      console.error('Error fetching human review invoices:', error);
      toast.error(error.response?.data?.message || 'Error fetching human review invoices');
      return { success: false };
    } finally {
      set({ isLoading: false });
    }
  },

  // Fetch invoices by date range
  fetchInvoicesByDateRange: async (startDate, endDate) => {
    set({ isLoading: true });
    try {
      const response = await axiosInstance.get('/invoices/date-range', {
        data: { startDate, endDate },
      });
      return { 
        success: true, 
        data: response.data.invoices,
        count: response.data.count 
      };
    } catch (error) {
      console.error('Error fetching invoices by date range:', error);
      toast.error(error.response?.data?.message || 'Error fetching invoices');
      return { success: false };
    } finally {
      set({ isLoading: false });
    }
  },

  // Approve invoice
  approveInvoice: async (id) => {
    set({ isApproving: true });
    try {
      const response = await axiosInstance.post(`/invoices/accept/${id}`);
      toast.success(response.data.message || 'Invoice approved successfully');
      
      // Update local state
      const invoices = get().invoices.map((inv) =>
        inv._id === id ? { ...inv, status: 'approved' } : inv
      );
      set({ invoices });
      
      return { success: true, data: response.data.item };
    } catch (error) {
      console.error('Error approving invoice:', error);
      toast.error(error.response?.data?.message || 'Error approving invoice');
      return { success: false };
    } finally {
      set({ isApproving: false });
    }
  },

  // Reject invoice
  rejectInvoice: async (id, rejectionReason) => {
    set({ isRejecting: true });
    try {
      const response = await axiosInstance.post(`/invoices/reject/${id}`, {
        rejectionReason,
      });
      toast.success(response.data.message || 'Invoice rejected successfully');
      
      // Update local state
      const invoices = get().invoices.map((inv) =>
        inv._id === id ? { ...inv, status: 'rejected', rejectionReason } : inv
      );
      set({ invoices });
      
      return { success: true, data: response.data.invoice };
    } catch (error) {
      console.error('Error rejecting invoice:', error);
      toast.error(error.response?.data?.message || 'Error rejecting invoice');
      return { success: false };
    } finally {
      set({ isRejecting: false });
    }
  },

  // Clear current invoice
  clearCurrentInvoice: () => {
    set({ currentInvoice: null });
  },
}));
