import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/Button';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center">
              <span className="text-xl font-bold text-primary-600">
                Meeting Room Booking
              </span>
            </Link>

            <div className="ml-10 flex space-x-4">
              <Link
                to="/rooms"
                className="text-gray-700 hover:text-primary-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Кімнати
              </Link>
              
              <Link
                to="/bookings"
                className="text-gray-700 hover:text-primary-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Бронювання
              </Link>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {user && (
              <span className="text-sm text-gray-700">
                Привіт, <span className="font-medium">{user.name}</span>
              </span>
            )}

            <Button variant="ghost" size="sm" onClick={handleLogout}>
              Вийти
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
};
