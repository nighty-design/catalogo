import { getStore } from '@netlify/blobs';
// La vista previa guarda en otro lugar: lo que se prueba ahí nunca aparece en la web publicada
// "opiniones": las que se ven en la portada. "opiniones-privadas": las de 1 a 3 estrellas, solo se leen desde Netlify
export const lugar = (context, nombre = 'opiniones') => getStore({ name: nombre + (context.deploy?.context === 'production' ? '' : '-prueba'), consistency: 'strong' });
