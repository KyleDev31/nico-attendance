export type EventStatus = 'Upcoming' | 'Completed' | 'Ended' | 'Reopen requested'

export type MembershipEvent = {
  id: string
  name: string
  location: string
  startDate: string
  startTime: string
  endDate: string
  endTime: string
  description: string
  attendees: number
  capacity: number
  status: EventStatus
}

export type EventAttendee = {
  memberId: string
  name: string
  branch: string
}

export type HistoryEvent = {
  id: string
  name: string
  date: string
  location: string
  attendees: number
  description: string
  timeline: { title: string; date: string }[]
}

export const initialEvents: MembershipEvent[] = [
  { id: 'EVT-0248', name: 'Quarterly Members Forum', location: 'Main Hall', startDate: '2026-10-24', startTime: '18:00', endDate: '2026-10-24', endTime: '20:00', description: '', attendees: 68, capacity: 80, status: 'Upcoming' },
  { id: 'EVT-0247', name: 'New Member Welcome', location: 'Studio B', startDate: '2026-10-18', startTime: '17:30', endDate: '2026-10-18', endTime: '19:00', description: '', attendees: 42, capacity: 50, status: 'Upcoming' },
  { id: 'EVT-0246', name: 'Community Breakfast', location: 'Garden Room', startDate: '2026-10-11', startTime: '09:00', endDate: '2026-10-11', endTime: '10:30', description: '', attendees: 94, capacity: 100, status: 'Completed' },
  { id: 'EVT-0245', name: 'Leadership Roundtable', location: 'Board Room', startDate: '2026-09-29', startTime: '12:30', endDate: '2026-09-29', endTime: '14:00', description: '', attendees: 18, capacity: 24, status: 'Ended' },
  { id: 'EVT-0244', name: 'Member Mixer', location: 'Rooftop Lounge', startDate: '2026-09-17', startTime: '19:00', endDate: '2026-09-17', endTime: '22:00', description: '', attendees: 121, capacity: 140, status: 'Reopen requested' },
]

export const sampleAttendees: EventAttendee[] = [
  { memberId: '0123456', name: 'Doe, John S.', branch: 'Bunawan' },
  { memberId: '0123456', name: 'Doe, John S.', branch: 'Naga' },
]

export const historyEvents: HistoryEvent[] = [
  {
    id: 'history-assembly',
    name: 'General Assembly Meeting 2027',
    date: '2026-10-10',
    location: 'Nabunturan, Davao De Oro',
    attendees: 44,
    description: 'Annual general assembly for cooperative members.',
    timeline: [
      { title: 'Created', date: '04/22/2026' },
      { title: 'Event Started', date: '06/20/2026' },
      { title: 'End Event Requested', date: '06/21/2026' },
      { title: 'Event Ended', date: '06/22/2026' },
    ],
  },
  { id: 'history-one', name: 'Event Name 1', date: '2026-08-12', location: 'Nabunturan, Davao De Oro', attendees: 32, description: 'Member community gathering.', timeline: [{ title: 'Created', date: '08/01/2026' }, { title: 'Event Started', date: '08/12/2026' }, { title: 'Event Ended', date: '08/12/2026' }] },
  { id: 'history-two', name: 'Event Name 2', date: '2026-07-18', location: 'Main Hall', attendees: 27, description: 'Cooperative member workshop.', timeline: [{ title: 'Created', date: '07/03/2026' }, { title: 'Event Started', date: '07/18/2026' }, { title: 'Event Ended', date: '07/18/2026' }] },
  { id: 'history-three', name: 'Event Name 3', date: '2026-06-05', location: 'Community Center', attendees: 19, description: 'Monthly member meeting.', timeline: [{ title: 'Created', date: '05/29/2026' }, { title: 'Event Started', date: '06/05/2026' }, { title: 'Event Ended', date: '06/05/2026' }] },
]

export const eventTabs = ['All', 'Upcoming', 'Completed', 'Ended', 'Reopen requested'] as const
export type EventTab = (typeof eventTabs)[number]

export function formatEventDate(date: string) {
  const [year, month, day] = date.split('-').map(Number)
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    .format(new Date(year, month - 1, day))
}

export function formatEventTime(time: string) {
  const [hours, minutes] = time.split(':').map(Number)
  return new Date(2000, 0, 1, hours, minutes)
    .toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}
