import type { TransferDictionary } from "./en_transfer";

const transfer: TransferDictionary = {
  title: "Tus datos",
  exportTitle: "Exportar tu diario",
  exportHint:
    "Todas las entradas con sus fotos, y las personas que guardás, en un solo archivo zip. Se arma en este navegador y no está cifrado, así que guardalo en un lugar seguro. Las conversaciones no están incluidas.",
  export: "Exportar todo",
  exporting: "Ya se abrieron {count} entradas...",
  exported: "Se guardaron {entries} entradas y {people} personas.",
  unreadable: "{count} datos no se pudieron abrir con tu clave y quedaron en blanco.",
  exportFailed:
    "No se pudo leer tu diario completo, así que no se armó el archivo. Probá de nuevo.",
  importTitle: "Importar desde stoic.",
  importHint:
    "En stoic., abrí Your Profile, Your Data, Import & Export, activá Include Attachments y elegí Export Stoic JSON Backup. Después elegí ese zip acá.",
  choose: "Elegir un backup",
  opening: "Leyendo el backup...",
  notABackup:
    "Ese archivo no se pudo leer como un backup de stoic. Elegí el backup JSON (.zip), no la exportación TXT.",
  tooLarge:
    "Ese backup tiene más de 200 MB de texto, más de lo que se puede leer acá. No se importó nada, y elegirlo de nuevo no va a cambiarlo. Quien opera este servicio puede subir el límite.",
  nothing: "No se reconoció ninguna entrada en ese archivo. No se importó nada.",
  found: "Se encontraron {count} entradas, del {first} al {last}, con {pictures} fotos.",
  wordless:
    "{count} elementos eran solo puntajes, o no tenían nada escrito, y no se van a importar.",
  sample: "Las más recientes",
  shape: "De qué está hecho este archivo (solo nombres de campos, nada de lo que escribiste)",
  start: "Importar {count} entradas",
  cancel: "Cancelar",
  working:
    "Se importaron {read} de {total}. Dejá esta página abierta. Si se cierra o el diario se bloquea, elegí el mismo archivo de nuevo para continuar.",
  done: "Se agregaron {added} entradas. {already} ya estaban.",
  stopped:
    "El diario dejó de responder y la importación se detuvo. Se agregaron {added} entradas. Elegí el mismo archivo de nuevo para continuar.",
  failed: "Estos días tienen una entrada que no se pudo guardar: {days}.",
  picturesLost: "{count} fotos no se pudieron guardar.",
  again: "Importar otro archivo",
  untitled: {
    entry: "Desde stoic.",
    morning: "Reflexión de la mañana",
    evening: "Reflexión de la noche",
    checkIn: "Registro de emociones",
    letter: "Carta sin enviar",
    whys: "Cinco porqués",
    therapy: "Resumen de la sesión de terapia",
    daily: "Registro del día",
    thought: "Pensamiento",
  },
};

export default transfer;
