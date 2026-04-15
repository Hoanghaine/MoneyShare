import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongoose';
import User from '@/models/User';
import bcrypt from 'bcryptjs';

export async function GET() {
  await dbConnect();

  try {
    const adminCount = await User.countDocuments({ role: 'ADMIN' });
    if (adminCount === 0) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await User.create({
        name: 'Admin',
        role: 'ADMIN',
        password: hashedPassword,
      });
    }

    const seededUsers = ['Hải', 'Hiếu', 'Phát', 'Bảo'];
    const currentUsers = await User.find({ role: 'USER' });

    if (currentUsers.length === 0) {
      const usersToInsert = seededUsers.map(name => ({
        name,
        role: 'USER',
      }));
      await User.insertMany(usersToInsert);
      return NextResponse.json({ message: 'Seeded successfully: Admin and 4 Users created.' });
    }

    return NextResponse.json({ message: 'Database already seeded.' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
