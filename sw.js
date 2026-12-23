// Service worker: keeps a copy of the whole site on the device so it works offline.
// Generated from tools/sw-template.js by `npm run prepare-site`. Do not edit sw.js by hand.
//
// Online, the site's own files come from the network first (so updates show at once)
// and the saved copy is refreshed; offline, or if the network is very slow, the saved
// copy is used. Translation (MyMemory) and accounts (Supabase) are never cached.

const VERSION = 'c6d1a6732253';
const SITE_CACHE = `hablemos-site-${VERSION}`;
const RUNTIME_CACHE = 'hablemos-runtime';
const DONE = './__offline-ready__';
const NETWORK_TIMEOUT = 4000;

const FILES = [
    "./",
    "./index.html",
    "./content/a1/a1-u01-l1.json",
    "./content/a1/a1-u01-l2.json",
    "./content/a1/a1-u01-l3.json",
    "./content/a1/a1-u02-l1.json",
    "./content/a1/a1-u02-l2.json",
    "./content/a1/a1-u02-l3.json",
    "./content/a1/a1-u03-l1.json",
    "./content/a1/a1-u03-l2.json",
    "./content/a1/a1-u03-l3.json",
    "./content/a1/a1-u04-l1.json",
    "./content/a1/a1-u04-l2.json",
    "./content/a1/a1-u04-l3.json",
    "./content/a1/a1-u05-l1.json",
    "./content/a1/a1-u05-l2.json",
    "./content/a1/a1-u05-l3.json",
    "./content/a1/a1-u06-l1.json",
    "./content/a1/a1-u06-l2.json",
    "./content/a1/a1-u06-l3.json",
    "./content/a1/a1-u07-l1.json",
    "./content/a1/a1-u07-l2.json",
    "./content/a1/a1-u07-l3.json",
    "./content/a1/a1-u08-l1.json",
    "./content/a1/a1-u08-l2.json",
    "./content/a1/a1-u08-l3.json",
    "./content/a1/a1-u09-l1.json",
    "./content/a1/a1-u09-l2.json",
    "./content/a1/a1-u09-l3.json",
    "./content/a1/a1-u10-l1.json",
    "./content/a1/a1-u10-l2.json",
    "./content/a1/a1-u10-l3.json",
    "./content/a2/a2-u01-l1.json",
    "./content/a2/a2-u01-l2.json",
    "./content/a2/a2-u01-l3.json",
    "./content/a2/a2-u02-l1.json",
    "./content/a2/a2-u02-l2.json",
    "./content/a2/a2-u02-l3.json",
    "./content/a2/a2-u03-l1.json",
    "./content/a2/a2-u03-l2.json",
    "./content/a2/a2-u03-l3.json",
    "./content/a2/a2-u04-l1.json",
    "./content/a2/a2-u04-l2.json",
    "./content/a2/a2-u04-l3.json",
    "./content/a2/a2-u05-l1.json",
    "./content/a2/a2-u05-l2.json",
    "./content/a2/a2-u05-l3.json",
    "./content/a2/a2-u06-l1.json",
    "./content/a2/a2-u06-l2.json",
    "./content/a2/a2-u06-l3.json",
    "./content/a2/a2-u07-l1.json",
    "./content/a2/a2-u07-l2.json",
    "./content/a2/a2-u07-l3.json",
    "./content/a2/a2-u08-l1.json",
    "./content/a2/a2-u08-l2.json",
    "./content/a2/a2-u08-l3.json",
    "./content/a2/a2-u09-l1.json",
    "./content/a2/a2-u09-l2.json",
    "./content/a2/a2-u09-l3.json",
    "./content/a2/a2-u10-l1.json",
    "./content/a2/a2-u10-l2.json",
    "./content/a2/a2-u10-l3.json",
    "./content/b1/b1-u01-l1.json",
    "./content/b1/b1-u01-l2.json",
    "./content/b1/b1-u01-l3.json",
    "./content/b1/b1-u02-l1.json",
    "./content/b1/b1-u02-l2.json",
    "./content/b1/b1-u02-l3.json",
    "./content/b1/b1-u03-l1.json",
    "./content/b1/b1-u03-l2.json",
    "./content/b1/b1-u03-l3.json",
    "./content/b1/b1-u04-l1.json",
    "./content/b1/b1-u04-l2.json",
    "./content/b1/b1-u04-l3.json",
    "./content/b1/b1-u05-l1.json",
    "./content/b1/b1-u05-l2.json",
    "./content/b1/b1-u05-l3.json",
    "./content/b1/b1-u06-l1.json",
    "./content/b1/b1-u06-l2.json",
    "./content/b1/b1-u06-l3.json",
    "./content/b1/b1-u07-l1.json",
    "./content/b1/b1-u07-l2.json",
    "./content/b1/b1-u07-l3.json",
    "./content/b1/b1-u08-l1.json",
    "./content/b1/b1-u08-l2.json",
    "./content/b1/b1-u08-l3.json",
    "./content/b1/b1-u09-l1.json",
    "./content/b1/b1-u09-l2.json",
    "./content/b1/b1-u09-l3.json",
    "./content/b1/b1-u10-l1.json",
    "./content/b1/b1-u10-l2.json",
    "./content/b1/b1-u10-l3.json",
    "./content/b2/b2-u01-l1.json",
    "./content/b2/b2-u01-l2.json",
    "./content/b2/b2-u01-l3.json",
    "./content/b2/b2-u02-l1.json",
    "./content/b2/b2-u02-l2.json",
    "./content/b2/b2-u02-l3.json",
    "./content/b2/b2-u03-l1.json",
    "./content/b2/b2-u03-l2.json",
    "./content/b2/b2-u03-l3.json",
    "./content/b2/b2-u04-l1.json",
    "./content/b2/b2-u04-l2.json",
    "./content/b2/b2-u04-l3.json",
    "./content/b2/b2-u05-l1.json",
    "./content/b2/b2-u05-l2.json",
    "./content/b2/b2-u05-l3.json",
    "./content/b2/b2-u06-l1.json",
    "./content/b2/b2-u06-l2.json",
    "./content/b2/b2-u06-l3.json",
    "./content/b2/b2-u07-l1.json",
    "./content/b2/b2-u07-l2.json",
    "./content/b2/b2-u07-l3.json",
    "./content/b2/b2-u08-l1.json",
    "./content/b2/b2-u08-l2.json",
    "./content/b2/b2-u08-l3.json",
    "./content/b2/b2-u09-l1.json",
    "./content/b2/b2-u09-l2.json",
    "./content/b2/b2-u09-l3.json",
    "./content/b2/b2-u10-l1.json",
    "./content/b2/b2-u10-l2.json",
    "./content/b2/b2-u10-l3.json",
    "./content/c1/c1-u01-l1.json",
    "./content/c1/c1-u01-l2.json",
    "./content/c1/c1-u01-l3.json",
    "./content/c1/c1-u02-l1.json",
    "./content/c1/c1-u02-l2.json",
    "./content/c1/c1-u02-l3.json",
    "./content/c1/c1-u03-l1.json",
    "./content/c1/c1-u03-l2.json",
    "./content/c1/c1-u03-l3.json",
    "./content/c1/c1-u04-l1.json",
    "./content/c1/c1-u04-l2.json",
    "./content/c1/c1-u04-l3.json",
    "./content/c1/c1-u05-l1.json",
    "./content/c1/c1-u05-l2.json",
    "./content/c1/c1-u05-l3.json",
    "./content/c1/c1-u06-l1.json",
    "./content/c1/c1-u06-l2.json",
    "./content/c1/c1-u06-l3.json",
    "./content/c1/c1-u07-l1.json",
    "./content/c1/c1-u07-l2.json",
    "./content/c1/c1-u07-l3.json",
    "./content/c1/c1-u08-l1.json",
    "./content/c1/c1-u08-l2.json",
    "./content/c1/c1-u08-l3.json",
    "./content/c1/c1-u09-l1.json",
    "./content/c1/c1-u09-l2.json",
    "./content/c1/c1-u09-l3.json",
    "./content/c1/c1-u10-l1.json",
    "./content/c1/c1-u10-l2.json",
    "./content/c1/c1-u10-l3.json",
    "./content/c2/c2-u01-l1.json",
    "./content/c2/c2-u01-l2.json",
    "./content/c2/c2-u01-l3.json",
    "./content/c2/c2-u02-l1.json",
    "./content/c2/c2-u02-l2.json",
    "./content/c2/c2-u02-l3.json",
    "./content/c2/c2-u03-l1.json",
    "./content/c2/c2-u03-l2.json",
    "./content/c2/c2-u03-l3.json",
    "./content/c2/c2-u04-l1.json",
    "./content/c2/c2-u04-l2.json",
    "./content/c2/c2-u04-l3.json",
    "./content/c2/c2-u05-l1.json",
    "./content/c2/c2-u05-l2.json",
    "./content/c2/c2-u05-l3.json",
    "./content/c2/c2-u06-l1.json",
    "./content/c2/c2-u06-l2.json",
    "./content/c2/c2-u06-l3.json",
    "./content/c2/c2-u07-l1.json",
    "./content/c2/c2-u07-l2.json",
    "./content/c2/c2-u07-l3.json",
    "./content/c2/c2-u08-l1.json",
    "./content/c2/c2-u08-l2.json",
    "./content/c2/c2-u08-l3.json",
    "./content/c2/c2-u09-l1.json",
    "./content/c2/c2-u09-l2.json",
    "./content/c2/c2-u09-l3.json",
    "./content/c2/c2-u10-l1.json",
    "./content/c2/c2-u10-l2.json",
    "./content/c2/c2-u10-l3.json",
    "./content/curriculum.json",
    "./css/base.css",
    "./css/components.css",
    "./css/seo.css",
    "./data/callcenter-deck.js",
    "./data/callcenter-phrases.js",
    "./data/clips.js",
    "./data/common-words.js",
    "./data/course-sentences.js",
    "./data/course-vocab.js",
    "./data/dele-config.js",
    "./data/dele-placement.js",
    "./data/dele/a1.js",
    "./data/dele/a2-listening.js",
    "./data/dele/a2.js",
    "./data/dele/b1-listening.js",
    "./data/dele/b1.js",
    "./data/dele/b2-listening.js",
    "./data/dele/b2.js",
    "./data/dele/c1.js",
    "./data/dele/c2.js",
    "./data/dele/index.js",
    "./data/dele/speaking.js",
    "./data/dele/writing.js",
    "./data/essays-a2.js",
    "./data/essays-b.js",
    "./data/essays-c.js",
    "./data/essays.js",
    "./data/example-translations.js",
    "./data/readings-levels.js",
    "./data/readings.js",
    "./data/roadmap.js",
    "./data/roleplays-tech.js",
    "./data/roleplays.js",
    "./data/starter-deck.js",
    "./data/stories-a.js",
    "./data/stories-b.js",
    "./data/stories.js",
    "./data/story-words.js",
    "./data/themes-levels.js",
    "./data/themes.js",
    "./data/top-verbs.js",
    "./data/verb-examples/abrir.js",
    "./data/verb-examples/acabar.js",
    "./data/verb-examples/aceptar.js",
    "./data/verb-examples/agradecer.js",
    "./data/verb-examples/alcanzar.js",
    "./data/verb-examples/almorzar.js",
    "./data/verb-examples/anadir.js",
    "./data/verb-examples/andar.js",
    "./data/verb-examples/apagar.js",
    "./data/verb-examples/aparecer.js",
    "./data/verb-examples/aprender.js",
    "./data/verb-examples/asistir.js",
    "./data/verb-examples/atraer.js",
    "./data/verb-examples/ayudar.js",
    "./data/verb-examples/bailar.js",
    "./data/verb-examples/bajar.js",
    "./data/verb-examples/beber.js",
    "./data/verb-examples/buscar.js",
    "./data/verb-examples/caber.js",
    "./data/verb-examples/caer.js",
    "./data/verb-examples/cambiar.js",
    "./data/verb-examples/caminar.js",
    "./data/verb-examples/cantar.js",
    "./data/verb-examples/celebrar.js",
    "./data/verb-examples/cenar.js",
    "./data/verb-examples/cerrar.js",
    "./data/verb-examples/cocinar.js",
    "./data/verb-examples/colgar.js",
    "./data/verb-examples/comenzar.js",
    "./data/verb-examples/comer.js",
    "./data/verb-examples/compartir.js",
    "./data/verb-examples/componer.js",
    "./data/verb-examples/comprar.js",
    "./data/verb-examples/comprender.js",
    "./data/verb-examples/conducir.js",
    "./data/verb-examples/conocer.js",
    "./data/verb-examples/conseguir.js",
    "./data/verb-examples/construir.js",
    "./data/verb-examples/contar.js",
    "./data/verb-examples/contener.js",
    "./data/verb-examples/contestar.js",
    "./data/verb-examples/continuar.js",
    "./data/verb-examples/convenir.js",
    "./data/verb-examples/corregir.js",
    "./data/verb-examples/correr.js",
    "./data/verb-examples/costar.js",
    "./data/verb-examples/crear.js",
    "./data/verb-examples/crecer.js",
    "./data/verb-examples/creer.js",
    "./data/verb-examples/cruzar.js",
    "./data/verb-examples/cuidar.js",
    "./data/verb-examples/cumplir.js",
    "./data/verb-examples/dar.js",
    "./data/verb-examples/deber.js",
    "./data/verb-examples/decidir.js",
    "./data/verb-examples/decir.js",
    "./data/verb-examples/deducir.js",
    "./data/verb-examples/defender.js",
    "./data/verb-examples/dejar.js",
    "./data/verb-examples/desayunar.js",
    "./data/verb-examples/descubrir.js",
    "./data/verb-examples/despedir.js",
    "./data/verb-examples/despertar.js",
    "./data/verb-examples/detener.js",
    "./data/verb-examples/devolver.js",
    "./data/verb-examples/dirigir.js",
    "./data/verb-examples/discutir.js",
    "./data/verb-examples/disfrutar.js",
    "./data/verb-examples/distraer.js",
    "./data/verb-examples/dormir.js",
    "./data/verb-examples/elegir.js",
    "./data/verb-examples/empezar.js",
    "./data/verb-examples/encender.js",
    "./data/verb-examples/encontrar.js",
    "./data/verb-examples/ensenar.js",
    "./data/verb-examples/entender.js",
    "./data/verb-examples/entrar.js",
    "./data/verb-examples/entregar.js",
    "./data/verb-examples/enviar.js",
    "./data/verb-examples/escoger.js",
    "./data/verb-examples/escribir.js",
    "./data/verb-examples/escuchar.js",
    "./data/verb-examples/esperar.js",
    "./data/verb-examples/estar.js",
    "./data/verb-examples/estudiar.js",
    "./data/verb-examples/evitar.js",
    "./data/verb-examples/explicar.js",
    "./data/verb-examples/exponer.js",
    "./data/verb-examples/faltar.js",
    "./data/verb-examples/ganar.js",
    "./data/verb-examples/gastar.js",
    "./data/verb-examples/haber.js",
    "./data/verb-examples/hablar.js",
    "./data/verb-examples/hacer.js",
    "./data/verb-examples/intentar.js",
    "./data/verb-examples/introducir.js",
    "./data/verb-examples/invitar.js",
    "./data/verb-examples/ir.js",
    "./data/verb-examples/jugar.js",
    "./data/verb-examples/lavar.js",
    "./data/verb-examples/leer.js",
    "./data/verb-examples/limpiar.js",
    "./data/verb-examples/llamar.js",
    "./data/verb-examples/llegar.js",
    "./data/verb-examples/llevar.js",
    "./data/verb-examples/lograr.js",
    "./data/verb-examples/mandar.js",
    "./data/verb-examples/mantener.js",
    "./data/verb-examples/mejorar.js",
    "./data/verb-examples/mentir.js",
    "./data/verb-examples/mirar.js",
    "./data/verb-examples/morir.js",
    "./data/verb-examples/mostrar.js",
    "./data/verb-examples/mover.js",
    "./data/verb-examples/nacer.js",
    "./data/verb-examples/nadar.js",
    "./data/verb-examples/necesitar.js",
    "./data/verb-examples/negar.js",
    "./data/verb-examples/obtener.js",
    "./data/verb-examples/ofrecer.js",
    "./data/verb-examples/oir.js",
    "./data/verb-examples/olvidar.js",
    "./data/verb-examples/organizar.js",
    "./data/verb-examples/pagar.js",
    "./data/verb-examples/parecer.js",
    "./data/verb-examples/pasar.js",
    "./data/verb-examples/pedir.js",
    "./data/verb-examples/pensar.js",
    "./data/verb-examples/perder.js",
    "./data/verb-examples/permitir.js",
    "./data/verb-examples/poder.js",
    "./data/verb-examples/poner.js",
    "./data/verb-examples/practicar.js",
    "./data/verb-examples/preferir.js",
    "./data/verb-examples/preguntar.js",
    "./data/verb-examples/preparar.js",
    "./data/verb-examples/presentar.js",
    "./data/verb-examples/prevenir.js",
    "./data/verb-examples/probar.js",
    "./data/verb-examples/producir.js",
    "./data/verb-examples/prometer.js",
    "./data/verb-examples/proponer.js",
    "./data/verb-examples/quedar.js",
    "./data/verb-examples/querer.js",
    "./data/verb-examples/quitar.js",
    "./data/verb-examples/realizar.js",
    "./data/verb-examples/recibir.js",
    "./data/verb-examples/recomendar.js",
    "./data/verb-examples/reconocer.js",
    "./data/verb-examples/recordar.js",
    "./data/verb-examples/reducir.js",
    "./data/verb-examples/regresar.js",
    "./data/verb-examples/repetir.js",
    "./data/verb-examples/resolver.js",
    "./data/verb-examples/responder.js",
    "./data/verb-examples/romper.js",
    "./data/verb-examples/saber.js",
    "./data/verb-examples/sacar.js",
    "./data/verb-examples/salir.js",
    "./data/verb-examples/seguir.js",
    "./data/verb-examples/sentir.js",
    "./data/verb-examples/ser.js",
    "./data/verb-examples/servir.js",
    "./data/verb-examples/sonar.js",
    "./data/verb-examples/sorprender.js",
    "./data/verb-examples/sostener.js",
    "./data/verb-examples/subir.js",
    "./data/verb-examples/sufrir.js",
    "./data/verb-examples/sugerir.js",
    "./data/verb-examples/suponer.js",
    "./data/verb-examples/tener.js",
    "./data/verb-examples/terminar.js",
    "./data/verb-examples/tocar.js",
    "./data/verb-examples/tomar.js",
    "./data/verb-examples/trabajar.js",
    "./data/verb-examples/traducir.js",
    "./data/verb-examples/traer.js",
    "./data/verb-examples/tratar.js",
    "./data/verb-examples/usar.js",
    "./data/verb-examples/utilizar.js",
    "./data/verb-examples/valer.js",
    "./data/verb-examples/vender.js",
    "./data/verb-examples/venir.js",
    "./data/verb-examples/ver.js",
    "./data/verb-examples/vestir.js",
    "./data/verb-examples/viajar.js",
    "./data/verb-examples/visitar.js",
    "./data/verb-examples/vivir.js",
    "./data/verb-examples/volar.js",
    "./data/verb-examples/volver.js",
    "./data/verb-mistakes.js",
    "./data/verbs.js",
    "./data/videos.js",
    "./data/word-of-day.js",
    "./images/gcash-qr.jpeg",
    "./images/icons/apple-touch-icon.png",
    "./images/icons/icon-192.png",
    "./images/icons/icon-512.png",
    "./images/icons/icon-maskable-512.png",
    "./js/access.js",
    "./js/app.js",
    "./js/cloud.js",
    "./js/config.js",
    "./js/features/account.js",
    "./js/features/admin.js",
    "./js/features/calls.js",
    "./js/features/calls/listening.js",
    "./js/features/calls/phrases.js",
    "./js/features/calls/roleplay.js",
    "./js/features/calls/speaking.js",
    "./js/features/calls/spelling.js",
    "./js/features/challenge.js",
    "./js/features/course.js",
    "./js/features/course/items.js",
    "./js/features/dashboard.js",
    "./js/features/dele.js",
    "./js/features/dele/auto-task.js",
    "./js/features/dele/clip-player.js",
    "./js/features/dele/mock.js",
    "./js/features/dele/overview.js",
    "./js/features/dele/placement.js",
    "./js/features/dele/practice.js",
    "./js/features/dele/recorder.js",
    "./js/features/dele/rubric.js",
    "./js/features/dele/speaking.js",
    "./js/features/dele/timer.js",
    "./js/features/dele/writing.js",
    "./js/features/dictionary.js",
    "./js/features/feedback.js",
    "./js/features/flashcards.js",
    "./js/features/invite.js",
    "./js/features/leaderboard.js",
    "./js/features/mistakes.js",
    "./js/features/pay.js",
    "./js/features/privacy.js",
    "./js/features/reading.js",
    "./js/features/roadmap.js",
    "./js/features/settings.js",
    "./js/features/speak.js",
    "./js/features/stories.js",
    "./js/features/translate-practice.js",
    "./js/features/translate.js",
    "./js/features/verb-file.js",
    "./js/features/verbs.js",
    "./js/features/videos.js",
    "./js/features/vocab.js",
    "./js/features/word.js",
    "./js/lib/access.js",
    "./js/lib/answer-check.js",
    "./js/lib/challenge.js",
    "./js/lib/conjugate.js",
    "./js/lib/content.js",
    "./js/lib/course.js",
    "./js/lib/dates.js",
    "./js/lib/dele-rubric.js",
    "./js/lib/dele-tasks.js",
    "./js/lib/dele.js",
    "./js/lib/dictation.js",
    "./js/lib/dictionary-browse.js",
    "./js/lib/dictionary.js",
    "./js/lib/feed.js",
    "./js/lib/feedback.js",
    "./js/lib/input.js",
    "./js/lib/leitner.js",
    "./js/lib/listening.js",
    "./js/lib/mark-form.js",
    "./js/lib/mistakes.js",
    "./js/lib/points.js",
    "./js/lib/politeness.js",
    "./js/lib/push.js",
    "./js/lib/quiz.js",
    "./js/lib/roadmap.js",
    "./js/lib/roleplay.js",
    "./js/lib/spanish-numbers.js",
    "./js/lib/speaking.js",
    "./js/lib/spelling.js",
    "./js/lib/stats.js",
    "./js/lib/storage.js",
    "./js/lib/stories.js",
    "./js/lib/summary.js",
    "./js/lib/translate.js",
    "./js/lib/translation-practice.js",
    "./js/lib/word-of-day.js",
    "./js/store.js",
    "./js/ui/accent-bar.js",
    "./js/ui/access-bar.js",
    "./js/ui/dom.js",
    "./js/ui/input-timer.js",
    "./js/ui/install.js",
    "./js/ui/menu.js",
    "./js/ui/offline.js",
    "./js/ui/play-button.js",
    "./js/ui/push.js",
    "./js/ui/speech.js",
    "./js/ui/support.js",
    "./js/ui/theme.js",
    "./js/ui/upgrade.js",
    "./js/ui/word-quiz.js",
    "./manifest.webmanifest"
  ];

// Libraries and fonts from other sites that are safe to keep a copy of.
const RUNTIME_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'esm.sh'];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(SITE_CACHE);
    await cache.addAll(FILES.map(f => new Request(f, { cache: 'reload' })));
    await cache.put(DONE, new Response(new Date().toISOString()));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('hablemos-site-') && key !== SITE_CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'status') {
    event.waitUntil((async () => {
      const ready = Boolean(await (await caches.open(SITE_CACHE)).match(DONE));
      event.source?.postMessage({ type: 'offline-status', ready, version: VERSION, files: FILES.length - 1 }); // './' and './index.html' are the same page
    })());
  }
});

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout')), ms);
    promise.then(v => { clearTimeout(t); resolve(v); }, e => { clearTimeout(t); reject(e); });
  });
}

// Network first; keep the saved copy up to date; fall back to it when offline or slow.
async function siteFile(request, event) {
  const cache = await caches.open(SITE_CACHE);
  // Opening the site (with or without ?code=… after signing in) always means index.html.
  const scope = new URL(self.registration.scope).pathname;
  const path = new URL(request.url).pathname;
  const isApp = request.mode === 'navigate' && (path === scope || path === scope + 'index.html');
  const key = isApp ? './index.html' : request;
  const network = fetch(request).then(res => {
    if (res.ok && res.type === 'basic') {
      const copy = res.clone();
      event.waitUntil(cache.put(key, copy));
    }
    return res;
  });
  try {
    return await withTimeout(network, NETWORK_TIMEOUT);
  } catch {
    const saved = await cache.match(key, { ignoreSearch: true });
    if (saved) {
      event.waitUntil(network.catch(() => {})); // let a slow download finish and refresh the copy
      return saved;
    }
    return network; // nothing saved: wait for the network (or its error)
  }
}

// Saved copy first, refreshed in the background.
async function runtimeFile(request, event) {
  const cache = await caches.open(RUNTIME_CACHE);
  const saved = await cache.match(request);
  const network = fetch(request).then(res => {
    if (res.ok || res.type === 'opaque') event.waitUntil(cache.put(request, res.clone()));
    return res;
  });
  if (saved) {
    event.waitUntil(network.catch(() => {}));
    return saved;
  }
  return network;
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin === self.location.origin) {
    if (url.pathname.endsWith('/sw.js') || url.pathname.startsWith('/_vercel/')) return; // analytics: always live
    event.respondWith(siteFile(request, event));
  } else if (RUNTIME_HOSTS.includes(url.hostname)) {
    event.respondWith(runtimeFile(request, event));
  }
  // Anything else (translation service, accounts) goes straight to the network.
});

// ---- Phone notifications (sent by supabase/functions/send-push) --------------------

self.addEventListener('push', event => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch { d = { body: event.data ? event.data.text() : '' }; }
  event.waitUntil(self.registration.showNotification(d.title || 'Hablalia', {
    body: d.body || '',
    icon: 'images/icons/icon-192.png',
    badge: 'images/icons/icon-192.png',
    tag: d.tag || undefined,
    data: { url: typeof d.url === 'string' && d.url.startsWith('#/') ? d.url : '#/' },
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || '#/', self.registration.scope).href;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const open = windows.find(w => w.url.startsWith(self.registration.scope));
    if (open) {
      await open.focus();
      if ('navigate' in open) return open.navigate(url).catch(() => open.postMessage({ type: 'open', url }));
      return open.postMessage({ type: 'open', url });
    }
    return self.clients.openWindow(url);
  })());
});
