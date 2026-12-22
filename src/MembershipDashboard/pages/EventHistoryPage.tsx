import { useState } from 'react'
import Icon from '../Icon'
import { formatEventDate, historyEvents } from '../dashboardData'

function EventHistoryPage() {
  const [selectedHistoryId, setSelectedHistoryId] = useState('')
  const selectedHistoryEvent = historyEvents.find((event) => event.id === selectedHistoryId)

  return (
    <main className="event-history-page">
      <div className="history-page-heading">
        <h1>Event History</h1>
        <label className="history-event-select">
          <span className="sr-only">Select an event</span>
          <select aria-label="Select event" onChange={(event) => setSelectedHistoryId(event.target.value)} value={selectedHistoryId}>
            <option value="">Select Event</option>
            {historyEvents.map((event) => <option key={event.id} value={event.id}>{event.name}</option>)}
          </select>
        </label>
      </div>
      {selectedHistoryEvent && (
        <div className="history-content">
          <section className="history-detail-card">
            <h2>Event Details</h2>
            <h3>{selectedHistoryEvent.name}</h3>
            <p><Icon name="calendar" size={14} />{formatEventDate(selectedHistoryEvent.date)}</p>
            <p><Icon name="pin" size={14} />{selectedHistoryEvent.location}</p>
            <p>Attendees: {selectedHistoryEvent.attendees}</p>
            <p>Description: {selectedHistoryEvent.description || 'No description provided.'}</p>
          </section>
          <section className="history-timeline">
            <h2>Event Timeline</h2>
            <ol>
              {selectedHistoryEvent.timeline.map((item) => (
                <li key={`${item.title}-${item.date}`}>
                  <span className="timeline-dot" />
                  <div><strong>{item.title}</strong><time>{item.date}</time></div>
                </li>
              ))}
            </ol>
          </section>
        </div>
      )}
      <footer className="history-footer">© All Rights Reserved Nabunturan Integrated Cooperative 2026.</footer>
    </main>
  )
}

export default EventHistoryPage
