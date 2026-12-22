import Icon from '../Icon'

function MembersPage() {
  return (
    <main className="members-page">
      <h1>Members</h1>
      <section className="members-panel" aria-label="NICO members">
        <div className="members-panel-heading">
          <h2>NICO Members</h2>
          <label className="member-search-field">
            <Icon name="search" size={16} />
            <input aria-label="Find member" placeholder="Find Member" type="search" />
          </label>
        </div>
        <div className="members-table-wrap">
          <table className="members-table">
            <thead>
              <tr><th>Client ID</th><th>Member Name</th><th>Branch Name</th><th>Status</th></tr>
            </thead>
            <tbody />
          </table>
        </div>
      </section>
      <footer className="members-footer">© All Rights Reserved Nabunturan Integrated Cooperative 2026.</footer>
    </main>
  )
}

export default MembersPage
