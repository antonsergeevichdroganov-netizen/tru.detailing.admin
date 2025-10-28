import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';

const DATA_PATH = path.join(process.cwd(), 'data', 'bookings.json');

// Добавляем карту длительностей услуг (в минутах)
const SERVICE_DURATIONS: Record<string, number> = {
  'wash-basic': 30,
  'wash-premium': 45,
  'interior-clean': 60,
  'polish': 120,
  'ceramic': 180,
  'complex-wash': 90,
};

interface Booking {
  id: string;
  serviceId: string;
  serviceTitle: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  payment: 'card' | 'cash' | 'qr';
  createdAt: string;
  // добавлено: длительность и вычисленный конец
  durationMinutes?: number;
  endTime?: string; // HH:mm
  userId?: string; // связь с пользователем
}

async function readBookings(): Promise<Booking[]> {
  try {
    const raw = await fs.readFile(DATA_PATH, 'utf-8');
    return JSON.parse(raw) as Booking[];
  } catch (e) {
    // Если файла нет — создаём пустой
    if ((e as any).code === 'ENOENT') {
      await fs.mkdir(path.dirname(DATA_PATH), { recursive: true });
      await fs.writeFile(DATA_PATH, '[]', 'utf-8');
      return [];
    }
    throw e;
  }
}

async function writeBookings(bookings: Booking[]) {
  await fs.writeFile(DATA_PATH, JSON.stringify(bookings, null, 2), 'utf-8');
}

export async function GET() {
  try {
    const bookings = await readBookings();
    return NextResponse.json({ bookings });
  } catch (e) {
    return NextResponse.json({ error: 'Failed to load bookings' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { serviceId, serviceTitle, date, time, payment, userId } = body as Partial<Booking> & { serviceTitle?: string };

    if (!serviceId || !serviceTitle || !date || !time || !payment) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    const durationMinutes = SERVICE_DURATIONS[serviceId] ?? 60;
    const start = new Date(`${date}T${time}`);
    const end = new Date(start.getTime() + durationMinutes * 60000);
    const endTimeStr = end.toTimeString().slice(0, 5);

    const bookings = await readBookings();

    // Проверка пересечения по дате и времени с учётом длительности
    const conflict = bookings.find((b) => {
      if (b.date !== date) return false;
      const bDur = b.durationMinutes ?? SERVICE_DURATIONS[b.serviceId] ?? 60;
      const bStart = new Date(`${b.date}T${b.time}`);
      const bEnd = new Date(bStart.getTime() + bDur * 60000);
      return start < bEnd && end > bStart;
    });

    if (conflict) {
      const cDur = conflict.durationMinutes ?? SERVICE_DURATIONS[conflict.serviceId] ?? 60;
      const cStart = new Date(`${conflict.date}T${conflict.time}`);
      const cEnd = new Date(cStart.getTime() + cDur * 60000);
      return NextResponse.json(
        {
          error: 'Time slot overlaps with existing booking',
          conflict: {
            serviceTitle: conflict.serviceTitle,
            date: conflict.date,
            start: conflict.time,
            end: cEnd.toTimeString().slice(0, 5),
          },
        },
        { status: 409 }
      );
    }

    const newBooking: Booking = {
      id: randomUUID(),
      serviceId,
      serviceTitle: serviceTitle ?? serviceId,
      date,
      time,
      payment: payment as Booking['payment'],
      createdAt: new Date().toISOString(),
      durationMinutes,
      endTime: endTimeStr,
      userId,
    };

    bookings.push(newBooking);
    await writeBookings(bookings);

    return NextResponse.json({ booking: newBooking }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: 'Failed to create booking' }, { status: 500 });
  }
}