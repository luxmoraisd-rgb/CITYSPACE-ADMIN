import { useEffect, useState } from 'react'
import { useNavigate, useOutletContext } from '../UserManagementRouterContext.js'
import './userlist.css'

function UserAvatar({ name }) {
  const initials = String(name || 'U')
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return <span className="user-avatar" aria-hidden="true">{initials || 'U'}</span>
}

function UserRow({ user, onSelect }) {
  return (
    <tr className="user-row" onClick={() => onSelect(user)} style={{ cursor: 'pointer' }}>
      <td className="user-name-cell">
        <UserAvatar name={user.name} />
        <span>{user.name}</span>
      </td>
      <td className="user-email">{user.email}</td>
      <td>{user.mobile}</td>
      <td>
        <span className={`user-status user-status--${user.status.toLowerCase()}`}>
          {user.status}
        </span>
      </td>
      <td>{user.joined}</td>
      <td className="user-action-cell">
        <button
          className="view-user-button"
          onClick={(event) => {
            event.stopPropagation()
            onSelect(user)
          }}
          type="button"
        >
          <svg aria-hidden="true" viewBox="0 0 20 20">
            <path d="M2 10s2.9-5 8-5 8 5 8 5-2.9 5-8 5-8-5-8-5Z" />
            <circle cx="10" cy="10" r="2.2" />
          </svg>
          View Details
        </button>
      </td>
    </tr>
  )
}

function UserTable({ users: visibleUsers, loadingUsers, onSelect }) {
  return (
    <div className="user-table-scroll">
      <table className="user-table">
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Email</th>
            <th scope="col">Mobile Number</th>
            <th scope="col">Status</th>
            <th scope="col">Joined on</th>
            <th scope="col">Action</th>
          </tr>
        </thead>
        <tbody>
          {!loadingUsers &&
            visibleUsers.map((user) => (
              <UserRow key={user.id} user={user} onSelect={onSelect} />
            ))}
        </tbody>
      </table>
      {loadingUsers && (
        <p className="empty-users">Loading users...</p>
      )}
      {!loadingUsers && visibleUsers.length === 0 && (
        <p className="empty-users">No users found.</p>
      )}
    </div>
  )
}

function UserList() {
  const navigate = useNavigate()
  const { data, userSummary, loadingUsers, usersError } = useOutletContext()
  const users = data.users
  const pageSize = 10
  const [page, setPage] = useState(1)

  const userCounts = {
    total: userSummary?.totalUsers ?? users.length,
    active: userSummary?.activeMembers ?? users.filter((user) => user.status === 'Active').length,
    inactive: userSummary?.inactiveMembers ?? users.filter((user) => user.status !== 'Active').length,
  }

  const pageCount = Math.max(1, Math.ceil(users.length / pageSize))

  useEffect(() => {
    if (page > pageCount) {
      setPage(pageCount)
    }
  }, [page, pageCount])

  const pagedUsers = users.slice((page - 1) * pageSize, page * pageSize)

  return (
    <main className="user-list-page">
      {usersError && (
        <p className="details-message" role="alert">{usersError}</p>
      )}
      <section className="user-summary-cards" aria-label="User summary">
        <article className="user-summary-card user-summary-card--total">
          <span className="user-summary-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <circle cx="9" cy="8" r="3" />
              <path d="M3.5 20v-1.5a5.5 5.5 0 0 1 11 0V20z" />
              <path d="M16 5.5a3 3 0 0 1 0 5.8M17 14a4.5 4.5 0 0 1 3.5 4.4V20h-3" />
            </svg>
          </span>
          <span className="user-summary-copy">
            <span className="user-summary-label">Total Users</span>
            <strong>{userCounts.total}</strong>
          </span>
        </article>
        <article className="user-summary-card user-summary-card--active">
          <span className="user-summary-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="9" />
              <path d="m8 12 2.5 2.5L16 9" />
            </svg>
          </span>
          <span className="user-summary-copy">
            <span className="user-summary-label">Active Users</span>
            <strong>{userCounts.active}</strong>
          </span>
        </article>
        <article className="user-summary-card user-summary-card--inactive">
          <span className="user-summary-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="9" />
              <path d="M8 12h8" />
            </svg>
          </span>
          <span className="user-summary-copy">
            <span className="user-summary-label">Inactive Users</span>
            <strong>{userCounts.inactive}</strong>
          </span>
        </article>
      </section>
      <UserTable
        users={pagedUsers}
        loadingUsers={loadingUsers}
        onSelect={(user) => navigate(`/users/details/${encodeURIComponent(user.id)}`)}
      />
      {users.length > 0 && (
        <nav className="user-pagination" aria-label="User list pagination">
          <span className="pagination-range">
            Showing {(page - 1) * pageSize + 1} - {Math.min(page * pageSize, users.length)} of {users.length} users
          </span>
          <div className="pagination-controls">
            <button
              aria-label="Previous page"
              disabled={page <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              type="button"
            >
              Previous
            </button>
            <span>Page {page} of {pageCount}</span>
            <button
              aria-label="Next page"
              disabled={page >= pageCount}
              onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
              type="button"
            >
              Next
            </button>
          </div>
        </nav>
      )}
    </main>
  )
}

export default UserList
