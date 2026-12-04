// DELE B1 practice content. Original texts written for this site in the DELE task formats.
// mc items: answer = index of the correct option. match items: answer = option id.
import { LISTENING } from './b1-listening.js';
import { WRITING } from './writing.js';
import { SPEAKING } from './speaking.js';

export const SETS = [{
  id: 'b1-1',
  title: 'Modelo 1',
  tests: {
    reading: [
      {
        id: 't1', title: 'Tarea 1', type: 'match',
        instructions: 'Lea lo que dicen seis personas sobre lo que buscan y los diez anuncios de actividades. Relacione a cada persona (1–6) con el anuncio adecuado (A–J). Hay cuatro anuncios que no debe seleccionar.',
        people: true,
        options: [
          { id: 'A', text: 'COCINA SALUDABLE. Taller intensivo los domingos por la mañana. Aprenderás a preparar menús equilibrados para toda la semana sin pasar horas en la cocina.' },
          { id: 'B', text: 'COCINA JAPONESA. Sushi, ramen y otras recetas tradicionales. Martes y jueves de 18:00 a 20:00. Ingredientes incluidos.' },
          { id: 'C', text: 'PROTECTORA DE ANIMALES «HUELLAS». Buscamos voluntarios para pasear a nuestros perros los fines de semana. No se necesita experiencia, solo ganas de ayudar.' },
          { id: 'D', text: 'JAPONÉS EXPRÉS. Ocho clases pensadas para viajeros: vocabulario y frases útiles para el aeropuerto, el hotel y el restaurante.' },
          { id: 'E', text: 'PILATES PARA LA ESPALDA. Grupos reducidos y ejercicios suaves, especialmente para personas que trabajan muchas horas sentadas.' },
          { id: 'F', text: 'MARATÓN DE MONTAÑA. Entrenamiento intensivo para corredores con experiencia que quieran preparar carreras de larga distancia.' },
          { id: 'G', text: 'TECNOLOGÍA SIN MIEDO. Curso para mayores de 65 años: aprende a enviar mensajes, hacer fotos y llamar por vídeo desde el móvil.' },
          { id: 'H', text: 'FOTOGRAFÍA CON EL MÓVIL. Saca el máximo partido a la cámara de tu teléfono: paisajes, retratos y fotos de viaje.' },
          { id: 'I', text: 'FOTOGRAFÍA PROFESIONAL. Técnicas avanzadas de iluminación en estudio. Imprescindible tener cámara réflex propia.' },
          { id: 'J', text: 'CLÍNICA VETERINARIA busca auxiliar con experiencia. Contrato a media jornada, horario de mañana.' },
        ],
        items: [
          { q: 'SOFÍA: «Trabajo toda la semana y solo tengo libres los domingos. Quiero aprender a cocinar platos sanos y sencillos.»', answer: 'A' },
          { q: 'MARTÍN: «Me encantan los animales y me gustaría hacer algo útil en mi tiempo libre, aunque no me paguen.»', answer: 'C' },
          { q: 'IRENE: «En primavera viajo a Japón y quiero aprender algunas expresiones básicas antes del viaje.»', answer: 'D' },
          { q: 'HUGO: «Paso el día delante del ordenador y me duele la espalda. Busco una actividad tranquila.»', answer: 'E' },
          { q: 'CARMEN: «Tengo 72 años y quiero aprender a usar el móvil para ver a mis nietos por videollamada.»', answer: 'G' },
          { q: 'PABLO: «Quiero que mis fotos de viaje sean mejores, pero no tengo cámara; solo uso el teléfono.»', answer: 'H' },
        ],
      },
      {
        id: 't2', title: 'Tarea 2', type: 'mc',
        instructions: 'Lea el texto y conteste a las preguntas (7–12). Seleccione la respuesta correcta (a, b o c).',
        texts: [{ title: 'La siesta: ¿costumbre o necesidad?', body:
`La siesta es una de las costumbres españolas más conocidas en el mundo, aunque, según varias encuestas, menos de un 20 % de los españoles la duerme todos los días. El ritmo de vida de las ciudades, con jornadas de trabajo largas y desplazamientos de más de una hora, hace que muchas personas no tengan tiempo para descansar después de comer.

Sin embargo, cada vez más estudios científicos recomiendan este pequeño descanso. Según los expertos, después de comer el cuerpo experimenta de forma natural una bajada de energía que no depende solo de la comida, sino también de nuestro reloj biológico. Una siesta corta ayuda a recuperar la concentración, mejora la memoria y reduce el estrés.

Eso sí, la duración es fundamental. Los especialistas aconsejan que no dure más de veinte o treinta minutos. Si dormimos más tiempo, entramos en el sueño profundo y, al despertar, nos sentimos cansados y de mal humor. Además, una siesta demasiado larga puede hacer que por la noche nos cueste dormirnos.

Algunas empresas ya han tomado nota. En Japón y en Estados Unidos hay compañías que ofrecen a sus empleados salas de descanso con sillones cómodos y luz suave. En España, una empresa tecnológica de Barcelona instaló hace dos años una de estas salas y, según su directora, los resultados han sido muy positivos: «Los trabajadores están más contentos y cometen menos errores por la tarde».

No todo el mundo está de acuerdo. Algunos psicólogos advierten que la siesta no es para todos: las personas que sufren insomnio deberían evitarla, porque puede empeorar su problema. Para ellas, es mejor dar un paseo corto al aire libre después de comer, que también ayuda a recuperar la energía.

En cualquier caso, los expertos coinciden en una idea: la siesta no puede sustituir el descanso nocturno. Dormir entre siete y ocho horas por la noche sigue siendo la mejor manera de cuidar nuestra salud.` }],
        items: [
          { q: 'Según el texto, muchos españoles no duermen la siesta porque…', options: ['no les gusta.', 'creen que es mala para la salud.', 'no tienen tiempo.'], answer: 2 },
          { q: 'La bajada de energía después de comer se debe…', options: ['también a nuestro reloj biológico.', 'solo a lo que comemos.', 'al estrés del trabajo.'], answer: 0 },
          { q: 'Si la siesta dura más de media hora,…', options: ['la memoria mejora todavía más.', 'podemos despertarnos cansados.', 'dormimos mejor por la noche.'], answer: 1 },
          { q: 'La empresa de Barcelona…', options: ['obliga a sus empleados a dormir la siesta.', 'copió la idea de una empresa japonesa.', 'ha notado mejoras en sus trabajadores.'], answer: 2 },
          { q: 'A las personas con insomnio, los psicólogos les recomiendan…', options: ['dormir una siesta más larga.', 'caminar un poco después de comer.', 'no comer a mediodía.'], answer: 1 },
          { q: 'La idea principal del último párrafo es que…', options: ['la siesta es más importante que el sueño nocturno.', 'hay que dormir bien por la noche.', 'quien duerme la siesta necesita dormir menos por la noche.'], answer: 1 },
        ],
      },
      {
        id: 't3', title: 'Tarea 3', type: 'match',
        instructions: 'Lea los textos de tres personas que viven en el extranjero. Relacione las preguntas (13–18) con los textos (A, B o C).',
        texts: [
          { id: 'A', title: 'A. Gabriela, de Buenos Aires a Madrid', body: 'Llegué a Madrid hace cuatro años con una beca para hacer un máster. Al principio todo me parecía caro y echaba de menos a mi familia, sobre todo los domingos, porque en Buenos Aires siempre comíamos juntos. Lo que más me sorprendió fue el horario: aquí se cena tardísimo. Ahora trabajo en una editorial y estoy muy contenta, aunque el alquiler se lleva casi la mitad de mi sueldo. Mis padres vinieron a verme el verano pasado y les encantó la ciudad.' },
          { id: 'B', title: 'B. Tomás, de Zaragoza a Berlín', body: 'Me fui a Berlín porque en mi ciudad no encontraba trabajo como ingeniero. El idioma fue lo más difícil: los primeros meses solo hablaba inglés en la oficina y me sentía un poco aislado. Me apunté a un curso intensivo de alemán y ahora ya puedo mantener una conversación. Lo que más valoro es el equilibrio entre el trabajo y la vida personal: salgo de la oficina a las cinco y tengo tiempo para hacer deporte. Lo que no soporto es el invierno, tan largo y oscuro.' },
          { id: 'C', title: 'C. Lucía, de Guadalajara a Montreal', body: 'Vine a Canadá con mi marido, que consiguió un puesto en la universidad. Yo dejé mi trabajo de enfermera en México y tuve que volver a estudiar para que me reconocieran el título, algo que me llevó casi dos años. Fue duro, pero valió la pena. Lo mejor de Montreal es la cantidad de actividades culturales gratuitas y lo bien que funciona el transporte público. En casa hablamos español para que nuestros hijos no pierdan el idioma.' },
        ],
        options: [{ id: 'A', text: 'Gabriela' }, { id: 'B', text: 'Tomás' }, { id: 'C', text: 'Lucía' }],
        items: [
          { q: '¿Quién tuvo que estudiar de nuevo para trabajar en su profesión?', answer: 'C' },
          { q: '¿Quién gasta gran parte de su salario en la vivienda?', answer: 'A' },
          { q: '¿Quién se mudó por el trabajo de su pareja?', answer: 'C' },
          { q: '¿Quién al principio usaba en el trabajo una lengua distinta a la del país?', answer: 'B' },
          { q: '¿Quién recibió la visita de su familia?', answer: 'A' },
          { q: '¿Quién valora tener tiempo libre después del trabajo?', answer: 'B' },
        ],
      },
      {
        id: 't4', title: 'Tarea 4', type: 'match',
        instructions: 'Lea el texto, del que se han extraído seis fragmentos. Elija el fragmento (A–H) que corresponde a cada hueco (19–24). Hay dos fragmentos que no debe elegir.',
        texts: [{ title: 'Las mermeladas de Mercedes', body:
`Mercedes Ruiz tenía 58 años cuando perdió su trabajo en una fábrica de zapatos de Elche. [19] «Pensé que a mi edad nadie me iba a contratar», recuerda.

Durante meses, para no pasar el día en casa sin hacer nada, empezó a preparar mermeladas con la fruta de su huerto, siguiendo las recetas de su abuela. [20] Al principio las regalaba a sus vecinos y amigos, que no paraban de pedirle más.

Un día, su hija le propuso venderlas en el mercado de los sábados. [21] Sin embargo, aquel primer sábado vendió todos los botes en solo dos horas.

Hoy, cinco años después, Mercedes tiene una pequeña empresa con cuatro empleadas. [22] Sus productos se venden en tiendas de toda España y también por internet.

A pesar del éxito, Mercedes no ha cambiado su forma de trabajar. [23] «Si una fruta no está en su mejor momento, no la uso», explica.

Su consejo para otras personas en su situación es claro: [24]` }],
        options: [
          { id: 'A', text: 'Sigue utilizando solo fruta de temporada, comprada a agricultores de la zona.' },
          { id: 'B', text: '«Nunca es tarde para empezar algo nuevo, sobre todo si es algo que te gusta».' },
          { id: 'C', text: 'Por eso decidió estudiar informática en la universidad.' },
          { id: 'D', text: 'Era la primera vez que se quedaba sin empleo después de más de treinta años trabajando.' },
          { id: 'E', text: 'Todas ellas, como Mercedes, tenían más de cincuenta años cuando empezaron a trabajar allí.' },
          { id: 'F', text: 'Le salían tan buenas que pronto tuvo más botes de los que su familia podía comer.' },
          { id: 'G', text: 'Las fábricas de la zona necesitaban muchos trabajadores con experiencia.' },
          { id: 'H', text: 'Mercedes no estaba muy convencida, porque pensaba que nadie iba a pagar por algo tan sencillo.' },
        ],
        items: [
          { q: 'Hueco 19', answer: 'D' },
          { q: 'Hueco 20', answer: 'F' },
          { q: 'Hueco 21', answer: 'H' },
          { q: 'Hueco 22', answer: 'E' },
          { q: 'Hueco 23', answer: 'A' },
          { q: 'Hueco 24', answer: 'B' },
        ],
      },
      {
        id: 't5', title: 'Tarea 5', type: 'mc',
        instructions: 'Lea el texto y rellene los huecos (25–30). Seleccione la opción correcta (a, b o c).',
        texts: [{ title: 'Correo de Clara', body:
`Querido Andrés:

Te escribo para [25] las gracias por el regalo de cumpleaños. ¡Me encantó el libro! Ya [26] he leído casi la mitad.

La fiesta fue muy divertida, aunque me dio pena que tú no [27] venir. Vinieron casi todos mis compañeros de la universidad y estuvimos bailando [28] las tres de la mañana.

Por cierto, el mes que viene voy a ir a Granada. Si [29] tiempo, me gustaría que nos viéramos para tomar algo. Avísame cuando [30] tus horarios.

Un abrazo,
Clara` }],
        items: [
          { q: 'Hueco 25', options: ['dar', 'decir', 'hacer'], answer: 0 },
          { q: 'Hueco 26', options: ['le', 'lo', 'la'], answer: 1 },
          { q: 'Hueco 27', options: ['pudiste', 'pudieras', 'podías'], answer: 1 },
          { q: 'Hueco 28', options: ['durante', 'desde', 'hasta'], answer: 2 },
          { q: 'Hueco 29', options: ['tienes', 'tengas', 'tendrás'], answer: 0 },
          { q: 'Hueco 30', options: ['sabes', 'sabrás', 'sepas'], answer: 2 },
        ],
      },
    ],
    listening: LISTENING,
    writing: WRITING.B1,
    speaking: SPEAKING.B1,
  },
}];
