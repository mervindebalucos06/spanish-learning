# Hablalia curriculum: A1 → C2

A structured course that follows the CEFR levels, using the *Plan Curricular del Instituto Cervantes* (PCIC) as the reference for what each level covers. All lesson content is original.

**Shape:** 6 levels → 10 units per level → 3 lessons per unit = **180 lessons**. Each unit ends in a review test and each level ends in a level test. More units or lessons can be added later just by adding JSON files.

**Build order:**
1. The lesson system (player, exercises, progress, unlocking, placement).
2. Full content for **A1 and A2** (60 lessons), then **B1** and **B2** (30 more each, added later).
3. **C1** written in full (30 lessons); **C2** as an outline: its titles and goals appear in the app marked "coming soon", ready to be filled in.

---

## How a lesson works

Every lesson has the same seven parts:

1. **Goals**: 2–3 "I can…" statements.
2. **Vocabulary**: 8–12 words, each with the Spanish, the English, an example sentence and a 🔊 button (Web Speech API).
3. **Grammar**: one point, with a short explanation, a small table where it helps, and 3–5 examples.
4. **Text**: a short reading or dialogue (A1: 60–100 words, A2: 100–150), with a "Listen" button that reads it aloud.
5. **Practice**, all auto-checked:
   - multiple choice
   - fill in the blank (accents optional, like the rest of the site)
   - matching
   - sentence ordering
6. **Speaking or writing task**: a prompt plus a self-check list ("I used at least three verbs in the present", …).
7. **Lesson quiz**: 5 questions. **3 of 5** completes the lesson, and the best score is kept.

**Unit review:** 10 questions drawn from the unit's three lessons. Pass mark: 70%.

**Level test:** 20 questions across the whole level. It opens once every unit review in the level is passed. **70% unlocks the next level.**

**Placement test:** reuses the site's existing placement quiz. The level it places you at is unlocked, along with everything below it. You can also go back and work through the lower levels any time.

**Locks:** only levels are locked. Inside an unlocked level, every unit and lesson is open, shown in the recommended order.

---

## Connections to the rest of the site

- **Flashcards:** finishing a lesson adds its vocabulary to your deck as a new "Course" deck, skipping any card you already have.
- **Conjugation drills:** a tense unlocks in the Verbs page once you reach the lesson that teaches it. Locked tenses show "Unlocks in A2 · Unit 4". If you use the placement test or another way to skip ahead, every tense up to that level opens.

| Tense | Unlocks at |
|---|---|
| Present | always open |
| Present perfect | A2 · U3 |
| Preterite | A2 · U4 |
| Imperfect | A2 · U5 |
| Future | B1 · U1 |
| Conditional | B1 · U2 |
| Present subjunctive | B1 · U3 |
| Pluperfect | B2 · U1 |
| Imperfect subjunctive | B2 · U2 |
| Future perfect | B2 · U3 |
| Conditional perfect | C1 · U1 |

- **DELE:** each level page has a "Prepare for DELE A1…C2" button that links to `#/dele/<level>`.
- **Dashboard:** a new "Course" card shows:
  - your current level
  - the next lesson, with a Continue button
  - lessons done in that level (for example 12 / 30)
  - your average quiz score
- **Storage:** everything is saved in localStorage under the existing `hablemos:` prefix:
  - `hablemos:course` holds lesson completion, best quiz scores, unit reviews, level tests and unlocked levels
  - it syncs to your account the same way the rest of your progress already does

---

## Content files (`/content`)

```
content/
  curriculum.json          index: every level, unit and lesson title, goals, tense unlocks, status (full / outline)
  a1/a1-u01-l1.json        one file per lesson (A1 to C1 are written; C2 is an outline in curriculum.json)
  a2/...
```

Unit reviews and level tests have no files of their own: they are built from the quiz and exercise items of the lessons they cover, so every new lesson automatically feeds them.

```
```

A lesson file looks like this:

```json
{
  "id": "a1-u01-l1", "title": "¡Hola! Saludos y despedidas",
  "goals": ["I can greet people and say goodbye", "..."],
  "vocab": [{ "es": "buenos días", "en": "good morning", "example": "Buenos días, señora López." }],
  "grammar": { "title": "Tú and usted", "explanation": "...", "table": [["tú", "informal"]], "examples": ["..."] },
  "text": { "type": "dialogue", "title": "En la oficina", "lines": [{ "who": "Ana", "es": "..." }] },
  "exercises": [
    { "type": "choice", "q": "...", "options": ["...", "..."], "answer": 0 },
    { "type": "gap", "q": "Buenos ___, señor.", "answer": "días" },
    { "type": "match", "pairs": [["hola", "hello"]] },
    { "type": "order", "answer": "Me llamo Ana" }
  ],
  "task": { "kind": "speaking", "prompt": "...", "checklist": ["..."] },
  "quiz": [{ "type": "choice", "q": "...", "options": ["..."], "answer": 1 }]
}
```

**Checks:** a test reads every file in `/content` and checks:
- each file has the right shape and exactly 5 quiz questions
- every answer is actually one of the options
- each sentence-ordering answer can be rebuilt from its words
- no vocabulary item contains a comma, so typed answers still work

That way a broken new lesson fails `npm test` before it goes live.

---

## A1: Acceso
**Grammar path:** ser and estar basics · gender and articles · hay · numbers · the time · question words · present tense, regular and common irregular · gustar.

### U1 · Hola, ¿qué tal?
*Greetings, introductions and nationalities. Subject pronouns, ser, llamarse.*
1. ¡Hola! Saludos y despedidas: hello, goodbye, tú and usted
2. Me llamo…: names, the alphabet, spelling your name
3. ¿De dónde eres?: countries, nationalities, ser + de

### U2 · Mi mundo en números
*Numbers 0–100, age, contact details. Tener.*
1. Del 0 al 20: counting, phone numbers
2. ¿Cuántos años tienes?: tener for age
3. Del 21 al 100: prices, email and phone

### U3 · Cosas y lugares
*Everyday objects and places in town. Gender, plurals, articles, hay.*
1. El, la, los, las: noun gender and the definite article
2. Un, una, unos, unas: indefinite articles and plurals
3. ¿Qué hay en tu barrio?: hay + places in town

### U4 · ¿Dónde está?
*Home and location. Estar for location, prepositions of place.*
1. Mi casa: rooms and furniture, estar + location
2. Cerca, lejos, al lado: prepositions of place
3. ¿Ser o estar?: what something is vs where it is

### U5 · Mi familia
*Family and describing people. Possessives, adjective agreement, estar + feelings.*
1. Esta es mi familia: family members and possessives
2. ¿Cómo es?: physical description and personality, agreement
3. ¿Cómo estás?: moods and states with estar

### U6 · Un día normal
*Times and daily activities. Regular present tense.*
1. ¿Qué hora es?: telling the time
2. Trabajo, como, vivo: regular -ar, -er and -ir verbs
3. Los lunes y los martes: days of the week, frequency (siempre, a veces, nunca)

### U7 · Voy, hago, quiero
*Getting around and talking about wants. Common irregular verbs in the present.*
1. Voy, hago, salgo: ir, hacer, salir, tener and venir
2. Quiero, puedo, prefiero: e→ie and o→ue verbs
3. ¿Cómo vas al trabajo?: transport, ir a + place

### U8 · Me gusta
*Food and preferences. Gustar, quantities and prices.*
1. Me gusta, me gustan: likes and dislikes, también and tampoco
2. En el mercado: food, quantities, ¿cuánto cuesta?
3. En el restaurante: ordering with quiero and para mí

### U9 · Preguntas y respuestas
*Shopping, clothes, weather. Question words, demonstratives.*
1. ¿Qué, quién, cuál, dónde?: forming questions
2. ¿Cuánto cuesta esta camisa?: clothes, colours, este/ese
3. Hace calor: weather, months and seasons

### U10 · Mi tiempo libre
*Hobbies and making plans. Brings together all of A1.*
1. ¿Qué haces los fines de semana?: hobbies and sports
2. ¿Quedamos?: inviting, accepting, saying no politely
3. Así soy yo: writing a short personal profile

**A1 level test** → unlocks A2 · links to DELE A1

---

## A2: Plataforma
**Grammar path:** reflexive verbs · ir a + infinitive · present perfect · preterite · imperfect · object pronouns · comparatives · affirmative commands.

### U1 · Mi día a día
*Daily routine. Reflexive verbs, estar + gerund.*
1. Me levanto a las siete: reflexive verbs
2. Primero, luego, después: putting a routine in order
3. Estoy cocinando: what's happening right now (estar + gerund)

### U2 · Planes
*Plans and obligations. Ir a + infinitive, tener que and hay que.*
1. ¿Qué vas a hacer el sábado?: ir a + infinitive
2. Voy a viajar a…: travel plans and time expressions
3. Tengo que estudiar: obligation with tener que and hay que

### U3 · ¿Qué has hecho hoy?
*Recent events and experiences. Present perfect.*
1. Hoy he trabajado mucho: present perfect, regular participles
2. ¿Alguna vez has…?: experiences, irregular participles
3. Ya, todavía no: what's done and what's still pending

### U4 · ¿Qué hiciste ayer?
*Past events. Preterite.*
1. Ayer trabajé hasta tarde: regular preterite
2. Fui, tuve, hice: irregular preterite
3. Un viaje inolvidable: telling the story of a trip

### U5 · Cuando era pequeño
*Childhood and the past. Imperfect.*
1. Cuando era pequeña…: imperfect forms
2. Antes y ahora: habits then and now
3. ¿Cómo era?: describing people and places in the past

### U6 · Contar historias
*Anecdotes. Preterite vs imperfect, and perfect vs preterite.*
1. Estaba en casa cuando…: background and events
2. Una anécdota: telling a story from beginning to end
3. ¿Hoy o ayer?: present perfect or preterite

### U7 · Comparar
*Cities, products, opinions. Comparatives and superlatives.*
1. Más grande que…: más/menos… que
2. Tan… como, el mejor: equality and superlatives
3. ¿Ciudad o pueblo?: giving an opinion (creo que, para mí)

### U8 · ¿Lo tienes?
*Gifts and favours. Direct and indirect object pronouns.*
1. Lo compro, la llamo: direct object pronouns
2. Le doy un regalo: indirect object pronouns
3. Se lo doy: two pronouns together

### U9 · ¡Gira a la derecha!
*Directions, instructions, recipes. Affirmative commands.*
1. Gire a la derecha: asking for and giving directions
2. Abre la ventana, por favor: tú commands for requests
3. Corte las patatas: usted commands in recipes and instructions

### U10 · Salud y servicios
*The doctor, the pharmacy, the hotel. Brings together all of A2.*
1. Me duele la cabeza: the body and doler
2. En la farmacia: symptoms and advice
3. Hay un problema con la habitación: complaining and finding solutions

**A2 level test** → unlocks B1 · links to DELE A2

---

## B1: Umbral
**Grammar path:** future · conditional · present subjunctive (wishes, emotions, doubt) · por vs para · relative pronouns · negative commands.

- **U1 · ¿Cómo será el futuro?**
  1. Predicciones
  2. Promesas y planes
  3. Si tengo tiempo, iré
- **U2 · Me gustaría…**
  1. Deseos con condicional
  2. Yo en tu lugar…
  3. ¿Podrías ayudarme?
- **U3 · Quiero que vengas**
  1. Formas del subjuntivo
  2. Querer que, pedir que
  3. Ojalá
- **U4 · Me alegra que…**
  1. Emociones
  2. Quejas: me molesta que
  3. Es importante que
- **U5 · No creo que…**
  1. Creer y no creer
  2. Quizás y tal vez
  3. Expresar acuerdo y desacuerdo
- **U6 · ¿Por o para?**
  1. Para: finalidad y destino
  2. Por: causa, medio, lugar
  3. Viajes y plazos
- **U7 · La persona que…**
  1. Que, quien, donde
  2. Lo que
  3. Busco un piso que tenga…
- **U8 · ¡No lo hagas!**
  1. Mandatos negativos
  2. Normas y prohibiciones
  3. Consejos con pronombres
- **U9 · El mundo laboral**
  1. El currículum
  2. La entrevista de trabajo
  3. Un correo formal
- **U10 · Noticias y opiniones**
  1. Leer una noticia
  2. Contar lo que ha pasado
  3. Mi opinión sobre…

**B1 level test** → unlocks B2 · links to DELE B1

## B2: Avanzado
**Grammar path:** pluperfect · imperfect subjunctive · si clauses (types 1–2) · passive voice · reported speech · connectors for arguing an opinion.

- **U1 · Ya había pasado**
  1. El pluscuamperfecto
  2. Antes de aquel día
  3. Contar un recuerdo
- **U2 · Me pidió que…**
  1. Formas del imperfecto de subjuntivo
  2. Quería que, era necesario que
  3. Consejos en pasado
- **U3 · Si pudiera…**
  1. Si tuviera dinero…
  2. Situaciones hipotéticas
  3. Como si…
- **U4 · Dijo que…**
  1. Dice que / dijo que
  2. Me preguntó si…
  3. Transmitir un mensaje
- **U5 · Fue construido en…**
  1. La pasiva con ser
  2. Se venden pisos
  3. El lenguaje de las noticias
- **U6 · Argumentar**
  1. Ordenar ideas: en primer lugar, además
  2. Contrastar: sin embargo, aunque
  3. Concluir: por lo tanto, en definitiva
- **U7 · El medio ambiente**
  1. Problemas
  2. Propuestas
  3. Un debate
- **U8 · Tecnología y vida**
  1. Redes sociales
  2. Ventajas e inconvenientes
  3. El futuro del trabajo
- **U9 · Estudios y carrera**
  1. Sistemas educativos
  2. Una carta de motivación
  3. Hablar en público
- **U10 · Cultura y ocio**
  1. Escribir una reseña
  2. Cine y series
  3. Tradiciones

**B2 level test** → unlocks C1 · links to DELE B2

## C1: Dominio operativo eficaz
**Grammar path:** pluperfect subjunctive and si clauses (type 3) · advanced subjunctive (concessive, time, purpose, condition) · formal vs informal register · idioms · academic and professional writing.

- **U1 · Si lo hubiera sabido**
  1. El pluscuamperfecto de subjuntivo
  2. Condicionales irreales del pasado
  3. Ojalá hubiera…
- **U2 · Subjuntivo avanzado**
  1. Aunque + indicativo o subjuntivo
  2. En cuanto, a fin de que
  3. A menos que, con tal de que
- **U3 · Registro**
  1. Tú, usted y vos
  2. Cartas formales e informales
  3. Suavizar y matizar
- **U4 · Expresiones idiomáticas**
  1. El cuerpo
  2. Los animales
  3. La comida
- **U5 · Escritura académica**
  1. Estructura del ensayo
  2. Citar y parafrasear
  3. Conclusiones sólidas
- **U6 · El mundo profesional**
  1. El informe
  2. Reuniones y negociación
  3. Presentaciones
- **U7 · Debatir**
  1. Conceder y refutar
  2. Opiniones matizadas
  3. Moderar un debate
- **U8 · Ciencia y salud**
  1. Divulgación científica
  2. Hábitos y bienestar
  3. Ética e innovación
- **U9 · Economía y sociedad**
  1. Consumo
  2. Desigualdad
  3. Políticas públicas
- **U10 · Arte y literatura**
  1. La crítica
  2. Movimientos artísticos
  3. Comentar un texto

**C1 level test** → unlocks C2 · links to DELE C1

## C2: Maestría *(outline)*
**Grammar path:** style and nuance · regional varieties · literary and colloquial Spanish · precise expression.

- **U1 · Estilo**
  1. Precisión léxica
  2. Nominalización
  3. Orden y ritmo de la frase
- **U2 · Matices del subjuntivo**
  1. Indicativo o subjuntivo: cambios de sentido
  2. El hecho de que…
  3. El futuro de subjuntivo en textos legales
- **U3 · Variedades del español**
  1. España y América
  2. El voseo
  3. Caribe, Andes y Río de la Plata
- **U4 · Lengua coloquial**
  1. Muletillas y marcadores
  2. Jerga juvenil
  3. Ironía y atenuación
- **U5 · Lengua literaria**
  1. Figuras retóricas
  2. Narrativa
  3. Poesía
- **U6 · Humor y doble sentido**
  1. Juegos de palabras
  2. Refranes
  3. El humor según el país
- **U7 · Expresión precisa**
  1. Marcadores discursivos
  2. Conectores formales
  3. Matizar sin ambigüedad
- **U8 · Textos jurídicos y administrativos**
  1. Contratos
  2. Reclamaciones
  3. Lenguaje claro
- **U9 · Periodismo y opinión**
  1. La columna
  2. El editorial
  3. Réplica y contrarréplica
- **U10 · Mediación**
  1. Resumir
  2. Reformular para otro público
  3. Traducir con matices

**C2 level test** → completes the course · links to DELE C2

---

## Where I followed PCIC instead of the list (please confirm)

- **A1 also covers** possessives, demonstratives, adjective agreement, weather and "tener" for age. PCIC puts them at A1 and they're needed before the A2 topics.
- **A2 adds estar + gerund and "tener que / hay que".** Both are A1–A2 in PCIC.
- **Pluperfect stays at B2**, as in your list. PCIC introduces it at B1, so it could move to B1 U10 if you prefer.
- **Si clauses are split:**
  - types 1–2 at B2
  - type 3 (si hubiera…, habría…) at C1, where the pluperfect subjunctive is taught
- **Commands aren't in the conjugation drills yet.** Affirmative commands (A2) and negative commands (B1) are practised inside the lessons only. Adding an imperative tense to the drills would be a separate small change.
