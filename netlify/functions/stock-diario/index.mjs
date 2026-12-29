// Todos los días a las 7:52 (hora argentina) revisa stock y precios. Solo corre en la web publicada.
import { revisar } from '../../comun/stock.mjs';
export default async () => { const e = await revisar({ deploy: { context: 'production' } }); console.log('revisados', e.total, 'sin stock', e.sin.length, 'nuevos', e.nuevos.length); };
export const config = { schedule: '52 10 * * *' };
