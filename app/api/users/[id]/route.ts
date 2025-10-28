import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const dataFile = path.join(process.cwd(), 'data', 'users.json');

interface User {
  id: string;
  name: string;
  phone: string;
  plate: string; // гос номер
  car?: string;
  createdAt: string;
}

async function readUsers(): Promise<User[]> {
  try {
    const content = await fs.readFile(dataFile, 'utf-8');
    return JSON.parse(content) as User[];
  } catch (e: any) {
    if (e.code === 'ENOENT') return [];
    throw e;
  }
}

async function writeUsers(users: User[]) {
  await fs.writeFile(dataFile, JSON.stringify(users, null, 2), 'utf-8');
}

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const users = await readUsers();
    const user = users.find(u => u.id === params.id);
    
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    
    return NextResponse.json({ user }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to read user' }, { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const name = (body.name ?? '').trim();
    const phone = (body.phone ?? '').trim();
    const plate = (body.plate ?? '').trim().toUpperCase();
    const car = (body.car ?? '').trim();

    if (!name || !phone || !plate) {
      return NextResponse.json({ error: 'name, phone, plate are required' }, { status: 400 });
    }

    // Russian style plate example: A123BC77, allow hyphen/space variants too
    const plateRegex = /^[А-ЯA-Z]{1}\d{3}[А-ЯA-Z]{2}\d{2,3}$/; // basic check
    if (!plateRegex.test(plate.replace(/\s|-/g, ''))) {
      return NextResponse.json({ error: 'invalid plate number' }, { status: 400 });
    }

    const users = await readUsers();
    const userIndex = users.findIndex(u => u.id === params.id);
    
    if (userIndex === -1) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check if plate is already used by another user
    const existingUser = users.find(u => u.plate === plate && u.id !== params.id);
    if (existingUser) {
      return NextResponse.json({ error: 'plate already exists' }, { status: 409 });
    }

    // Update user
    users[userIndex] = {
      ...users[userIndex],
      name,
      phone,
      plate,
      car,
    };

    await writeUsers(users);

    return NextResponse.json({ user: users[userIndex] }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 });
  }
}