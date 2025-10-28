import { Suspense } from 'react';
import BookingClient from '@/components/booking/BookingClient';

export default function BookingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen p-8 text-gray-600 dark:text-gray-300">Загрузка...</div>}>
      <BookingClient />
    </Suspense>
  );
}