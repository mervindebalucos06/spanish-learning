// DELE B2 practice content. Original texts written for this site in the DELE task formats.
// mc items: answer = index of the correct option. match items: answer = option id.
import { LISTENING } from './b2-listening.js';
import { WRITING } from './writing.js';
import { SPEAKING } from './speaking.js';

export const SETS = [{
  id: 'b2-1',
  title: 'Modelo 1',
  tests: {
    reading: [
      {
        id: 't1', title: 'Tarea 1', type: 'mc',
        instructions: 'Lea el texto y conteste a las preguntas (1–6). Seleccione la respuesta correcta (a, b o c).',
        texts: [{ title: 'La segunda vida de los objetos', body:
`Durante décadas, cuando una lavadora, un teléfono o una tostadora dejaba de funcionar, la respuesta más habitual era tirarlo y comprar uno nuevo. Repararlo solía resultar más caro, más lento o, sencillamente, imposible, porque los fabricantes no vendían piezas de recambio o diseñaban sus productos de forma que no pudieran abrirse sin romperlos. Sin embargo, algo está cambiando.

En los últimos años se han multiplicado en las ciudades europeas los llamados «cafés de reparación»: encuentros vecinales en los que voluntarios con conocimientos de electrónica, costura o carpintería ayudan gratuitamente a arreglar objetos estropeados. El primero nació en Ámsterdam en 2009 y hoy existen miles en todo el mundo. Sus organizadores insisten en que no se trata solo de ahorrar dinero. «Lo que buscamos es que la gente pierda el miedo a abrir sus aparatos y entienda cómo funcionan», explica la coordinadora de uno de estos espacios en Bilbao.

A este movimiento ciudadano se ha sumado la legislación. La Unión Europea aprobó en 2024 una directiva sobre el llamado «derecho a reparar», que obliga a los fabricantes de determinados electrodomésticos a ofrecer reparaciones a un precio razonable durante años después de la venta y a poner las piezas a disposición de talleres independientes. Para sus defensores, se trata de un paso decisivo contra la obsolescencia programada, es decir, la práctica de diseñar productos con una vida útil deliberadamente limitada.

No todos comparten el entusiasmo. Algunas asociaciones empresariales advierten de que la medida encarecerá los productos, ya que fabricar aparatos fáciles de desmontar exige cambiar los procesos de producción. Otros expertos señalan un problema distinto: la falta de profesionales. Tras años en los que reparar no era rentable, muchos talleres cerraron, y hoy faltan técnicos con la formación necesaria.

Con todo, los datos invitan al optimismo. Según las encuestas, la mayoría de los europeos preferiría reparar un aparato antes que sustituirlo si el coste fuera razonable. Y los beneficios medioambientales son evidentes: cada aparato que se repara es uno menos que fabricar, transportar y, tarde o temprano, convertir en residuo.` }],
        items: [
          { q: 'Según el texto, antes era poco habitual reparar los aparatos porque…', options: ['los consumidores preferían los modelos nuevos.', 'a menudo resultaba complicado o costoso.', 'los talleres cobraban demasiado.'], answer: 1 },
          { q: 'Los cafés de reparación pretenden, sobre todo,…', options: ['que los vecinos ahorren dinero.', 'vender piezas de segunda mano.', 'que la gente comprenda sus aparatos.'], answer: 2 },
          { q: 'La directiva europea obliga a los fabricantes a…', options: ['facilitar piezas a los talleres independientes.', 'reparar gratis todos sus productos.', 'cerrar los talleres no autorizados.'], answer: 0 },
          { q: 'La «obsolescencia programada» consiste en…', options: ['reparar los productos cada cierto tiempo.', 'fabricar productos para que duren poco.', 'programar los aparatos para que ahorren energía.'], answer: 1 },
          { q: 'Algunos expertos consideran que un obstáculo para la reparación es…', options: ['la escasez de técnicos preparados.', 'el precio de los cafés de reparación.', 'el rechazo de los consumidores.'], answer: 0 },
          { q: 'En el último párrafo, el autor se muestra…', options: ['pesimista sobre el futuro del sector.', 'neutral, sin tomar partido.', 'esperanzado por los datos disponibles.'], answer: 2 },
        ],
      },
      {
        id: 't2', title: 'Tarea 2', type: 'match',
        instructions: 'Lea las opiniones de cuatro personas sobre el teletrabajo. Relacione los enunciados (7–16) con los textos (A, B, C o D).',
        texts: [
          { id: 'A', title: 'A. Raquel, diseñadora gráfica', body: 'Trabajo desde casa desde hace tres años y no volvería a la oficina por nada del mundo. Me ahorro casi dos horas diarias de transporte, que ahora dedico a correr o a cocinar con calma. Es verdad que hay que ser muy disciplinada: me impongo un horario fijo y nunca trabajo en pijama, aunque parezca una tontería. Lo único que echo de menos son las charlas informales con mis compañeros, de las que a veces salían las mejores ideas.' },
          { id: 'B', title: 'B. Ignacio, jefe de un equipo de ventas', body: 'Para mí, el teletrabajo total fue una decepción. Pensé que ganaríamos en productividad, pero con el tiempo noté que los nuevos empleados tardaban mucho más en aprender, porque no podían observar a los veteranos. Ahora venimos a la oficina tres días por semana y el ambiente ha mejorado muchísimo. Eso sí, reconozco que a los empleados con hijos pequeños la flexibilidad les ha cambiado la vida.' },
          { id: 'C', title: 'C. Marta, traductora', body: 'Siempre he trabajado por mi cuenta, así que para mí la generalización del teletrabajo no cambió nada. Lo que sí he notado es que ahora hay mucha más competencia: empresas de todo el mundo contratan a gente que vive en países donde la vida es más barata, y eso ha hecho bajar las tarifas. Para no sentirme tan aislada, alquilo una mesa en un espacio de trabajo compartido dos días a la semana.' },
          { id: 'D', title: 'D. Daniel, programador', body: 'Gracias al teletrabajo me mudé de Madrid a un pueblo de Asturias. Pago la mitad de alquiler y vivo rodeado de naturaleza. Ahora bien, no todo es tan idílico: la conexión a internet falla a menudo y en invierno el pueblo se queda casi vacío. Además, he comprobado que en mi empresa, a la hora de ascender a alguien, se tiene más en cuenta a quienes están físicamente en la oficina.' },
        ],
        options: [{ id: 'A', text: 'Raquel' }, { id: 'B', text: 'Ignacio' }, { id: 'C', text: 'Marta' }, { id: 'D', text: 'Daniel' }],
        items: [
          { q: 'Cree que trabajar a distancia perjudica las posibilidades de promoción.', answer: 'D' },
          { q: 'Reconoce que el trabajo en remoto beneficia a algunos trabajadores.', answer: 'B' },
          { q: 'Sigue rutinas estrictas para trabajar bien.', answer: 'A' },
          { q: 'Su situación laboral no cambió cuando se extendió el teletrabajo.', answer: 'C' },
          { q: 'Sus ingresos se han visto afectados por la competencia internacional.', answer: 'C' },
          { q: 'Ha reducido sus gastos de vivienda.', answer: 'D' },
          { q: 'Echa de menos los intercambios espontáneos con los colegas.', answer: 'A' },
          { q: 'Considera que el teletrabajo dificulta la formación de los recién llegados.', answer: 'B' },
          { q: 'Paga por un espacio para no trabajar siempre sola.', answer: 'C' },
          { q: 'Dedica a actividades personales el tiempo que antes perdía en desplazamientos.', answer: 'A' },
        ],
      },
      {
        id: 't3', title: 'Tarea 3', type: 'match',
        instructions: 'Lea el texto, del que se han extraído seis fragmentos. Elija el fragmento (A–H) que corresponde a cada hueco (17–22). Hay dos fragmentos que no debe elegir.',
        texts: [{ title: 'El tomate, de sospechoso a imprescindible', body:
`Hoy resulta difícil imaginar la cocina mediterránea sin el tomate. Sin embargo, durante mucho tiempo los europeos lo miraron con desconfianza. [17]

La planta llegó a Europa en el siglo XVI desde América, donde los pueblos de Mesoamérica la cultivaban desde hacía siglos. [18] Durante décadas se cultivó en los jardines como planta ornamental, por el llamativo color de sus frutos.

La desconfianza tenía cierta lógica. El tomate pertenece a la misma familia que algunas plantas venenosas bien conocidas en Europa, como la belladona. [19]

Fue en el sur de Europa, especialmente en España e Italia, donde antes se perdió el miedo. [20] Ya en el siglo XVIII aparecen recetas con tomate en recetarios italianos.

En el norte del continente, en cambio, la aceptación fue mucho más lenta. [21]

Hoy el tomate es una de las hortalizas más consumidas del mundo, y su historia nos recuerda algo interesante: [22]` }],
        options: [
          { id: 'A', text: 'En algunas regiones su consumo no se generalizó hasta bien entrado el siglo XIX.' },
          { id: 'B', text: 'Muchos lo consideraban incluso peligroso para la salud.' },
          { id: 'C', text: 'Por eso los médicos de la época lo recetaban como remedio contra el resfriado.' },
          { id: 'D', text: 'lo que hoy nos parece tradicional fue, en su día, una novedad que despertaba recelo.' },
          { id: 'E', text: 'Los primeros cultivadores europeos lo llamaron «manzana de oro», pero no se atrevían a comerlo.' },
          { id: 'F', text: 'Allí las clases populares empezaron a incorporarlo a sus platos, quizá porque el hambre pesaba más que las supersticiones.' },
          { id: 'G', text: 'Los agricultores americanos dejaron de cultivarlo cuando llegaron los europeos.' },
          { id: 'H', text: 'Además, sus hojas y tallos contienen sustancias que, en grandes cantidades, pueden resultar tóxicas.' },
        ],
        items: [
          { q: 'Hueco 17', answer: 'B' },
          { q: 'Hueco 18', answer: 'E' },
          { q: 'Hueco 19', answer: 'H' },
          { q: 'Hueco 20', answer: 'F' },
          { q: 'Hueco 21', answer: 'A' },
          { q: 'Hueco 22', answer: 'D' },
        ],
      },
      {
        id: 't4', title: 'Tarea 4', type: 'mc',
        instructions: 'Lea el texto y rellene los huecos (23–36). Seleccione la opción correcta (a, b o c).',
        texts: [{ title: 'Aprendí a cocinar a los treinta', body:
`Hasta los treinta años, mi relación con la cocina se limitaba a calentar platos precocinados. No es que no me [23] comer bien; simplemente nunca había tenido tiempo ni paciencia para aprender. Todo cambió el día en que mi médica me [24] que, si no cambiaba mis hábitos, tendría problemas de salud antes de los cuarenta.

Esa misma semana me apunté a un curso de cocina para principiantes. El primer día, el profesor nos pidió que [25] una tortilla de patatas. La mía, por supuesto, acabó pegada a la sartén, pero él, [26] de reírse, me explicó con calma qué había hecho mal.

Lo que más me sorprendió [27] que cocinar no era tan complicado como yo creía. Bastaba [28] organizarse bien y tener a mano los ingredientes. Poco a poco fui ganando confianza y, al cabo de unos meses, ya era capaz de preparar una cena para seis personas sin [29] nervioso.

Hoy cocino casi todos los días, y no solo porque sea más sano, [30] porque me relaja. Cuando llego a casa [31] un día difícil, cortar verduras me ayuda a desconectar. Mis amigos, que antes se reían de mí, ahora me piden que les [32] recetas.

Si tuviera que dar un consejo a alguien que [33] en mi situación, le diría que empezara por platos sencillos y que no se [34] si algo sale mal. Al fin y al cabo, nadie nace [35]. Y, sobre todo, que no espere a que un médico se lo diga: cuanto antes empiece, [36].` }],
        items: [
          { q: 'Hueco 23', options: ['gustara', 'gustaba', 'gustaría'], answer: 0 },
          { q: 'Hueco 24', options: ['decía', 'dijo', 'diga'], answer: 1 },
          { q: 'Hueco 25', options: ['preparemos', 'preparáramos', 'preparamos'], answer: 1 },
          { q: 'Hueco 26', options: ['en lugar', 'a pesar', 'a cambio'], answer: 0 },
          { q: 'Hueco 27', options: ['era', 'sería', 'fue'], answer: 2 },
          { q: 'Hueco 28', options: ['con', 'de', 'en'], answer: 0 },
          { q: 'Hueco 29', options: ['ponerse', 'ponerme', 'poniéndome'], answer: 1 },
          { q: 'Hueco 30', options: ['sino', 'pero', 'sin embargo'], answer: 0 },
          { q: 'Hueco 31', options: ['tras de', 'después de', 'antes de'], answer: 1 },
          { q: 'Hueco 32', options: ['paso', 'pase', 'pasara'], answer: 1 },
          { q: 'Hueco 33', options: ['está', 'estuviera', 'estaría'], answer: 1 },
          { q: 'Hueco 34', options: ['agobie', 'agobia', 'agobiara'], answer: 2 },
          { q: 'Hueco 35', options: ['sabiendo', 'sabido', 'saber'], answer: 0 },
          { q: 'Hueco 36', options: ['más bien', 'mejor', 'lo mejor'], answer: 1 },
        ],
      },
    ],
    listening: LISTENING,
    writing: WRITING.B2,
    speaking: SPEAKING.B2,
  },
}];
