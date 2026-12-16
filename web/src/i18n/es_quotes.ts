import type { QuotesDictionary } from "./en_quotes";

const quotes: QuotesDictionary = {
  menu: "Citas y canciones",
  title: "Lo que te quedó",
  subtitle:
    "Cada cita y cada canción que guardan tus entradas, y los días en que las guardaste. Se reúnen desde tus entradas cifradas en este navegador cada vez que mirás; no se guarda ninguna lista aparte.",
  opening: "Abriendo...",
  reading: "Releyendo {count} entradas...",
  quoteOne: "1 cita",
  quoteMany: "{count} citas",
  songOne: "1 canción",
  songMany: "{count} canciones",
  since: "desde el {day}",
  unreadableOne: "1 entrada no se pudo abrir con tu clave, así que falta lo que guarda.",
  unreadable: "{count} entradas no se pudieron abrir con tu clave, así que falta lo que guardan.",
  none: "Todavía no guardaste nada. Cuando una cita o una canción entre en una entrada, va a aparecer acá.",
  failed:
    "No se pudo leer parte de tu diario, así que puede faltar algo. No cambió nada — probá en un momento.",
  order: {
    label: "Orden",
    recent: "Más recientes",
    often: "Más guardadas",
    author: "Por autor",
  },
  kinds: {
    label: "Mostrar",
    all: "Ambas",
    quote: "Citas",
    lyrics: "Canciones",
  },
  keptOnce: "Guardada una vez",
  keptMany: "Guardada {count} veces",
  returns: "Lo que volvés a guardar",
  askThemes: "Preguntar qué tienen en común",
  returnCount: "{start}, guardada en {count} días",
  search: "Buscá una palabra, un autor o una canción",
  noMatch: "Nada de lo que guardaste coincide.",
  clear: "Mostrar todo",
  authors: "A quién volvés",
  everyone: "Todos",
  authorCount: "{name}, guardado {count} veces",
  openEntry: "Abrir la entrada del {day}",
};

export default quotes;
