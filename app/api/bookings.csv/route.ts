import { promises as fs } from 'fs';
import path from 'path';

const DATA_PATH = path.join(process.cwd(), 'data', 'bookings.json');

interface Booking {
  id: string;
  serviceId: string;
  serviceTitle: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  endTime?: string; // HH:mm
  durationMinutes?: number;
  payment: 'card' | 'cash' | 'qr';
  createdAt: string;
}

async function readBookings(): Promise<Booking[]> {
  try {
    const raw = await fs.readFile(DATA_PATH, 'utf-8');
    return JSON.parse(raw) as Booking[];
  } catch (e: any) {
    if (e.code === 'ENOENT') {
      await fs.mkdir(path.dirname(DATA_PATH), { recursive: true });
      await fs.writeFile(DATA_PATH, '[]', 'utf-8');
      return [];
    }
    throw e;
  }
}

function toCsv(bookings: Booking[]) {
  const header = ['id','serviceId','serviceTitle','date','time','endTime','durationMinutes','payment','createdAt'];
  const lines = bookings.map(b => {
    const row = [
      b.id,
      b.serviceId,
      b.serviceTitle,
      b.date,
      b.time,
      b.endTime ?? '',
      (b.durationMinutes ?? '').toString(),
      b.payment,
      b.createdAt,
    ];
    return row.map(v => String(v).replace(/"/g, '""')).map(v => `"${v}"`).join(';');
  });
  return [header.join(';'), ...lines].join('\n');
}

export async function GET() {
  const bookings = await readBookings();
  const csv = "\uFEFF" + toCsv(bookings);
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="bookings.csv"',
    },
  });
}