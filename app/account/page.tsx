'use client';

import { useState, useEffect } from 'react';
import { FadeIn, SlideIn, StaggerContainer, StaggerItem, ButtonHover } from "@/components/ui/animations";
import { useRouter } from 'next/navigation';

interface Booking {
  id: string;
  service: string;
  date: string;
  time: string;
  price: number;
  status: 'upcoming' | 'completed' | 'cancelled';
}

const mockBookings: Booking[] = [
  {
    id: '1',
    service: 'Мойка кузова — премиум',
    date: '2024-01-15',
    time: '14:00',
    price: 1200,
    status: 'upcoming'
  },
  {
    id: '2',
    service: 'Полировка кузова',
    date: '2024-01-10',
    time: '10:30',
    price: 4500,
    status: 'completed'
  },
  {
    id: '3',
    service: 'Уборка салона',
    date: '2024-01-05',
    time: '16:00',
    price: 1500,
    status: 'completed'
  }
];

interface ApiBooking {
  id: string;
  serviceTitle: string;
  date: string;
  time: string;
  payment: 'card' | 'cash' | 'qr';
  createdAt: string;
}

interface User {
  id: string;
  name: string;
  phone: string;
  plate: string;
  car?: string;
  createdAt: string;
}

export default function AccountPage() {
  const [activeTab, setActiveTab] = useState<'profile' | 'bookings'>('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  // добавляем состояния для бронирований
  const [bookings, setBookings] = useState<ApiBooking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState({
    name: 'Иван Петров',
    phone: '+7 (999) 123-45-67',
    email: 'ivan.petrov@example.com',
    car: 'BMW X5 2020'
  });

  const [editedProfile, setEditedProfile] = useState(profile);

  const router = useRouter();

  // Загружаем данные пользователя из localStorage при монтировании компонента
  useEffect(() => {
    try {
      const userData = localStorage.getItem('user');
      if (userData) {
        const parsedUser: User = JSON.parse(userData);
        setUser(parsedUser);
        setProfile({
          name: parsedUser.name,
          phone: parsedUser.phone,
          email: '', // email пока не используется в регистрации
          car: parsedUser.car || ''
        });
        setEditedProfile({
          name: parsedUser.name,
          phone: parsedUser.phone,
          email: '',
          car: parsedUser.car || ''
        });
      }
    } catch (error) {
      console.error('Ошибка при загрузке данных пользователя:', error);
    }
  }, []);

  const handleProfileChange = (field: string, value: string) => {
    setEditedProfile(prev => ({ ...prev, [field]: value }));
  };

  const handleSaveProfile = async () => {
    setIsLoading(true);
    setMessage('');

    // Валидация
    if (!editedProfile.name.trim() || !editedProfile.phone.trim()) {
      setMessage('Пожалуйста, заполните все обязательные поля');
      setIsLoading(false);
      return;
    }

    // Валидация телефона (упрощенная)
    if (!editedProfile.phone.trim()) {
      setMessage('Введите номер телефона');
      setIsLoading(false);
      return;
    }

    try {
      if (user) {
        // Обновляем данные пользователя через API
        const res = await fetch(`/api/users/${user.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: editedProfile.name.trim(),
            phone: editedProfile.phone.trim(),
            plate: user.plate, // госномер не меняем
            car: editedProfile.car.trim(),
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          setMessage(data?.error ? String(data.error) : 'Ошибка при сохранении профиля');
          setIsLoading(false);
          return;
        }

        // Обновляем localStorage
        try {
          localStorage.setItem('user', JSON.stringify(data.user));
        } catch {}

        // Обновляем состояние
        setUser(data.user);
        setProfile({
          name: data.user.name,
          phone: data.user.phone,
          email: editedProfile.email, // email остается локальным
          car: data.user.car || ''
        });
      } else {
        // Если нет пользователя, просто обновляем локально
        setProfile(editedProfile);
      }
      
      setIsEditing(false);
      setMessage('Профиль успешно обновлен');
    } catch (error) {
      setMessage('Произошла ошибка при сохранении профиля');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (confirm('Вы уверены, что хотите отменить запись?')) {
      setMessage('Функция отмены записи будет доступна в ближайшее время');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-200';
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-200';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'upcoming':
        return 'Предстоящая';
      case 'completed':
        return 'Завершена';
      case 'cancelled':
        return 'Отменена';
      default:
        return 'Неизвестно';
    }
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem('user');
      localStorage.removeItem('registered');
      localStorage.removeItem('consent');
    } catch {}
    setUser(null);
    setMessage('Вы вышли из профиля');
    router.push('/login');
  };
 
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-indigo-900/20 py-12">
      <div className="mx-auto max-w-4xl px-6">
        <FadeIn>
          <div className="text-center mb-8">
            <div className="flex items-center justify-center w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 shadow-lg">
              <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
              Личный кабинет
            </h1>
            <p className="mt-2 text-gray-600 dark:text-gray-300">
              Управляйте своим профилем и записями
            </p>
          </div>
        </FadeIn>

        {/* Вкладки */}
        <SlideIn direction="up" delay={0.1}>
          <div className="flex justify-center mb-8">
            <div className="flex rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-white/20 dark:border-gray-700/50 p-1">
              <ButtonHover>
                <button
                  onClick={() => setActiveTab('profile')}
                  className={`px-6 py-3 rounded-lg font-medium transition-all duration-300 ${
                    activeTab === 'profile'
                      ? 'bg-blue-600 text-white shadow-lg'
                      : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  Профиль
                </button>
              </ButtonHover>
              <ButtonHover>
                <button
                  onClick={() => setActiveTab('bookings')}
                  className={`px-6 py-3 rounded-lg font-medium transition-all duration-300 ${
                    activeTab === 'bookings'
                      ? 'bg-blue-600 text-white shadow-lg'
                      : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  Мои записи
                </button>
              </ButtonHover>
            </div>
          </div>
        </SlideIn>

        {/* Сообщения */}
        {message && (
          <SlideIn direction="up" delay={0.1}>
            <div className={`mb-6 p-4 rounded-xl text-sm font-medium ${
              message.includes('успешно') 
                ? 'bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-200 border border-green-200 dark:border-green-800' 
                : 'bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800'
            }`}>
              {message}
            </div>
          </SlideIn>
        )}

        {/* Содержимое вкладок */}
        {activeTab === 'profile' && (
          <SlideIn direction="up" delay={0.2}>
            <div className="rounded-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-xl border border-white/20 dark:border-gray-700/50 p-8">
              <div className="flex items-center justify-between mb-6">
                 <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                   Информация о профиле
                 </h2>
               </div>

              <div className="grid gap-6 md:grid-cols-2">
                 <div>
                   <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                     Имя *
                   </label>
                   {isEditing ? (
                     <input
                       type="text"
                       value={editedProfile.name}
                       onChange={(e) => handleProfileChange('name', e.target.value)}
                       className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-3 text-gray-900 dark:text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                     />
                   ) : (
                     <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white">
                       {profile.name}
                     </div>
                   )}
                 </div>

                 <div>
                   <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                     Телефон *
                   </label>
                   {isEditing ? (
                     <input
                       type="tel"
                       value={editedProfile.phone}
                       onChange={(e) => handleProfileChange('phone', e.target.value)}
                       placeholder="+7 (999) 123-45-67"
                       className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-3 text-gray-900 dark:text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                     />
                   ) : (
                     <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white">
                       {profile.phone}
                     </div>
                   )}
                 </div>

                 <div>
                   <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                     Госномер
                   </label>
                   <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white">
                     {user?.plate || 'Не указан'}
                   </div>
                 </div>

                 <div>
                   <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                     Автомобиль
                   </label>
                   {isEditing ? (
                     <input
                       type="text"
                       value={editedProfile.car}
                       onChange={(e) => handleProfileChange('car', e.target.value)}
                       placeholder="Марка, модель, год"
                       className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-3 text-gray-900 dark:text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                     />
                   ) : (
                     <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white">
                       {profile.car || 'Не указано'}
                     </div>
                   )}
                 </div>
               </div>

              <div className="flex flex-col sm:flex-row gap-4 mt-8">
                 {isEditing ? (
                   <>
                     <ButtonHover className="sm:flex-1">
                       <button
                         onClick={handleSaveProfile}
                         disabled={isLoading}
                         className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 font-semibold text-white shadow-lg hover:shadow-xl hover:from-blue-700 hover:to-indigo-700 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
                       >
                         {isLoading ? (
                           <div className="flex items-center justify-center">
                             <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                             Сохранение...
                           </div>
                         ) : (
                           'Сохранить изменения'
                         )}
                       </button>
                     </ButtonHover>
                     <ButtonHover>
                       <button
                         onClick={() => {
                           setIsEditing(false);
                           setEditedProfile(profile);
                           setMessage('');
                         }}
                         className="px-6 py-3 rounded-xl border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-300"
                       >
                         Отмена
                       </button>
                     </ButtonHover>
                     <ButtonHover>
                       <button
                         onClick={handleLogout}
                         className="px-6 py-3 rounded-xl border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-300"
                       >
                         Выйти
                       </button>
                     </ButtonHover>
                   </>
                 ) : (
                   <>
                     <ButtonHover>
                       <button
                         onClick={() => {
                           setIsEditing(true);
                           setEditedProfile(profile);
                           setMessage('');
                         }}
                         className="px-6 py-3 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition-colors duration-300"
                       >
                         Редактировать
                       </button>
                     </ButtonHover>
                     <ButtonHover>
                       <button
                         onClick={handleLogout}
                         className="px-6 py-3 rounded-xl border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-300"
                       >
                         Выйти
                       </button>
                     </ButtonHover>
                   </>
                 )}
               </div>
            </div>
          </SlideIn>
        )}

        {activeTab === 'bookings' && (
          <SlideIn direction="up" delay={0.2}>
            <div className="rounded-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-xl border border-white/20 dark:border-gray-700/50 p-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                История записей
              </h2>

              {bookingsLoading ? (
                <div className="text-center py-12 text-gray-600 dark:text-gray-300">Загрузка...</div>
              ) : bookings.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full bg-gray-300 dark:bg-gray-600" />
                  </div>
                  <p className="text-gray-600 dark:text-gray-300">
                    У вас пока нет записей
                  </p>
                </div>
              ) : (
                <StaggerContainer className="space-y-4">
                  {bookings.map((booking) => (
                    <StaggerItem key={booking.id}>
                      <div className="p-6 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 transition-all duration-300">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                              {booking.serviceTitle}
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-gray-600 dark:text-gray-300">
                              <div>
                                <span className="font-medium">Дата:</span> {new Date(booking.date).toLocaleDateString('ru-RU')}
                              </div>
                              <div>
                                <span className="font-medium">Время:</span> {booking.time}
                              </div>
                              <div>
                                <span className="font-medium">Оплата:</span> {booking.payment === 'card' ? 'Карта' : booking.payment === 'cash' ? 'Наличные' : 'QR (СБП)'}
                              </div>
                            </div>
                          </div>
                          <ButtonHover>
                            <button
                              className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-300"
                            >
                              Отменить (скоро)
                            </button>
                          </ButtonHover>
                        </div>
                      </div>
                    </StaggerItem>
                  ))}
                </StaggerContainer>
              )}
            </div>
          </SlideIn>
        )}
      </div>
    </main>
  );
}