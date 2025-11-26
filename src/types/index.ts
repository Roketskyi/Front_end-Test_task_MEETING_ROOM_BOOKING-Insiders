export interface User {
  id: number;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface Room {
  id: number;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  users?: RoomUser[];
}

export interface RoomUser {
  id: number;
  name: string;
  email: string;
  room_users?: {
    role: 'admin' | 'user';
  };
  RoomUser?: {
    role: 'admin' | 'user';
  };
}

export interface Booking {
  id: number;
  roomId: number;
  userId: number;
  startTime: string;
  endTime: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  room?: Room;
  user?: User;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface CreateRoomData {
  name: string;
  description: string;
}

export interface CreateBookingData {
  roomId: number;
  startTime: string;
  endTime: string;
  description: string;
}

export interface UpdateBookingData {
  startTime?: string;
  endTime?: string;
  description?: string;
}

export interface AddUserToRoomData {
  email: string;
  role: 'admin' | 'user';
}
