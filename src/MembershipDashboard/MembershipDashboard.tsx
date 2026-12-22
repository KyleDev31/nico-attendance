import { useState } from 'react'
import Icon from './Icon'
import { initialEvents, type MembershipEvent } from './dashboardData'
import EventsPage from './pages/EventsPage'
import EventHistoryPage from './pages/EventHistoryPage'
import MembersPage from './pages/MembersPage'
import ReportsPage from './pages/ReportsPage'
import './MembershipDashboard.css'

type WorkspaceTab = 'Events' | 'Reports' | 'Members' | 'Event History'
type WorkspaceIcon = 'calendar' | 'check' | 'users' | 'history'

const workspaceItems: { label: WorkspaceTab; icon: WorkspaceIcon }[] = [
  { label: 'Events', icon: 'calendar' },
  { label: 'Reports', icon: 'check' },
  { label: 'Members', icon: 'users' },
  { label: 'Event History', icon: 'history' },
]

function MembershipDashboard() {
  const [events, setEvents] = useState(initialEvents)
  const [activeNav, setActiveNav] = useState<WorkspaceTab>('Events')
  const [showNotifications, setShowNotifications] = useState(false)
  const [viewingEvent, setViewingEvent] = useState<MembershipEvent | null>(null)
  const [notice, setNotice] = useState('')

  const reopenCount = events.filter((event) => event.status === 'Reopen requested').length

  return (
    <div className="membership-app">
      <aside className="dashboard-sidebar">
        <a className="brand" href="#" aria-label="NICO attendance system home" onClick={(event) => event.preventDefault()}>
          <span className="brand-mark">N</span>
          <span className="brand-copy"><strong>NICO</strong><small>Attendance system</small></span>
        </a>

        <nav className="sidebar-nav" aria-label="Workspace navigation">
          <p className="nav-heading">Workspace</p>
          {workspaceItems.map((item) => (
            <button
              className={`nav-item${activeNav === item.label ? ' is-active' : ''}`}
              key={item.label}
              onClick={() => {
                setActiveNav(item.label)
                setViewingEvent(null)
                setShowNotifications(false)
              }}
              type="button"
            >
              <Icon name={item.icon} size={16} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button className="nav-item settings-link" onClick={() => setNotice('Workspace settings are available to coordinators.')} type="button">
            <Icon name="settings" size={16} /><span>Workspace settings</span>
          </button>
          <button className="profile-card" onClick={() => setNotice('Signed in as Alex Lee, Event coordinator.')} type="button">
            <span className="avatar">AL</span>
            <span className="profile-copy"><strong>Alex Lee</strong><small>Event coordinator</small></span>
            <Icon name="chevron" size={16} />
          </button>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="topbar">
          <div className="topbar-title">
            {viewingEvent && activeNav === 'Events' ? (
              <div className="details-breadcrumb">
                <button onClick={() => setViewingEvent(null)} type="button">Events</button>
                <span aria-hidden="true">›</span>
                <strong>{viewingEvent.name}</strong>
              </div>
            ) : (
              <span>Membership / Workspace / {activeNav}</span>
            )}
          </div>
          <div className="topbar-actions">
            <div className="notification-wrap">
              <button
                className="icon-button notification-button"
                aria-label="Notifications"
                aria-expanded={showNotifications}
                onClick={() => setShowNotifications((shown) => !shown)}
                type="button"
              >
                <Icon name="bell" size={18} /><span className="notification-dot" />
              </button>
              {showNotifications && (
                <div className="notification-popover">
                  <strong>Notifications</strong>
                  <p>{reopenCount ? `${reopenCount} event reopen request needs review.` : 'You’re all caught up.'}</p>
                </div>
              )}
            </div>
          </div>
        </header>

        {activeNav === 'Events' && (
          <EventsPage
            events={events}
            onNotice={setNotice}
            setEvents={setEvents}
            setViewingEvent={setViewingEvent}
            viewingEvent={viewingEvent}
          />
        )}
        {activeNav === 'Reports' && <ReportsPage />}
        {activeNav === 'Members' && <MembersPage />}
        {activeNav === 'Event History' && <EventHistoryPage />}
      </div>

      {notice && <div className="dashboard-toast" role="status">{notice}<button aria-label="Dismiss notification" onClick={() => setNotice('')} type="button"><Icon name="close" size={14} /></button></div>}
    </div>
  )
}

export default MembershipDashboard
