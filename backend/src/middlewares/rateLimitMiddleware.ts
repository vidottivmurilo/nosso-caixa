import { rateLimit } from 'express-rate-limit';

const message = { error: 'Muitas tentativas. Tente novamente em alguns minutos.' };

// Protege login/registro/verificação contra brute force de senha e de códigos OTP.
export const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message
});

// Protege o endpoint de IA (custo por chamada) contra abuso.
export const aiLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 20,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message
});
