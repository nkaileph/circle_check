import bcrypt from 'bcryptjs';
import { UserRecord, UserRole } from '../types.js';

interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
  location?: string;
}

const users: UserRecord[] = [];
let nextId = 1;

const seedUsers: CreateUserInput[] = [
  {
    name: 'Margaret Smith',
    email: 'margaret@example.com',
    password: 'password123',
    role: 'user',
    location: 'Springfield, IL',
  },
  {
    name: 'Admin User',
    email: 'admin@wellcheck.com',
    password: 'admin123',
    role: 'admin',
    location: 'Chicago, IL',
  },
];

const toUserRecord = async (input: CreateUserInput): Promise<UserRecord> => {
  const now = new Date();
  return {
    id: nextId++,
    name: input.name,
    email: input.email.toLowerCase(),
    passwordHash: await bcrypt.hash(input.password, 10),
    role: input.role ?? 'user',
    location: input.location,
    createdAt: now,
    updatedAt: now,
  };
};

export const store = {
  async init() {
    if (users.length > 0) return;
    for (const seed of seedUsers) {
      const record = await toUserRecord(seed);
      users.push(record);
    }
  },

  async createUser(input: CreateUserInput) {
    const record = await toUserRecord(input);
    users.push(record);
    return record;
  },

  findByEmail(email: string) {
    return users.find((user) => user.email === email.toLowerCase()) ?? null;
  },

  findById(id: number) {
    return users.find((user) => user.id === id) ?? null;
  },

  listUsers() {
    return [...users];
  },
};
