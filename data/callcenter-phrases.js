// Call-center phrase bank: neutral Latin American Spanish, formal "usted".
// Each phrase: [spanish, english]

export const STAGES = [
  {
    id: 'greeting', name: 'Greeting', es: 'Saludo',
    phrases: [
      ['Gracias por llamar a servicio al cliente, le atiende Daniela. ¿En qué le puedo ayudar?', 'Thank you for calling customer service, this is Daniela. How can I help you?'],
      ['Buenos días, gracias por comunicarse con nosotros.', 'Good morning, thank you for contacting us.'],
      ['Buenas tardes, ¿con quién tengo el gusto?', 'Good afternoon, who am I speaking with?'],
      ['Mucho gusto, señora López. ¿Cómo le puedo ayudar hoy?', 'Nice to meet you, Mrs. López. How can I help you today?'],
      ['Con gusto le ayudo con eso.', "I'll gladly help you with that."],
      ['Le informo que esta llamada puede ser grabada para fines de calidad.', 'Please note this call may be recorded for quality purposes.'],
      ['¿Prefiere que la atención sea en español o en inglés?', 'Would you prefer to be assisted in Spanish or in English?'],
      ['Disculpe, no le escucho bien. ¿Me lo podría repetir, por favor?', "Sorry, I can't hear you well. Could you repeat that, please?"],
    ],
  },
  {
    id: 'verify', name: 'Verifying identity', es: 'Verificación de identidad',
    phrases: [
      ['Antes de continuar, necesito verificar algunos datos.', 'Before we continue, I need to verify some information.'],
      ['¿Me podría proporcionar su nombre completo, por favor?', 'Could you please give me your full name?'],
      ['¿Cuál es el número de cuenta?', 'What is the account number?'],
      ['¿Me confirma su fecha de nacimiento?', 'Could you confirm your date of birth?'],
      ['¿Me podría dar los últimos cuatro dígitos de su número de seguro social?', 'Could you give me the last four digits of your Social Security number?'],
      ['¿Cuál es el código postal registrado en la cuenta?', 'What is the ZIP code on the account?'],
      ['¿Me podría deletrear su apellido, por favor?', 'Could you spell your last name, please?'],
      ['Le acabo de enviar un código de verificación por mensaje de texto.', 'I just sent you a verification code by text message.'],
      ['Muchas gracias, sus datos han sido verificados.', 'Thank you very much, your information has been verified.'],
      ['Lo siento, por seguridad solo puedo hablar con el titular de la cuenta.', "I'm sorry, for security reasons I can only speak with the account holder."],
    ],
  },
  {
    id: 'details', name: 'Asking for details', es: 'Pedir detalles',
    phrases: [
      ['¿Me podría explicar qué sucedió?', 'Could you explain what happened?'],
      ['¿Desde cuándo tiene este problema?', 'How long have you had this problem?'],
      ['¿Le aparece algún mensaje de error en la pantalla?', 'Do you see any error message on the screen?'],
      ['¿Qué modelo de equipo tiene?', 'What model of device do you have?'],
      ['¿El problema ocurre en todos sus dispositivos o solo en uno?', 'Does the problem happen on all your devices or only on one?'],
      ['¿Ha hecho algún cambio recientemente?', 'Have you made any changes recently?'],
      ['Entiendo. Entonces, si le comprendo bien, el cargo aparece dos veces.', 'I understand. So, if I understand correctly, the charge appears twice.'],
      ['¿Me podría dar un número de teléfono donde le podamos contactar?', 'Could you give me a phone number where we can reach you?'],
      ['¿Cuál es su correo electrónico?', 'What is your email address?'],
    ],
  },
  {
    id: 'hold', name: 'Hold & transfer', es: 'Espera y transferencia',
    phrases: [
      ['¿Me permite ponerle en espera un momento mientras reviso su cuenta?', 'May I put you on hold for a moment while I check your account?'],
      ['Permítame un momento, por favor.', 'One moment, please.'],
      ['Gracias por su espera.', 'Thank you for holding.'],
      ['Disculpe la demora, ya tengo la información.', 'Sorry for the delay, I have the information now.'],
      ['Voy a transferir su llamada al departamento de facturación.', "I'm going to transfer your call to the billing department."],
      ['Le voy a comunicar con un especialista que le puede ayudar mejor.', "I'm going to connect you with a specialist who can help you better."],
      ['Si la llamada se corta, le devolveremos la llamada a este número.', 'If the call drops, we will call you back at this number.'],
      ['Por favor, no cuelgue.', 'Please stay on the line.'],
    ],
  },
  {
    id: 'troubleshoot', name: 'Troubleshooting', es: 'Solución de problemas',
    phrases: [
      ['Vamos a intentar algunos pasos para solucionar el problema.', "Let's try a few steps to fix the problem."],
      ['Por favor, desconecte el módem de la corriente y espere treinta segundos.', 'Please unplug the modem from the power and wait thirty seconds.'],
      ['Ahora vuelva a conectarlo y espere a que las luces dejen de parpadear.', 'Now plug it back in and wait for the lights to stop blinking.'],
      ['¿Qué luces están encendidas en este momento?', 'Which lights are on right now?'],
      ['Reinicie su computadora, por favor.', 'Please restart your computer.'],
      ['Abra la aplicación y toque el botón que dice "Configuración".', 'Open the app and tap the button that says "Settings".'],
      ['Haga clic en "¿Olvidó su contraseña?"', 'Click on "Forgot your password?"'],
      ['Le acabo de enviar un enlace a su correo electrónico para restablecer la contraseña.', 'I just sent a link to your email to reset the password.'],
      ['Revise también su carpeta de correo no deseado.', 'Please also check your spam folder.'],
      ['¿Ya puede navegar con normalidad?', 'Can you browse normally now?'],
    ],
  },
  {
    id: 'calming', name: 'Apologizing & calming', es: 'Disculparse y calmar',
    phrases: [
      ['Lamento mucho los inconvenientes.', "I'm very sorry for the inconvenience."],
      ['Entiendo perfectamente su molestia.', 'I completely understand your frustration.'],
      ['Tiene toda la razón, y le ofrezco una disculpa.', "You are absolutely right, and I apologize."],
      ['Le aseguro que voy a hacer todo lo posible para resolverlo hoy.', "I assure you I'll do everything possible to resolve it today."],
      ['Comprendo que esto es muy frustrante.', 'I understand that this is very frustrating.'],
      ['Gracias por su paciencia.', 'Thank you for your patience.'],
      ['Para que no tenga que volver a llamar, yo me encargo personalmente.', "So that you don't have to call again, I'll take care of it personally."],
      ['Si lo desea, le puedo comunicar con mi supervisor.', 'If you wish, I can connect you with my supervisor.'],
      ['Le pido que me permita ayudarle.', 'Please allow me to help you.'],
    ],
  },
  {
    id: 'billing', name: 'Explaining billing', es: 'Facturación',
    phrases: [
      ['Su saldo actual es de ochenta y cinco dólares.', 'Your current balance is eighty-five dollars.'],
      ['La fecha de vencimiento de su factura es el quince de cada mes.', 'Your bill is due on the fifteenth of each month.'],
      ['Veo un cargo por pago atrasado de diez dólares.', 'I see a late payment fee of ten dollars.'],
      ['Ese cargo corresponde al cambio de plan que hizo el mes pasado.', 'That charge corresponds to the plan change you made last month.'],
      ['Voy a aplicar un crédito a su cuenta.', "I'm going to apply a credit to your account."],
      ['El reembolso se verá reflejado en un plazo de cinco a siete días hábiles.', 'The refund will show up within five to seven business days.'],
      ['¿Desea pagar con tarjeta de crédito o de débito?', 'Would you like to pay by credit or debit card?'],
      ['Puede activar el pago automático para evitar recargos.', 'You can set up automatic payment to avoid late fees.'],
      ['Su próxima factura será de sesenta dólares.', 'Your next bill will be sixty dollars.'],
    ],
  },
  {
    id: 'closing', name: 'Closing the call', es: 'Cierre de llamada',
    phrases: [
      ['¿Hay algo más en lo que le pueda ayudar?', 'Is there anything else I can help you with?'],
      ['Su número de reporte es el cuatro, cinco, ocho, dos.', 'Your ticket number is four, five, eight, two.'],
      ['Le voy a enviar un resumen de esta llamada por correo electrónico.', "I'll send you a summary of this call by email."],
      ['Al terminar la llamada, recibirá una breve encuesta.', 'When the call ends, you will receive a short survey.'],
      ['Gracias por su llamada, que tenga un excelente día.', 'Thank you for your call, have an excellent day.'],
      ['Fue un placer atenderle.', 'It was a pleasure to assist you.'],
      ['Si el problema continúa, no dude en llamarnos.', "If the problem continues, don't hesitate to call us."],
      ['Que tenga buena tarde.', 'Have a good afternoon.'],
    ],
  },
];

export const ALL_PHRASES = STAGES.flatMap(s => s.phrases.map(([es, en]) => ({ es, en, stage: s.id })));
