import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const usersFile = path.join(process.cwd(), 'data', 'users.json');

export async function GET() {
  try {
    const data = fs.readFileSync(usersFile, 'utf-8');
    const users = JSON.parse(data);
    return NextResponse.json({ users });
  } catch (error) {
    return NextResponse.json({ error: 'Ошибка чтения данных' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, phone, plate, car, consent } = body || {};

    // Обязательная проверка согласия
    if (!consent) {
      return NextResponse.json({ error: 'Необходимо согласие с Политикой конфиденциальности' }, { status: 400 });
    }

    if (!name || !phone || !plate || !car) {
      return NextResponse.json({ error: 'Заполните все поля' }, { status: 400 });
    }

    const data = fs.readFileSync(usersFile, 'utf-8');
    const users = JSON.parse(data);

    const newUser = {
      id: String(Date.now()),
      name,
      phone,
      plate,
      car,
      createdAt: new Date().toISOString(),
      consentAt: new Date().toISOString(),
    };

    users.push(newUser);
    fs.writeFileSync(usersFile, JSON.stringify(users, null, 2), 'utf-8');

    return NextResponse.json({ user: newUser }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Ошибка сохранения данных' }, { status: 500 });
  }
}