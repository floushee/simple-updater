// German texts. This file defines the shape every other language must follow.
export const de = {
  apps: {
    title: 'Meine Apps',
    loading: 'Suche nach Updates …',
    installed: 'Installiert: {version}',
    notInstalled: 'Nicht installiert',
    available: 'Neu: {version}',
    upToDate: 'Aktuell',
    noRelease: 'Noch keine Version veröffentlicht',
    checkFailed: 'GitHub ist gerade nicht erreichbar',
    install: 'Installieren',
    update: 'Aktualisieren',
    installing: 'Wird installiert …',
    hint: 'Nach unten ziehen, um nach Updates zu suchen.',
    problems: {
      download: 'Der Download ist fehlgeschlagen. Bitte prüfe deine Internetverbindung.',
      checksum: 'Der Download ist beschädigt und wurde nicht installiert.',
      conflict:
        'Die installierte App wurde mit einem anderen Schlüssel signiert. Bitte deinstalliere sie zuerst.',
      storage: 'Es ist nicht genug Speicherplatz frei.',
      install: 'Android konnte die App nicht installieren.',
    },
  },
} as const;
