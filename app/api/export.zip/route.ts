import { promises as fs } from 'fs';
import path from 'path';
import JSZip from 'jszip';

const USERS_PATH = path.join(process.cwd(), 'data', 'users.json');
const BOOKINGS_PATH = path.join(process.cwd(), 'data', 'bookings.json');

interface User {
  id: string;
  name: string;
  phone: string;
  plate: string;
  car?: string;
  createdAt: string;
}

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

async function readJsonSafe<T>(filePath: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(raw) as T;
  } catch (e: any) {
    if (e.code === 'ENOENT') return fallback;
    throw e;
  }
}

function toCsvUsers(users: User[]): string {
  const header = ['id','name','phone','plate','car','createdAt'];
  const esc = (v: any) => String(v ?? '').replace(/"/g, '""');
  const lines = users.map(u => [u.id, u.name, u.phone, u.plate, u.car ?? '', u.createdAt]
    .map(v => `"${esc(v)}"`).join(';'));
  return [header.join(';'), ...lines].join('\n');
}

function toCsvBookings(bookings: Booking[]): string {
  const header = ['id','serviceId','serviceTitle','date','time','endTime','durationMinutes','payment','createdAt'];
  const esc = (v: any) => String(v ?? '').replace(/"/g, '""');
  const lines = bookings.map(b => [
    b.id,
    b.serviceId,
    b.serviceTitle,
    b.date,
    b.time,
    b.endTime ?? '',
    (b.durationMinutes ?? '').toString(),
    b.payment,
    b.createdAt,
  ].map(v => `"${esc(v)}"`).join(';'));
  return [header.join(';'), ...lines].join('\n');
}

export async function GET() {
  const users = await readJsonSafe<User[]>(USERS_PATH, []);
  const bookings = await readJsonSafe<Booking[]>(BOOKINGS_PATH, []);

  const zip = new JSZip();
  // Добавляем BOM к каждому CSV для Excel
  zip.file('users.csv', "\uFEFF" + toCsvUsers(users));
  zip.file('bookings.csv', "\uFEFF" + toCsvBookings(bookings));

  const buffer = await zip.generateAsync({ type: 'nodebuffer' });

  return new Response(buffer, {
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': 'attachment; filename="export.zip"',
    },
  });
}