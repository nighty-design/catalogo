/* ====== Cotizador de envíos: acá se cambian las tarifas ======
   Son las de lista de MiCorreo (Correo Argentino, servicio Clásico).
   Cuando Correo aumente, cambiá los números de "tarifas" y el mes de "vigencia".
   La web los muestra redondeados para arriba, de a $100. Los precios van sin puntos. */
const ENVIOS={
 vigencia:'diciembre de 2026',
 plazo:'2 a 5 días hábiles',

 /* Cada renglón: hasta cuántos kilos · zona 1 [sucursal, domicilio] · zona 2 [sucursal, domicilio] · zona 3 [sucursal, domicilio] */
 tarifas:[
  [0.5, [6869,10062],  [7545,10955],  [7798,11020]],
  [1,   [7143,10841],  [7860,11808],  [8210,11894]],
  [2,   [8373,11161],  [9156,12195],  [9800,12700]],   /* zona 3: estimado */
  [3,   [9294,11785],  [10543,13293], [11950,14182]],
  [5,   [14893,17929], [17943,20090], [21054,22161]],
  [10,  [23300,23980], [27800,28565], [33400,34346]]   /* sucursal: estimado */
 ],

 /* En qué zona cae cada provincia */
 provincias:{'CABA':1,'Buenos Aires':1,'Catamarca':2,'Chaco':2,'Chubut':3,'Córdoba':1,'Corrientes':2,'Entre Ríos':1,'Formosa':2,'Jujuy':3,'La Pampa':1,'La Rioja':2,'Mendoza':2,'Misiones':2,'Neuquén':2,'Río Negro':2,'Salta':3,'San Juan':2,'San Luis':2,'Santa Cruz':3,'Santa Fe':1,'Santiago del Estero':2,'Tierra del Fuego':3,'Tucumán':2},

 /* Kilos aproximados de cada producto ya embalado, por categoría.
    Si uno pesa distinto, agregale "kg":1.5 a ese producto en products.js */
 pesos:{mates:0.8, com:4, box:1, ter:1.3, bom:0.2, can:2.5, vas:0.6, yer:0.6},
 pesosExtra:{chata:0.1, loro:0.1, chau:0.5},

 /* Opciones para quien todavía no armó el pedido: texto y kilos */
 ejemplos:[['Un mate o una bombilla',1],['Un box de regalo',1],['Un termo',2],['Un mate y un termo',3],['Una canasta o un equipo completo',5],['Un pedido grande (hasta 10 kg)',10]]
};
