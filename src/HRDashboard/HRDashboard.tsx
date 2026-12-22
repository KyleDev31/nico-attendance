import { useMemo, useState, type FormEvent } from 'react'
import Icon from '../MembershipDashboard/Icon'
import './HRDashboard.css'

type EventStatus = 'Upcoming' | 'Running' | 'Ended' | 'Reopen requested' | 'Cancelled'
type DashboardSection = 'Events' | 'Reports' | 'Employees' | 'Event History'
type EventFilter = 'All' | EventStatus

type Employee = {
  id: string
  name: string
  branch: string
  department: string
  hasConflict: boolean
}

type EmployeeEvent = {
  id: string
  name: string
  startDate: string
  endDate: string
  location: string
  description: string
  attendance: number
  status: EventStatus
  employeeIds: string[]
}

const initialEmployees: Employee[] = [
  { id: 'EMP-001', name: 'Doe, John', branch: 'Main', department: 'Accounting', hasConflict: true },
  { id: 'EMP-002', name: 'Santos, Maria', branch: 'Main', department: 'Human Resources', hasConflict: false },
  { id: 'EMP-003', name: 'Cruz, Liam', branch: 'Nabunturan', department: 'Operations', hasConflict: false },
  { id: 'EMP-004', name: 'Reyes, Sofia', branch: 'Main', department: 'Human Resources', hasConflict: false },
  { id: 'EMP-005', name: 'Garcia, Noah', branch: 'Naga', department: 'Accounting', hasConflict: true },
]

const profileEventHistory = [
  { name: 'Event Name 1', location: 'Nabunturan, Davao De Oro', date: '2025-11-12' },
  { name: 'Event Name 2', location: 'Nabunturan, Davao De Oro', date: '2025-11-12' },
  { name: 'Event Name 3', location: 'Nabunturan, Davao De Oro', date: '2025-11-12' },
  { name: 'Event Name 4', location: 'Nabunturan, Davao De Oro', date: '2025-11-12' },
  { name: 'Event Name 5', location: 'Nabunturan, Davao De Oro', date: '2025-11-12' },
]

const initialEvents: EmployeeEvent[] = [
  { id: 'EVT-001', name: 'General Assembly Meeting 2027', startDate: '2026-10-24', endDate: '2026-10-24', location: 'Nabunturan, Davao De Oro', description: 'Annual employee assembly and planning session.', attendance: 500, status: 'Upcoming', employeeIds: ['EMP-002', 'EMP-003', 'EMP-004'] },
  { id: 'EVT-002', name: 'Sample Event', startDate: '2026-10-25', endDate: '2026-10-25', location: 'Main Hall', description: 'Quarterly department event.', attendance: 40, status: 'Ended', employeeIds: ['EMP-001'] },
  { id: 'EVT-003', name: 'Sample Event 2', startDate: '2026-12-25', endDate: '2026-12-25', location: 'Main Hall', description: 'Employee holiday gathering.', attendance: 150, status: 'Running', employeeIds: ['EMP-002', 'EMP-003'] },
  { id: 'EVT-004', name: 'Sample Event 3', startDate: '2027-01-25', endDate: '2027-01-25', location: 'Training Room', description: 'Staff development session.', attendance: 150, status: 'Reopen requested', employeeIds: ['EMP-004'] },
  { id: 'EVT-005', name: 'Branch Team Building', startDate: '2026-09-10', endDate: '2026-09-10', location: 'Garden Room', description: 'Team-building activity for branch employees.', attendance: 62, status: 'Cancelled', employeeIds: [] },
]

const filters: EventFilter[] = ['All', 'Upcoming', 'Running', 'Ended', 'Reopen requested', 'Cancelled']
const navigation: { label: DashboardSection; icon: 'calendar' | 'check' | 'users' | 'history' }[] = [
  { label: 'Events', icon: 'calendar' },
  { label: 'Reports', icon: 'check' },
  { label: 'Employees', icon: 'users' },
  { label: 'Event History', icon: 'history' },
]

const formatDate = (date: string) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(`${date}T00:00:00`))
const dateKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

function HRDashboard() {
  const [events, setEvents] = useState(initialEvents)
  const [employees, setEmployees] = useState(initialEmployees)
  const [activeSection, setActiveSection] = useState<DashboardSection>('Events')
  const [activeFilter, setActiveFilter] = useState<EventFilter>('All')
  const [search, setSearch] = useState('')
  const [showNotifications, setShowNotifications] = useState(false)
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const today = new Date()
    return new Date(today.getFullYear(), today.getMonth(), 1)
  })
  const [eventModal, setEventModal] = useState<'details' | 'participants' | null>(null)
  const [selectedEvent, setSelectedEvent] = useState<EmployeeEvent | null>(null)
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null)
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null)
  const [participantSearch, setParticipantSearch] = useState('')
  const [selectedEmployeeIds, setSelectedEmployeeIds] = useState<string[]>([])
  const [notice, setNotice] = useState('')
  const [formError, setFormError] = useState('')
  const [draft, setDraft] = useState({ name: '', startDate: '', startTime: '', endDate: '', endTime: '', location: '', description: '' })

  const visibleEvents = useMemo(() => {
    const query = search.trim().toLowerCase()
    return events.filter((event) => {
      const matchesStatus = activeFilter === 'All' || event.status === activeFilter
      const matchesSearch = !query || `${event.name} ${event.location} ${event.id} ${event.status}`.toLowerCase().includes(query)
      return matchesStatus && matchesSearch
    })
  }, [activeFilter, events, search])

  const visibleEmployees = employees.filter((employee) =>
    `${employee.name} ${employee.id} ${employee.branch} ${employee.department}`.toLowerCase().includes(participantSearch.trim().toLowerCase()),
  )
  const conflictsCount = selectedEmployeeIds.filter((id) => employees.find((employee) => employee.id === id)?.hasConflict).length
  const filteredDirectory = employees.filter((employee) =>
    `${employee.name} ${employee.id} ${employee.branch} ${employee.department}`.toLowerCase().includes(search.trim().toLowerCase()),
  )
  const calendarDays = useMemo(() => {
    const firstOfMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1)
    const firstVisibleDay = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1 - firstOfMonth.getDay())
    return Array.from({ length: 42 }, (_, index) => new Date(firstVisibleDay.getFullYear(), firstVisibleDay.getMonth(), firstVisibleDay.getDate() + index))
  }, [calendarMonth])

  function showNotice(message: string) {
    setNotice(message)
    window.setTimeout(() => setNotice(''), 3500)
  }

  function openCreateEvent() {
    setDraft({ name: '', startDate: '', startTime: '', endDate: '', endTime: '', location: '', description: '' })
    setSelectedEmployeeIds([])
    setFormError('')
    setEventModal('details')
  }

  function goToParticipants(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (new Date(`${draft.endDate}T${draft.endTime}`).getTime() <= new Date(`${draft.startDate}T${draft.startTime}`).getTime()) {
      setFormError('The end date and time must be after the start date and time.')
      return
    }
    setFormError('')
    setParticipantSearch('')
    setEventModal('participants')
  }

  function createEvent() {
    const newEvent: EmployeeEvent = {
      id: `EVT-${String(events.length + 1).padStart(3, '0')}`,
      name: draft.name.trim(),
      startDate: draft.startDate,
      endDate: draft.endDate,
      location: draft.location.trim(),
      description: draft.description.trim(),
      attendance: selectedEmployeeIds.length,
      status: 'Upcoming',
      employeeIds: selectedEmployeeIds,
    }
    setEvents((current) => [newEvent, ...current])
    setActiveFilter('All')
    setActiveSection('Events')
    setSearch('')
    setEventModal(null)
    showNotice(`${newEvent.name} has been created.`)
  }

  function toggleEmployee(id: string) {
    setSelectedEmployeeIds((current) => current.includes(id) ? current.filter((employeeId) => employeeId !== id) : [...current, id])
  }

  function toggleAllEmployees() {
    setSelectedEmployeeIds((current) => current.length === employees.length ? [] : employees.map((employee) => employee.id))
  }

  function changeEventStatus(event: EmployeeEvent, status: EventStatus) {
    setEvents((current) => current.map((item) => item.id === event.id ? { ...item, status } : item))
    if (selectedEvent?.id === event.id) setSelectedEvent({ ...event, status })
    showNotice(`${event.name} is now ${status.toLowerCase()}.`)
  }

  function saveEmployee(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editingEmployee) return
    const formData = new FormData(event.currentTarget)
    const updatedEmployee = {
      ...editingEmployee,
      name: String(formData.get('name')).trim(),
      branch: String(formData.get('branch')).trim(),
      department: String(formData.get('department')).trim(),
    }
    setEmployees((current) => current.map((employee) => employee.id === updatedEmployee.id ? updatedEmployee : employee))
    setSelectedEmployee(updatedEmployee)
    setEditingEmployee(null)
    showNotice('Employee profile updated.')
  }

  function deleteEmployee(employee: Employee) {
    if (!window.confirm(`Delete ${employee.name}'s employee profile?`)) return
    setEmployees((current) => current.filter((item) => item.id !== employee.id))
    setEvents((current) => current.map((item) => ({ ...item, employeeIds: item.employeeIds.filter((id) => id !== employee.id) })))
    setSelectedEmployee(null)
    showNotice(`${employee.name}'s profile was deleted.`)
  }

  function renderEventContent() {
    return (
      <>
        <h1 className="hr-events-title">{selectedEvent ? 'Event Details' : 'Events'}</h1>
        {!selectedEvent && (
          <>
            <section className="hr-event-stats" aria-label="Event summary">
              <article><span>Re-opened Events</span><strong>5</strong></article>
              <article><span>Ended Events</span><strong>20</strong></article>
              <article><span>Running Events</span><strong>27</strong></article>
              <article><span>Cancelled Events</span><strong>40</strong></article>
            </section>
            <section className="hr-event-management">
              <div className="hr-event-heading">
                <h2>Event Management</h2>
                <div className="hr-event-tools">
                  <label className="hr-event-search"><Icon name="search" size={16} /><input aria-label="Find event" onChange={(event) => setSearch(event.target.value)} placeholder="Find Event" type="search" value={search} /></label>
                </div>
              </div>
              <div className="hr-event-tabs" aria-label="Filter events by status">
                {filters.map((filter) => <button aria-pressed={activeFilter === filter} className={activeFilter === filter ? 'is-selected' : ''} key={filter} onClick={() => setActiveFilter(filter)} type="button">{filter}</button>)}
              </div>
              <div className="hr-events-table-wrap">
                <table className="hr-events-table">
                  <thead><tr><th>Event</th><th>Date</th><th>Attendance</th><th>Status</th><th>Action</th></tr></thead>
                  <tbody>
                    {visibleEvents.map((event) => (
                      <tr key={event.id}>
                        <td><strong>{event.name}</strong><small>{event.id} · {event.location}</small></td>
                        <td>{formatDate(event.startDate)}</td>
                        <td>{event.attendance}</td>
                        <td><span className={`hr-event-status hr-event-status-${event.status.toLowerCase().replaceAll(' ', '-')}`}>{event.status}</span></td>
                        <td><button className="hr-view-button" onClick={() => setSelectedEvent(event)} type="button"><Icon name="eye" size={17} /><span>View full details</span></button></td>
                      </tr>
                    ))}
                    {visibleEvents.length === 0 && <tr><td className="hr-no-events" colSpan={5}>No events match your search and filters.</td></tr>}
                  </tbody>
                </table>
              </div>
              <div className="hr-events-footer"><span>1 out of 13</span><span className="hr-pagination" aria-label="Pagination">‹ &nbsp; ○ &nbsp; ▫ &nbsp; ○ &nbsp; ›</span><span>{events.length} Total Events</span></div>
            </section>
          </>
        )}
        {selectedEvent && (
          <section className="hr-event-details">
            <button className="hr-back-button" onClick={() => setSelectedEvent(null)} type="button">← Back to Events</button>
            <div className="hr-details-card">
              <div className="hr-details-heading"><div><h2>{selectedEvent.name}</h2><p>{selectedEvent.id} · {selectedEvent.location}</p></div><span className={`hr-event-status hr-event-status-${selectedEvent.status.toLowerCase().replaceAll(' ', '-')}`}>{selectedEvent.status}</span></div>
              <div className="hr-details-grid">
                <div><small>DATE &amp; TIME</small><strong>{formatDate(selectedEvent.startDate)}{selectedEvent.endDate !== selectedEvent.startDate ? ` – ${formatDate(selectedEvent.endDate)}` : ''}</strong></div>
                <div><small>ATTENDANCE</small><strong>{selectedEvent.attendance} employees</strong></div>
                <div className="hr-details-description"><small>DESCRIPTION</small><strong>{selectedEvent.description || 'No description provided.'}</strong></div>
              </div>
              <div className="hr-details-actions">
                {selectedEvent.status !== 'Ended' && selectedEvent.status !== 'Cancelled' && <button className="hr-end-button" onClick={() => changeEventStatus(selectedEvent, 'Ended')} type="button">End Event</button>}
                {selectedEvent.status === 'Ended' && <button className="hr-reopen-button" onClick={() => changeEventStatus(selectedEvent, 'Reopen requested')} type="button">Request Reopen</button>}
                {selectedEvent.status !== 'Cancelled' && <button className="hr-cancel-button" onClick={() => changeEventStatus(selectedEvent, 'Cancelled')} type="button">Cancel Event</button>}
              </div>
            </div>
            <div className="hr-details-card">
              <h2>Assigned Employees ({selectedEvent.employeeIds.length})</h2>
              <div className="hr-assigned-list">
                {employees.filter((employee) => selectedEvent.employeeIds.includes(employee.id)).map((employee) => <div key={employee.id}><span>{employee.name}</span><small>{employee.branch} · {employee.department}</small></div>)}
                {selectedEvent.employeeIds.length === 0 && <p>No employees assigned to this event.</p>}
              </div>
            </div>
          </section>
        )}
      </>
    )
  }

  return (
    <div className="hr-event-app">
      <aside className="hr-event-sidebar">
        <a className="hr-event-brand" href="#" onClick={(event) => event.preventDefault()}><span className="hr-event-brand-mark">N</span><span><strong>NICO</strong><small>Attendance system</small></span></a>
        <nav aria-label="Workspace">
          <p>Workspace</p>
          {navigation.map((item) => <button className={activeSection === item.label ? 'is-active' : ''} key={item.label} onClick={() => { setActiveSection(item.label); setSelectedEvent(null); setSelectedEmployee(null) }} type="button"><Icon name={item.icon} size={16} /><span>{item.label}</span></button>)}
        </nav>
        <div className="hr-event-profile"><span>HR</span><div><strong>HR Administrator</strong><small>Employee events</small></div><Icon name="chevron" size={15} /></div>
      </aside>

      <main className="hr-event-main">
        <header className="hr-event-topbar">
          {activeSection === 'Employees' && selectedEmployee ? (
            <div className="hr-page-breadcrumb"><button onClick={() => setSelectedEmployee(null)} type="button">Employees</button><span aria-hidden="true">›</span><strong>Employee Profile</strong></div>
          ) : <div className="hr-page-breadcrumb"><span>HR / Workspace /</span><strong>{activeSection}</strong></div>}
          <div className="hr-topbar-actions">
            {activeSection === 'Events' && <button className="hr-calendar-button" aria-label="Open event calendar" onClick={() => setCalendarOpen(true)} type="button"><Icon name="calendar" size={20} /></button>}
            <div className="hr-event-notification-wrap">
              <button className="hr-bell-button" aria-label="Notifications" aria-expanded={showNotifications} onClick={() => setShowNotifications((shown) => !shown)} type="button"><Icon name="bell" size={21} /></button>
              {showNotifications && <div className="hr-event-notification"><strong>Notifications</strong><p>You’re all caught up on employee events.</p></div>}
            </div>
            {activeSection === 'Events' && !selectedEvent && <button className="hr-create-button hr-top-create" onClick={openCreateEvent} type="button"><Icon name="plus" size={16} />Create Event</button>}
          </div>
        </header>

        <div className="hr-event-content">
          {activeSection === 'Events' && renderEventContent()}
          {activeSection === 'Employees' && !selectedEmployee && <>
            <h1 className="hr-events-title">Employees</h1>
            <section className="hr-employee-directory">
              <div className="hr-employee-directory-heading">
                <h2>NICO Employees</h2>
                <label className="hr-event-search"><Icon name="search" size={16} /><input aria-label="Find employee" onChange={(event) => setSearch(event.target.value)} placeholder="Find Employee" value={search} /></label>
              </div>
              <div className="hr-events-table-wrap">
                <table className="hr-events-table hr-employee-table">
                  <thead><tr><th>Employee ID</th><th>Employee Name</th><th>Branch Name</th><th>Department</th><th>Action</th></tr></thead>
                  <tbody>{filteredDirectory.map((employee) => <tr key={employee.id}><td>{employee.id}</td><td><strong>{employee.name}</strong></td><td>{employee.branch}</td><td>{employee.department}</td><td><button className="hr-view-button" onClick={() => setSelectedEmployee(employee)} type="button"><Icon name="eye" size={17} /><span>View full details</span></button></td></tr>)}
                    {filteredDirectory.length === 0 && <tr><td className="hr-no-events" colSpan={5}>No employees match your search.</td></tr>}
                  </tbody>
                </table>
              </div>
              <div className="hr-employee-footer">© All Rights Reserved Nabunturan Integrated Cooperative 2026.</div>
            </section>
          </>}
          {activeSection === 'Employees' && selectedEmployee && <>
            <div className="hr-profile-title"><h1>Employee Profile</h1><h2>Events Attended</h2></div>
            <div className="hr-employee-profile-grid">
              <section className="hr-employee-profile-card">
                <div className="hr-profile-actions">
                  <button aria-label={`Edit ${selectedEmployee.name}`} onClick={() => setEditingEmployee(selectedEmployee)} type="button"><Icon name="edit" size={18} /></button>
                  <button aria-label={`Delete ${selectedEmployee.name}`} onClick={() => deleteEmployee(selectedEmployee)} type="button"><Icon name="trash" size={18} /></button>
                </div>
                <div className="hr-profile-avatar">
                  <svg aria-hidden="true" viewBox="0 0 80 80"><circle cx="40" cy="40" r="37" /><circle cx="40" cy="30" r="14" /><path d="M14 68c3-15 13-23 26-23s23 8 26 23" /></svg>
                </div>
                <h2>{selectedEmployee.name}</h2>
                <p><span>Employee ID:</span><strong>{selectedEmployee.id}</strong></p>
                <p><span>Branch Name:</span><strong>{selectedEmployee.branch}</strong></p>
                <p><span>Department:</span><strong>{selectedEmployee.department}</strong></p>
              </section>
              <section className="hr-attended-events">
                {profileEventHistory.map((event) => <article key={event.name}><h3>{event.name}</h3><p><Icon name="pin" size={14} />{event.location}</p><p><Icon name="calendar" size={14} />{formatDate(event.date)}</p></article>)}
              </section>
            </div>
            <footer className="hr-employee-footer">© All Rights Reserved Nabunturan Integrated Cooperative 2026.</footer>
          </>}
          {activeSection === 'Reports' && <><h1 className="hr-events-title">Reports</h1><section className="hr-event-management hr-simple-panel"><h2>Employee Event Reports</h2><p>{events.length} events · {events.reduce((sum, event) => sum + event.attendance, 0)} total employee attendance records</p></section></>}
          {activeSection === 'Event History' && <><h1 className="hr-events-title">Event History</h1><section className="hr-event-management"><div className="hr-event-heading"><h2>Past Employee Events</h2></div><div className="hr-events-table-wrap"><table className="hr-events-table"><thead><tr><th>Event</th><th>Date</th><th>Attendance</th><th>Status</th><th>Action</th></tr></thead><tbody>{events.filter((event) => event.status === 'Ended' || event.status === 'Cancelled').map((event) => <tr key={event.id}><td><strong>{event.name}</strong><small>{event.id} · {event.location}</small></td><td>{formatDate(event.startDate)}</td><td>{event.attendance}</td><td><span className={`hr-event-status hr-event-status-${event.status.toLowerCase()}`}>{event.status}</span></td><td><button className="hr-view-button" onClick={() => { setActiveSection('Events'); setSelectedEvent(event) }} type="button"><Icon name="eye" size={17} /><span>View full details</span></button></td></tr>)}</tbody></table></div></section></>}
        </div>
      </main>

      {eventModal && (
        <div className="hr-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setEventModal(null) }} role="presentation">
          {eventModal === 'details' ? (
            <section aria-labelledby="hr-create-title" aria-modal="true" className="hr-create-modal" role="dialog">
              <div className="hr-modal-heading"><div><h2 id="hr-create-title">Create New Event</h2><p>Add the details of the event</p></div><button aria-label="Close dialog" onClick={() => setEventModal(null)} type="button"><Icon name="close" size={17} /></button></div>
              <form onSubmit={goToParticipants}>
                <label className="hr-form-field">Event Name<input onChange={(event) => setDraft({ ...draft, name: event.target.value })} placeholder="e.g. NICO Election" required value={draft.name} /></label>
                <div className="hr-form-row">
                  <label className="hr-form-field">Start Date &amp; Time<input onChange={(event) => { const [date, time] = event.target.value.split('T'); setDraft({ ...draft, startDate: date || '', startTime: time || '' }) }} required type="datetime-local" value={draft.startDate && draft.startTime ? `${draft.startDate}T${draft.startTime}` : ''} /></label>
                  <label className="hr-form-field">End Date &amp; Time<input onChange={(event) => { const [date, time] = event.target.value.split('T'); setDraft({ ...draft, endDate: date || '', endTime: time || '' }) }} required type="datetime-local" value={draft.endDate && draft.endTime ? `${draft.endDate}T${draft.endTime}` : ''} /></label>
                </div>
                <label className="hr-form-field">Location<input onChange={(event) => setDraft({ ...draft, location: event.target.value })} placeholder="Event location" required value={draft.location} /></label>
                <label className="hr-form-field">Description<textarea onChange={(event) => setDraft({ ...draft, description: event.target.value })} rows={3} value={draft.description} /></label>
                {formError && <p className="hr-form-error" role="alert">{formError}</p>}
                <div className="hr-modal-actions"><button className="hr-create-button" type="submit">Select Participants</button></div>
              </form>
            </section>
          ) : (
            <section aria-labelledby="hr-participants-title" aria-modal="true" className="hr-participants-modal" role="dialog">
              <div className="hr-modal-heading"><div><h2 id="hr-participants-title">Pre-Assign Participants</h2><p>Add the employees to the event</p></div><button aria-label="Close dialog" onClick={() => setEventModal(null)} type="button"><Icon name="close" size={17} /></button></div>
              <div className="hr-participant-toolbar">
                <label className="hr-select-all"><input checked={selectedEmployeeIds.length === employees.length} onChange={toggleAllEmployees} type="checkbox" />SELECT ALL</label>
                <button className="hr-remove-conflicts" onClick={() => setSelectedEmployeeIds((current) => current.filter((id) => !employees.find((employee) => employee.id === id)?.hasConflict))} type="button">♟ REMOVE CONFLICTS</button>
                <label className="hr-participant-search"><Icon name="search" size={15} /><input onChange={(event) => setParticipantSearch(event.target.value)} placeholder="Find Employee" value={participantSearch} /></label>
                {conflictsCount > 0 && <span className="hr-conflict-warning">{conflictsCount} EMPLOYEE{conflictsCount === 1 ? '' : 'S'} HAVE CONFLICT WITH THIS EVENT</span>}
              </div>
              <div className="hr-participants-table-wrap">
                <table className="hr-participants-table"><thead><tr><th></th><th>EMPLOYEE NAME</th><th>BRANCH</th><th>DEPARTMENT</th><th>STATUS</th></tr></thead>
                  <tbody>{visibleEmployees.map((employee) => <tr key={employee.id}><td><input aria-label={`Select ${employee.name}`} checked={selectedEmployeeIds.includes(employee.id)} onChange={() => toggleEmployee(employee.id)} type="checkbox" /></td><td>{employee.name}</td><td>{employee.branch}</td><td>{employee.department}</td><td><span className={employee.hasConflict ? 'hr-conflict-pill' : 'hr-available-pill'}>{employee.hasConflict ? 'Conflict' : 'Available'}</span></td></tr>)}</tbody>
                </table>
              </div>
              <div className="hr-participant-footer"><span>{selectedEmployeeIds.length} employees selected</span><button className="hr-create-button" onClick={createEvent} type="button">Create Event</button></div>
            </section>
          )}
          {calendarOpen && (
            <div className="hr-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setCalendarOpen(false) }} role="presentation">
              <section aria-labelledby="hr-calendar-title" aria-modal="true" className="hr-calendar-modal" role="dialog">
                <header className="hr-calendar-heading">
                  <div><h2 id="hr-calendar-title">Event Calendar</h2><p>All scheduled employee events</p></div>
                  <button aria-label="Close calendar" className="hr-calendar-close" onClick={() => setCalendarOpen(false)} type="button"><Icon name="close" size={18} /></button>
                </header>
                <div className="hr-calendar-controls">
                  <button aria-label="Previous month" onClick={() => setCalendarMonth((month) => new Date(month.getFullYear(), month.getMonth() - 1, 1))} type="button">‹</button>
                  <h3>{new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(calendarMonth)}</h3>
                  <button aria-label="Next month" onClick={() => setCalendarMonth((month) => new Date(month.getFullYear(), month.getMonth() + 1, 1))} type="button">›</button>
                  <button className="hr-calendar-today" onClick={() => { const today = new Date(); setCalendarMonth(new Date(today.getFullYear(), today.getMonth(), 1)) }} type="button">Today</button>
                </div>
                <div className="hr-calendar-weekdays" aria-hidden="true">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => <span key={day}>{day}</span>)}</div>
                <div className="hr-calendar-grid">
                  {calendarDays.map((day) => {
                    const key = dateKey(day)
                    const dayEvents = events.filter((event) => key >= event.startDate && key <= event.endDate)
                    const today = dateKey(new Date()) === key
                    return (
                      <div className={`hr-calendar-day${day.getMonth() !== calendarMonth.getMonth() ? ' is-outside-month' : ''}${today ? ' is-today' : ''}`} key={key}>
                        <span className="hr-calendar-day-number">{day.getDate()}</span>
                        <div className="hr-calendar-day-events">
                          {dayEvents.slice(0, 3).map((event) => <button className={`hr-calendar-event hr-calendar-event-${event.status.toLowerCase().replaceAll(' ', '-')}`} key={event.id} onClick={() => { setSelectedEvent(event); setActiveSection('Events'); setCalendarOpen(false) }} title={`${event.name} · ${event.status}`} type="button">{event.name}</button>)}
                          {dayEvents.length > 3 && <span className="hr-calendar-more">+{dayEvents.length - 3} more</span>}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </section>
            </div>
          )}
          {editingEmployee && (
            <div className="hr-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditingEmployee(null) }} role="presentation">
              <section aria-labelledby="hr-edit-employee-title" aria-modal="true" className="hr-create-modal" role="dialog">
                <div className="hr-modal-heading"><div><h2 id="hr-edit-employee-title">Edit Employee Profile</h2><p>Update employee details.</p></div><button aria-label="Close dialog" onClick={() => setEditingEmployee(null)} type="button"><Icon name="close" size={17} /></button></div>
                <form onSubmit={saveEmployee}>
                  <label className="hr-form-field">Employee Name<input defaultValue={editingEmployee.name} name="name" required /></label>
                  <label className="hr-form-field">Branch Name<input defaultValue={editingEmployee.branch} name="branch" required /></label>
                  <label className="hr-form-field">Department<input defaultValue={editingEmployee.department} name="department" required /></label>
                  <div className="hr-modal-actions"><button className="hr-create-button" type="submit">Save Changes</button></div>
                </form>
              </section>
            </div>
          )}
        </div>
      )}
      {notice && <div className="hr-event-toast" role="status">{notice}<button aria-label="Dismiss notification" onClick={() => setNotice('')} type="button"><Icon name="close" size={14} /></button></div>}
    </div>
  )
}

export default HRDashboard
