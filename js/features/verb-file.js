// The file name of a verb's example sentences in data/verb-examples/: accents and ñ dropped (oír → oir, añadir → anadir).
export const verbFileSlug = inf => inf.normalize('NFD').replace(/[̀-ͯ]/g, '');
