import { group, test, eq, ok } from './harness.js';
import { conjugate, getVerb, VERBS, TENSES, stripPronoun } from '../js/lib/conjugate.js';

// Reference conjugations, written out by hand. Each string is the six forms
// yo / tú / él / nosotros / vosotros / ellos.
const REF = {
  hablar: {
    present: 'hablo hablas habla hablamos habláis hablan',
    preterite: 'hablé hablaste habló hablamos hablasteis hablaron',
    imperfect: 'hablaba hablabas hablaba hablábamos hablabais hablaban',
    future: 'hablaré hablarás hablará hablaremos hablaréis hablarán',
    conditional: 'hablaría hablarías hablaría hablaríamos hablaríais hablarían',
    subjunctive: 'hable hables hable hablemos habléis hablen',
  },
  comer: {
    present: 'como comes come comemos coméis comen',
    preterite: 'comí comiste comió comimos comisteis comieron',
    imperfect: 'comía comías comía comíamos comíais comían',
    future: 'comeré comerás comerá comeremos comeréis comerán',
    conditional: 'comería comerías comería comeríamos comeríais comerían',
    subjunctive: 'coma comas coma comamos comáis coman',
  },
  vivir: {
    present: 'vivo vives vive vivimos vivís viven',
    preterite: 'viví viviste vivió vivimos vivisteis vivieron',
    imperfect: 'vivía vivías vivía vivíamos vivíais vivían',
    future: 'viviré vivirás vivirá viviremos viviréis vivirán',
    conditional: 'viviría vivirías viviría viviríamos viviríais vivirían',
    subjunctive: 'viva vivas viva vivamos viváis vivan',
  },
  ser: {
    present: 'soy eres es somos sois son',
    preterite: 'fui fuiste fue fuimos fuisteis fueron',
    imperfect: 'era eras era éramos erais eran',
    future: 'seré serás será seremos seréis serán',
    conditional: 'sería serías sería seríamos seríais serían',
    subjunctive: 'sea seas sea seamos seáis sean',
  },
  estar: {
    present: 'estoy estás está estamos estáis están',
    preterite: 'estuve estuviste estuvo estuvimos estuvisteis estuvieron',
    imperfect: 'estaba estabas estaba estábamos estabais estaban',
    future: 'estaré estarás estará estaremos estaréis estarán',
    subjunctive: 'esté estés esté estemos estéis estén',
  },
  ir: {
    present: 'voy vas va vamos vais van',
    preterite: 'fui fuiste fue fuimos fuisteis fueron',
    imperfect: 'iba ibas iba íbamos ibais iban',
    future: 'iré irás irá iremos iréis irán',
    conditional: 'iría irías iría iríamos iríais irían',
    subjunctive: 'vaya vayas vaya vayamos vayáis vayan',
  },
  tener: {
    present: 'tengo tienes tiene tenemos tenéis tienen',
    preterite: 'tuve tuviste tuvo tuvimos tuvisteis tuvieron',
    imperfect: 'tenía tenías tenía teníamos teníais tenían',
    future: 'tendré tendrás tendrá tendremos tendréis tendrán',
    conditional: 'tendría tendrías tendría tendríamos tendríais tendrían',
    subjunctive: 'tenga tengas tenga tengamos tengáis tengan',
  },
  hacer: {
    present: 'hago haces hace hacemos hacéis hacen',
    preterite: 'hice hiciste hizo hicimos hicisteis hicieron',
    future: 'haré harás hará haremos haréis harán',
    conditional: 'haría harías haría haríamos haríais harían',
    subjunctive: 'haga hagas haga hagamos hagáis hagan',
  },
  poder: {
    present: 'puedo puedes puede podemos podéis pueden',
    preterite: 'pude pudiste pudo pudimos pudisteis pudieron',
    future: 'podré podrás podrá podremos podréis podrán',
    subjunctive: 'pueda puedas pueda podamos podáis puedan',
  },
  decir: {
    present: 'digo dices dice decimos decís dicen',
    preterite: 'dije dijiste dijo dijimos dijisteis dijeron',
    future: 'diré dirás dirá diremos diréis dirán',
    subjunctive: 'diga digas diga digamos digáis digan',
  },
  venir: {
    present: 'vengo vienes viene venimos venís vienen',
    preterite: 'vine viniste vino vinimos vinisteis vinieron',
    future: 'vendré vendrás vendrá vendremos vendréis vendrán',
    subjunctive: 'venga vengas venga vengamos vengáis vengan',
  },
  poner: {
    present: 'pongo pones pone ponemos ponéis ponen',
    preterite: 'puse pusiste puso pusimos pusisteis pusieron',
    future: 'pondré pondrás pondrá pondremos pondréis pondrán',
    subjunctive: 'ponga pongas ponga pongamos pongáis pongan',
  },
  salir: {
    present: 'salgo sales sale salimos salís salen',
    preterite: 'salí saliste salió salimos salisteis salieron',
    future: 'saldré saldrás saldrá saldremos saldréis saldrán',
    subjunctive: 'salga salgas salga salgamos salgáis salgan',
  },
  querer: {
    present: 'quiero quieres quiere queremos queréis quieren',
    preterite: 'quise quisiste quiso quisimos quisisteis quisieron',
    future: 'querré querrás querrá querremos querréis querrán',
    subjunctive: 'quiera quieras quiera queramos queráis quieran',
  },
  saber: {
    present: 'sé sabes sabe sabemos sabéis saben',
    preterite: 'supe supiste supo supimos supisteis supieron',
    future: 'sabré sabrás sabrá sabremos sabréis sabrán',
    subjunctive: 'sepa sepas sepa sepamos sepáis sepan',
  },
  dar: {
    present: 'doy das da damos dais dan',
    preterite: 'di diste dio dimos disteis dieron',
    imperfect: 'daba dabas daba dábamos dabais daban',
    subjunctive: 'dé des dé demos deis den',
  },
  ver: {
    present: 'veo ves ve vemos veis ven',
    preterite: 'vi viste vio vimos visteis vieron',
    imperfect: 'veía veías veía veíamos veíais veían',
    future: 'veré verás verá veremos veréis verán',
    subjunctive: 'vea veas vea veamos veáis vean',
  },
  haber: {
    present: 'he has ha hemos habéis han',
    preterite: 'hube hubiste hubo hubimos hubisteis hubieron',
    future: 'habré habrás habrá habremos habréis habrán',
    subjunctive: 'haya hayas haya hayamos hayáis hayan',
  },
  traer: {
    present: 'traigo traes trae traemos traéis traen',
    preterite: 'traje trajiste trajo trajimos trajisteis trajeron',
    subjunctive: 'traiga traigas traiga traigamos traigáis traigan',
  },
  conducir: {
    present: 'conduzco conduces conduce conducimos conducís conducen',
    preterite: 'conduje condujiste condujo condujimos condujisteis condujeron',
    subjunctive: 'conduzca conduzcas conduzca conduzcamos conduzcáis conduzcan',
  },
  'oír': {
    present: 'oigo oyes oye oímos oís oyen',
    preterite: 'oí oíste oyó oímos oísteis oyeron',
    imperfect: 'oía oías oía oíamos oíais oían',
    future: 'oiré oirás oirá oiremos oiréis oirán',
    conditional: 'oiría oirías oiría oiríamos oiríais oirían',
    subjunctive: 'oiga oigas oiga oigamos oigáis oigan',
  },
  leer: {
    present: 'leo lees lee leemos leéis leen',
    preterite: 'leí leíste leyó leímos leísteis leyeron',
    subjunctive: 'lea leas lea leamos leáis lean',
  },
  conocer: {
    present: 'conozco conoces conoce conocemos conocéis conocen',
    subjunctive: 'conozca conozcas conozca conozcamos conozcáis conozcan',
  },
  pensar: {
    present: 'pienso piensas piensa pensamos pensáis piensan',
    preterite: 'pensé pensaste pensó pensamos pensasteis pensaron',
    subjunctive: 'piense pienses piense pensemos penséis piensen',
  },
  cerrar: {
    present: 'cierro cierras cierra cerramos cerráis cierran',
    subjunctive: 'cierre cierres cierre cerremos cerréis cierren',
  },
  recordar: {
    present: 'recuerdo recuerdas recuerda recordamos recordáis recuerdan',
    subjunctive: 'recuerde recuerdes recuerde recordemos recordéis recuerden',
  },
  entender: {
    present: 'entiendo entiendes entiende entendemos entendéis entienden',
    subjunctive: 'entienda entiendas entienda entendamos entendáis entiendan',
  },
  volver: {
    present: 'vuelvo vuelves vuelve volvemos volvéis vuelven',
    preterite: 'volví volviste volvió volvimos volvisteis volvieron',
    subjunctive: 'vuelva vuelvas vuelva volvamos volváis vuelvan',
  },
  encontrar: {
    present: 'encuentro encuentras encuentra encontramos encontráis encuentran',
    subjunctive: 'encuentre encuentres encuentre encontremos encontréis encuentren',
  },
  dormir: {
    present: 'duermo duermes duerme dormimos dormís duermen',
    preterite: 'dormí dormiste durmió dormimos dormisteis durmieron',
    subjunctive: 'duerma duermas duerma durmamos durmáis duerman',
  },
  sentir: {
    present: 'siento sientes siente sentimos sentís sienten',
    preterite: 'sentí sentiste sintió sentimos sentisteis sintieron',
    subjunctive: 'sienta sientas sienta sintamos sintáis sientan',
  },
  preferir: {
    present: 'prefiero prefieres prefiere preferimos preferís prefieren',
    preterite: 'preferí preferiste prefirió preferimos preferisteis prefirieron',
    subjunctive: 'prefiera prefieras prefiera prefiramos prefiráis prefieran',
  },
  pedir: {
    present: 'pido pides pide pedimos pedís piden',
    preterite: 'pedí pediste pidió pedimos pedisteis pidieron',
    subjunctive: 'pida pidas pida pidamos pidáis pidan',
  },
  repetir: {
    present: 'repito repites repite repetimos repetís repiten',
    preterite: 'repetí repetiste repitió repetimos repetisteis repitieron',
  },
  elegir: {
    present: 'elijo eliges elige elegimos elegís eligen',
    preterite: 'elegí elegiste eligió elegimos elegisteis eligieron',
    subjunctive: 'elija elijas elija elijamos elijáis elijan',
  },
  empezar: {
    present: 'empiezo empiezas empieza empezamos empezáis empiezan',
    preterite: 'empecé empezaste empezó empezamos empezasteis empezaron',
    subjunctive: 'empiece empieces empiece empecemos empecéis empiecen',
  },
  jugar: {
    present: 'juego juegas juega jugamos jugáis juegan',
    preterite: 'jugué jugaste jugó jugamos jugasteis jugaron',
    subjunctive: 'juegue juegues juegue juguemos juguéis jueguen',
  },
  buscar: {
    preterite: 'busqué buscaste buscó buscamos buscasteis buscaron',
    subjunctive: 'busque busques busque busquemos busquéis busquen',
  },
  llegar: {
    preterite: 'llegué llegaste llegó llegamos llegasteis llegaron',
    subjunctive: 'llegue llegues llegue lleguemos lleguéis lleguen',
  },
  pagar: {
    preterite: 'pagué pagaste pagó pagamos pagasteis pagaron',
    subjunctive: 'pague pagues pague paguemos paguéis paguen',
  },
  // ---- Advanced tenses and the verbs added for B2–C2 ----------------------
  abrir: { perfect: 'he abierto has abierto ha abierto hemos abierto habéis abierto han abierto' },
  romper: { pluperfect: 'había roto habías roto había roto habíamos roto habíais roto habían roto' },
  descubrir: { futurePerfect: 'habré descubierto habrás descubierto habrá descubierto habremos descubierto habréis descubierto habrán descubierto' },
  morir: {
    present: 'muero mueres muere morimos morís mueren',
    preterite: 'morí moriste murió morimos moristeis murieron',
    subjunctive: 'muera mueras muera muramos muráis mueran',
    perfect: 'he muerto has muerto ha muerto hemos muerto habéis muerto han muerto',
    imperfectSubjunctive: 'muriera murieras muriera muriéramos murierais murieran',
  },
  resolver: {
    present: 'resuelvo resuelves resuelve resolvemos resolvéis resuelven',
    conditionalPerfect: 'habría resuelto habrías resuelto habría resuelto habríamos resuelto habríais resuelto habrían resuelto',
  },
  devolver: {
    subjunctive: 'devuelva devuelvas devuelva devolvamos devolváis devuelvan',
    perfect: 'he devuelto has devuelto ha devuelto hemos devuelto habéis devuelto han devuelto',
  },
  seguir: {
    present: 'sigo sigues sigue seguimos seguís siguen',
    preterite: 'seguí seguiste siguió seguimos seguisteis siguieron',
    subjunctive: 'siga sigas siga sigamos sigáis sigan',
    imperfectSubjunctive: 'siguiera siguieras siguiera siguiéramos siguierais siguieran',
  },
  andar: {
    preterite: 'anduve anduviste anduvo anduvimos anduvisteis anduvieron',
    imperfectSubjunctive: 'anduviera anduvieras anduviera anduviéramos anduvierais anduvieran',
  },
  caber: {
    present: 'quepo cabes cabe cabemos cabéis caben',
    preterite: 'cupe cupiste cupo cupimos cupisteis cupieron',
    future: 'cabré cabrás cabrá cabremos cabréis cabrán',
    subjunctive: 'quepa quepas quepa quepamos quepáis quepan',
  },
  valer: {
    present: 'valgo vales vale valemos valéis valen',
    future: 'valdré valdrás valdrá valdremos valdréis valdrán',
    subjunctive: 'valga valgas valga valgamos valgáis valgan',
  },
  traducir: {
    present: 'traduzco traduces traduce traducimos traducís traducen',
    preterite: 'traduje tradujiste tradujo tradujimos tradujisteis tradujeron',
    imperfectSubjunctive: 'tradujera tradujeras tradujera tradujéramos tradujerais tradujeran',
  },
  caer: {
    present: 'caigo caes cae caemos caéis caen',
    preterite: 'caí caíste cayó caímos caísteis cayeron',
    subjunctive: 'caiga caigas caiga caigamos caigáis caigan',
    perfect: 'he caído has caído ha caído hemos caído habéis caído han caído',
  },
  creer: {
    preterite: 'creí creíste creyó creímos creísteis creyeron',
    imperfectSubjunctive: 'creyera creyeras creyera creyéramos creyerais creyeran',
  },
  construir: {
    present: 'construyo construyes construye construimos construís construyen',
    preterite: 'construí construiste construyó construimos construisteis construyeron',
    subjunctive: 'construya construyas construya construyamos construyáis construyan',
    perfect: 'he construido has construido ha construido hemos construido habéis construido han construido',
  },
  // ---- Verbs added to reach the 100 most used (first set) ------------------------------
  sacar: {
    preterite: 'saqué sacaste sacó sacamos sacasteis sacaron',
    subjunctive: 'saque saques saque saquemos saquéis saquen',
  },
  explicar: {
    preterite: 'expliqué explicaste explicó explicamos explicasteis explicaron',
    subjunctive: 'explique expliques explique expliquemos expliquéis expliquen',
  },
  comenzar: {
    present: 'comienzo comienzas comienza comenzamos comenzáis comienzan',
    preterite: 'comencé comenzaste comenzó comenzamos comenzasteis comenzaron',
    subjunctive: 'comience comiences comience comencemos comencéis comiencen',
  },
  perder: {
    present: 'pierdo pierdes pierde perdemos perdéis pierden',
    subjunctive: 'pierda pierdas pierda perdamos perdáis pierdan',
  },
  contar: {
    present: 'cuento cuentas cuenta contamos contáis cuentan',
    subjunctive: 'cuente cuentes cuente contemos contéis cuenten',
  },
  mostrar: {
    present: 'muestro muestras muestra mostramos mostráis muestran',
    subjunctive: 'muestre muestres muestre mostremos mostréis muestren',
  },
  servir: {
    present: 'sirvo sirves sirve servimos servís sirven',
    preterite: 'serví serviste sirvió servimos servisteis sirvieron',
    subjunctive: 'sirva sirvas sirva sirvamos sirváis sirvan',
  },
  parecer: {
    present: 'parezco pareces parece parecemos parecéis parecen',
    subjunctive: 'parezca parezcas parezca parezcamos parezcáis parezcan',
  },
  ofrecer: {
    present: 'ofrezco ofreces ofrece ofrecemos ofrecéis ofrecen',
    subjunctive: 'ofrezca ofrezcas ofrezca ofrezcamos ofrezcáis ofrezcan',
  },
  conseguir: {
    present: 'consigo consigues consigue conseguimos conseguís consiguen',
    preterite: 'conseguí conseguiste consiguió conseguimos conseguisteis consiguieron',
    subjunctive: 'consiga consigas consiga consigamos consigáis consigan',
  },
  mantener: {
    present: 'mantengo mantienes mantiene mantenemos mantenéis mantienen',
    preterite: 'mantuve mantuviste mantuvo mantuvimos mantuvisteis mantuvieron',
    future: 'mantendré mantendrás mantendrá mantendremos mantendréis mantendrán',
    subjunctive: 'mantenga mantengas mantenga mantengamos mantengáis mantengan',
  },
  producir: {
    present: 'produzco produces produce producimos producís producen',
    preterite: 'produje produjiste produjo produjimos produjisteis produjeron',
    subjunctive: 'produzca produzcas produzca produzcamos produzcáis produzcan',
    imperfectSubjunctive: 'produjera produjeras produjera produjéramos produjerais produjeran',
  },
  // ---- 100 more verbs ------------------------------------------------------
  tocar: { preterite: 'toqué tocaste tocó tocamos tocasteis tocaron', subjunctive: 'toque toques toque toquemos toquéis toquen' },
  practicar: { preterite: 'practiqué practicaste practicó practicamos practicasteis practicaron', subjunctive: 'practique practiques practique practiquemos practiquéis practiquen' },
  entregar: { preterite: 'entregué entregaste entregó entregamos entregasteis entregaron', subjunctive: 'entregue entregues entregue entreguemos entreguéis entreguen' },
  apagar: { preterite: 'apagué apagaste apagó apagamos apagasteis apagaron', subjunctive: 'apague apagues apague apaguemos apaguéis apaguen' },
  alcanzar: { preterite: 'alcancé alcanzaste alcanzó alcanzamos alcanzasteis alcanzaron', subjunctive: 'alcance alcances alcance alcancemos alcancéis alcancen' },
  organizar: { preterite: 'organicé organizaste organizó organizamos organizasteis organizaron', subjunctive: 'organice organices organice organicemos organicéis organicen' },
  utilizar: { preterite: 'utilicé utilizaste utilizó utilizamos utilizasteis utilizaron', subjunctive: 'utilice utilices utilice utilicemos utilicéis utilicen' },
  realizar: { preterite: 'realicé realizaste realizó realizamos realizasteis realizaron', subjunctive: 'realice realices realice realicemos realicéis realicen' },
  cruzar: { preterite: 'crucé cruzaste cruzó cruzamos cruzasteis cruzaron', subjunctive: 'cruce cruces cruce crucemos crucéis crucen' },
  almorzar: {
    present: 'almuerzo almuerzas almuerza almorzamos almorzáis almuerzan',
    preterite: 'almorcé almorzaste almorzó almorzamos almorzasteis almorzaron',
    subjunctive: 'almuerce almuerces almuerce almorcemos almorcéis almuercen',
  },
  colgar: {
    present: 'cuelgo cuelgas cuelga colgamos colgáis cuelgan',
    preterite: 'colgué colgaste colgó colgamos colgasteis colgaron',
    subjunctive: 'cuelgue cuelgues cuelgue colguemos colguéis cuelguen',
  },
  negar: {
    present: 'niego niegas niega negamos negáis niegan',
    preterite: 'negué negaste negó negamos negasteis negaron',
    subjunctive: 'niegue niegues niegue neguemos neguéis nieguen',
  },
  despertar: { present: 'despierto despiertas despierta despertamos despertáis despiertan', subjunctive: 'despierte despiertes despierte despertemos despertéis despierten' },
  defender: { present: 'defiendo defiendes defiende defendemos defendéis defienden', subjunctive: 'defienda defiendas defienda defendamos defendáis defiendan' },
  encender: { present: 'enciendo enciendes enciende encendemos encendéis encienden', subjunctive: 'encienda enciendas encienda encendamos encendáis enciendan' },
  recomendar: { present: 'recomiendo recomiendas recomienda recomendamos recomendáis recomiendan', subjunctive: 'recomiende recomiendes recomiende recomendemos recomendéis recomienden' },
  sugerir: {
    present: 'sugiero sugieres sugiere sugerimos sugerís sugieren',
    preterite: 'sugerí sugeriste sugirió sugerimos sugeristeis sugirieron',
    subjunctive: 'sugiera sugieras sugiera sugiramos sugiráis sugieran',
    imperfectSubjunctive: 'sugiriera sugirieras sugiriera sugiriéramos sugirierais sugirieran',
  },
  mentir: {
    present: 'miento mientes miente mentimos mentís mienten',
    preterite: 'mentí mentiste mintió mentimos mentisteis mintieron',
    subjunctive: 'mienta mientas mienta mintamos mintáis mientan',
  },
  costar: { present: 'cuesto cuestas cuesta costamos costáis cuestan', subjunctive: 'cueste cuestes cueste costemos costéis cuesten' },
  probar: { present: 'pruebo pruebas prueba probamos probáis prueban', subjunctive: 'pruebe pruebes pruebe probemos probéis prueben' },
  'soñar': { present: 'sueño sueñas sueña soñamos soñáis sueñan', subjunctive: 'sueñe sueñes sueñe soñemos soñéis sueñen' },
  volar: { present: 'vuelo vuelas vuela volamos voláis vuelan', subjunctive: 'vuele vueles vuele volemos voléis vuelen' },
  mover: { present: 'muevo mueves mueve movemos movéis mueven', subjunctive: 'mueva muevas mueva movamos mováis muevan' },
  vestir: {
    present: 'visto vistes viste vestimos vestís visten',
    preterite: 'vestí vestiste vistió vestimos vestisteis vistieron',
    subjunctive: 'vista vistas vista vistamos vistáis vistan',
  },
  despedir: {
    present: 'despido despides despide despedimos despedís despiden',
    preterite: 'despedí despediste despidió despedimos despedisteis despidieron',
    subjunctive: 'despida despidas despida despidamos despidáis despidan',
  },
  corregir: {
    present: 'corrijo corriges corrige corregimos corregís corrigen',
    preterite: 'corregí corregiste corrigió corregimos corregisteis corrigieron',
    subjunctive: 'corrija corrijas corrija corrijamos corrijáis corrijan',
  },
  escoger: { present: 'escojo escoges escoge escogemos escogéis escogen', subjunctive: 'escoja escojas escoja escojamos escojáis escojan' },
  dirigir: { present: 'dirijo diriges dirige dirigimos dirigís dirigen', subjunctive: 'dirija dirijas dirija dirijamos dirijáis dirijan' },
  agradecer: { present: 'agradezco agradeces agradece agradecemos agradecéis agradecen', subjunctive: 'agradezca agradezcas agradezca agradezcamos agradezcáis agradezcan' },
  crecer: { present: 'crezco creces crece crecemos crecéis crecen', subjunctive: 'crezca crezcas crezca crezcamos crezcáis crezcan' },
  nacer: { present: 'nazco naces nace nacemos nacéis nacen', subjunctive: 'nazca nazcas nazca nazcamos nazcáis nazcan', preterite: 'nací naciste nació nacimos nacisteis nacieron' },
  aparecer: { present: 'aparezco apareces aparece aparecemos aparecéis aparecen', subjunctive: 'aparezca aparezcas aparezca aparezcamos aparezcáis aparezcan' },
  reconocer: { present: 'reconozco reconoces reconoce reconocemos reconocéis reconocen', subjunctive: 'reconozca reconozcas reconozca reconozcamos reconozcáis reconozcan' },
  enviar: {
    present: 'envío envías envía enviamos enviáis envían',
    preterite: 'envié enviaste envió enviamos enviasteis enviaron',
    subjunctive: 'envíe envíes envíe enviemos enviéis envíen',
  },
  continuar: {
    present: 'continúo continúas continúa continuamos continuáis continúan',
    preterite: 'continué continuaste continuó continuamos continuasteis continuaron',
    subjunctive: 'continúe continúes continúe continuemos continuéis continúen',
  },
  obtener: {
    present: 'obtengo obtienes obtiene obtenemos obtenéis obtienen',
    preterite: 'obtuve obtuviste obtuvo obtuvimos obtuvisteis obtuvieron',
    future: 'obtendré obtendrás obtendrá obtendremos obtendréis obtendrán',
    subjunctive: 'obtenga obtengas obtenga obtengamos obtengáis obtengan',
    perfect: 'he obtenido has obtenido ha obtenido hemos obtenido habéis obtenido han obtenido',
  },
  contener: { present: 'contengo contienes contiene contenemos contenéis contienen', preterite: 'contuve contuviste contuvo contuvimos contuvisteis contuvieron', conditional: 'contendría contendrías contendría contendríamos contendríais contendrían' },
  detener: { present: 'detengo detienes detiene detenemos detenéis detienen', preterite: 'detuve detuviste detuvo detuvimos detuvisteis detuvieron', subjunctive: 'detenga detengas detenga detengamos detengáis detengan' },
  sostener: { present: 'sostengo sostienes sostiene sostenemos sostenéis sostienen', preterite: 'sostuve sostuviste sostuvo sostuvimos sostuvisteis sostuvieron', future: 'sostendré sostendrás sostendrá sostendremos sostendréis sostendrán' },
  suponer: {
    present: 'supongo supones supone suponemos suponéis suponen',
    preterite: 'supuse supusiste supuso supusimos supusisteis supusieron',
    future: 'supondré supondrás supondrá supondremos supondréis supondrán',
    perfect: 'he supuesto has supuesto ha supuesto hemos supuesto habéis supuesto han supuesto',
  },
  proponer: { preterite: 'propuse propusiste propuso propusimos propusisteis propusieron', subjunctive: 'proponga propongas proponga propongamos propongáis propongan', imperfectSubjunctive: 'propusiera propusieras propusiera propusiéramos propusierais propusieran' },
  componer: { present: 'compongo compones compone componemos componéis componen', perfect: 'he compuesto has compuesto ha compuesto hemos compuesto habéis compuesto han compuesto' },
  exponer: { preterite: 'expuse expusiste expuso expusimos expusisteis expusieron', conditional: 'expondría expondrías expondría expondríamos expondríais expondrían' },
  convenir: {
    present: 'convengo convienes conviene convenimos convenís convienen',
    preterite: 'convine conviniste convino convinimos convinisteis convinieron',
    future: 'convendré convendrás convendrá convendremos convendréis convendrán',
    subjunctive: 'convenga convengas convenga convengamos convengáis convengan',
  },
  prevenir: { present: 'prevengo previenes previene prevenimos prevenís previenen', preterite: 'previne previniste previno previnimos previnisteis previnieron' },
  atraer: {
    present: 'atraigo atraes atrae atraemos atraéis atraen',
    preterite: 'atraje atrajiste atrajo atrajimos atrajisteis atrajeron',
    subjunctive: 'atraiga atraigas atraiga atraigamos atraigáis atraigan',
    perfect: 'he atraído has atraído ha atraído hemos atraído habéis atraído han atraído',
  },
  distraer: { present: 'distraigo distraes distrae distraemos distraéis distraen', preterite: 'distraje distrajiste distrajo distrajimos distrajisteis distrajeron', imperfectSubjunctive: 'distrajera distrajeras distrajera distrajéramos distrajerais distrajeran' },
  reducir: { present: 'reduzco reduces reduce reducimos reducís reducen', preterite: 'reduje redujiste redujo redujimos redujisteis redujeron', subjunctive: 'reduzca reduzcas reduzca reduzcamos reduzcáis reduzcan' },
  introducir: { present: 'introduzco introduces introduce introducimos introducís introducen', preterite: 'introduje introdujiste introdujo introdujimos introdujisteis introdujeron' },
  deducir: { preterite: 'deduje dedujiste dedujo dedujimos dedujisteis dedujeron', subjunctive: 'deduzca deduzcas deduzca deduzcamos deduzcáis deduzcan' },
  deshacer: {
    present: 'deshago deshaces deshace deshacemos deshacéis deshacen',
    preterite: 'deshice deshiciste deshizo deshicimos deshicisteis deshicieron',
    future: 'desharé desharás deshará desharemos desharéis desharán',
    subjunctive: 'deshaga deshagas deshaga deshagamos deshagáis deshagan',
    perfect: 'he deshecho has deshecho ha deshecho hemos deshecho habéis deshecho han deshecho',
  },
  incluir: {
    present: 'incluyo incluyes incluye incluimos incluís incluyen',
    preterite: 'incluí incluiste incluyó incluimos incluisteis incluyeron',
    subjunctive: 'incluya incluyas incluya incluyamos incluyáis incluyan',
    imperfectSubjunctive: 'incluyera incluyeras incluyera incluyéramos incluyerais incluyeran',
    perfect: 'he incluido has incluido ha incluido hemos incluido habéis incluido han incluido',
  },
  destruir: { present: 'destruyo destruyes destruye destruimos destruís destruyen', subjunctive: 'destruya destruyas destruya destruyamos destruyáis destruyan' },
  contribuir: { preterite: 'contribuí contribuiste contribuyó contribuimos contribuisteis contribuyeron', subjunctive: 'contribuya contribuyas contribuya contribuyamos contribuyáis contribuyan' },
  distribuir: { present: 'distribuyo distribuyes distribuye distribuimos distribuís distribuyen', imperfectSubjunctive: 'distribuyera distribuyeras distribuyera distribuyéramos distribuyerais distribuyeran' },
  cubrir: { present: 'cubro cubres cubre cubrimos cubrís cubren', perfect: 'he cubierto has cubierto ha cubierto hemos cubierto habéis cubierto han cubierto' },
  describir: { perfect: 'he descrito has descrito ha descrito hemos descrito habéis descrito han descrito' },
  envolver: {
    present: 'envuelvo envuelves envuelve envolvemos envolvéis envuelven',
    subjunctive: 'envuelva envuelvas envuelva envolvamos envolváis envuelvan',
    perfect: 'he envuelto has envuelto ha envuelto hemos envuelto habéis envuelto han envuelto',
  },
  poseer: {
    preterite: 'poseí poseíste poseyó poseímos poseísteis poseyeron',
    imperfectSubjunctive: 'poseyera poseyeras poseyera poseyéramos poseyerais poseyeran',
    perfect: 'he poseído has poseído ha poseído hemos poseído habéis poseído han poseído',
  },
  perseguir: {
    present: 'persigo persigues persigue perseguimos perseguís persiguen',
    preterite: 'perseguí perseguiste persiguió perseguimos perseguisteis persiguieron',
    subjunctive: 'persiga persigas persiga persigamos persigáis persigan',
  },
  // Verbs from the A1–B2 course lessons
  acostar: { present: 'acuesto acuestas acuesta acostamos acostáis acuestan', subjunctive: 'acueste acuestes acueste acostemos acostéis acuesten' },
  aprobar: { present: 'apruebo apruebas aprueba aprobamos aprobáis aprueban', subjunctive: 'apruebe apruebes apruebe aprobemos aprobéis aprueben' },
  acordar: { present: 'acuerdo acuerdas acuerda acordamos acordáis acuerdan', subjunctive: 'acuerde acuerdes acuerde acordemos acordéis acuerden' },
  sonar: { present: 'sueno suenas suena sonamos sonáis suenan', subjunctive: 'suene suenes suene sonemos sonéis suenen' },
  colar: { present: 'cuelo cuelas cuela colamos coláis cuelan', subjunctive: 'cuele cueles cuele colemos coléis cuelen' },
  confesar: { present: 'confieso confiesas confiesa confesamos confesáis confiesan', subjunctive: 'confiese confieses confiese confesemos confeséis confiesen' },
  regar: {
    present: 'riego riegas riega regamos regáis riegan',
    preterite: 'regué regaste regó regamos regasteis regaron',
    subjunctive: 'riegue riegues riegue reguemos reguéis rieguen',
  },
  rogar: {
    present: 'ruego ruegas ruega rogamos rogáis ruegan',
    preterite: 'rogué rogaste rogó rogamos rogasteis rogaron',
    subjunctive: 'ruegue ruegues ruegue roguemos roguéis rueguen',
  },
  aterrizar: { preterite: 'aterricé aterrizaste aterrizó aterrizamos aterrizasteis aterrizaron', subjunctive: 'aterrice aterrices aterrice aterricemos aterricéis aterricen' },
  aplazar: { preterite: 'aplacé aplazaste aplazó aplazamos aplazasteis aplazaron', subjunctive: 'aplace aplaces aplace aplacemos aplacéis aplacen' },
  matizar: { preterite: 'maticé matizaste matizó matizamos matizasteis matizaron', subjunctive: 'matice matices matice maticemos maticéis maticen' },
  equivocar: { preterite: 'equivoqué equivocaste equivocó equivocamos equivocasteis equivocaron', subjunctive: 'equivoque equivoques equivoque equivoquemos equivoquéis equivoquen' },
  dedicar: { preterite: 'dediqué dedicaste dedicó dedicamos dedicasteis dedicaron', subjunctive: 'dedique dediques dedique dediquemos dediquéis dediquen' },
  publicar: { preterite: 'publiqué publicaste publicó publicamos publicasteis publicaron', subjunctive: 'publique publiques publique publiquemos publiquéis publiquen' },
  encargar: { preterite: 'encargué encargaste encargó encargamos encargasteis encargaron', subjunctive: 'encargue encargues encargue encarguemos encarguéis encarguen' },
  despegar: { preterite: 'despegué despegaste despegó despegamos despegasteis despegaron', subjunctive: 'despegue despegues despegue despeguemos despeguéis despeguen' },
  desaparecer: { present: 'desaparezco desapareces desaparece desaparecemos desaparecéis desaparecen', subjunctive: 'desaparezca desaparezcas desaparezca desaparezcamos desaparezcáis desaparezcan' },
  exigir: { present: 'exijo exiges exige exigimos exigís exigen', subjunctive: 'exija exijas exija exijamos exijáis exijan' },
  arrepentir: {
    present: 'arrepiento arrepientes arrepiente arrepentimos arrepentís arrepienten',
    preterite: 'arrepentí arrepentiste arrepintió arrepentimos arrepentisteis arrepintieron',
    subjunctive: 'arrepienta arrepientas arrepienta arrepintamos arrepintáis arrepientan',
  },
  advertir: {
    present: 'advierto adviertes advierte advertimos advertís advierten',
    preterite: 'advertí advertiste advirtió advertimos advertisteis advirtieron',
    subjunctive: 'advierta adviertas advierta advirtamos advirtáis adviertan',
  },
  rendir: {
    present: 'rindo rindes rinde rendimos rendís rinden',
    preterite: 'rendí rendiste rindió rendimos rendisteis rindieron',
    subjunctive: 'rinda rindas rinda rindamos rindáis rindan',
  },
  'freír': {
    present: 'frío fríes fríe freímos freís fríen',
    preterite: 'freí freíste frió freímos freísteis frieron',
    future: 'freiré freirás freirá freiremos freiréis freirán',
    subjunctive: 'fría frías fría friamos friáis frían',
    perfect: 'he frito has frito ha frito hemos frito habéis frito han frito',
  },
  sustituir: {
    present: 'sustituyo sustituyes sustituye sustituimos sustituís sustituyen',
    preterite: 'sustituí sustituiste sustituyó sustituimos sustituisteis sustituyeron',
    subjunctive: 'sustituya sustituyas sustituya sustituyamos sustituyáis sustituyan',
  },
  prohibir: { present: 'prohíbo prohíbes prohíbe prohibimos prohibís prohíben', subjunctive: 'prohíba prohíbas prohíba prohibamos prohibáis prohíban' },
  adquirir: {
    present: 'adquiero adquieres adquiere adquirimos adquirís adquieren',
    preterite: 'adquirí adquiriste adquirió adquirimos adquiristeis adquirieron',
    subjunctive: 'adquiera adquieras adquiera adquiramos adquiráis adquieran',
  },
};

// Advanced tenses for verbs that already have reference forms above.
const ADVANCED = {
  hablar: {
    perfect: 'he hablado has hablado ha hablado hemos hablado habéis hablado han hablado',
    pluperfect: 'había hablado habías hablado había hablado habíamos hablado habíais hablado habían hablado',
    imperfectSubjunctive: 'hablara hablaras hablara habláramos hablarais hablaran',
    futurePerfect: 'habré hablado habrás hablado habrá hablado habremos hablado habréis hablado habrán hablado',
    conditionalPerfect: 'habría hablado habrías hablado habría hablado habríamos hablado habríais hablado habrían hablado',
  },
  comer: { imperfectSubjunctive: 'comiera comieras comiera comiéramos comierais comieran', perfect: 'he comido has comido ha comido hemos comido habéis comido han comido' },
  vivir: { imperfectSubjunctive: 'viviera vivieras viviera viviéramos vivierais vivieran', pluperfect: 'había vivido habías vivido había vivido habíamos vivido habíais vivido habían vivido' },
  ser: { imperfectSubjunctive: 'fuera fueras fuera fuéramos fuerais fueran', perfect: 'he sido has sido ha sido hemos sido habéis sido han sido' },
  ir: { imperfectSubjunctive: 'fuera fueras fuera fuéramos fuerais fueran', pluperfect: 'había ido habías ido había ido habíamos ido habíais ido habían ido' },
  estar: { imperfectSubjunctive: 'estuviera estuvieras estuviera estuviéramos estuvierais estuvieran' },
  tener: { imperfectSubjunctive: 'tuviera tuvieras tuviera tuviéramos tuvierais tuvieran' },
  hacer: { imperfectSubjunctive: 'hiciera hicieras hiciera hiciéramos hicierais hicieran', perfect: 'he hecho has hecho ha hecho hemos hecho habéis hecho han hecho' },
  decir: { imperfectSubjunctive: 'dijera dijeras dijera dijéramos dijerais dijeran', pluperfect: 'había dicho habías dicho había dicho habíamos dicho habíais dicho habían dicho' },
  poner: { futurePerfect: 'habré puesto habrás puesto habrá puesto habremos puesto habréis puesto habrán puesto' },
  ver: { perfect: 'he visto has visto ha visto hemos visto habéis visto han visto' },
  volver: { conditionalPerfect: 'habría vuelto habrías vuelto habría vuelto habríamos vuelto habríais vuelto habrían vuelto' },
  escribir: { perfect: 'he escrito has escrito ha escrito hemos escrito habéis escrito han escrito' },
  leer: { perfect: 'he leído has leído ha leído hemos leído habéis leído han leído', imperfectSubjunctive: 'leyera leyeras leyera leyéramos leyerais leyeran' },
  'oír': { perfect: 'he oído has oído ha oído hemos oído habéis oído han oído', imperfectSubjunctive: 'oyera oyeras oyera oyéramos oyerais oyeran' },
  traer: { perfect: 'he traído has traído ha traído hemos traído habéis traído han traído' },
  dormir: { imperfectSubjunctive: 'durmiera durmieras durmiera durmiéramos durmierais durmieran' },
  pedir: { imperfectSubjunctive: 'pidiera pidieras pidiera pidiéramos pidierais pidieran' },
  dar: { imperfectSubjunctive: 'diera dieras diera diéramos dierais dieran' },
  saber: { imperfectSubjunctive: 'supiera supieras supiera supiéramos supierais supieran' },
  querer: { imperfectSubjunctive: 'quisiera quisieras quisiera quisiéramos quisierais quisieran' },
  poder: { imperfectSubjunctive: 'pudiera pudieras pudiera pudiéramos pudierais pudieran' },
  venir: { imperfectSubjunctive: 'viniera vinieras viniera viniéramos vinierais vinieran' },
  conducir: { imperfectSubjunctive: 'condujera condujeras condujera condujéramos condujerais condujeran' },
  haber: { imperfectSubjunctive: 'hubiera hubieras hubiera hubiéramos hubierais hubieran' },
};
for (const [inf, tenses] of Object.entries(ADVANCED)) REF[inf] = { ...REF[inf], ...tenses };

group('conjugation reference', () => {
  for (const [inf, tenses] of Object.entries(REF)) {
    for (const [tense, forms] of Object.entries(tenses)) {
      test(`${inf} · ${tense}`, () => {
        const verb = getVerb(inf);
        ok(verb, `verb ${inf} missing from data`);
        eq(conjugate(verb, tense).join(' '), forms);
      });
    }
  }
});

group('conjugation data', () => {
  test('every verb has 6 non-empty forms in every tense', () => {
    for (const v of VERBS) for (const t of TENSES) {
      const f = conjugate(v, t.id);
      ok(f.length === 6 && f.every(x => /^([a-záéíóúñü]+ )?[a-záéíóúñü]+$/.test(x)), `${v.inf} ${t.id}: ${f}`);
    }
  });
  test('every verb is in the reference table or regular', () => {
    for (const v of VERBS) ok(REF[v.inf] || v.group === 'regular', `${v.inf} has no reference forms`);
  });
  test('at least 40 verbs, no duplicates', () => {
    ok(VERBS.length >= 55, `only ${VERBS.length}`);
    eq(new Set(VERBS.map(v => v.inf)).size, VERBS.length);
  });
  test('drill questions respect tenses, verb set and vosotros', async () => {
    const { makeQuestions } = await import('../js/features/verbs.js');
    const qs = makeQuestions({ tenses: ['future', 'subjunctive'], set: 'irregular', vos: false, length: 200 });
    eq(qs.length, 200);
    ok(qs.every(q => ['future', 'subjunctive'].includes(q.tense)), 'tense filter');
    ok(qs.every(q => getVerb(q.inf).group === 'irregular'), 'verb set filter');
    ok(qs.every(q => q.person !== 4), 'no vosotros');
    ok(qs.every((q, i) => i === 0 || q.inf !== qs[i - 1].inf), 'no back-to-back repeat');
    ok(qs.every(q => q.answer === conjugate(getVerb(q.inf), q.tense)[q.person]), 'answers match engine');
  });
  test('top 50 verbs: each example uses a real form of its verb in the named tense', async () => {
    const { TOP_VERBS } = await import('../data/top-verbs.js');
    const { markForm } = await import('../js/features/verbs.js');
    eq(TOP_VERBS.length, 50);
    eq(new Set(TOP_VERBS.map(t => t.inf)).size, 50);
    eq(TOP_VERBS.slice(0, 10).map(t => t.inf), ['ser', 'haber', 'estar', 'tener', 'hacer', 'poder', 'decir', 'ir', 'ver', 'dar']);
    for (const t of TOP_VERBS) {
      const verb = getVerb(t.inf);
      ok(verb, `${t.inf} missing from verb data`);
      ok(t.note && t.examples.length >= 5, `${t.inf}: note and examples`);
      for (const [tense, es, en, form] of t.examples) {
        ok(TENSES.some(x => x.id === tense), `${t.inf}: unknown tense ${tense}`);
        ok(conjugate(verb, tense).includes(form), `${t.inf} ${tense}: "${form}" is not a form`);
        ok(markForm(es, form), `${t.inf}: "${form}" not found in "${es}"`);
        ok(en && en.length > 3, `${t.inf}: missing English for "${es}"`);
        ok(es.length <= 90, `${t.inf}: too long to say: "${es}"`);
      }
    }
  });
  test('verb examples: every file is a known verb, six sentences per tense, each using the form for its person', async () => {
    const { readdir } = await import('node:fs/promises');
    const { problems, verbFileSlug } = await import('../tools/merge-verb-examples.js');
    const { loadVerbExamples } = await import('../js/features/verbs.js');
    const { TOP_VERBS } = await import('../data/top-verbs.js');
    const files = (await readdir(new URL('../data/verb-examples/', import.meta.url))).filter(f => f.endsWith('.js'));
    const bySlug = new Map(VERBS.map(v => [verbFileSlug(v.inf) + '.js', v.inf]));
    for (const f of files) {
      const inf = bySlug.get(f);
      ok(inf, `${f} is not a verb in the list`);
      if (!inf) continue;
      const data = await loadVerbExamples(inf);
      eq(problems(inf, data), [], inf);
    }
    // The Top 50 tab and the Conjugation tables tab both show examples: every verb has every tense.
    ok(TOP_VERBS.every(t => bySlug.has(verbFileSlug(t.inf) + '.js')), 'a top verb is not in the list');
    eq(files.length, VERBS.length);
    for (const v of VERBS) {
      const data = await loadVerbExamples(v.inf);
      for (const tense of TENSES) ok(data[tense.id], `${v.inf}: no ${tense.id} examples`);
    }
  });
  test('top verbs quick quiz: one verb gives its six sentences, a set gives one per verb', async () => {
    const { makeTopQuiz } = await import('../js/features/verbs.js');
    const { TOP_VERBS } = await import('../data/top-verbs.js');
    const one = makeTopQuiz('hacer');
    eq(one.length, TOP_VERBS.find(t => t.inf === 'hacer').examples.length);
    ok(one.every(q => q.inf === 'hacer' && q.es && q.en && q.form && q.tense), 'hacer questions');
    const all = makeTopQuiz('set:0');
    eq(all.length, 10);
    eq(new Set(all.map(q => q.inf)).size, 10);
    const s3 = makeTopQuiz('set:2');
    eq(new Set(s3.map(q => q.inf)), new Set(TOP_VERBS.slice(20, 30).map(t => t.inf)));
    eq(makeTopQuiz('set:9'), []);
    eq(makeTopQuiz('nope'), []);
  });
  test('common mistakes: known verbs, every top 50 verb covered, wrong differs from right', async () => {
    const { VERB_MISTAKES } = await import('../data/verb-mistakes.js');
    const { TOP_VERBS } = await import('../data/top-verbs.js');
    for (const [inf, items] of Object.entries(VERB_MISTAKES)) {
      ok(getVerb(inf), `${inf} is not in the verb list`);
      ok(items.length > 0, inf);
      for (const [wrong, right, why] of items) {
        ok(wrong && right && why && why.length > 15, `${inf}: incomplete note`);
        ok(wrong !== right, `${inf}: "${wrong}" is the same as the fix`);
      }
    }
    for (const t of TOP_VERBS) ok(VERB_MISTAKES[t.inf]?.length >= (TOP_VERBS.indexOf(t) < 10 ? 2 : 1), `${t.inf} needs common mistakes`);
  });
  test('markForm finds whole words, any case', async () => {
    const { markForm } = await import('../js/features/verbs.js');
    eq(markForm('Mañana será un día largo.', 'será'), ['Mañana ', 'será', ' un día largo.']);
    eq(markForm('Iba al colegio.', 'iba'), ['', 'Iba', ' al colegio.']);
    eq(markForm('La vamos a ver.', 'va'), null);
  });
  test('stripPronoun', () => {
    eq(stripPronoun('yo hablo'), 'hablo');
    eq(stripPronoun('Él habla'), 'habla');
    eq(stripPronoun('nosotros hablamos'), 'hablamos');
    eq(stripPronoun('hablo'), 'hablo');
  });
});
