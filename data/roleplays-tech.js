// IT / technical support calls for the role-play simulator (help desk, tier 1).
// Same format as data/roleplays.js: see the field notes at the top of that file.
// The agent speaks formal usted; callers are employees or customers with a computer problem.

export const TECH_CALLS = [
  {
    id: 'slow-pc', group: 'tech', title: 'Slow computer', es: 'Computadora lenta', icon: '🐢',
    caller: 'Sra. Patricia Gómez',
    brief: 'An employee says her work computer has been very slow since yesterday.',
    start: 't1',
    turns: {
      t1: {
        customer: 'Hola, buenos días. Mi computadora está lentísima desde ayer. Tarda muchísimo en abrir cualquier programa.',
        en: 'Hi, good morning. My computer has been super slow since yesterday. It takes forever to open any program.',
        task: 'Show empathy and ask for her employee number so you can open a ticket.',
        model: 'Buenos días, lamento el inconveniente. Con gusto le ayudo. ¿Me podría proporcionar su número de empleado para abrir un ticket?',
        keys: [
          { label: 'show empathy or offer help', any: ['lamento', 'con gusto', 'entiendo', 'le ayudo'] },
          { label: 'ask for her employee number or computer tag', any: ['numero de empleado', 'numero de equipo', 'etiqueta', 'numero de usuario'] },
        ],
        next: 't2',
        options: [
          { text: 'Buenos días, lamento el inconveniente. Con gusto le ayudo. ¿Me podría proporcionar su número de empleado para abrir un ticket?', acc: 2, pol: 2, note: 'Empathy, then the first help-desk step: identify the user and open a ticket.' },
          { text: 'Buenos días. ¿Ya intentaste reiniciarla?', acc: 1, pol: 0, note: '"Intentaste" is a tú form, and you skipped identifying her and opening a ticket.' },
          { text: 'Todas las computadoras de la empresa son lentas, no se puede hacer nada.', acc: 0, pol: 1, note: 'Never dismiss a problem before checking it. Slowness usually has a fixable cause.' },
        ],
      },
      t2: {
        customer: 'Sí, es el cuatro, cuatro, siete, uno, nueve.',
        en: "Yes, it's 4-4-7-1-9.",
        task: 'Thank her and ask when she last fully restarted the computer.',
        model: 'Gracias, señora Gómez. ¿Cuándo fue la última vez que reinició la computadora por completo?',
        keys: [{ label: 'ask when she last restarted it', any: ['reinici', 'apag'] }],
        next: 't3',
        options: [
          { text: 'Gracias, señora Gómez. ¿Cuándo fue la última vez que reinició la computadora por completo?', acc: 2, pol: 2, note: 'The first question for any slow computer: many problems clear with a restart.' },
          { text: 'Gracias. ¿Cuándo la reiniciaste por última vez?', acc: 2, pol: 0, note: 'Right question, but "reiniciaste" is a tú form. Say "¿Cuándo la reinició?"' },
          { text: 'Gracias. Voy a mandar a un técnico a su escritorio.', acc: 1, pol: 2, note: 'Polite, but sending a technician is too early. Try the basic steps by phone first.' },
        ],
      },
      t3: {
        customer: 'Mmm… creo que hace como dos semanas. En la noche solo cierro la tapa.',
        en: 'Hmm… about two weeks ago, I think. At night I just close the lid.',
        task: 'Explain that closing the lid doesn’t restart it, and ask her to save her work and restart now.',
        model: 'Cerrar la tapa no reinicia el equipo. Le recomiendo guardar su trabajo y reiniciar la computadora ahora; muchas veces eso resuelve la lentitud.',
        keys: [
          { label: 'ask her to restart', any: ['reinici'] },
          { label: 'ask her to save her work first', any: ['guard'] },
        ],
        next: 't4',
        options: [
          { text: 'Cerrar la tapa no reinicia el equipo. Le recomiendo guardar su trabajo y reiniciar la computadora ahora; muchas veces eso resuelve la lentitud.', acc: 2, pol: 2, note: 'Explains why, protects her unsaved work, and gives the next step.' },
          { text: 'Pues reinicia ya, y guarda tus archivos antes.', acc: 2, pol: 0, note: 'Right steps, but "reinicia", "guarda" and "tus" are informal. Say "Le recomiendo guardar su trabajo y reiniciar".' },
          { text: 'Reinicie la computadora.', acc: 1, pol: 1, note: 'Right step, but she could lose unsaved work. Ask her to save first and explain why.' },
        ],
      },
      t4: {
        customer: 'Ya la reinicié, pero sigue un poco lenta.',
        en: "I've restarted it, but it's still a bit slow.",
        task: 'Ask her to open Task Manager (Ctrl + Shift + Esc) and tell you which program uses the most memory or CPU.',
        model: 'Gracias por intentarlo. Por favor, presione Control, Shift y Escape para abrir el Administrador de tareas. ¿Qué programa usa más memoria o CPU?',
        keys: [
          { label: 'ask her to open Task Manager', any: ['administrador de tareas', 'control, shift', 'ctrl'] },
          { label: 'ask which program uses the most memory or CPU', any: ['memoria', 'cpu', 'procesador'] },
        ],
        next: 't5',
        options: [
          { text: 'Gracias por intentarlo. Por favor, presione Control, Shift y Escape para abrir el Administrador de tareas. ¿Qué programa usa más memoria o CPU?', acc: 2, pol: 2, note: 'Exact keys to press and a clear question: she can follow it without seeing your screen.' },
          { text: 'Presiona Control, Shift y Escape y dime qué programa usa más memoria.', acc: 2, pol: 0, note: '"Presiona" and "dime" are tú forms. Say "Presione…" and "¿Me podría decir…?"' },
          { text: 'Puede ser un virus. Le voy a formatear la computadora.', acc: 0, pol: 1, note: 'Formatting erases everything. Find out what is using the memory first.' },
        ],
      },
      t5: {
        customer: 'Dice que un programa que se llama "Sincronizador de fotos" está usando el noventa por ciento de la memoria.',
        en: 'It says a program called "Photo Sync" is using ninety percent of the memory.',
        task: 'Ask her to select it and click "End task", and say you will remove it from startup so it doesn’t come back.',
        model: 'Ese programa es el que causa la lentitud. Por favor, selecciónelo y haga clic en "Finalizar tarea". Después lo voy a desactivar del inicio para que no vuelva a abrirse.',
        keys: [
          { label: 'ask her to end the task', any: ['finalizar tarea', 'finalice', 'cerrar el programa'] },
          { label: 'say you will stop it opening at startup', any: ['inicio', 'arranque', 'no vuelva'] },
        ],
        next: 't6',
        options: [
          { text: 'Ese programa es el que causa la lentitud. Por favor, selecciónelo y haga clic en "Finalizar tarea". Después lo voy a desactivar del inicio para que no vuelva a abrirse.', acc: 2, pol: 2, note: 'Fixes it now and stops it coming back after the next restart.' },
          { text: 'Dale clic en "Finalizar tarea" a ese programa y ya.', acc: 1, pol: 0, note: '"Dale" is informal, and without removing it from startup the problem comes back tomorrow.' },
          { text: 'Desinstale todos los programas que no conozca.', acc: 0, pol: 1, note: 'Risky: she could remove software she needs for work. Deal only with the program causing the problem.' },
        ],
      },
      t6: {
        customer: '¡Listo! Ya va mucho más rápido. Muchas gracias.',
        en: "Done! It's much faster now. Thank you so much.",
        task: 'Close: give the ticket number and offer more help (a tip to restart weekly is a bonus).',
        model: '¡Qué bueno! Su número de ticket es el siete, dos, cero, cinco. Le recomiendo reiniciar la computadora una vez por semana. ¿Hay algo más en lo que le pueda ayudar?',
        keys: [
          { label: 'give the ticket number', any: ['ticket', 'caso', 'folio', 'reporte'] },
          { label: 'offer more help', any: ['algo mas', 'le pueda ayudar', 'le puedo ayudar', 'otra cosa'] },
        ],
        next: 'end',
        options: [
          { text: '¡Qué bueno! Su número de ticket es el siete, dos, cero, cinco. Le recomiendo reiniciar la computadora una vez por semana. ¿Hay algo más en lo que le pueda ayudar?', acc: 2, pol: 2, note: 'Ticket number, a tip to prevent it happening again, and an offer of more help.' },
          { text: '¡Genial! Tu ticket es el 7205. Reinicia una vez por semana, ¿va?', acc: 2, pol: 0, note: '"Tu" and "reinicia" are informal, and "¿va?" is slang.' },
          { text: 'Ok. Adiós.', acc: 1, pol: 1, note: 'Too abrupt. Give the ticket number and offer more help.' },
        ],
      },
      end: { customer: 'No, eso es todo. ¡Gracias por su ayuda!', en: "No, that's all. Thanks for your help!", end: true },
    },
  },

  {
    id: 'printer', group: 'tech', title: 'Printer not printing', es: 'La impresora no imprime', icon: '🖨️',
    caller: 'Sr. Andrés Molina',
    brief: 'He sends documents to the office printer, but nothing comes out, and he has a meeting soon.',
    start: 't1',
    turns: {
      t1: {
        customer: 'Buenas tardes. Mando a imprimir y no sale nada. Necesito imprimir un contrato para una reunión en media hora.',
        en: "Good afternoon. I send things to print and nothing comes out. I need to print a contract for a meeting in half an hour.",
        task: 'Acknowledge the urgency and ask which printer he is using (name or location).',
        model: 'Buenas tardes, entiendo que es urgente; vamos a resolverlo rápido. ¿Me podría decir el nombre de la impresora o en qué piso se encuentra?',
        keys: [
          { label: 'acknowledge the urgency', any: ['urgente', 'entiendo', 'rapido', 'lamento'] },
          { label: 'ask which printer', any: ['impresora'] },
        ],
        next: 't2',
        options: [
          { text: 'Buenas tardes, entiendo que es urgente; vamos a resolverlo rápido. ¿Me podría decir el nombre de la impresora o en qué piso se encuentra?', acc: 2, pol: 2, note: 'Shows you heard the deadline and asks for the first thing you need.' },
          { text: 'Tranquilo, ¿qué impresora usas?', acc: 2, pol: 0, note: '"Usas" is a tú form. Say "¿Qué impresora utiliza?"' },
          { text: 'Las impresoras no son responsabilidad de soporte.', acc: 0, pol: 1, note: 'Printers are one of the most common help-desk calls. Help, or transfer him to the right team.' },
        ],
      },
      t2: {
        customer: 'Es la HP del tercer piso, la que está junto a la cocina.',
        en: "It's the HP on the third floor, the one next to the kitchen.",
        task: 'Ask him to check the printer’s screen for an error message and whether it has paper.',
        model: 'Gracias. ¿Podría revisar si la pantalla de la impresora muestra algún mensaje de error y si tiene papel en la bandeja?',
        keys: [
          { label: 'ask about an error message', any: ['error', 'mensaje', 'pantalla'] },
          { label: 'ask about paper', any: ['papel', 'bandeja'] },
        ],
        next: 't3',
        options: [
          { text: 'Gracias. ¿Podría revisar si la pantalla de la impresora muestra algún mensaje de error y si tiene papel en la bandeja?', acc: 2, pol: 2, note: 'Checks the simple physical causes first.' },
          { text: '¿Puedes ir a ver si tiene papel o algún error?', acc: 2, pol: 0, note: '"Puedes" is a tú form. Say "¿Podría revisar…?"' },
          { text: 'Seguro no tiene tinta. Pida un cartucho nuevo.', acc: 0, pol: 1, note: 'A guess. Check the printer’s screen before telling him to order anything.' },
        ],
      },
      t3: {
        customer: 'Tiene papel y la pantalla dice "Lista". No hay ningún error.',
        en: 'It has paper and the screen says "Ready". There are no errors.',
        task: 'Ask him to open the print queue on his computer and tell you if documents are stuck there.',
        model: 'De acuerdo. En su computadora, por favor abra Configuración, Impresoras y escáneres, seleccione la HP y haga clic en "Abrir cola de impresión". ¿Ve documentos pendientes?',
        keys: [
          { label: 'ask him to open the print queue', any: ['cola de impresion', 'cola'] },
          { label: 'ask about stuck or pending documents', any: ['pendiente', 'atorado', 'atascado', 'documentos'] },
        ],
        next: 't4',
        options: [
          { text: 'De acuerdo. En su computadora, por favor abra Configuración, Impresoras y escáneres, seleccione la HP y haga clic en "Abrir cola de impresión". ¿Ve documentos pendientes?', acc: 2, pol: 2, note: 'If the printer is fine, the problem is usually a stuck job in the queue.' },
          { text: 'Abre la cola de impresión y fíjate si hay documentos atorados.', acc: 2, pol: 0, note: '"Abre" and "fíjate" are tú forms. Say "Abra…" and "revise si hay…"' },
          { text: 'Apague y prenda la impresora tres veces.', acc: 1, pol: 1, note: 'Sometimes it helps, but you don’t know the cause yet. Check the queue first.' },
        ],
      },
      t4: {
        customer: 'Sí, hay cinco documentos y el primero dice "Error".',
        en: 'Yes, there are five documents and the first one says "Error".',
        task: 'Explain that the first job is blocking the rest, and ask him to cancel all documents and print again.',
        model: 'Ese primer documento con error está bloqueando los demás. Por favor, haga clic derecho, seleccione "Cancelar todos los documentos" y vuelva a imprimir el contrato.',
        keys: [
          { label: 'ask him to cancel the documents', any: ['cancelar', 'cancele', 'eliminar', 'borrar'] },
          { label: 'ask him to print again', any: ['vuelva a imprimir', 'imprimir de nuevo', 'imprima', 'volver a imprimir'] },
        ],
        next: 't5',
        options: [
          { text: 'Ese primer documento con error está bloqueando los demás. Por favor, haga clic derecho, seleccione "Cancelar todos los documentos" y vuelva a imprimir el contrato.', acc: 2, pol: 2, note: 'Explains the cause in one sentence, then gives exact steps.' },
          { text: 'Cancela todos y vuelve a imprimir.', acc: 2, pol: 0, note: '"Cancela" and "vuelve" are tú forms. Say "Cancele… y vuelva a imprimir".' },
          { text: 'Espere a que se imprima solo; a veces tarda.', acc: 0, pol: 1, next: 't4b', note: 'A job in error won’t clear itself, and he has a deadline. Expect him to call back upset.' },
        ],
      },
      t4b: {
        customer: 'Ya esperé cinco minutos y sigue igual. ¡Mi reunión empieza en veinte minutos!',
        en: "I've waited five minutes and it's the same. My meeting starts in twenty minutes!",
        task: 'Apologize for the delay and give the fix: cancel all the documents, then print again.',
        model: 'Disculpe la demora. El documento con error bloquea la cola: haga clic derecho, seleccione "Cancelar todos los documentos" y vuelva a imprimir el contrato.',
        keys: [
          { label: 'apologize', any: ['disculpe', 'lamento', 'perdone', 'lo siento'] },
          { label: 'ask him to cancel the documents', any: ['cancelar', 'cancele', 'eliminar'] },
        ],
        next: 't5',
        options: [
          { text: 'Disculpe la demora. El documento con error bloquea la cola: haga clic derecho, seleccione "Cancelar todos los documentos" y vuelva a imprimir el contrato.', acc: 2, pol: 2, note: 'Owns the delay and goes straight to the fix.' },
          { text: 'Perdón, perdón. Cancela todo y listo.', acc: 1, pol: 0, note: '"Cancela" is informal, and he also needs to know to print again.' },
          { text: 'Entonces llame a otra área.', acc: 0, pol: 1, note: 'Passing him on after your advice failed makes it worse. Fix it yourself.' },
        ],
      },
      t5: {
        customer: 'Ya salió el contrato. ¡Qué alivio!',
        en: 'The contract has come out. What a relief!',
        task: 'Close: give him the ticket number and wish him luck in his meeting.',
        model: 'Me alegra mucho. Su número de ticket es el tres, uno, ocho, cuatro. ¡Mucho éxito en su reunión!',
        keys: [
          { label: 'give the ticket number', any: ['ticket', 'caso', 'folio', 'reporte'] },
          { label: 'close warmly', any: ['exito', 'suerte', 'que tenga', 'gracias'] },
        ],
        next: 'end',
        options: [
          { text: 'Me alegra mucho. Su número de ticket es el tres, uno, ocho, cuatro. ¡Mucho éxito en su reunión!', acc: 2, pol: 2, note: 'Ticket number plus a personal touch: you remembered his meeting.' },
          { text: '¡Bien! Tu ticket es el 3184. Suerte, ¿eh?', acc: 2, pol: 0, note: '"Tu" is informal. Say "Su número de ticket es…"' },
          { text: 'Ok, ya quedó.', acc: 1, pol: 1, note: 'Too short. Give the ticket number and close warmly.' },
        ],
      },
      end: { customer: 'Gracias, me salvó. Hasta luego.', en: 'Thanks, you saved me. Bye.', end: true },
    },
  },

  {
    id: 'wifi', group: 'tech', title: 'Laptop won’t connect to Wi-Fi', es: 'La laptop no se conecta al wifi', icon: '📡',
    caller: 'Srta. Daniela Ríos',
    brief: 'Her laptop can’t connect to the office Wi-Fi, but her phone can.',
    start: 't1',
    turns: {
      t1: {
        customer: 'Hola. Mi laptop no se conecta al wifi de la oficina. En mi celular sí funciona.',
        en: "Hi. My laptop won't connect to the office Wi-Fi. It works on my phone.",
        task: 'Offer help and ask whether the laptop shows the office network in the list of networks.',
        model: 'Hola, con gusto le ayudo. ¿Su laptop muestra la red de la oficina en la lista de redes disponibles?',
        keys: [
          { label: 'offer help', any: ['con gusto', 'le ayudo', 'claro', 'por supuesto'] },
          { label: 'ask if the network appears in the list', any: ['lista de redes', 'redes disponibles', 'aparece la red', 'muestra la red', 've la red'] },
        ],
        next: 't2',
        options: [
          { text: 'Hola, con gusto le ayudo. ¿Su laptop muestra la red de la oficina en la lista de redes disponibles?', acc: 2, pol: 2, note: 'A precise first question that splits the problem in two.' },
          { text: 'Hola, ¿te sale la red en la lista?', acc: 2, pol: 0, note: '"Te" is informal. Say "¿Le aparece la red en la lista?"' },
          { text: 'Su celular tiene mejor antena. Use el celular para trabajar.', acc: 0, pol: 1, note: 'Doesn’t solve anything. If the phone connects, the network works, so check the laptop.' },
        ],
      },
      t2: {
        customer: 'No, no aparece ninguna red. Y el ícono tiene un avioncito.',
        en: "No, no networks show up. And the icon has a little plane on it.",
        task: 'Explain that airplane mode is on and tell her to turn it off.',
        model: 'Ese avión indica que el modo avión está activado. Por favor, haga clic en el ícono y desactive el modo avión.',
        keys: [
          { label: 'say airplane mode is on', any: ['modo avion'] },
          { label: 'tell her to turn it off', any: ['desactiv', 'apag', 'quit'] },
        ],
        next: 't3',
        options: [
          { text: 'Ese avión indica que el modo avión está activado. Por favor, haga clic en el ícono y desactive el modo avión.', acc: 2, pol: 2, note: 'Names the cause and gives one simple step.' },
          { text: 'Tienes el modo avión prendido. Quítalo.', acc: 2, pol: 0, note: '"Tienes" and "quítalo" are tú forms. Say "Tiene el modo avión activado; desactívelo, por favor".' },
          { text: 'Entonces la tarjeta de red está dañada. Hay que cambiarla.', acc: 0, pol: 1, note: 'The plane icon means airplane mode, not broken hardware.' },
        ],
      },
      t3: {
        customer: 'Ah, ya. Ahora sí aparece la red, pero cuando pongo la contraseña dice "No se puede conectar".',
        en: 'Oh, OK. Now the network shows up, but when I enter the password it says "Can’t connect".',
        task: 'Ask her to forget the network and connect again, typing the password carefully (capitals matter).',
        model: 'Le sugiero olvidar la red y volver a conectarse. Haga clic derecho sobre la red, elija "Olvidar" y escriba de nuevo la contraseña con cuidado: distingue mayúsculas y minúsculas.',
        keys: [
          { label: 'ask her to forget the network', any: ['olvidar', 'olvide'] },
          { label: 'ask her to enter the password again', any: ['contrasena', 'clave'] },
        ],
        next: 't4',
        options: [
          { text: 'Le sugiero olvidar la red y volver a conectarse. Haga clic derecho sobre la red, elija "Olvidar" y escriba de nuevo la contraseña con cuidado: distingue mayúsculas y minúsculas.', acc: 2, pol: 2, note: 'Clears an old saved password and warns about capitals: two common causes.' },
          { text: 'Olvida la red y pon la contraseña otra vez.', acc: 2, pol: 0, note: '"Olvida" and "pon" are tú forms. Say "Olvide la red y escriba la contraseña otra vez".' },
          { text: 'Dígame la contraseña de su cuenta y yo la conecto desde aquí.', acc: 0, pol: 1, note: 'Never ask for a user’s password, not even to help.' },
        ],
      },
      t4: {
        customer: 'Ya lo intenté dos veces. Estoy usando la contraseña que está en el cartel de la recepción.',
        en: "I've tried twice. I'm using the password on the sign at reception.",
        task: 'Explain that the sign is for the guest network; the office network uses her company username and password.',
        model: 'Esa contraseña es para la red de invitados. La red de la oficina usa su usuario y contraseña de la empresa, los mismos con los que inicia sesión en la computadora.',
        keys: [
          { label: 'say that password is for guests', any: ['invitados', 'visitantes'] },
          { label: 'tell her to use her company login', any: ['usuario', 'contrasena de la empresa', 'inicia sesion'] },
        ],
        next: 't5',
        options: [
          { text: 'Esa contraseña es para la red de invitados. La red de la oficina usa su usuario y contraseña de la empresa, los mismos con los que inicia sesión en la computadora.', acc: 2, pol: 2, note: 'Finds the real cause and says exactly which login to use.' },
          { text: 'Esa es la de invitados. Pon tu usuario y contraseña de la empresa.', acc: 2, pol: 0, note: '"Pon" and "tu" are informal. Say "Escriba su usuario y contraseña de la empresa".' },
          { text: 'No sé, esa contraseña debería funcionar.', acc: 0, pol: 1, note: '"No sé" without a next step leaves her stuck. Ask which password she uses.' },
        ],
      },
      t5: {
        customer: '¡Ya me conecté! Muchas gracias.',
        en: "I'm connected! Thank you so much.",
        task: 'Close: give the ticket number and offer more help.',
        model: '¡Excelente! Su número de ticket es el cinco, cinco, nueve, uno. ¿Hay algo más en lo que le pueda ayudar?',
        keys: [
          { label: 'give the ticket number', any: ['ticket', 'caso', 'folio', 'reporte'] },
          { label: 'offer more help', any: ['algo mas', 'le pueda ayudar', 'le puedo ayudar', 'otra cosa'] },
        ],
        next: 'end',
        options: [
          { text: '¡Excelente! Su número de ticket es el cinco, cinco, nueve, uno. ¿Hay algo más en lo que le pueda ayudar?', acc: 2, pol: 2, note: 'Ticket number and a standard close.' },
          { text: '¡Perfecto! ¿Algo más en que te ayude?', acc: 1, pol: 0, note: '"Te" is informal, and the ticket number is missing.' },
          { text: 'Bueno, bye.', acc: 1, pol: 1, note: 'Too abrupt, and in English. Give the ticket number and offer more help.' },
        ],
      },
      end: { customer: 'No, eso era todo. ¡Que tenga buen día!', en: 'No, that was all. Have a good day!', end: true },
    },
  },

  {
    id: 'mailbox', group: 'tech', title: 'Emails not arriving', es: 'No llegan los correos', icon: '📧',
    caller: 'Sr. Jorge Castillo',
    brief: 'He hasn’t received any emails since this morning, and his clients say their messages bounce.',
    start: 't1',
    turns: {
      t1: {
        customer: 'Buenos días. Desde la mañana no me llega ningún correo y mis clientes dicen que sus mensajes rebotan.',
        en: "Good morning. I haven't received any emails since this morning, and my clients say their messages bounce back.",
        task: 'Show empathy and ask for his email address so you can check his mailbox.',
        model: 'Buenos días, lamento el problema; entiendo que es importante para su trabajo. ¿Me podría confirmar su dirección de correo electrónico?',
        keys: [
          { label: 'show empathy', any: ['lamento', 'entiendo', 'disculpe', 'comprendo'] },
          { label: 'ask for his email address', any: ['correo', 'direccion'] },
        ],
        next: 't2',
        options: [
          { text: 'Buenos días, lamento el problema; entiendo que es importante para su trabajo. ¿Me podría confirmar su dirección de correo electrónico?', acc: 2, pol: 2, note: 'Recognizes the business impact, then asks for the one detail you need.' },
          { text: '¿Cuál es tu correo?', acc: 1, pol: 0, note: '"Tu" is informal, and there is no empathy for a problem that affects his clients.' },
          { text: 'Eso es un problema de sus clientes, no suyo.', acc: 0, pol: 1, note: 'When every message bounces, the problem is almost always on the receiving mailbox. Check it.' },
        ],
      },
      t2: {
        customer: 'Es jorge punto castillo arroba ventasglobal punto com.',
        en: "It's jorge dot castillo at ventasglobal dot com.",
        task: 'Read the email address back to confirm it.',
        model: 'Gracias. Confirmo: jorge, punto, castillo, arroba ventasglobal punto com. ¿Es correcto?',
        keys: [
          { label: 'read back "punto castillo"', any: ['punto, castillo', 'punto castillo'] },
          { label: 'read back "arroba"', any: ['arroba'] },
          { label: 'ask if it is correct', any: ['correcto', 'es asi', 'confirm'] },
        ],
        next: 't3',
        options: [
          { text: 'Gracias. Confirmo: jorge, punto, castillo, arroba ventasglobal punto com. ¿Es correcto?', acc: 2, pol: 2, note: 'Always read the address back: one wrong letter and you check the wrong mailbox.' },
          { text: 'Ok: jorge punto castillo arroba ventasglobal punto com, ¿así me dijiste?', acc: 2, pol: 0, note: 'Good read-back, but "dijiste" is a tú form. Say "¿Es correcto?"' },
          { text: 'Listo, ya lo anoté.', acc: 1, pol: 1, note: 'Read the address back to confirm it before searching.' },
        ],
      },
      t3: {
        customer: 'Sí, correcto.',
        en: "Yes, that's right.",
        task: 'Ask permission to put him on hold while you check his mailbox.',
        model: 'Gracias. ¿Me permite ponerle en espera un momento mientras reviso su buzón?',
        keys: [{ label: 'ask permission to put him on hold', any: ['espera', 'me permite', 'un momento', 'permitame'] }],
        next: 't4',
        options: [
          { text: 'Gracias. ¿Me permite ponerle en espera un momento mientras reviso su buzón?', acc: 2, pol: 2, note: 'Asks before the hold and says why.' },
          { text: 'Espera, déjame checar.', acc: 2, pol: 0, note: '"Espera" and "déjame" are tú forms. Say "Permítame un momento, por favor".' },
          { text: 'Un segundo.', acc: 1, pol: 1, note: 'Ask permission before putting someone on hold, and say what you are doing.' },
        ],
      },
      t4: {
        customer: 'Claro, aquí espero.',
        en: "Sure, I'll wait.",
        task: 'Thank him for holding and explain that his mailbox is full, which is why messages bounce.',
        model: 'Gracias por su espera. Su buzón está lleno, al cien por ciento de su capacidad; por eso los mensajes de sus clientes rebotan.',
        keys: [
          { label: 'thank him for holding', any: ['gracias por su espera', 'gracias por esperar', 'gracias por su paciencia'] },
          { label: 'say the mailbox is full', any: ['lleno', 'capacidad', 'espacio'] },
        ],
        next: 't5',
        options: [
          { text: 'Gracias por su espera. Su buzón está lleno, al cien por ciento de su capacidad; por eso los mensajes de sus clientes rebotan.', acc: 2, pol: 2, note: 'Thanks him, gives the cause and connects it to what his clients see.' },
          { text: 'Gracias por esperar. Tu buzón está lleno, por eso rebotan.', acc: 2, pol: 0, note: '"Tu" is informal. Say "Su buzón está lleno".' },
          { text: 'Su correo está bien, el problema es de internet.', acc: 0, pol: 1, note: 'Not what you found. Give him the real cause.' },
        ],
      },
      t5: {
        customer: '¿Lleno? ¿Y qué hago? No quiero perder correos importantes.',
        en: "Full? So what do I do? I don't want to lose important emails.",
        task: 'Reassure him and suggest emptying Deleted Items and archiving emails with large attachments.',
        model: 'No se preocupe, no va a perder nada importante. Le recomiendo vaciar la carpeta de Elementos eliminados y archivar los correos con archivos adjuntos grandes.',
        keys: [
          { label: 'reassure him', any: ['no se preocupe', 'no va a perder', 'puede estar tranquilo'] },
          { label: 'suggest freeing space', any: ['eliminados', 'archivar', 'adjuntos', 'vaciar', 'espacio'] },
        ],
        next: 't6',
        options: [
          { text: 'No se preocupe, no va a perder nada importante. Le recomiendo vaciar la carpeta de Elementos eliminados y archivar los correos con archivos adjuntos grandes.', acc: 2, pol: 2, note: 'Answers his fear first, then gives safe ways to free space.' },
          { text: 'No te preocupes, borra los eliminados y archiva lo viejo.', acc: 2, pol: 0, note: '"Te preocupes", "borra" and "archiva" are tú forms. Say "No se preocupe… le recomiendo vaciar…"' },
          { text: 'Borre todos sus correos y empiece de cero.', acc: 0, pol: 1, note: 'That is exactly what he is afraid of. Free space without losing anything.' },
        ],
      },
      t6: {
        customer: 'Ya vacié la carpeta y ahora está al sesenta por ciento. ¿Ya me van a llegar?',
        en: "I've emptied the folder and now it's at sixty percent. Will they arrive now?",
        task: 'Confirm new emails will arrive normally now and give him the ticket number.',
        model: 'Sí, a partir de ahora los correos nuevos le van a llegar con normalidad. Pídale a su cliente que le reenvíe el mensaje. Su número de ticket es el ocho, cuatro, cuatro, dos.',
        keys: [
          { label: 'say emails will arrive now', any: ['llegar', 'recibir', 'normalidad'] },
          { label: 'give the ticket number', any: ['ticket', 'caso', 'folio', 'reporte'] },
        ],
        next: 'end',
        options: [
          { text: 'Sí, a partir de ahora los correos nuevos le van a llegar con normalidad. Pídale a su cliente que le reenvíe el mensaje. Su número de ticket es el ocho, cuatro, cuatro, dos.', acc: 2, pol: 2, note: 'Confirms the fix, tells him how to get the bounced message, and gives a reference.' },
          { text: 'Sí, ya te van a llegar. Tu ticket es el 8442.', acc: 2, pol: 0, note: '"Te" and "tu" are informal.' },
          { text: 'Supongo que sí, no sé.', acc: 0, pol: 1, note: 'Sounds unsure. You know the cause is fixed: say so clearly.' },
        ],
      },
      end: { customer: 'Perfecto, ya me llegó uno. Gracias, muy amable.', en: "Perfect, one just arrived. Thanks, that's very kind.", end: true },
    },
  },

  {
    id: 'vpn', group: 'tech', title: 'VPN and verification code', es: 'VPN y código de verificación', icon: '🔐',
    caller: 'Sra. Lucía Herrera',
    brief: 'She works from home and can’t connect to the company VPN: the verification code never arrives.',
    start: 't1',
    turns: {
      t1: {
        customer: 'Hola, trabajo desde casa y no puedo conectarme a la VPN. Me pide un código de verificación, pero nunca me llega.',
        en: "Hi, I work from home and I can't connect to the VPN. It asks for a verification code, but it never arrives.",
        task: 'Offer help and verify her identity with her employee number before touching the account.',
        model: 'Hola, con gusto le ayudo. Antes de revisar su cuenta, ¿me podría dar su número de empleado para verificar su identidad?',
        keys: [
          { label: 'offer help', any: ['con gusto', 'le ayudo', 'claro', 'por supuesto'] },
          { label: 'ask for her employee number', any: ['numero de empleado', 'id de empleado', 'numero de usuario'] },
        ],
        next: 't2',
        options: [
          { text: 'Hola, con gusto le ayudo. Antes de revisar su cuenta, ¿me podría dar su número de empleado para verificar su identidad?', acc: 2, pol: 2, note: 'Security first: verify who is calling before changing anything on an account.' },
          { text: 'Claro, ¿me das tu número de empleado?', acc: 2, pol: 0, note: '"Das" and "tu" are tú forms. Say "¿Me podría dar su número de empleado?"' },
          { text: 'Conéctese sin la VPN, es lo mismo.', acc: 0, pol: 1, note: 'Company systems need the VPN for security. Never suggest skipping it.' },
        ],
      },
      t2: {
        customer: 'Sí, es el seis, ocho, tres, cero, dos.',
        en: "Yes, it's 6-8-3-0-2.",
        task: 'Ask how she receives the code: by text message or in the authenticator app.',
        model: 'Gracias, señora Herrera. ¿El código le llega por mensaje de texto o por la aplicación de autenticación en su celular?',
        keys: [{ label: 'ask how she gets the code (text or app)', any: ['mensaje de texto', 'sms', 'aplicacion', 'autenticacion', 'autenticador'] }],
        next: 't3',
        options: [
          { text: 'Gracias, señora Herrera. ¿El código le llega por mensaje de texto o por la aplicación de autenticación en su celular?', acc: 2, pol: 2, note: 'The fix depends on how the code is sent, so ask that first.' },
          { text: 'Gracias. ¿Te llega por SMS o por la app?', acc: 2, pol: 0, note: '"Te" is informal. Say "¿Le llega por mensaje de texto o por la aplicación?"' },
          { text: 'Gracias. Le voy a desactivar el código para que pueda entrar sin él.', acc: 0, pol: 1, note: 'Never turn off two-factor authentication to make things easier. It protects the whole company.' },
        ],
      },
      t3: {
        customer: 'Por la aplicación. Antes funcionaba, pero cambié de celular la semana pasada.',
        en: 'In the app. It used to work, but I changed phones last week.',
        task: 'Explain that the app is still linked to her old phone and that you will send a link to register the new one.',
        model: 'Eso explica el problema: la aplicación sigue vinculada a su celular anterior. Le voy a enviar un enlace para registrar su nuevo teléfono.',
        keys: [
          { label: 'explain it is linked to the old phone', any: ['anterior', 'viejo', 'antiguo'] },
          { label: 'offer to send a registration link', any: ['enlace', 'link', 'registrar'] },
        ],
        next: 't4',
        options: [
          { text: 'Eso explica el problema: la aplicación sigue vinculada a su celular anterior. Le voy a enviar un enlace para registrar su nuevo teléfono.', acc: 2, pol: 2, note: 'Explains the cause in plain words and says what happens next.' },
          { text: 'Ah, es que la app sigue en tu celular viejo. Te mando un link.', acc: 2, pol: 0, note: '"Tu" and "te" are informal. Say "su celular anterior… le envío un enlace".' },
          { text: 'Entonces tiene que esperar a que se active sola.', acc: 0, pol: 1, note: 'It won’t fix itself. The new phone has to be registered.' },
        ],
      },
      t4: {
        customer: 'Pero sin la VPN no puedo abrir mi correo del trabajo…',
        en: "But I can't open my work email without the VPN…",
        task: 'Offer to send the link by text message to the phone number on her profile, and ask her to confirm its last four digits.',
        model: 'Entiendo. En ese caso, se lo envío por mensaje de texto al número de celular registrado en su perfil. ¿Me confirma los últimos cuatro dígitos?',
        keys: [
          { label: 'offer a text message to the registered phone', any: ['mensaje de texto', 'sms', 'celular registrado', 'numero registrado', 'registrado'] },
          { label: 'ask her to confirm the last digits', any: ['ultimos cuatro', 'digitos'] },
        ],
        next: 't5',
        options: [
          { text: 'Entiendo. En ese caso, se lo envío por mensaje de texto al número de celular registrado en su perfil. ¿Me confirma los últimos cuatro dígitos?', acc: 2, pol: 2, note: 'Solves the problem without breaking security: only use contact details already on file.' },
          { text: 'Ok, te lo mando por SMS. ¿Cuáles son los últimos cuatro de tu cel?', acc: 2, pol: 0, note: '"Te" and "tu" are informal, and "cel" is too casual for a call.' },
          { text: 'Dígame su correo personal y se lo mando ahí, no hay problema.', acc: 1, pol: 1, note: 'Sending a security link to an address that isn’t on file is risky. Use the registered phone.' },
        ],
      },
      t5: {
        customer: 'Termina en cuatro, uno, cinco, siete.',
        en: 'It ends in 4-1-5-7.',
        task: 'Confirm it matches, say you sent the link, and ask her to follow it on the new phone and try the VPN again.',
        model: 'Coincide, gracias. Ya le envié el mensaje. Abra el enlace en su nuevo celular, siga los pasos y después intente conectarse a la VPN otra vez.',
        keys: [
          { label: 'say you sent the link', any: ['envie', 'enviado', 'mande'] },
          { label: 'ask her to try the VPN again', any: ['vpn', 'intente', 'conectarse'] },
        ],
        next: 't6',
        options: [
          { text: 'Coincide, gracias. Ya le envié el mensaje. Abra el enlace en su nuevo celular, siga los pasos y después intente conectarse a la VPN otra vez.', acc: 2, pol: 2, note: 'Confirms the check passed and gives the next steps in order.' },
          { text: 'Listo, ya te llegó. Ábrelo y vuelve a intentar con la VPN.', acc: 2, pol: 0, note: '"Te", "ábrelo" and "vuelve" are tú forms. Say "Ábralo… y vuelva a intentar".' },
          { text: 'Listo. Ya puede colgar.', acc: 1, pol: 1, note: 'Stay on the line until she confirms the VPN works.' },
        ],
      },
      t6: {
        customer: '¡Ya me llegó el código y estoy conectada! Gracias.',
        en: "The code arrived and I'm connected! Thanks.",
        task: 'Close: give the ticket number and offer more help (advice for the next phone change is a bonus).',
        model: '¡Excelente! Su número de ticket es el dos, nueve, siete, uno. Si vuelve a cambiar de celular, llámenos antes para transferir la aplicación. ¿Hay algo más en lo que le pueda ayudar?',
        keys: [
          { label: 'give the ticket number', any: ['ticket', 'caso', 'folio', 'reporte'] },
          { label: 'offer more help or advice', any: ['algo mas', 'le pueda ayudar', 'llamenos', 'cambiar de celular'] },
        ],
        next: 'end',
        options: [
          { text: '¡Excelente! Su número de ticket es el dos, nueve, siete, uno. Si vuelve a cambiar de celular, llámenos antes para transferir la aplicación. ¿Hay algo más en lo que le pueda ayudar?', acc: 2, pol: 2, note: 'Ticket number, advice to prevent a repeat, and an offer of more help.' },
          { text: '¡Bien! Tu ticket es el 2971. Si cambias de cel, avísanos.', acc: 2, pol: 0, note: '"Tu", "cambias" and "avísanos" are informal.' },
          { text: 'Bueno, ya está.', acc: 1, pol: 1, note: 'Give the ticket number and offer more help.' },
        ],
      },
      end: { customer: 'No, es todo. ¡Muchísimas gracias!', en: "No, that's all. Thank you so much!", end: true },
    },
  },

  {
    id: 'phishing', group: 'tech', title: 'Clicked a phishing link', es: 'Clic en un correo falso', icon: '🎣',
    caller: 'Sr. Fernando Silva',
    brief: 'He clicked a link in a suspicious email and typed his work password. Security incident: act fast and stay calm.',
    start: 't1',
    turns: {
      t1: {
        customer: 'Hola… creo que hice algo malo. Me llegó un correo del "banco", le di clic al enlace y puse mi usuario y contraseña de la empresa.',
        en: 'Hi… I think I did something bad. I got an email from the "bank", clicked the link and entered my work username and password.',
        task: 'Stay calm, thank him for reporting it right away, and ask him to close the page without typing anything else.',
        model: 'Gracias por reportarlo de inmediato; hizo lo correcto al llamar. Por favor, cierre esa página y no escriba ningún otro dato.',
        keys: [
          { label: 'thank him for reporting it', any: ['gracias por reportarlo', 'gracias por avisar', 'hizo lo correcto', 'gracias por llamar'] },
          { label: 'ask him to close the page / stop typing', any: ['cierre', 'no escriba', 'no ingrese'] },
        ],
        next: 't2',
        options: [
          { text: 'Gracias por reportarlo de inmediato; hizo lo correcto al llamar. Por favor, cierre esa página y no escriba ningún otro dato.', acc: 2, pol: 2, note: 'Thanking him keeps people reporting incidents. Then the first containment step.' },
          { text: '¡¿Pusiste tu contraseña?! Eso es muy grave.', acc: 0, pol: 0, next: 't1b', note: 'Informal ("pusiste", "tu") and alarming. A scared caller hides details. Expect him to panic.' },
          { text: 'No pasa nada, ignore el correo y siga trabajando.', acc: 0, pol: 1, note: 'A stolen password is serious. You must act now: contain, reset, escalate.' },
        ],
      },
      t1b: {
        customer: 'Ay, no… ¿Me van a despedir por esto?',
        en: 'Oh no… Am I going to get fired for this?',
        task: 'Reassure him that reporting quickly is the right thing, then ask him to close the page.',
        model: 'No se preocupe, avisar rápido es lo correcto y nos ayuda mucho. Por favor, cierre esa página y no escriba ningún otro dato.',
        keys: [
          { label: 'reassure him', any: ['no se preocupe', 'lo correcto', 'entiendo', 'tranquilo'] },
          { label: 'ask him to close the page', any: ['cierre', 'no escriba'] },
        ],
        next: 't2',
        options: [
          { text: 'No se preocupe, avisar rápido es lo correcto y nos ayuda mucho. Por favor, cierre esa página y no escriba ningún otro dato.', acc: 2, pol: 2, note: 'Calms him down, then gets back to the urgent step.' },
          { text: 'Tranquilo, no te van a correr. Cierra esa página.', acc: 2, pol: 0, note: '"Te" and "cierra" are informal. Say "No se preocupe… cierre esa página".' },
          { text: 'Eso lo decide Recursos Humanos.', acc: 0, pol: 1, note: 'True, maybe, but it scares him more and wastes time. Reassure him and act.' },
        ],
      },
      t2: {
        customer: 'Ya la cerré. ¿Y ahora qué hago?',
        en: "I've closed it. What do I do now?",
        task: 'Ask him to disconnect the computer from the network (cable out or Wi-Fi off) but not to turn it off.',
        model: 'Por favor, desconecte la computadora de la red: quite el cable de red o desactive el wifi, pero no la apague.',
        keys: [
          { label: 'ask him to disconnect from the network', any: ['desconect', 'quite el cable', 'desactive el wifi'] },
          { label: 'tell him not to turn it off', any: ['no la apague', 'no apague', 'encendida'] },
        ],
        next: 't3',
        options: [
          { text: 'Por favor, desconecte la computadora de la red: quite el cable de red o desactive el wifi, pero no la apague.', acc: 2, pol: 2, note: 'Disconnecting stops any damage; keeping it on lets the security team investigate.' },
          { text: 'Quita el wifi y no apagues la compu.', acc: 2, pol: 0, note: '"Quita" and "apagues" are tú forms, and "compu" is too casual. Say "desactive el wifi y no la apague".' },
          { text: 'Apague la computadora y vuelva a prenderla.', acc: 1, pol: 1, note: 'Turning it off can erase evidence the security team needs. Just disconnect it.' },
        ],
      },
      t3: {
        customer: 'Listo, ya quité el wifi.',
        en: "Done, I've turned off the Wi-Fi.",
        task: 'Tell him you are resetting his password now and closing all his open sessions.',
        model: 'Gracias. En este momento estoy restableciendo su contraseña y cerrando todas sus sesiones abiertas, así nadie más puede usar su cuenta.',
        keys: [
          { label: 'say you are resetting his password', any: ['restablec', 'cambiando su contrasena', 'nueva contrasena'] },
          { label: 'say you are closing his sessions', any: ['sesiones', 'cerrando'] },
        ],
        next: 't4',
        options: [
          { text: 'Gracias. En este momento estoy restableciendo su contraseña y cerrando todas sus sesiones abiertas, así nadie más puede usar su cuenta.', acc: 2, pol: 2, note: 'Tells him what you are doing and why: it makes him feel safe.' },
          { text: 'Ok, ya te estoy cambiando la contraseña y cerrando tus sesiones.', acc: 2, pol: 0, note: '"Te" and "tus" are informal. Say "estoy restableciendo su contraseña… sus sesiones".' },
          { text: 'Cambie su contraseña cuando tenga tiempo.', acc: 0, pol: 1, note: 'The attacker can use it right now. Reset it during the call.' },
        ],
      },
      t4: {
        customer: '¿Y el correo falso? ¿Lo borro?',
        en: 'And the fake email? Should I delete it?',
        task: 'Ask him not to delete it (the security team will review it) and ask whether he opened any attachment.',
        model: 'No lo borre, por favor; el equipo de seguridad lo va a revisar. ¿Abrió algún archivo adjunto de ese correo?',
        keys: [
          { label: 'tell him not to delete it', any: ['no lo borre', 'no lo elimine'] },
          { label: 'ask about attachments', any: ['adjunto', 'archivo'] },
        ],
        next: 't5',
        options: [
          { text: 'No lo borre, por favor; el equipo de seguridad lo va a revisar. ¿Abrió algún archivo adjunto de ese correo?', acc: 2, pol: 2, note: 'Keeps the evidence and asks the next key question.' },
          { text: 'No lo borres. ¿Abriste algún archivo?', acc: 2, pol: 0, note: '"Borres" and "abriste" are tú forms. Say "No lo borre. ¿Abrió algún archivo?"' },
          { text: 'Sí, bórrelo y vacíe la papelera.', acc: 0, pol: 1, note: 'The security team needs the email to block the sender for everyone.' },
        ],
      },
      t5: {
        customer: 'No, solo el enlace.',
        en: 'No, just the link.',
        task: 'Say you are escalating to the security team, they will call within 30 minutes, and give the incident number.',
        model: 'Perfecto. Voy a escalar el caso al equipo de seguridad; lo van a llamar en los próximos treinta minutos. Su número de incidente es el nueve, cero, seis, tres.',
        keys: [
          { label: 'say you are escalating to security', any: ['escalar', 'equipo de seguridad', 'seguridad'] },
          { label: 'give the incident number', any: ['incidente', 'ticket', 'caso', 'folio', 'reporte'] },
        ],
        next: 't6',
        options: [
          { text: 'Perfecto. Voy a escalar el caso al equipo de seguridad; lo van a llamar en los próximos treinta minutos. Su número de incidente es el nueve, cero, seis, tres.', acc: 2, pol: 2, note: 'Escalates, sets a time and gives a reference: what every incident needs.' },
          { text: 'Bien. Te va a llamar seguridad en media hora. Tu número es el 9063.', acc: 2, pol: 0, note: '"Te" and "tu" are informal.' },
          { text: 'Bueno, ya quedó todo arreglado.', acc: 0, pol: 1, note: 'Security incidents always go to the security team, and he needs a reference number.' },
        ],
      },
      t6: {
        customer: 'Muchas gracias. Y perdón por el problema.',
        en: 'Thank you very much. And sorry for the trouble.',
        task: 'Close: reassure him and remind him to use the "Report phishing" button with suspicious emails.',
        model: 'Al contrario, gracias por avisar tan rápido. Si un correo le parece sospechoso, use el botón "Reportar phishing" antes de abrir cualquier enlace. Que tenga buena tarde.',
        keys: [
          { label: 'reassure or thank him', any: ['gracias', 'al contrario', 'no se preocupe'] },
          { label: 'remind him how to report phishing', any: ['reportar', 'sospechoso', 'phishing'] },
        ],
        next: 'end',
        options: [
          { text: 'Al contrario, gracias por avisar tan rápido. Si un correo le parece sospechoso, use el botón "Reportar phishing" antes de abrir cualquier enlace. Que tenga buena tarde.', acc: 2, pol: 2, note: 'Ends without blame and leaves him with one useful habit.' },
          { text: 'No te preocupes. La próxima vez reporta el correo antes de abrirlo.', acc: 2, pol: 0, note: '"Te preocupes" is informal. Say "No se preocupe… reporte el correo".' },
          { text: 'Sí, tenga más cuidado la próxima vez.', acc: 1, pol: 1, note: 'Sounds like blame. Thank him and give a concrete tip.' },
        ],
      },
      end: { customer: 'Lo haré. Hasta luego.', en: 'I will. Goodbye.', end: true },
    },
  },
];
