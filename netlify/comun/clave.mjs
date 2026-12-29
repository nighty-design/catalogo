// Clave de los paneles privados. Acá solo está su huella (SHA-256): con esto no se puede averiguar la clave.
import { createHash, timingSafeEqual } from 'node:crypto';
const HUELLA = Buffer.from('df3ba4426f159cbc07db576505a8c528e41f02d07c2b861b8dfd97c1bdb7733b', 'hex');
export const pasa = req => timingSafeEqual(createHash('sha256').update(req.headers.get('x-clave') || '').digest(), HUELLA);
