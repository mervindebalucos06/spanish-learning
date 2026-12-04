// Microphone recording with MediaRecorder. Audio stays in memory as a Blob: nothing is uploaded or stored.

export function recSupported() {
  return typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof window.MediaRecorder !== 'undefined';
}

/** Starts recording. Resolves { stop(): Promise<Blob>, cancel() }; rejects if the mic is unavailable. */
export async function startRecording() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const rec = new window.MediaRecorder(stream);
  const chunks = [];
  const release = () => stream.getTracks().forEach(t => t.stop());
  rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
  rec.start();
  return {
    stop: () => new Promise(resolve => {
      const done = () => { release(); resolve(new Blob(chunks, { type: rec.mimeType || 'audio/webm' })); };
      if (rec.state === 'inactive') { done(); return; }
      rec.onstop = done;
      rec.stop();
    }),
    cancel() {
      rec.onstop = null;
      try { if (rec.state !== 'inactive') rec.stop(); } catch { /* already stopped */ }
      release();
    },
  };
}

export function micError(e) {
  if (e?.name === 'NotAllowedError' || e?.name === 'SecurityError') return 'Microphone access is blocked. Allow it in the browser\'s site settings (the icon next to the address), or practise without recording.';
  if (e?.name === 'NotFoundError') return 'No microphone was found. You can still practise without recording.';
  return 'The microphone could not be started. You can still practise without recording.';
}
