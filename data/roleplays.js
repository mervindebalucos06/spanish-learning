// Scripted customer calls for the role-play simulator.
//
// Turn fields:
//   customer  what the caller says (Spanish)          en    English translation
//   task      what the agent should do (English)      model a model agent reply (usted)
//   keys      for typed replies: groups of acceptable fragments (accent-insensitive);
//             each group = one required idea, with an English label
//   next      default next turn id ('end' finishes)
//   options   multiple-choice replies: acc / pol scored 0–2, note = feedback, optional next (branch)
// The first option is always the model reply; the UI shuffles them.
// group: 'service' (default) or 'tech' (IT / technical support, in data/roleplays-tech.js).

import { TECH_CALLS } from './roleplays-tech.js';

export const GROUPS = [
  ['service', 'Customer service'],
  ['tech', 'IT & technical support'],
];

export const ROLEPLAYS = [
  {
    id: 'billing', title: 'Billing dispute', es: 'Disputa de facturación', icon: '💳',
    caller: 'Sr. Roberto Méndez',
    brief: 'The customer has found a $40 charge on his bill that he doesn’t recognize.',
    start: 't1',
    turns: {
      t1: {
        customer: 'Buenas tardes. Me llegó la factura de este mes y tiene un cargo de cuarenta dólares que no reconozco.',
        en: "Good afternoon. I got this month's bill and it has a forty-dollar charge I don't recognize.",
        task: 'Offer to help and ask for the account number so you can verify him.',
        model: 'Buenas tardes, con gusto le ayudo a revisarlo. ¿Me podría proporcionar su número de cuenta, por favor?',
        keys: [{ label: 'ask for the account number', any: ['numero de cuenta', 'su cuenta'] }],
        next: 't2',
        options: [
          { text: 'Buenas tardes, con gusto le ayudo a revisarlo. ¿Me podría proporcionar su número de cuenta, por favor?', acc: 2, pol: 2, note: 'Greets, offers help and starts verification politely.' },
          { text: 'Claro, ¿me das tu número de cuenta?', acc: 2, pol: 0, note: 'Right step, but "das" and "tu" are tú forms. Say "¿Me podría dar su número de cuenta?"' },
          { text: 'Ese cargo es correcto, todos los clientes lo tienen.', acc: 0, pol: 1, note: 'You can’t confirm anything before checking the account, and it brushes off the customer.' },
        ],
      },
      t2: {
        customer: 'Sí, claro. Es el 4812097.',
        en: "Yes, of course. It's 4812097.",
        task: 'Thank him and ask for one more security detail (date of birth, ZIP code…).',
        model: 'Gracias, señor Méndez. Para verificar su identidad, ¿me podría confirmar su fecha de nacimiento?',
        keys: [{ label: 'ask for a security detail (date of birth, ZIP code…)', any: ['fecha de nacimiento', 'codigo postal', 'seguro social', 'ultimos cuatro', 'direccion'] }],
        next: 't3',
        options: [
          { text: 'Gracias, señor Méndez. Para verificar su identidad, ¿me podría confirmar su fecha de nacimiento?', acc: 2, pol: 2, note: 'Thanks him by name and verifies identity before discussing the account.' },
          { text: 'Muchas gracias. Ya veo el cargo, se lo voy a quitar.', acc: 1, pol: 2, note: 'Polite, but you skipped identity verification and promised a refund before checking.' },
          { text: 'Ok. Fecha de nacimiento.', acc: 2, pol: 1, note: 'Right step, but too abrupt. Ask a full question: "¿Me podría confirmar su fecha de nacimiento?"' },
        ],
      },
      t3: {
        customer: 'El doce de junio de mil novecientos ochenta y cinco.',
        en: 'June twelfth, nineteen eighty-five.',
        task: 'Confirm he is verified and ask permission to put him on hold while you check the charge.',
        model: 'Gracias, sus datos están verificados. ¿Me permite ponerle en espera un momento mientras reviso el cargo?',
        keys: [
          { label: 'confirm verification or thank him', any: ['verificad', 'gracias'] },
          { label: 'ask permission to put him on hold', any: ['espera', 'me permite', 'un momento', 'permitame'] },
        ],
        next: 't4',
        options: [
          { text: 'Gracias, sus datos están verificados. ¿Me permite ponerle en espera un momento mientras reviso el cargo?', acc: 2, pol: 2, note: 'Asks permission before the hold and says why: standard call etiquette.' },
          { text: 'Listo. Espera un momento, voy a checar.', acc: 2, pol: 0, note: '"Espera" is the tú command; say "Permítame un momento" or "Espere un momento". "Checar" is regional; "revisar" is neutral.' },
          { text: 'Un momento.', acc: 1, pol: 1, note: 'Ask permission before putting someone on hold, and say what you are doing.' },
        ],
      },
      t4: {
        customer: 'Sí, aquí sigo.',
        en: "Yes, I'm still here.",
        task: 'Thank him for holding. Explain: the $40 is a one-time fee for a plan change made on the 3rd.',
        model: 'Gracias por su espera. El cargo de cuarenta dólares corresponde a un cambio de plan que se realizó el día tres de este mes.',
        keys: [
          { label: 'thank him for holding', any: ['gracias por su espera', 'gracias por esperar', 'disculpe la demora', 'gracias por su paciencia'] },
          { label: 'explain the plan-change charge', any: ['cambio de plan', 'plan'] },
        ],
        next: 't5',
        options: [
          { text: 'Gracias por su espera. El cargo de cuarenta dólares corresponde a un cambio de plan que se realizó el día tres de este mes.', acc: 2, pol: 2, note: 'Thanks him for holding and gives the specific reason and date.' },
          { text: 'El cargo es por el plan. Así es el sistema.', acc: 1, pol: 1, note: 'Vague and defensive. Give the specific reason and date, and thank him for holding.' },
          { text: 'Gracias por esperar. Ese cargo es porque cambiaste de plan el día tres.', acc: 2, pol: 0, note: 'Clear, but "cambiaste" is a tú form. Use "usted cambió" or "se realizó un cambio".' },
        ],
      },
      t5: {
        customer: '¡Pero yo no pedí ningún cambio de plan! Esto no es justo.',
        en: "But I didn't ask for any plan change! This isn't fair.",
        task: 'Apologize, show empathy, and fix it: reverse the change and apply a $40 credit.',
        model: 'Lamento mucho la confusión y entiendo su molestia. Voy a revertir el cambio de plan y aplicar un crédito de cuarenta dólares a su cuenta.',
        keys: [
          { label: 'apologize or empathize', any: ['lamento', 'disculpa', 'disculpe', 'lo siento', 'entiendo', 'comprendo'] },
          { label: 'offer the credit / reverse the change', any: ['credito', 'reembolso', 'revertir', 'devolver', 'ajuste'] },
        ],
        next: 't6',
        options: [
          { text: 'Lamento mucho la confusión y entiendo su molestia. Voy a revertir el cambio de plan y aplicar un crédito de cuarenta dólares a su cuenta.', acc: 2, pol: 2, note: 'Empathy first, then a concrete fix.' },
          { text: 'Si aparece en el sistema es porque usted lo pidió.', acc: 0, pol: 1, next: 't5b', note: 'Blames the customer and offers no solution. Expect the call to escalate.' },
          { text: 'Uy, perdona. Ahorita te pongo un crédito de cuarenta dólares.', acc: 2, pol: 0, note: 'Good fix, but "perdona" and "te" are informal and "ahorita" is regional. Say "Disculpe… le aplico un crédito…".' },
        ],
      },
      t5b: {
        customer: '¿Me está diciendo mentiroso? Quiero hablar con un supervisor.',
        en: 'Are you calling me a liar? I want to speak to a supervisor.',
        task: 'Recover: apologize sincerely, offer the credit yourself, and offer the supervisor if he still wants.',
        model: 'Le ofrezco una disculpa, no fue mi intención. Voy a aplicar un crédito de cuarenta dólares y, si lo desea, también le comunico con mi supervisor.',
        keys: [
          { label: 'apologize', any: ['disculpa', 'lamento', 'lo siento', 'perdon'] },
          { label: 'offer the credit', any: ['credito', 'reembolso', 'devolver'] },
        ],
        next: 't6',
        options: [
          { text: 'Le ofrezco una disculpa, no fue mi intención. Voy a aplicar un crédito de cuarenta dólares y, si lo desea, también le comunico con mi supervisor.', acc: 2, pol: 2, note: 'Owns the mistake, solves the problem and still respects his request.' },
          { text: 'Está bien, le transfiero.', acc: 1, pol: 1, note: 'Transferring without trying to fix it misses the chance to resolve the call yourself.' },
          { text: 'Cálmate, no es para tanto.', acc: 0, pol: 0, note: '"Cálmate" is informal and dismissive. It almost always makes an upset caller angrier.' },
        ],
      },
      t6: {
        customer: 'Bueno, está bien. ¿Y cuándo voy a ver el crédito?',
        en: 'Well, OK. And when will I see the credit?',
        task: 'Say it will appear on his next bill and give him a reference number.',
        model: 'El crédito se verá reflejado en su próxima factura. Su número de reporte es el cuatro, cinco, ocho, dos.',
        keys: [
          { label: 'say when the credit appears', any: ['proxima factura', 'dias', 'ciclo', 'reflejado'] },
          { label: 'give a reference number', any: ['numero de reporte', 'referencia', 'folio', 'reporte'] },
        ],
        next: 't7',
        options: [
          { text: 'El crédito se verá reflejado en su próxima factura. Su número de reporte es el cuatro, cinco, ocho, dos.', acc: 2, pol: 2, note: 'Concrete time frame plus a reference number.' },
          { text: 'Pronto, señor. No se preocupe.', acc: 1, pol: 2, note: 'Polite but vague. Give a concrete time frame and a reference number.' },
          { text: 'Lo vas a ver en tu próxima factura, tu número de reporte es el 4582.', acc: 2, pol: 0, note: 'Right information, but "vas" and "tu" are informal.' },
        ],
      },
      t7: {
        customer: 'Perfecto, muchas gracias por su ayuda.',
        en: 'Perfect, thank you very much for your help.',
        task: 'Close the call: offer more help and thank him.',
        model: 'Con mucho gusto. ¿Hay algo más en lo que le pueda ayudar? Gracias por su llamada, que tenga un excelente día.',
        keys: [{ label: 'offer more help or thank him', any: ['algo mas', 'gracias por su llamada', 'que tenga'] }],
        next: 'end',
        options: [
          { text: 'Con mucho gusto. ¿Hay algo más en lo que le pueda ayudar? Gracias por su llamada, que tenga un excelente día.', acc: 2, pol: 2, note: 'A complete, warm close.' },
          { text: 'Ok, bye.', acc: 1, pol: 1, note: 'Too abrupt, and in English. Close with "¿Hay algo más en lo que le pueda ayudar?"' },
          { text: 'De nada, que tengas buen día.', acc: 2, pol: 0, note: 'Nice close, but "tengas" is informal; say "que tenga".' },
        ],
      },
      end: { customer: 'No, eso es todo. Hasta luego.', en: "No, that's all. Goodbye.", end: true },
    },
  },

  {
    id: 'outage', title: 'Internet outage', es: 'Falla de internet', icon: '📶',
    caller: 'Sra. Carmen Ruiz',
    brief: 'The customer has had no internet since this morning and works from home.',
    start: 't1',
    turns: {
      t1: {
        customer: 'Hola, no tengo internet desde esta mañana y trabajo desde casa. ¡Es urgente!',
        en: "Hi, I haven't had internet since this morning and I work from home. It's urgent!",
        task: 'Show empathy and ask for the phone number on the account.',
        model: 'Lamento mucho la situación, entiendo que es urgente. ¿Me podría dar el número de teléfono asociado a su cuenta?',
        keys: [
          { label: 'show empathy', any: ['lamento', 'entiendo', 'comprendo', 'disculpe'] },
          { label: 'ask for the account or phone number', any: ['numero de cuenta', 'numero de telefono', 'telefono', 'cuenta'] },
        ],
        next: 't2',
        options: [
          { text: 'Lamento mucho la situación, entiendo que es urgente. ¿Me podría dar el número de teléfono asociado a su cuenta?', acc: 2, pol: 2, note: 'Acknowledges the urgency, then gets straight to work.' },
          { text: 'Por favor, llame más tarde; puede ser una falla general.', acc: 0, pol: 2, note: 'Polite, but sending her away without checking anything won’t solve her problem.' },
          { text: 'Uf, qué mal. Dame tu número de teléfono y lo checo.', acc: 2, pol: 0, note: 'Right request, but "dame" and "tu" are informal and "checo" is regional.' },
        ],
      },
      t2: {
        customer: 'Es el 310 555 0142.',
        en: "It's 310 555 0142.",
        task: 'There is no outage in her area. Tell her, and ask which lights are on on her modem.',
        model: 'Gracias. No veo ninguna falla en su zona. ¿Me podría decir qué luces están encendidas en su módem?',
        keys: [{ label: 'ask about the modem lights', any: ['luces', 'luz', 'modem', 'enrutador', 'router'] }],
        next: 't3',
        options: [
          { text: 'Gracias. No veo ninguna falla en su zona. ¿Me podría decir qué luces están encendidas en su módem?', acc: 2, pol: 2, note: 'Shares what you found, then starts troubleshooting.' },
          { text: 'Ok, en tu zona no hay falla. ¿Qué luces ves en el módem?', acc: 2, pol: 0, note: 'Good troubleshooting, but "tu" and "ves" are tú forms. Say "su zona" and "¿Qué luces ve…?"' },
          { text: 'Entonces el problema es de su computadora, no de nosotros.', acc: 0, pol: 1, note: 'Blames her device before any troubleshooting. Check the modem first.' },
        ],
      },
      t3: {
        customer: 'La luz de internet está en rojo y las demás están en verde.',
        en: 'The internet light is red and the others are green.',
        task: 'Ask her to unplug the modem, wait 30 seconds and plug it back in.',
        model: 'Gracias. Por favor, desconecte el módem de la corriente, espere treinta segundos y vuelva a conectarlo.',
        keys: [
          { label: 'unplug the modem', any: ['desconecte', 'desenchufe', 'apague'] },
          { label: 'wait about 30 seconds', any: ['segundos', 'espere'] },
          { label: 'plug it back in', any: ['vuelva a conectar', 'conectelo', 'enchufe', 'encienda', 'conectar'] },
        ],
        next: 't4',
        options: [
          { text: 'Gracias. Por favor, desconecte el módem de la corriente, espere treinta segundos y vuelva a conectarlo.', acc: 2, pol: 2, note: 'Clear step-by-step instructions with usted commands.' },
          { text: 'Desconecta el módem, espera treinta segundos y conéctalo otra vez.', acc: 2, pol: 0, note: 'Correct steps, but these are tú commands. Usted: desconecte, espere, conéctelo.' },
          { text: 'Por favor, reinicie el módem.', acc: 1, pol: 2, note: 'Polite but vague. Step-by-step instructions avoid mistakes.' },
        ],
      },
      t4: {
        customer: 'Ya lo hice. Ahora todas las luces están en verde, pero la página sigue sin cargar.',
        en: 'Done. Now all the lights are green, but the page still won’t load.',
        task: 'Ask her to restart her computer and try loading a page again.',
        model: 'Muy bien. Ahora, por favor, reinicie su computadora e intente abrir una página de nuevo.',
        keys: [
          { label: 'restart the computer', any: ['reinicie', 'reiniciar', 'apague'] },
          { label: 'try loading a page again', any: ['intente', 'pagina', 'navegar', 'abrir'] },
        ],
        next: 't5',
        options: [
          { text: 'Muy bien. Ahora, por favor, reinicie su computadora e intente abrir una página de nuevo.', acc: 2, pol: 2, note: 'The next quick step, clearly explained.' },
          { text: 'Entonces voy a mandar un técnico.', acc: 0, pol: 1, note: 'A technician visit is slow and costly. Try the quick fix (restart the computer) first.' },
          { text: 'Bien. Reinicia tu compu e intenta de nuevo.', acc: 2, pol: 0, note: 'Right step, but informal: "reinicia", "tu", "compu". Say "reinicie su computadora".' },
        ],
      },
      t5: {
        customer: '¡Ya funciona! Muchas gracias.',
        en: "It's working! Thank you so much.",
        task: 'Give a tip in case it happens again, and a ticket number.',
        model: '¡Excelente! Si vuelve a pasar, desconecte el módem treinta segundos. Su número de reporte es el siete, tres, uno, nueve.',
        keys: [
          { label: 'tip for next time', any: ['si vuelve', 'si el problema', 'vuelve a pasar', 'no dude'] },
          { label: 'give a ticket number', any: ['reporte', 'referencia', 'folio'] },
        ],
        next: 't6',
        options: [
          { text: '¡Excelente! Si vuelve a pasar, desconecte el módem treinta segundos. Su número de reporte es el siete, tres, uno, nueve.', acc: 2, pol: 2, note: 'Prevents a repeat call and documents the case.' },
          { text: 'Qué bueno. Adiós.', acc: 1, pol: 1, note: 'Misses the chance to prevent a repeat call. Give a tip and a ticket number.' },
          { text: '¡Qué bien! Si te vuelve a pasar, desconecta el módem. Tu reporte es el 7319.', acc: 2, pol: 0, note: 'Good content, but "te", "desconecta" and "tu" are informal.' },
        ],
      },
      t6: {
        customer: 'Perfecto. Eso es todo.',
        en: "Perfect. That's all.",
        task: 'Close the call politely.',
        model: 'Gracias por su llamada, señora Ruiz. Que tenga un excelente día.',
        keys: [{ label: 'thank her / wish her a good day', any: ['gracias', 'que tenga', 'buen dia', 'excelente dia'] }],
        next: 'end',
        options: [
          { text: 'Gracias por su llamada, señora Ruiz. Que tenga un excelente día.', acc: 2, pol: 2, note: 'Warm, personal close.' },
          { text: 'Gracias a ti, que te vaya bien.', acc: 2, pol: 0, note: '"Ti" and "te" are informal. Say "Gracias a usted, que le vaya bien".' },
          { text: 'Ok.', acc: 1, pol: 1, note: 'Too abrupt for the end of a call.' },
        ],
      },
      end: { customer: 'Igualmente, adiós.', en: 'You too, bye.', end: true },
    },
  },

  {
    id: 'password', title: 'Password reset', es: 'Restablecer contraseña', icon: '🔑',
    caller: 'Sr. Luis Ortega',
    brief: 'The customer is locked out of his account in the app.',
    start: 't1',
    turns: {
      t1: {
        customer: 'Buenos días. No puedo entrar a mi cuenta en la aplicación. Dice que está bloqueada.',
        en: "Good morning. I can't get into my account in the app. It says it's locked.",
        task: 'Reassure him and ask for the email address on the account.',
        model: 'Buenos días, con gusto le ayudo a recuperar el acceso. ¿Me podría proporcionar el correo electrónico registrado en su cuenta?',
        keys: [{ label: 'ask for the email or username', any: ['correo', 'usuario', 'email'] }],
        next: 't2',
        options: [
          { text: 'Buenos días, con gusto le ayudo a recuperar el acceso. ¿Me podría proporcionar el correo electrónico registrado en su cuenta?', acc: 2, pol: 2, note: 'Reassuring, and asks for exactly what you need.' },
          { text: 'Claro, ¿cuál es tu correo?', acc: 2, pol: 0, note: '"Tu" is informal. Say "¿Cuál es su correo electrónico?"' },
          { text: 'Tiene que crear una cuenta nueva.', acc: 0, pol: 1, note: 'A new account loses his data. Locked accounts can be unlocked.' },
        ],
      },
      t2: {
        customer: 'Es luis guion bajo ortega arroba gmail punto com.',
        en: "It's luis underscore ortega at gmail dot com.",
        task: 'Read the email back to confirm it, including “guion bajo” and “arroba”.',
        model: 'Gracias. Para confirmar: luis, guion bajo, ortega, arroba gmail punto com. ¿Es correcto?',
        keys: [
          { label: 'read back "guion bajo"', any: ['guion bajo'] },
          { label: 'read back "arroba"', any: ['arroba'] },
          { label: 'ask if it is correct', any: ['correcto', 'es asi', 'confirm'] },
        ],
        next: 't3',
        options: [
          { text: 'Gracias. Para confirmar: luis, guion bajo, ortega, arroba gmail punto com. ¿Es correcto?', acc: 2, pol: 2, note: 'Always read the email back: underscores and dots are easy to mishear.' },
          { text: 'Gracias, ya lo tengo.', acc: 1, pol: 2, note: 'Polite, but always read the email back to confirm it.' },
          { text: 'Ok, luis guion bajo ortega arroba gmail punto com, ¿así lo escribiste?', acc: 2, pol: 0, note: 'Good read-back, but "escribiste" is a tú form. Say "¿Es correcto?"' },
        ],
      },
      t3: {
        customer: 'Sí, es correcto.',
        en: "Yes, that's right.",
        task: 'Tell him you sent a reset link and he should check his spam folder if it doesn’t arrive.',
        model: 'Le acabo de enviar un enlace para restablecer la contraseña. Si no lo ve en unos minutos, revise su carpeta de correo no deseado.',
        keys: [
          { label: 'say you sent a reset link', any: ['enlace', 'link', 'correo'] },
          { label: 'mention the spam folder', any: ['no deseado', 'spam'] },
        ],
        next: 't4',
        options: [
          { text: 'Le acabo de enviar un enlace para restablecer la contraseña. Si no lo ve en unos minutos, revise su carpeta de correo no deseado.', acc: 2, pol: 2, note: 'Explains what to expect and pre-empts the spam-folder problem.' },
          { text: 'Ya te mandé un link. Revisa tu spam.', acc: 2, pol: 0, note: '"Te", "revisa" and "tu" are informal.' },
          { text: 'Le mandé su contraseña nueva por correo.', acc: 0, pol: 1, note: 'Agents never send passwords by email. Send a reset link instead.' },
        ],
      },
      t4: {
        customer: 'Ya me llegó. ¿Qué contraseña pongo?',
        en: 'It arrived. What password should I use?',
        task: 'Give the requirements (8+ characters, a capital letter, a number). Don’t ask for his password.',
        model: 'Debe tener al menos ocho caracteres, una letra mayúscula y un número. Por seguridad, por favor no me la diga; escríbala solo en la aplicación.',
        keys: [{ label: 'give the password requirements', any: ['caracteres', 'mayuscula', 'numero'] }],
        next: 't5',
        options: [
          { text: 'Debe tener al menos ocho caracteres, una letra mayúscula y un número. Por seguridad, por favor no me la diga; escríbala solo en la aplicación.', acc: 2, pol: 2, note: 'Clear requirements and good security practice.' },
          { text: 'Dígame la contraseña que quiere y yo se la pongo.', acc: 0, pol: 1, note: 'Never ask for a customer’s password. It is a serious security violation.' },
          { text: 'Pon una de ocho caracteres con mayúscula y número. No me la digas.', acc: 2, pol: 0, note: 'Right content, but "pon" and "digas" are tú forms.' },
        ],
      },
      t5: {
        customer: 'Listo, ya pude entrar. Gracias.',
        en: "Done, I'm in. Thanks.",
        task: 'Close: ask if there is anything else you can help with.',
        model: '¡Qué bueno! ¿Hay algo más en lo que le pueda ayudar hoy?',
        keys: [{ label: 'offer more help', any: ['algo mas', 'otra cosa', 'le puedo ayudar', 'le pueda ayudar'] }],
        next: 'end',
        options: [
          { text: '¡Qué bueno! ¿Hay algo más en lo que le pueda ayudar hoy?', acc: 2, pol: 2, note: 'Standard, friendly close.' },
          { text: '¡Genial! ¿Te ayudo con algo más?', acc: 2, pol: 0, note: '"Te" is informal. Say "¿Le puedo ayudar con algo más?"' },
          { text: 'Ok, adiós.', acc: 1, pol: 1, note: 'Too abrupt. Offer further help before ending the call.' },
        ],
      },
      end: { customer: 'No, eso es todo. Muy amable.', en: "No, that's all. Very kind of you.", end: true },
    },
  },

  {
    id: 'angry', title: 'Angry customer', es: 'Cliente molesto', icon: '😤',
    caller: 'Sra. Elena Vargas',
    brief: 'Third call this week: her service still isn’t fixed and she is very upset.',
    start: 't1',
    turns: {
      t1: {
        customer: '¡Es la tercera vez que llamo esta semana! Nadie me resuelve nada y sigo sin servicio.',
        en: "This is the third time I've called this week! Nobody fixes anything and I still have no service.",
        task: 'Stay calm: apologize, acknowledge her frustration and take ownership.',
        model: 'Lamento mucho que haya tenido que llamar tantas veces. Entiendo perfectamente su molestia, y yo me voy a encargar personalmente.',
        keys: [
          { label: 'apologize', any: ['lamento', 'disculpa', 'disculpe', 'lo siento'] },
          { label: 'acknowledge her frustration', any: ['entiendo', 'comprendo', 'tiene razon', 'molestia', 'frustrante'] },
        ],
        next: 't2',
        options: [
          { text: 'Lamento mucho que haya tenido que llamar tantas veces. Entiendo perfectamente su molestia, y yo me voy a encargar personalmente.', acc: 2, pol: 2, note: 'Apology, empathy and ownership: the three things an angry caller needs to hear.' },
          { text: 'Señora, si me grita no le puedo ayudar.', acc: 0, pol: 1, next: 't1b', note: 'Setting a boundary this early sounds defensive. Acknowledge the problem first; set limits only if abuse continues.' },
          { text: 'Tranquila, tranquila. ¿Cuál es tu problema?', acc: 1, pol: 0, note: '"Tu" is informal, and "¿Cuál es su problema?" can sound confrontational. Don’t tell an upset caller to calm down.' },
        ],
      },
      t1b: {
        customer: '¡No estoy gritando! Solo quiero que alguien me ayude.',
        en: "I'm not shouting! I just want someone to help me.",
        task: 'Recover: apologize and show you will help right now.',
        model: 'Tiene toda la razón, le ofrezco una disculpa. Voy a revisar su caso ahora mismo para resolverlo.',
        keys: [
          { label: 'apologize', any: ['disculpa', 'lamento', 'lo siento', 'perdon'] },
          { label: 'commit to helping now', any: ['revisar', 'resolver', 'ayudar', 'encargar'] },
        ],
        next: 't2',
        options: [
          { text: 'Tiene toda la razón, le ofrezco una disculpa. Voy a revisar su caso ahora mismo para resolverlo.', acc: 2, pol: 2, note: 'A quick, sincere apology gets the call back on track.' },
          { text: 'Bueno, ¿qué necesita?', acc: 1, pol: 1, note: 'Not rude, but cold. Apologize and show commitment first.' },
          { text: 'Pues así no vamos a llegar a nada.', acc: 0, pol: 0, note: 'Arguing with the customer escalates the call.' },
        ],
      },
      t2: {
        customer: 'Mi cuenta es la 5520183. Ya se la he dado mil veces.',
        en: "My account is 5520183. I've already given it a thousand times.",
        task: 'Thank her and show you can see her previous reports, so she doesn’t have to repeat everything.',
        model: 'Gracias, señora Vargas. Ya veo sus reportes anteriores, así que no necesita repetirme nada.',
        keys: [{ label: 'show you have her case history', any: ['reportes anteriores', 'historial', 'ya veo', 'reporte'] }],
        next: 't3',
        options: [
          { text: 'Gracias, señora Vargas. Ya veo sus reportes anteriores, así que no necesita repetirme nada.', acc: 2, pol: 2, note: 'Using the case history saves her from repeating the story.' },
          { text: 'Muy bien. Cuénteme todo desde el principio.', acc: 1, pol: 1, note: 'Making an angry caller repeat everything adds to the frustration. Read the case history.' },
          { text: 'Gracias. Ya vi tus reportes, no tienes que repetir nada.', acc: 2, pol: 0, note: '"Tus" and "tienes" are informal.' },
        ],
      },
      t3: {
        customer: '¿Y entonces? ¿Me van a arreglar el servicio o no?',
        en: 'So? Are you going to fix my service or not?',
        task: 'Book a technician for a specific time window at no cost, and check the time works for her.',
        model: 'Sí. Voy a programar la visita de un técnico para mañana entre las nueve y las doce, sin costo para usted. ¿Le parece bien?',
        keys: [
          { label: 'schedule a technician', any: ['tecnico', 'visita'] },
          { label: 'give a specific day or time', any: ['manana', 'hoy', 'entre', 'a las'] },
          { label: 'check that it works for her', any: ['le parece', 'le queda', 'le funciona', 'esta bien'] },
        ],
        next: 't4',
        options: [
          { text: 'Sí. Voy a programar la visita de un técnico para mañana entre las nueve y las doce, sin costo para usted. ¿Le parece bien?', acc: 2, pol: 2, note: 'A concrete commitment she can hold you to.' },
          { text: 'Le aseguro que alguien le va a llamar pronto.', acc: 1, pol: 2, note: 'Polite, but vague promises are what made her call three times. Give a concrete appointment.' },
          { text: 'Sí, te mando un técnico mañana de nueve a doce, ¿te late?', acc: 2, pol: 0, note: 'Concrete, but "te" and "¿te late?" are informal and regional.' },
        ],
      },
      t4: {
        customer: 'Está bien. Pero quiero algo por todas estas molestias.',
        en: 'Fine. But I want something for all this trouble.',
        task: 'Offer a credit for the days without service and say when she will see it.',
        model: 'Por supuesto. Le voy a aplicar un crédito por los días sin servicio, que verá en su próxima factura.',
        keys: [
          { label: 'offer a credit or discount', any: ['credito', 'descuento', 'reembolso', 'bonificacion'] },
          { label: 'say when she will see it', any: ['proxima factura', 'factura', 'dias'] },
        ],
        next: 't5',
        options: [
          { text: 'Por supuesto. Le voy a aplicar un crédito por los días sin servicio, que verá en su próxima factura.', acc: 2, pol: 2, note: 'Fair compensation, clearly explained.' },
          { text: 'Lo siento, no puedo hacer nada con eso.', acc: 0, pol: 1, note: 'Most companies allow a credit for days without service. Offer it.' },
          { text: 'Va, te pongo un crédito por los días sin servicio.', acc: 2, pol: 0, note: '"Va" and "te" are informal.' },
        ],
      },
      t5: {
        customer: 'Bueno… gracias. Por lo menos usted sí me ayudó.',
        en: 'Well… thanks. At least you actually helped me.',
        task: 'Close warmly: thank her for her patience and give a reference number.',
        model: 'Gracias a usted por su paciencia. Su número de reporte es el dos, seis, cero, nueve. Que tenga buena tarde.',
        keys: [
          { label: 'thank her for her patience', any: ['paciencia', 'gracias'] },
          { label: 'give a reference number', any: ['reporte', 'referencia', 'folio'] },
        ],
        next: 'end',
        options: [
          { text: 'Gracias a usted por su paciencia. Su número de reporte es el dos, seis, cero, nueve. Que tenga buena tarde.', acc: 2, pol: 2, note: 'Ends on a positive, professional note with a reference.' },
          { text: 'Gracias a ti. Tu reporte es el 2609, cuídate.', acc: 2, pol: 0, note: '"Ti", "tu" and "cuídate" are informal.' },
          { text: 'De nada.', acc: 1, pol: 1, note: 'Too short. Thank her and give a reference number.' },
        ],
      },
      end: { customer: 'Gracias. Hasta luego.', en: 'Thanks. Goodbye.', end: true },
    },
  },
  ...TECH_CALLS,
];
