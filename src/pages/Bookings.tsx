import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { bookingsApi } from '@/api/bookings';
import { Booking } from '@/types';
import { format } from 'date-fns';

export const Bookings: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const fetchBookings = async () => {
    try {
      const data = await bookingsApi.getAll();
      setBookings(data);
    } catch (error) {
      console.error('Failed to fetch bookings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);



  if (isLoading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Всі бронювання</h1>

      {bookings.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>

            <h3 className="mt-2 text-sm font-medium text-gray-900">Немає бронювань</h3>
            <p className="mt-1 text-sm text-gray-500">Перейдіть до кімнат, щоб створити бронювання</p>
            
            <div className="mt-6">
              <Button onClick={() => navigate('/rooms')}>
                Переглянути кімнати
              </Button>
            </div>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <Card key={booking.id}>
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {booking.room?.name}
                    </h3>

                    <span className="px-2 py-1 text-xs rounded-full bg-primary-100 text-primary-800">
                      {format(new Date(booking.startTime), 'dd.MM.yyyy')}
                    </span>
                  </div>

                  <p className="text-gray-600 mb-2">{booking.description || 'Без опису'}</p>
                  
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <div className="flex items-center">
                      <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>

                      {(() => {
                        const start = new Date(booking.startTime);
                        const end = new Date(booking.endTime);
                        const startStr = format(start, 'dd.MM.yyyy HH:mm');
                        const endStr = format(end, start.toDateString() === end.toDateString() ? 'HH:mm' : 'dd.MM.yyyy HH:mm');
                        return `${startStr} - ${endStr}`;
                      })()}
                    </div>

                    <div className="flex items-center">
                      <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>

                      {booking.user?.name}
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

    </Layout>
  );
};
