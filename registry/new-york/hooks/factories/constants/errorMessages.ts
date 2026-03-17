import { CrudMessages } from '../types/crudFactory.types'

/**
 * Centralized German error/success messages for CRUD operations.
 * Organized by domain for easy maintenance and i18n-readiness.
 */
export const CRUD_MESSAGES = {
  EMPLOYEE: {
    PERSONAL: {
      loadError: 'Fehler beim Laden der Mitarbeiterdaten',
      updateError: 'Fehler beim Aktualisieren der Mitarbeiterdaten',
      updateSuccess: 'Mitarbeiterdaten erfolgreich aktualisiert'
    },
    BANK: {
      loadError: 'Fehler beim Laden der Bankverbindung',
      updateError: 'Fehler beim Aktualisieren der Bankverbindung',
      updateSuccess: 'Bankverbindung erfolgreich aktualisiert'
    },
    ADDRESS: {
      loadError: 'Fehler beim Laden der Adressdaten',
      updateError: 'Fehler beim Aktualisieren der Adressdaten',
      updateSuccess: 'Adressdaten erfolgreich aktualisiert'
    },
    MISC: {
      loadError: 'Fehler beim Laden der sonstigen Daten',
      updateError: 'Fehler beim Aktualisieren der sonstigen Daten',
      updateSuccess: 'Sonstige Daten erfolgreich aktualisiert'
    },
    FAMILY: {
      loadError: 'Fehler beim Laden der Familiendaten',
      updateError: 'Fehler beim Aktualisieren der Familiendaten',
      updateSuccess: 'Familiendaten erfolgreich aktualisiert'
    }
  },
  CUSTOMER: {
    FLYER: {
      loadError: 'Fehler beim Laden der Aussenderdaten',
      updateError: 'Fehler beim Aktualisieren der Aussenderdaten',
      updateSuccess: 'Aussenderdaten erfolgreich aktualisiert'
    },
    BONUS: {
      loadError: 'Fehler beim Laden der Bonusdaten',
      updateError: 'Fehler beim Aktualisieren der Bonusdaten',
      updateSuccess: 'Bonusdaten erfolgreich aktualisiert'
    },
    WELCOME_BONUS: {
      loadError: 'Fehler beim Laden der Willkommensbonus-Daten',
      updateError: 'Fehler beim Aktualisieren der Willkommensbonus-Daten',
      updateSuccess: 'Willkommensbonus-Daten erfolgreich aktualisiert'
    }
  },
  SUPPLIER: {
    CONTACT: {
      loadError: 'Fehler beim Laden der Kontaktdaten',
      updateError: 'Fehler beim Aktualisieren der Kontaktdaten',
      updateSuccess: 'Kontaktdaten erfolgreich aktualisiert'
    }
  }
} as const satisfies Record<string, Record<string, CrudMessages>>
