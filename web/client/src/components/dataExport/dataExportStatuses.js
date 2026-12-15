// The statuses customer-terminate-service reports for a data export, in the order an export passes
// through them (TerminationStatus in that service). The list endpoint filters on the exact text.
export const DATA_EXPORT_STATUSES = [
  'Skapad',
  'Hämtar intyg',
  'Intyg hämtade',
  'Intygstexter hämtade',
  'Uppladdat',
  'Notifiering skickad',
  'Påminnelse skickad',
  'Kvitterad',
  'Kryptonyckel skickad',
  'Kryptonyckel skickad igen',
  'Starta radering',
  'Radering pågår',
  'Radering avbruten',
  'Radering utförd',
]
