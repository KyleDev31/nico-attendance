import { useMemo, useState, type Dispatch, type FormEvent, type SetStateAction } from 'react'
import Icon from '../Icon'
import {
  eventTabs,
  formatEventDate,
  formatEventTime,
  initialEvents,
  sampleAttendees,
  type EventTab,
  type MembershipEvent,
} from '../dashboardData'

type EventsPageProps = {
  events: MembershipEvent[]
  setEvents: Dispatch<SetStateAction<MembershipEvent[]>>
  viewingEvent: MembershipEvent | null
  setViewingEvent: Dispatch<SetStateAction<MembershipEvent | null>>
  onNotice: (message: string) => void
}

function EventsPage({ events, setEvents, viewingEvent, setViewingEvent, onNotice }: EventsPageProps) {
  const [activeTab, setActiveTab] = useState<EventTab>('All')
  const [search, setSearch] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [highAttendance, setHighAttendance] = useState(false)
  const [editingEvent, setEditingEvent] = useState<MembershipEvent | null>(null)
  const [branchFilter, setBranchFilter] = useState('All Branches')
  const [formError, setFormError] = useState('')

  const reopenCount = events.filter((event) => event.status === 'Reopen requested').length
  const visibleEvents = useMemo(() => events.filter((event) => {
    const matchesTab = activeTab === 'All' || event.status === activeTab
    const query = search.trim().toLowerCase()
    const matchesSearch = !query || `${event.name} ${event.id} ${event.location} ${event.startDate} ${formatEventDate(event.startDate)}`.toLowerCase().includes(query)
    const matchesAttendance = !highAttendance || event.attendees / event.capacity >= 0.8
    return matchesTab && matchesSearch && matchesAttendance
  }), [activeTab, events, highAttendance, search])

  function openNewEvent() {
    setFormError('')
    setEditingEvent({
      id: '',
      name: '',
      location: '',
      startDate: '',
      startTime: '',
      endDate: '',
      endTime: '',
      description: '',
      attendees: 0,
      capacity: 50,
      status: 'Upcoming',
    })
  }

  function saveEvent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editingEvent) return

    const formData = new FormData(event.currentTarget)
    const name = String(formData.get('name')).trim()
    const location = String(formData.get('location')).trim()
    const startDate = String(formData.get('startDate'))
    const startTime = String(formData.get('startTime'))
    const endDate = String(formData.get('endDate'))
    const endTime = String(formData.get('endTime'))
    if (!name || !location || !startDate || !startTime || !endDate || !endTime) {
      setFormError('Complete the event name, location, start, and end date and time.')
      return
    }
    if (new Date(`${endDate}T${endTime}`).getTime() <= new Date(`${startDate}T${startTime}`).getTime()) {
      setFormError('The end date and time must be after the start date and time.')
      return
    }

    const updatedEvent = {
      ...editingEvent,
      name,
      location,
      startDate,
      startTime,
      endDate,
      endTime,
      description: String(formData.get('description')).trim(),
    }

    if (editingEvent.id) {
      setEvents((current) => current.map((item) => item.id === editingEvent.id ? updatedEvent : item))
      onNotice(`${updatedEvent.name} has been updated.`)
    } else {
      const nextId = `EVT-${String(249 + events.length - initialEvents.length).padStart(4, '0')}`
      setEvents((current) => [{ ...updatedEvent, id: nextId }, ...current])
      onNotice(`${updatedEvent.name} has been created.`)
    }
    setEditingEvent(null)
    setFormError('')
  }

  function editEvent(event: MembershipEvent) {
    setFormError('')
    setEditingEvent(event)
  }

  function openEventDetails(event: MembershipEvent) {
    setViewingEvent(event)
    window.scrollTo(0, 0)
  }

  function endEvent() {
    if (!viewingEvent) return
    const endedEvent: MembershipEvent = { ...viewingEvent, status: 'Ended' }
    setEvents((current) => current.map((event) => event.id === endedEvent.id ? endedEvent : event))
    setViewingEvent(endedEvent)
    onNotice(`${endedEvent.name} has ended.`)
  }

  return (
    <>
      {viewingEvent ? (
        <main className="event-details-page">
          <section className="event-summary-card">
            <div className="details-card-heading">
              <h2>Event Details</h2>
              <button className="details-edit-button" onClick={() => editEvent(viewingEvent)} type="button">
                <Icon name="edit" size={14} />Edit
              </button>
            </div>
            <div className="event-info-grid">
              <div className="event-info-field event-info-name">
                <span>Event Name:</span><strong>{viewingEvent.name}</strong>
              </div>
              <div className="event-info-field">
                <span>Date:</span><strong>{formatEventDate(viewingEvent.startDate)} {formatEventTime(viewingEvent.startTime)} – {formatEventDate(viewingEvent.endDate)} {formatEventTime(viewingEvent.endTime)}</strong>
              </div>
              <div className="event-info-field event-info-description">
                <span>Description:</span><strong>{viewingEvent.description || 'No description provided.'}</strong>
              </div>
              <div className="event-info-field">
                <span>Location:</span><strong>{viewingEvent.location}</strong>
              </div>
            </div>
            <div className="event-summary-footer">
              <button className="end-event-button" disabled={viewingEvent.status === 'Ended'} onClick={endEvent} type="button">
                {viewingEvent.status === 'Ended' ? 'Event Ended' : 'End Event'}
              </button>
            </div>
          </section>

          <section className="attendees-panel">
            <div className="attendees-heading">
              <h2>Event Attendees ({viewingEvent.name})</h2>
              <label className="branch-filter">
                <span className="sr-only">Filter attendees by branch</span>
                <select aria-label="Filter attendees by branch" onChange={(event) => setBranchFilter(event.target.value)} value={branchFilter}>
                  <option>All Branches</option>
                  <option>Bunawan</option>
                  <option>Naga</option>
                </select>
              </label>
            </div>
            <div className="attendees-table-wrap">
              <table className="attendees-table">
                <thead><tr><th>Member ID</th><th>Member Name</th><th>Branch Name</th></tr></thead>
                <tbody>
                  {sampleAttendees.filter((attendee) => branchFilter === 'All Branches' || attendee.branch === branchFilter).map((attendee) => (
                    <tr key={`${attendee.memberId}-${attendee.branch}`}>
                      <td>{attendee.memberId}</td><td>{attendee.name}</td><td>{attendee.branch}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      ) : (
        <main className="dashboard-content">
          <section className="page-intro">
            <p className="greeting">Good morning, Alex</p>
            <h1>Membership dashboard</h1>
            <p className="page-description">Manage your events, requests, and attendance in one place.</p>
          </section>

          <section className="stats-grid" aria-label="Membership overview">
            <article className="stat-card">
              <div><p>Upcoming events</p><strong>12</strong><small>3 happening this week</small></div>
              <span className="stat-icon stat-icon-primary"><Icon name="calendar" size={19} /></span>
            </article>
            <article className="stat-card">
              <div><p>Total members</p><strong>1,284</strong><small>8.4% from last month</small></div>
              <span className="stat-icon stat-icon-success"><Icon name="users" size={19} /></span>
            </article>
            <article className="stat-card">
              <div><p>Avg. attendance</p><strong>86%</strong><small>Across the last 30 days</small></div>
              <span className="stat-icon stat-icon-warning"><Icon name="pulse" size={19} /></span>
            </article>
            <article className="stat-card">
              <div><p>Reopen requests</p><strong>{reopenCount}</strong><small>Needs coordinator review</small></div>
              <span className="stat-icon stat-icon-alert"><Icon name="refresh" size={19} /></span>
            </article>
          </section>

          <section className="event-panel" aria-label="Event management">
            <div className="panel-heading">
              <div>
                <h2>Event management</h2>
                <p>Create, edit, and manage the lifecycle of every member event.</p>
              </div>
              <div className="event-tools">
                <label className="search-field">
                  <Icon name="search" size={16} />
                  <input aria-label="Search events" onChange={(event) => setSearch(event.target.value)} placeholder="Search events..." type="search" value={search} />
                </label>
                <div className="filter-wrap">
                  <button
                    className={`outline-button${highAttendance ? ' is-filtered' : ''}`}
                    aria-expanded={showFilters}
                    onClick={() => setShowFilters((shown) => !shown)}
                    type="button"
                  >
                    <Icon name="filter" size={15} />Filters
                  </button>
                  {showFilters && (
                    <div className="filter-popover">
                      <strong>Quick filters</strong>
                      <label><input checked={highAttendance} onChange={(event) => setHighAttendance(event.target.checked)} type="checkbox" /> At least 80% attendance</label>
                    </div>
                  )}
                </div>
                <button className="primary-button" onClick={openNewEvent} type="button">
                  <Icon name="plus" size={16} /><span>Create event</span>
                </button>
              </div>
            </div>

            <div className="event-tabs" role="tablist" aria-label="Filter events by status">
              {eventTabs.map((tab) => (
                <button
                  aria-selected={activeTab === tab}
                  className={`event-tab${activeTab === tab ? ' is-selected' : ''}`}
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  role="tab"
                  type="button"
                >
                  {tab}{tab === 'Reopen requested' && <span className="tab-count">{reopenCount}</span>}
                </button>
              ))}
            </div>

            <div className="event-table-wrap">
              <table className="event-table">
                <thead>
                  <tr><th>Event</th><th>Date &amp; time</th><th>Attendance</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr>
                </thead>
                <tbody>
                  {visibleEvents.map((event) => (
                    <tr key={event.id}>
                      <td>
                        <div className="event-name-cell">
                          <span className="row-event-icon"><Icon name="calendar" size={15} /></span>
                          <span className="event-copy"><strong>{event.name}</strong><small>{event.id} · {event.location}</small></span>
                        </div>
                      </td>
                      <td><span className="date-copy">{formatEventDate(event.startDate)}</span><small className="time-copy">{formatEventTime(event.startTime)}</small></td>
                      <td>
                        <div className="attendance-cell">
                          <span className="attendance-track"><span style={{ width: `${Math.min(100, Math.round(event.attendees / event.capacity * 100))}%` }} /></span>
                          <span>{event.attendees}/{event.capacity}</span>
                        </div>
                      </td>
                      <td><span className={`status-pill status-${event.status.toLowerCase().replaceAll(' ', '-')}`}>{event.status}</span></td>
                      <td className="row-actions">
                        <button aria-label={`Edit ${event.name}`} className="icon-button row-action-button" onClick={() => editEvent(event)} type="button"><Icon name="edit" size={15} /></button>
                        <button aria-label={`View details for ${event.name}`} className="icon-button row-action-button" onClick={() => openEventDetails(event)} type="button"><Icon name="eye" size={16} /></button>
                      </td>
                    </tr>
                  ))}
                  {visibleEvents.length === 0 && <tr><td className="empty-state" colSpan={5}>No events match your search and filters.</td></tr>}
                </tbody>
              </table>
            </div>
            <div className="table-footer"><span>Showing {visibleEvents.length} of {events.length} events</span><span>Updated just now</span></div>
          </section>
        </main>
      )}

      {editingEvent && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditingEvent(null) }} role="presentation">
          <section aria-labelledby="event-modal-title" aria-modal="true" className="event-modal" role="dialog">
            <div className="modal-heading">
              <div><h2 id="event-modal-title">{editingEvent.id ? 'Edit event' : 'Create event'}</h2><p>Event details are saved in this preview only.</p></div>
              <button aria-label="Close dialog" className="icon-button" onClick={() => setEditingEvent(null)} type="button"><Icon name="close" /></button>
            </div>
            <form onSubmit={saveEvent}>
              <label className="modal-field">Event name<input autoFocus defaultValue={editingEvent.name} name="name" placeholder="e.g. Member welcome" required /></label>
              <label className="modal-field">Location<input defaultValue={editingEvent.location} name="location" placeholder="e.g. Main Hall" required /></label>
              <div className="modal-field-row">
                <label className="modal-field">Start date<input defaultValue={editingEvent.startDate} name="startDate" type="date" required /></label>
                <label className="modal-field">Start time<input defaultValue={editingEvent.startTime} name="startTime" type="time" required /></label>
              </div>
              <div className="modal-field-row">
                <label className="modal-field">End date<input defaultValue={editingEvent.endDate} name="endDate" type="date" required /></label>
                <label className="modal-field">End time<input defaultValue={editingEvent.endTime} name="endTime" type="time" required /></label>
              </div>
              <label className="modal-field">Description<textarea defaultValue={editingEvent.description} name="description" placeholder="Add event details..." rows={4} /></label>
              {formError && <p className="form-error" role="alert">{formError}</p>}
              <div className="modal-actions"><button className="outline-button" onClick={() => setEditingEvent(null)} type="button">Cancel</button><button className="primary-button" type="submit">{editingEvent.id ? 'Save changes' : 'Create event'}</button></div>
            </form>
          </section>
        </div>
      )}
    </>
  )
}

export default EventsPage
