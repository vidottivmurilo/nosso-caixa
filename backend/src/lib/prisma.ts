import { PrismaClient } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import 'dotenv/config';

const dbUrl = new URL(process.env.DATABASE_URL!);

const sslDisabled =
    process.env.DATABASE_SSL?.toLowerCase() === 'false' ||
    dbUrl.searchParams.get('ssl')?.toLowerCase() === 'false' ||
    dbUrl.searchParams.get('sslmode')?.toLowerCase() === 'disabled';

if (process.env.NODE_ENV === 'production' && sslDisabled) {
    throw new Error('DATABASE_SSL não pode ser desabilitado em produção');
}

const adapter = new PrismaMariaDb({
    host: dbUrl.hostname,
    port: parseInt(dbUrl.port || '3306'),
    user: dbUrl.username,
    password: decodeURIComponent(dbUrl.password),
    database: dbUrl.pathname.replace('/', ''),
    // Fora de produção mantemos o retrieval para MySQL local sem TLS.
    // Em produção ele fica desabilitado para não expor credenciais a MitM.
    ...(process.env.NODE_ENV === 'production' ? {} : { allowPublicKeyRetrieval: true }),
    ...(sslDisabled ? {} : { ssl: { rejectUnauthorized: true } })
});

export const prisma = new PrismaClient({ adapter });