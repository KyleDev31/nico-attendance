import { useMemo, useState } from 'react'
import Icon from '../Icon'
import { formatEventDate, historyEvents, sampleAttendees } from '../dashboardData'
import './ReportsPage.css'

function escapeCsv(value: string) {
  return `"${value.replaceAll('"', '""')}"`
}

function ReportsPage() {
  const [selectedEventId, setSelectedEventId] = useState(historyEvents[0]?.id ?? '')
  const [branchFilter, setBranchFilter] = useState('All Branches')
  const selectedEvent = historyEvents.find((event) => event.id === selectedEventId)
  const branches = useMemo(() => [...new Set(sampleAttendees.map((attendee) => attendee.branch))], [])
  const visibleAttendees = sampleAttendees.filter((attendee) => (
    branchFilter === 'All Branches' || attendee.branch === branchFilter
  ))

  function downloadReport() {
    if (!selectedEvent) return

    const rows = [
      ['Event', selectedEvent.name],
      ['Date', formatEventDate(selectedEvent.date)],
      ['Location', selectedEvent.location],
      [],
      ['Member ID', 'Member Name', 'Branch Name'],
      ...visibleAttendees.map((attendee) => [attendee.memberId, attendee.name, attendee.branch]),
    ]
    const csv = rows.map((row) => row.map(escapeCsv).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `${selectedEvent.name.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase()}-report.csv`
    document.body.append(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 0)
  }

  return (
    <main className="reports-page">
      <h1>Report</h1>
      <div className="reports-toolbar">
        <label className="report-event-select">
          <span>Select Event</span>
          <select aria-label="Select event for report" onChange={(event) => setSelectedEventId(event.target.value)} value={selectedEventId}>
            <option value="">Select Event</option>
            {historyEvents.map((event) => <option key={event.id} value={event.id}>{event.name}</option>)}
          </select>
        </label>
        <button className="primary-button report-download-button" disabled={!selectedEvent} onClick={downloadReport} type="button">
          <Icon name="download" size={16} />
          <span>Download report</span>
        </button>
      </div>

      {selectedEvent ? (
        <>
          <section className="report-event-card">
            <h2>Event Details</h2>
            <div className="report-event-fields">
              <div className="report-field"><span>Event Name</span><strong>{selectedEvent.name}</strong></div>
              <div className="report-field"><span>Date</span><strong>{formatEventDate(selectedEvent.date)}</strong></div>
              <div className="report-field"><span>Description</span><strong>{selectedEvent.description || 'No description provided.'}</strong></div>
              <div className="report-field"><span>Location</span><strong>{selectedEvent.location}</strong></div>
            </div>
          </section>

          <section className="report-attendees-panel">
            <div className="report-attendees-heading">
              <div>
                <h2>Event Attendees</h2>
                <p>{selectedEvent.name}</p>
              </div>
              <label className="branch-filter">
                <span className="sr-only">Filter attendees by branch</span>
                <select aria-label="Filter attendees by branch" onChange={(event) => setBranchFilter(event.target.value)} value={branchFilter}>
                  <option>All Branches</option>
                  {branches.map((branch) => <option key={branch}>{branch}</option>)}
                </select>
              </label>
            </div>
            <div className="report-table-wrap">
              <table className="report-table">
                <thead><tr><th>Member ID</th><th>Member Name</th><th>Branch Name</th></tr></thead>
                <tbody>
                  {visibleAttendees.map((attendee) => (
                    <tr key={`${attendee.memberId}-${attendee.branch}`}>
                      <td>{attendee.memberId}</td><td>{attendee.name}</td><td>{attendee.branch}</td>
                    </tr>
                  ))}
                  {visibleAttendees.length === 0 && <tr><td className="empty-state" colSpan={3}>No attendees for this branch.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : (
        <section className="report-empty-state">
          <strong>Select an event to view its report.</strong>
          <p>Event details and attendance will appear here.</p>
        </section>
      )}
      <footer className="reports-footer">© All Rights Reserved Nabunturan Integrated Cooperative 2026.</footer>
    </main>
  )
}

export default ReportsPage
