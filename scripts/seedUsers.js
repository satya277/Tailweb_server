import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import bcrypt from 'bcryptjs';

dotenv.config();

const seedUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/assignment_portal');
    console.log('Connected to MongoDB');

    const teacherExists = await User.findOne({ email: 'teacher@example.com' });
    if (!teacherExists) {
      const teacherPassword = await bcrypt.hash('password123', 12);
      const teacher = new User({
        name: 'John Teacher',
        email: 'teacher@example.com',
        password: teacherPassword,
        role: 'teacher',
      });
      await teacher.save();
      console.log('✅ Teacher user created: teacher@example.com / password123');
    } else {
      console.log('ℹ️  Teacher user already exists');
    }

    const studentExists = await User.findOne({ email: 'student@example.com' });
    if (!studentExists) {
      const studentPassword = await bcrypt.hash('password123', 12);
      const student = new User({
        name: 'Jane Student',
        email: 'student@example.com',
        password: studentPassword,
        role: 'student',
      });
      await student.save();
      console.log('✅ Student user created: student@example.com / password123');
    } else {
      console.log('ℹ️  Student user already exists');
    }

    console.log('\n✨ Seeding completed!');
    console.log('\nYou can now login with:');
    console.log('Teacher: teacher@example.com / password123');
    console.log('Student: student@example.com / password123');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding users:', error);
    process.exit(1);
  }
};

seedUsers();

