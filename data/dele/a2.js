// DELE A2 practice content. Original texts written for this site in the DELE task formats.
// mc items: answer = index of the correct option. match items: answer = option id.
import { LISTENING } from './a2-listening.js';
import { WRITING } from './writing.js';
import { SPEAKING } from './speaking.js';

export const SETS = [{
  id: 'a2-1',
  title: 'Modelo 1',
  tests: {
    reading: [
      {
        id: 't1', title: 'Tarea 1', type: 'mc',
        instructions: 'Lea el correo electrónico y conteste a las preguntas (1–6). Seleccione la respuesta correcta (a, b o c).',
        texts: [{ title: 'Correo de Laura', body:
`Hola, Paula:

¿Qué tal estás? Te escribo desde mi nuevo piso en Valencia. Llegué hace dos semanas y ya estoy bastante organizada. El piso es pequeño pero muy luminoso: tiene un salón con balcón, una habitación y una cocina nueva. Lo mejor es que está a diez minutos a pie de la playa.

Empecé a trabajar en la escuela de idiomas el lunes pasado. Doy clases de inglés a niños por las tardes, de cuatro a ocho, así que tengo las mañanas libres. Normalmente voy a nadar o paseo por el centro histórico, que es precioso.

Todavía no conozco a mucha gente, pero mis compañeros de trabajo son muy simpáticos. El viernes vamos a cenar todos juntos a un restaurante de paella. ¡Por fin voy a probar la auténtica!

¿Por qué no vienes a visitarme en Semana Santa? Tengo un sofá cama en el salón y podemos ir en bicicleta hasta la Albufera, un parque natural muy bonito. Además, en abril ya hace calor y a lo mejor podemos bañarnos en el mar.

Escríbeme pronto.
Un abrazo,
Laura` }],
        items: [
          { q: 'Laura vive en Valencia desde hace…', options: ['un mes.', 'dos semanas.', 'dos años.'], answer: 1 },
          { q: '¿Qué dice Laura de su piso?', options: ['Es grande y tiene dos habitaciones.', 'Está lejos del mar.', 'Tiene mucha luz.'], answer: 2 },
          { q: 'Laura trabaja…', options: ['por las tardes.', 'por las mañanas.', 'los fines de semana.'], answer: 0 },
          { q: 'En su tiempo libre, Laura…', options: ['estudia valenciano.', 'nada o pasea.', 'trabaja en un restaurante.'], answer: 1 },
          { q: 'El viernes, Laura va a…', options: ['cocinar paella en casa.', 'visitar a Paula.', 'cenar con sus compañeros.'], answer: 2 },
          { q: 'Laura invita a Paula a…', options: ['dormir en su casa en Semana Santa.', 'trabajar en su escuela.', 'vivir con ella en Valencia.'], answer: 0 },
        ],
      },
      {
        id: 't2', title: 'Tarea 2', type: 'mc',
        instructions: 'Lea los textos (7–14) y conteste a las preguntas. Seleccione la respuesta correcta (a, b o c).',
        items: [
          { text: 'FARMACIA CENTRAL\nAbierto de lunes a sábado, de 9:00 a 21:00.\nDomingos y festivos: consulte en la puerta la farmacia de guardia.',
            q: 'Los domingos, esta farmacia…', options: ['abre por la mañana.', 'está cerrada.', 'abre hasta las 21:00.'], answer: 1 },
          { text: 'Ana: se me ha olvidado la llave. Estoy en la cafetería de enfrente. Cuando llegues a casa, llámame y voy. Carlos',
            q: 'Carlos…', options: ['no puede entrar en casa.', 'espera a Ana en casa.', 'ha perdido el móvil.'], answer: 0 },
          { text: 'SE BUSCA CAMARERO/A para fines de semana. Experiencia mínima de un año. Interesados, enviar el currículum a bar.lacosta@correo.es',
            q: 'El trabajo es…', options: ['todos los días.', 'por las noches.', 'los sábados y domingos.'], answer: 2 },
          { text: 'BIBLIOTECA MUNICIPAL\nLos libros se prestan durante 15 días. Puede renovar el préstamo una vez, por internet o en el mostrador.',
            q: 'Si quiere tener un libro más tiempo, puede…', options: ['pagar una multa.', 'renovarlo una vez.', 'llevárselo 30 días sin avisar.'], answer: 1 },
          { text: 'AVISO A LOS VECINOS\nEl martes 12, de 10:00 a 14:00, no habrá agua en el edificio por obras en las tuberías.',
            q: 'El martes por la mañana…', options: ['no se podrá usar el agua.', 'habrá una reunión de vecinos.', 'cerrarán la calle.'], answer: 0 },
          { text: 'GIMNASIO ACTIVA. ¡Oferta de septiembre! Si te inscribes este mes, la primera cuota es gratis. Clases de yoga incluidas.',
            q: 'En septiembre, el gimnasio…', options: ['cierra por vacaciones.', 'empieza clases de baile.', 'regala el primer mes.'], answer: 2 },
          { text: 'TREN MADRID–TOLEDO\nPor obras en la vía, del 3 al 9 de mayo el viaje se hace en autobús desde la estación de Atocha.',
            q: 'Del 3 al 9 de mayo…', options: ['no hay transporte a Toledo.', 'los pasajeros viajan en autobús.', 'el tren sale de otra estación.'], answer: 1 },
          { text: 'CLASES DE GUITARRA PARA PRINCIPIANTES\nGrupos de cuatro personas como máximo. No necesitas tener guitarra: te la prestamos.',
            q: 'En estas clases…', options: ['los grupos son pequeños.', 'hay que comprar una guitarra.', 'es necesario saber tocar.'], answer: 0 },
        ],
      },
      {
        id: 't3', title: 'Tarea 3', type: 'match',
        instructions: 'Lea lo que cuentan tres personas sobre su vida. Relacione las preguntas (15–20) con los textos (A, B o C).',
        texts: [
          { id: 'A', title: 'A. Rosa', body: 'Trabajo como enfermera en un hospital de Sevilla. Dos semanas al mes tengo turno de noche, y eso es lo más difícil de mi trabajo, pero me encanta ayudar a la gente. En mi tiempo libre hago fotos: el año pasado gané un pequeño concurso de fotografía de mi barrio.' },
          { id: 'B', title: 'B. Andrés', body: 'Soy cocinero en un hotel de la costa. En verano trabajo muchísimo, pero en invierno el hotel cierra tres meses y aprovecho para viajar. Este año quiero ir a México para aprender recetas nuevas. Vivo con mi hermano, que también es cocinero.' },
          { id: 'C', title: 'C. Elena', body: 'Soy profesora de matemáticas en un instituto. Voy al trabajo en bicicleta porque vivo muy cerca. Los fines de semana juego al baloncesto en un equipo del barrio. Me gustaría vivir unos años en otro país, quizás en Irlanda, para mejorar mi inglés.' },
        ],
        options: [{ id: 'A', text: 'Rosa' }, { id: 'B', text: 'Andrés' }, { id: 'C', text: 'Elena' }],
        items: [
          { q: '¿Quién trabaja a veces de noche?', answer: 'A' },
          { q: '¿Quién tiene un familiar con la misma profesión?', answer: 'B' },
          { q: '¿Quién practica un deporte en equipo?', answer: 'C' },
          { q: '¿Quién ganó un premio?', answer: 'A' },
          { q: '¿Quién no trabaja durante una parte del año?', answer: 'B' },
          { q: '¿Quién quiere irse a vivir al extranjero?', answer: 'C' },
        ],
      },
      {
        id: 't4', title: 'Tarea 4', type: 'mc',
        instructions: 'Lea la noticia y conteste a las preguntas (21–25). Seleccione la respuesta correcta (a, b o c).',
        texts: [{ title: 'El pueblo que recuperó su escuela', body:
`Hace diez años, la escuela de Valdeluna, un pequeño pueblo de la sierra, cerró sus puertas. Solo quedaban tres niños y el ayuntamiento no podía pagar a una maestra. Muchas familias jóvenes se fueron a la ciudad y el pueblo se quedó casi vacío.

Pero todo cambió en 2021. Marta y Javier, una pareja de Zaragoza, decidieron trabajar desde casa y buscar un lugar tranquilo para vivir con sus hijos. Encontraron en internet una casa barata en Valdeluna y se mudaron allí. Poco después, otras dos familias siguieron su ejemplo, gracias a la buena conexión a internet que el pueblo instaló ese mismo año.

Hoy en Valdeluna viven once niños y la escuela ha vuelto a abrir. Tiene una sola aula, donde estudian juntos alumnos de cuatro a doce años. «Al principio me pareció difícil enseñar a niños de edades tan distintas», explica Lucía, la maestra, «pero los mayores ayudan a los pequeños y todos aprenden mucho».

Los vecinos mayores están encantados. «Antes el pueblo estaba muy triste. Ahora se oyen niños jugando en la plaza», dice Antonio, de 82 años. El ayuntamiento ya prepara un nuevo proyecto: abrir una tienda, porque ahora los vecinos tienen que ir a comprar al pueblo de al lado.` }],
        items: [
          { q: 'La escuela cerró porque…', options: ['el edificio era muy viejo.', 'había muy pocos alumnos.', 'la maestra se jubiló.'], answer: 1 },
          { q: 'Marta y Javier eligieron Valdeluna porque…', options: ['tenían familia allí.', 'encontraron trabajo en el pueblo.', 'querían tranquilidad y una casa barata.'], answer: 2 },
          { q: 'Otras familias llegaron al pueblo gracias a…', options: ['una buena conexión a internet.', 'la nueva escuela.', 'una ayuda del ayuntamiento.'], answer: 0 },
          { q: 'Según Lucía, en su clase…', options: ['hay demasiados alumnos.', 'todos los niños tienen la misma edad.', 'los mayores ayudan a los pequeños.'], answer: 2 },
          { q: 'Ahora, en Valdeluna…', options: ['los vecinos compran en otro pueblo.', 'hay una tienda nueva.', 'no hay niños en la plaza.'], answer: 0 },
        ],
      },
    ],
    listening: LISTENING,
    writing: WRITING.A2,
    speaking: SPEAKING.A2,
  },
}];
