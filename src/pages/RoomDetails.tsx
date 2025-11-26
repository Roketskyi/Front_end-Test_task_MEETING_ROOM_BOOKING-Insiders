import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Layout } from '@/components/layout/Layout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { roomsApi } from '@/api/rooms';
import { bookingsApi } from '@/api/bookings';
import { Room, Booking } from '@/types';
import { useAuthStore } from '@/store/authStore';
import { format } from 'date-fns';

interface BookingForm {
  startTime: string;
  endTime: string;
  description: string;
}

interface AddUserForm {
  email: string;
  role: 'admin' | 'user';
}

export const RoomDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [room, setRoom] = useState<Room | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isEditBookingModalOpen, setIsEditBookingModalOpen] = useState(false);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);

  const { register: registerBooking, handleSubmit: handleBookingSubmit, reset: resetBooking, formState: { errors: bookingErrors } } = useForm<BookingForm>();
  const { register: registerUser, handleSubmit: handleUserSubmit, reset: resetUser, formState: { errors: userErrors } } = useForm<AddUserForm>();
  const { register: registerEdit, handleSubmit: handleEditSubmit, setValue, formState: { errors: editErrors } } = useForm<{ name: string; description: string }>();
  const { register: registerEditBooking, handleSubmit: handleEditBookingSubmit, setValue: setBookingValue, formState: { errors: editBookingErrors } } = useForm<BookingForm>();

  const fetchData = async () => {
    try {
      const [roomData, bookingsData] = await Promise.all([
        roomsApi.getById(Number(id)),
        bookingsApi.getByRoom(Number(id))
      ]);
      setRoom(roomData);
      setBookings(bookingsData);
      setValue('name', roomData.name);
      setValue('description', roomData.description);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const onBookingSubmit = async (data: BookingForm) => {
    try {
      await bookingsApi.create({
        roomId: Number(id),
        startTime: data.startTime,
        endTime: data.endTime,
        description: data.description
      });
      setIsBookingModalOpen(false);
      resetBooking();
      fetchData();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to create booking');
    }
  };

  const onUserSubmit = async (data: AddUserForm) => {
    try {
      await roomsApi.addUser(Number(id), data);
      setIsUserModalOpen(false);
      resetUser();
      fetchData();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to add user');
    }
  };

  const onEditSubmit = async (data: { name: string; description: string }) => {
    try {
      await roomsApi.update(Number(id), data);
      setIsEditModalOpen(false);
      fetchData();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to update room');
    }
  };

  const handleDelete = async () => {
    if (!confirm('Ви впевнені, що хочете видалити цю кімнату?')) return;

    try {
      await roomsApi.delete(Number(id));
      navigate('/rooms');
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to delete room');
    }
  };

  const handleEditBooking = (booking: Booking) => {
    setEditingBooking(booking);
    setBookingValue('startTime', format(new Date(booking.startTime), "yyyy-MM-dd'T'HH:mm"));
    setBookingValue('endTime', format(new Date(booking.endTime), "yyyy-MM-dd'T'HH:mm"));
    setBookingValue('description', booking.description);
    setIsEditBookingModalOpen(true);
  };

  const onEditBookingSubmit = async (data: BookingForm) => {
    if (!editingBooking) return;
    try {
      await bookingsApi.update(editingBooking.id, data);
      setIsEditBookingModalOpen(false);
      setEditingBooking(null);
      fetchData();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to update booking');
    }
  };

  const handleDeleteBooking = async (bookingId: number) => {
    if (!confirm('Ви впевнені, що хочете видалити це бронювання?')) return;

    try {
      await bookingsApi.delete(bookingId);
      fetchData();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to delete booking');
    }
  };

  const handleRemoveUser = async (userId: number, userName: string) => {
    if (!confirm(`Ви впевнені, що хочете видалити ${userName} з цієї кімнати?`)) return;

    try {
      await roomsApi.removeUser(Number(id), userId);
      fetchData();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to remove user');
    }
  };

  const handleToggleUserRole = async (userId: number, currentRole: string) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';

    try {
      await roomsApi.updateUserRole(Number(id), userId, newRole);
      fetchData();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to update user role');
    }
  };

  const currentUser = room?.users?.find(u => u.id === user?.id);

  const userRole = currentUser?.room_users?.role || currentUser?.RoomUser?.role;
  const isAdmin = userRole === 'admin';

  if (isLoading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </Layout>
    );
  }

  if (!room) {
    return (
      <Layout>
        <Card>
          <p className="text-center text-gray-600">Кімнату не знайдено</p>
        </Card>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-6">
        <Button variant="ghost" onClick={() => navigate('/rooms')}>
          ← Назад до списку
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{room.name}</h1>
                <p className="mt-2 text-gray-600">{room.description || 'Без опису'}</p>
              </div>

              {isAdmin && (
                <div className="flex space-x-2">
                  <Button size="sm" variant="secondary" onClick={() => setIsEditModalOpen(true)}>
                    Редагувати
                  </Button>
                  <Button size="sm" variant="danger" onClick={handleDelete}>
                    Видалити
                  </Button>
                </div>
              )}
            </div>
          </Card>

          <Card>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Бронювання</h2>
              <Button size="sm" onClick={() => setIsBookingModalOpen(true)}>
                Створити бронювання
              </Button>
            </div>

            {bookings.length === 0 ? (
              <p className="text-gray-500 text-center py-8">Немає бронювань</p>
            ) : (
              <div className="space-y-3">
                {bookings.map((booking) => (
                  <div key={booking.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{booking.description || 'Без опису'}</p>
                        <p className="text-sm text-gray-600 mt-1">
                          {(() => {
                            const start = new Date(booking.startTime);
                            const end = new Date(booking.endTime);
                            const startStr = format(start, 'dd.MM.yyyy HH:mm');
                            const endStr = format(end, start.toDateString() === end.toDateString() ? 'HH:mm' : 'dd.MM.yyyy HH:mm');
                            return `${startStr} - ${endStr}`;
                          })()}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">Створив: {booking.user?.name}</p>
                      </div>
                      {isAdmin && (
                        <div className="flex space-x-2 ml-4">
                          <Button size="sm" variant="secondary" onClick={() => handleEditBooking(booking)}>
                            Редагувати
                          </Button>

                          <Button size="sm" variant="danger" onClick={() => handleDeleteBooking(booking.id)}>
                            Видалити
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div>
          <Card>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Користувачі</h2>

              {isAdmin && (
                <Button size="sm" variant="secondary" onClick={() => setIsUserModalOpen(true)}>
                  Додати
                </Button>
              )}
            </div>

            <div className="space-y-2">
              {room.users?.map((roomUser) => {
                const role = roomUser.room_users?.role || roomUser.RoomUser?.role || 'user';
                const isCurrentUser = roomUser.id === user?.id;

                return (
                  <div key={roomUser.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">
                        {roomUser.name}
                        {isCurrentUser && <span className="text-xs text-gray-500 ml-2">(Ви)</span>}
                      </p>

                      <p className="text-sm text-gray-500">{roomUser.email}</p>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        role === 'admin' 
                          ? 'bg-primary-100 text-primary-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {role === 'admin' ? 'Admin' : 'User'}
                      </span>

                      {isAdmin && (
                        <div className="flex items-center space-x-2">
                          {!isCurrentUser && (
                            <>
                              <button
                                onClick={() => handleToggleUserRole(roomUser.id, role)}
                                className="text-xs text-primary-600 hover:text-primary-700 font-medium"
                              >
                                {role === 'admin' ? '→ User' : '→ Admin'}
                              </button>

                              <button
                                onClick={() => handleRemoveUser(roomUser.id, roomUser.name)}
                                className="text-xs text-red-600 hover:text-red-700 font-medium"
                              >
                                Видалити
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      <Modal isOpen={isBookingModalOpen} onClose={() => setIsBookingModalOpen(false)} title="Створити бронювання">
        <form onSubmit={handleBookingSubmit(onBookingSubmit)} className="space-y-4">
          <Input
            label="Початок"
            type="datetime-local"
            {...registerBooking('startTime', { required: 'Початок обов\'язковий' })}
            error={bookingErrors.startTime?.message}
          />

          <Input
            label="Кінець"
            type="datetime-local"
            {...registerBooking('endTime', { required: 'Кінець обов\'язковий' })}
            error={bookingErrors.endTime?.message}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Опис</label>
            <textarea
              {...registerBooking('description')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              rows={3}
            />
          </div>

          <div className="flex space-x-3">
            <Button type="submit" className="flex-1">Створити</Button>
            <Button type="button" variant="secondary" onClick={() => setIsBookingModalOpen(false)} className="flex-1">
              Скасувати
            </Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={isUserModalOpen} onClose={() => setIsUserModalOpen(false)} title="Додати користувача">
        <form onSubmit={handleUserSubmit(onUserSubmit)} className="space-y-4">
          <Input
            label="Email користувача"
            type="email"
            {...registerUser('email', { required: 'Email обов\'язковий' })}
            error={userErrors.email?.message}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Роль</label>
            <select
              {...registerUser('role', { required: 'Роль обов\'язкова' })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div className="flex space-x-3">
            <Button type="submit" className="flex-1">Додати</Button>
            <Button type="button" variant="secondary" onClick={() => setIsUserModalOpen(false)} className="flex-1">
              Скасувати
            </Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Редагувати кімнату">
        <form onSubmit={handleEditSubmit(onEditSubmit)} className="space-y-4">
          <Input
            label="Назва"
            {...registerEdit('name', { required: 'Назва обов\'язкова' })}
            error={editErrors.name?.message}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Опис</label>
            <textarea
              {...registerEdit('description')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              rows={3}
            />
          </div>

          <div className="flex space-x-3">
            <Button type="submit" className="flex-1">Зберегти</Button>
            <Button type="button" variant="secondary" onClick={() => setIsEditModalOpen(false)} className="flex-1">
              Скасувати
            </Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={isEditBookingModalOpen} onClose={() => setIsEditBookingModalOpen(false)} title="Редагувати бронювання">
        <form onSubmit={handleEditBookingSubmit(onEditBookingSubmit)} className="space-y-4">
          <Input
            label="Початок"
            type="datetime-local"
            {...registerEditBooking('startTime', { required: 'Початок обов\'язковий' })}
            error={editBookingErrors.startTime?.message}
          />

          <Input
            label="Кінець"
            type="datetime-local"
            {...registerEditBooking('endTime', { required: 'Кінець обов\'язковий' })}
            error={editBookingErrors.endTime?.message}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Опис</label>
            <textarea
              {...registerEditBooking('description')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              rows={3}
            />
          </div>
          
          <div className="flex space-x-3">
            <Button type="submit" className="flex-1">Зберегти</Button>
            <Button type="button" variant="secondary" onClick={() => setIsEditBookingModalOpen(false)} className="flex-1">
              Скасувати
            </Button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
};
