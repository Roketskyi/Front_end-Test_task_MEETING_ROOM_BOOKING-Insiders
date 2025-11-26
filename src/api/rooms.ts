import api from './axios';
import { Room, CreateRoomData, AddUserToRoomData } from '@/types';

export const roomsApi = {
  getAll: async (): Promise<Room[]> => {
    const response = await api.get('/rooms');
    return response.data;
  },

  getById: async (id: number): Promise<Room> => {
    const response = await api.get(`/rooms/${id}`);
    return response.data;
  },

  create: async (data: CreateRoomData): Promise<Room> => {
    const response = await api.post('/rooms', data);
    return response.data;
  },

  update: async (id: number, data: Partial<CreateRoomData>): Promise<Room> => {
    const response = await api.put(`/rooms/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/rooms/${id}`);
  },

  addUser: async (id: number, data: AddUserToRoomData): Promise<void> => {
    await api.post(`/rooms/${id}/users`, data);
  },

  removeUser: async (roomId: number, userId: number): Promise<void> => {
    await api.delete(`/rooms/${roomId}/users/${userId}`);
  },

  updateUserRole: async (roomId: number, userId: number, role: 'admin' | 'user'): Promise<void> => {
    await api.put(`/rooms/${roomId}/users/${userId}`, { role });
  }
};
