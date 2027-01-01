import { at, type Beat } from '../journey/beats'

/* Where each model stands. The route snakes through three rows. No three.js here: the page reads this too. */
export type Place = 'stack' | 'lps' | 'parishkaram' | 'registry' | 'temples' | 'investors' | 'networks' | 'yaap' | 'milk' | 'kala'
export const PLACE: Record<Place, [number, number]> = {
  stack: [0, 0],
  lps: [50, 0], parishkaram: [92, 0], registry: [134, 0],
  temples: [134, 44], investors: [92, 44], networks: [50, 44],
  yaap: [50, 88], milk: [92, 88], kala: [134, 88],
}

/* Notes on the models: ordinary page text that the camera carries along. from/to are beats. */
export type Note = { text: string; place: Place; p: [number, number, number]; from: Beat; to?: Beat; strong?: boolean }
const n = (place: Place, text: string, p: [number, number, number], from: Beat, to?: Beat, strong?: boolean): Note => ({ place, text, p, from, to, strong })

export const NOTES: Note[] = [
  n('stack', 'Front end', [7.5, 17.6, 7.5], 'home'), n('stack', 'APIs', [7.5, 12.1, 7.5], 'home'), n('stack', 'Databases', [7.5, 6.6, 7.5], 'home'), n('stack', 'Testing and delivery', [7.5, 1.1, 7.5], 'home'),
  n('lps', 'Validation', [-10.5, 6.6, 0], 'lps'), n('lps', 'Authentication', [-6.5, 6.6, 0], 'lps'), n('lps', 'Authorisation', [-2.5, 6.6, 0], 'lps'),
  n('lps', 'Five apps, one port', [4.6, 4.6, -5.2], 'lps'), n('lps', 'SQL Server', [11, 6.2, 0], 'lps'),
  n('lps', 'v1', [-12.6, 3.7, 11], 'lps-ledger'), n('lps', 'v2', [-8.4, 3.7, 11], 'lps-ledger'), n('lps', 'v3', [-4.2, 3.7, 11], 'lps-ledger'),
  n('lps', 'Tampering detected', [0, 5.6, 11], 'lps-ledger', undefined, true),
  n('parishkaram', 'Before: 30 s', [7, 2.5, 8.2], 'parishkaram'), n('parishkaram', 'Now: 5 s', [-7.4, 2.5, 11.2], 'parishkaram', undefined, true),
  n('registry', 'Created', [-9.6, 1.6, 8.4], 'registry'), n('registry', 'Assigned', [-3.2, 1.6, 8.4], 'registry'), n('registry', 'In progress', [3.2, 1.6, 8.4], 'registry'), n('registry', 'Resolved', [9.6, 1.6, 8.4], 'registry', undefined, true),
  n('temples', '1,788 records, one block each', [0, 5.4, -9], 'temples'),
  n('investors', 'MySQL', [-8.5, 9.4, 0], 'investors'), n('investors', 'Checked', [0, 9.4, 0], 'investors'), n('investors', 'SQL Server', [8.5, 9.4, 0], 'investors', undefined, true),
  n('networks', 'Business support', [-9.5, 4.6, 4], 'networks'), n('networks', 'Middleware', [-1.5, 4.6, 4], 'networks'), n('networks', 'Set-top box', [6.5, 3.4, 4], 'networks'),
  n('yaap', 'Server: no key', [-1.8, 9.2, 0], 'yaap', 'yaap'), n('yaap', 'Sender', [-7.6, 9.9, 0], 'yaap', 'yaap-open'), n('yaap', 'Members', [7.3, 9.9, 0], 'yaap', 'yaap-open'),
]
export const noteOn = (note: Note, now: number) => now > at(note.from) - 0.3 && now < at(note.to ?? note.from) + 0.3
