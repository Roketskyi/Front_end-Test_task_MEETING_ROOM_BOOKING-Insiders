import api from './axios';
import { Booking, CreateBookingData, UpdateBookingData } from '@/types';

export const bookingsApi = {
  getAll: async (): Promise<Booking[]> => {
    const response = await api.get('/bookings');
    return response.data;
  },

  getById: async (id: number): Promise<Booking> => {
    const response = await api.get(`/bookings/${id}`);
    return response.data;
  },

  getByRoom: async (roomId: number): Promise<Booking[]> => {
    const response = await api.get(`/bookings/room/${roomId}`);
    return response.data;
  },

  create: async (data: CreateBookingData): Promise<Booking> => {
    const response = await api.post('/bookings', data);
    return response.data;
  },

  update: async (id: number, data: UpdateBookingData): Promise<Booking> => {
    const response = await api.put(`/bookings/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/bookings/${id}`);
  }
};
