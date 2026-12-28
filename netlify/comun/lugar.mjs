import { getStore } from '@netlify/blobs';
// La vista previa guarda en otro lugar: lo que se prueba ahí nunca aparece en la web publicada
export const lugar = context => getStore({ name: context.deploy?.context === 'production' ? 'opiniones' : 'opiniones-prueba', consistency: 'strong' });
