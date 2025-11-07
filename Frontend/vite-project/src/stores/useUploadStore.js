import { create } from 'zustand';
import { axiosInstance } from '../lib/axios';
import toast from 'react-hot-toast';

export const useUploadStore = create((set) => ({
  uploads: [],
  currentUpload: null,
  isLoading: false,
  isUploading: false,
  uploadProgress: 0,

  // Fetch all uploads
  fetchUploads: async () => {
    set({ isLoading: true });
    try {
      const response = await axiosInstance.get('/upload');
      set({ uploads: response.data.data });
      return { success: true, data: response.data.data };
    } catch (error) {
      console.error('Error fetching uploads:', error);
      toast.error(error.response?.data?.message || 'Error fetching uploads');
      return { success: false };
    } finally {
      set({ isLoading: false });
    }
  },

  // Fetch upload by ID
  fetchUploadById: async (id) => {
    set({ isLoading: true });
    try {
      const response = await axiosInstance.get(`/upload/${id}`);
      set({ currentUpload: response.data.data });
      return { success: true, data: response.data.data };
    } catch (error) {
      console.error('Error fetching upload:', error);
      toast.error(error.response?.data?.message || 'Error fetching upload');
      return { success: false };
    } finally {
      set({ isLoading: false });
    }
  },

  // Upload invoices
  uploadInvoices: async (files) => {
    if (!files || files.length === 0) {
      toast.error('Please select files to upload');
      return { success: false };
    }

    if (files.length > 100) {
      toast.error('Maximum 100 files can be uploaded at once');
      return { success: false };
    }

    set({ isUploading: true, uploadProgress: 0 });
    
    try {
      const formData = new FormData();
      Array.from(files).forEach((file) => {
        formData.append('files', file);
      });

      const response = await axiosInstance.post('/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const progress = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          set({ uploadProgress: progress });
        },
      });

      toast.success(response.data.message || 'Invoices uploaded successfully');
      
      // Refresh uploads list
      const uploadsResponse = await axiosInstance.get('/upload');
      set({ uploads: uploadsResponse.data.data });
      
      return { success: true, data: response.data.data };
    } catch (error) {
      console.error('Error uploading invoices:', error);
      toast.error(error.response?.data?.message || 'Error uploading invoices');
      return { success: false };
    } finally {
      set({ isUploading: false, uploadProgress: 0 });
    }
  },

  // Export upload
  exportUpload: async (id, options = {}) => {
  try {
    const { rowPerItem = false, filename } = options;

    // Build query params
    const params = new URLSearchParams();
    params.append("rowPerItem", rowPerItem);

    if (filename) params.append("filename", filename);

    const response = await axiosInstance.get(
      `/upload/${id}/export?${params.toString()}`,
      {
        responseType: "blob",
      }
    );

    // extract filename from content-disposition if present
    let downloadName = filename;
    const header = response.headers["content-disposition"];

    if (!downloadName && header) {
      const match = header.match(/filename="?(.+)"?/);
      if (match && match[1]) {
        downloadName = match[1];
      }
    }

    // fallback if still no name
    if (!downloadName) {
      downloadName = `invoices-${new Date().toISOString().slice(0, 10)}.csv`;
    }

    // Create download link
    const blob = new Blob([response.data], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.setAttribute("download", downloadName);
    document.body.appendChild(link);
    link.click();

    link.remove();
    window.URL.revokeObjectURL(url);

    toast.success("Export downloaded successfully");
    return { success: true };
  } catch (error) {
    console.error("Error exporting upload:", error);
    toast.error("Error exporting upload");
    return { success: false };
  }
},


  // Clear current upload
  clearCurrentUpload: () => {
    set({ currentUpload: null });
  },
}));
