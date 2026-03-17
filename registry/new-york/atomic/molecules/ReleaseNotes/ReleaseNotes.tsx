'use client'

import * as React from 'react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/atomic/atoms/Accordion'
import { cn } from '@/lib/utils'

// ============================================
// Types
// ============================================

export interface ReleaseNote {
  id: string
  title: string
  content: React.ReactNode
}

export interface ReleaseNotesProps {
  /** Release notes to display */
  notes?: ReleaseNote[]
  /** Default expanded note ID */
  defaultExpanded?: string
  /** Additional class names */
  className?: string
}

// ============================================
// Default Release Notes Data
// ============================================

const defaultReleaseNotes: ReleaseNote[] = [
  {
    id: '8',
    title: 'Release Notes 27.11.2025',
    content: (
      <div className='space-y-4'>
        <h2 className='heading-2'>Verbesserungen</h2>

        <div>
          <h3 className='font-semibold'>Allgemein</h3>
          <p className='text-muted-foreground'>
            Die Performance des Intranets wurde verbessert und mindestens auf den gewohnten Standard angehoben. Wir
            arbeiten weiter daran, vereinzelt sehr Zeitaufwändige Abfragen zu optimieren.
          </p>
          <p className='text-muted-foreground mt-2'>
            Die angezeigten Detailinformationen von Artikel, Lieferant oder Kunde wurden ab einer bestimmten Datenmenge
            über die Ränder der Anzeigekarten geladen. Dieses Problem wurde behoben und die Karten passen sich nun mit
            einem Scrolleffekt an die Datenmenge an.
          </p>
        </div>

        <div>
          <h3 className='font-semibold'>Verkauf - Aufträge - Positionen</h3>
          <p className='text-muted-foreground'>
            Es wurde ein Fehler behoben der beim Status Filter - &quot;Nicht Fakturiert&quot; auch Positionen angezeigt
            hat, die schon fakturiert wurden!
          </p>
          <p className='text-muted-foreground mt-2'>
            Auch ein Problem bei dem Klick auf die Rechnungsnummer wurde behoben. Hier wurde man auf eine falsche Seite
            weitergeleitet.
          </p>
        </div>

        <div>
          <h3 className='font-semibold'>Info - Kunde - Kontaktpersonen</h3>
          <p className='text-muted-foreground'>
            Die Möglichkeit einen Kontakt durch mehrfache Klicks auf Speichern als viele Kontakte anzulegen wurde
            behoben. Es ist nun nur mehr ein Kontakt pro Klick möglich.
          </p>
        </div>

        <div>
          <h3 className='font-semibold'>Info - Artikel - Artikel Performance</h3>
          <p className='text-muted-foreground'>
            In der Artikel Performance wurden die Artikel mit Umsatz 0 angezeigt. Diese werden nun aus der Abfrage
            entfernt.
          </p>
        </div>

        <div>
          <h3 className='font-semibold'>Info - Artikel</h3>
          <p className='text-muted-foreground'>
            Das Artikelgrid hat die Werte - VKM, VKJ und Verfügbar - falsch sortiert. Dieses Problem wurde behoben.
            Zusätzlich wurde die Sortierung nun nicht mehr auf die verkaufte Menge sondern auf den generierten Umsatz
            geändert.
          </p>
        </div>

        <div>
          <h3 className='font-semibold'>Info - Lieferant - Statistik</h3>
          <p className='text-muted-foreground'>
            Der durchschnittliche Bestellwert wurde falsch berechnet. Dieser Wert wurde nun korrigiert.
          </p>
        </div>

        <div>
          <h3 className='font-semibold'>TODO - Nicht verkaufte Produkte</h3>
          <p className='text-muted-foreground'>
            Es gibt nun die Möglichkeit über die Filter, alle Daten zu laden, die mir angezeigt werden können, auch ohne
            Filterkriterium.
          </p>
        </div>
      </div>
    )
  },
  {
    id: '7',
    title: 'Release Notes 02.05.2025',
    content: (
      <div className='space-y-4'>
        <h2 className='heading-2'>Verbesserungen</h2>

        <div>
          <h3 className='font-semibold'>Verkäufe</h3>
          <p className='text-muted-foreground'>
            Bei der Auswahl der ADMs (Außendienstmitarbeiter) wurde ein Fehler gefunden, der nicht alle ADMs angezeigt
            hat, auf die ich Zugriff habe.
          </p>
        </div>

        <div>
          <h3 className='font-semibold'>Info-Artikel</h3>
          <p className='text-muted-foreground'>
            Das Preisorientierungsmodul wird nun allen Mitarbeitern angezeigt. Ihr findet es im Artikeldetail in der
            Karte <strong>Verkauf</strong> unter dem Chart-Icon. In der Testphase wurde diese vorübergehend deaktiviert
            und bei dem Update auf PROD nicht wieder aktiviert!
          </p>
          <p className='text-muted-foreground mt-2'>
            Es werden nun auch Alle Verpackungseinheiten, die in der Logistik erfasst wurden im Artikeldetail angezeigt.
            Die aktuell lagernden Verpackungseinheiten werden <strong>Fett</strong> ausgegeben. Dadurch habt ihr einen
            guten Hinweis, welche Verpackungseinheit ihr auf jeden Fall verkaufen könnt!
          </p>
        </div>

        <div>
          <h3 className='font-semibold'>Rechnungs-Kopie Anzeige</h3>
          <p className='text-muted-foreground'>
            Es gab ein Problem mit der Anzeige der Rechnungen im Web. Hier wurde der Link nicht richtig erzeugt um auf
            die Rechnung zuzugreifen. Dies wurde behoben und die Rechnungen werden nun wieder angezeigt.
          </p>
        </div>

        <div>
          <h3 className='font-semibold'>Info-Lieferant</h3>
          <p className='text-muted-foreground'>
            Beim Upload der Preislisten, wurde das Datum aus einer anderen Zeitzone bezogen. Dadurch gab es bei der
            Auswahl des Datums einen versatz von 2 Stunden. Dieses Problem wurde nun behoben.
          </p>
        </div>
      </div>
    )
  },
  {
    id: '6',
    title: 'Release Notes 25.04.2025',
    content: (
      <div className='space-y-4'>
        <h2 className='heading-2'>Neue Features</h2>

        <div>
          <h3 className='font-semibold'>Kunden-Notizen</h3>
          <p className='text-muted-foreground'>
            Es gibt nun die Möglichkeit, Notizen direkt am Kundendetail einzutragen. Diese Notizen sind nur für Dich
            sichtbar und können auch nur von Dir bearbeitet werden. Das Notes Modul ist auf dem ersten Kunden Detail Tab{' '}
            <strong>Verkauf</strong> zu finden und kann für Informationen über oder für den Kunden verwendet werden.
          </p>
        </div>

        <div>
          <h3 className='font-semibold'>Zusätzliche Informationen Verkäufe</h3>
          <p className='text-muted-foreground'>
            Auf der Verkäufe Seite werden nun die summierten Informationen der angezeigten Verkäufe, als kleine Kärtchen
            angezeigt. Die Daten passen sich dynamisch nach den Such- und Filterkriterien an und sollen Dich dabei
            unterstützen die angezeigten Informationen einfacher analysieren zu können.
          </p>
        </div>

        <div>
          <h3 className='font-semibold'>Spalten Anpassungen</h3>
          <p className='text-muted-foreground'>
            Du hast nun die Möglichkeit, die Spalten der angezeigten Listen, nach deinen Wünschen anzupassen. Die
            Anpassungen werden nun gespeichert und bleiben auch nach einem Neustart erhalten.
          </p>
        </div>

        <div>
          <h3 className='font-semibold'>Bild Anzeige in Listen</h3>
          <p className='text-muted-foreground'>
            Du hast nun die Möglichkeit, Bilder in den Listen mit dem Mauszeiger zu vergrößern. Wenn Du mit der Maus
            über das Bild fährst, wird es in einem Popup angezeigt.
          </p>
        </div>
      </div>
    )
  },
  {
    id: '5',
    title: 'SPIRAL INTRANET - Die neue INFOquelle',
    content: (
      <div className='space-y-4'>
        <p className='text-muted-foreground'>Liebe Kollegin, lieber Kollege,</p>
        <p className='text-muted-foreground'>
          Wir freuen uns sehr, Dir mitteilen zu können, dass unser neues Modul, das Spiral Intranet - Artikel und Kunden
          Info-System, nun für alle Mitarbeiter verfügbar ist! Nach intensiver Arbeit und zahlreichen Tests sind wir
          stolz darauf, Dir diese innovative Anwendung präsentieren zu dürfen.
        </p>
        <p className='text-muted-foreground'>
          Das Spiral Intranet System bringt das alte System in neuem Glanz und bietet eine benutzerfreundliche
          Bedienung, die sowohl für Tablet-Nutzer im Außendienst als auch für Desktop-Nutzer im Innendienst optimiert
          ist.
        </p>
      </div>
    )
  }
]

// ============================================
// Component
// ============================================

/**
 * ReleaseNotes - Accordion component for displaying release notes
 *
 * Displays a collapsible list of release notes with titles and content.
 *
 * @example
 * ```tsx
 * <ReleaseNotes defaultExpanded="8" />
 * ```
 */
function ReleaseNotes({
  notes = defaultReleaseNotes,
  defaultExpanded = '8',
  className
}: ReleaseNotesProps): React.JSX.Element {
  return (
    <Accordion type='single' collapsible defaultValue={defaultExpanded} className={cn('space-y-2', className)}>
      {notes.map((note) => (
        <AccordionItem key={note.id} value={note.id} className='bg-muted/50 rounded-lg border-none px-4'>
          <AccordionTrigger className='font-semibold hover:no-underline'>{note.title}</AccordionTrigger>
          <AccordionContent className='text-sm'>{note.content}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}

ReleaseNotes.displayName = 'ReleaseNotes'

export { ReleaseNotes }
