import { PrismaClient } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import 'dotenv/config';

const dbUrl = new URL(process.env.DATABASE_URL!);

const sslDisabled =
    process.env.DATABASE_SSL?.toLowerCase() === 'false' ||
    dbUrl.searchParams.get('ssl')?.toLowerCase() === 'false' ||
    dbUrl.searchParams.get('sslmode')?.toLowerCase() === 'disabled';

const adapter = new PrismaMariaDb({
    host: dbUrl.hostname,
    port: parseInt(dbUrl.port || '3306'),
    user: dbUrl.username,
    password: decodeURIComponent(dbUrl.password),
    database: dbUrl.pathname.replace('/', ''),
    allowPublicKeyRetrieval: true,
    ...(sslDisabled ? {} : { ssl: { rejectUnauthorized: true } })
});

export const prisma = new PrismaClient({ adapter });