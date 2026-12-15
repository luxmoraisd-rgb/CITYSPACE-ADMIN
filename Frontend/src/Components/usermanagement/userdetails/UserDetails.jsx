import { useEffect, useState } from 'react'
import {
  getUserBookingSummary,
  getUserDetails,
  getUserPayments,
} from '../../../Api/userManagementApi.js'
import { mapAdminUser } from '../UserManagementLayout.jsx'
import { Navigate } from '../UserManagementRouter.jsx'
import { useNavigate, useOutletContext, useParams } from '../UserManagementRouterContext.js'
import './userdetails.css'

function ProfileSummary({ user, onStatusChange, onDelete, busy }) {
  const initials = String(user.name || 'U')
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
  const isBlocked = user.status !== 'Active'

  return (
    <>
      <section className="details-profile">
        <div className="details-person">
          <div className="details-avatar" aria-hidden="true">{initials || 'U'}</div>
          <div className="details-identity">
            <div className="details-name-row">
              <h2>{user.name}</h2>
              <span className="role-badge">Customer</span>
              <span className={`details-status details-status--${user.status.toLowerCase()}`}>{user.status}</span>
            </div>
            <div className="details-contact">
              <p>{user.email}</p>
              <span aria-hidden="true">·</span>
              <p>{user.mobile}</p>
            </div>
          </div>
        </div>
        <div className="details-actions">
          <button
            className={`pill-button ${isBlocked ? 'pill-button--green' : 'pill-button--red'}`}
            disabled={busy}
            onClick={onStatusChange}
            type="button"
          >
            {isBlocked ? 'Unblock User' : 'Block User'}
          </button>
          <button
            className="pill-button pill-button--pink"
            disabled={busy}
            onClick={onDelete}
            type="button"
          >
            Delete User
          </button>
        </div>
      </section>
      <section className="details-meta" aria-label="User account overview">
        <div className="meta-card">
          <span className="meta-icon" aria-hidden="true">▦</span>
          <span><b>Registration Date</b><small>{user.joined}</small></span>
        </div>
        <div className="meta-card">
          <span className="meta-icon" aria-hidden="true">⌖</span>
          <span><b>Location</b><small>{user.location}</small></span>
        </div>
      </section>
    </>
  )
}

function InfoRows({ user }) {
  const userInfo = [
    ['User ID', user.id],
    ['Full Name', user.name],
    ['Email Address', user.email],
    ['Phone Number', user.mobile],
    ['Role', 'Customer'],
    ['Account Status', user.status],
    ['Register Date', user.joined],
    ['Location', user.location],
  ]

  return (
    <section className="personal-info">
      <h2>Personal Information</h2>
      <dl>
        {userInfo.map(([label, value]) => (
          <div className="info-row" key={label}>
            <dt>{label}</dt>
            <dd className={label === 'Account Status' ? `info-status info-status--${user.status.toLowerCase()}` : ''}>
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function UserDetails() {
  const { userId } = useParams()
  const navigate = useNavigate()
  const { data, loadingUsers, updateUser, deleteUser } = useOutletContext()
  const cachedUser = data.users.find((item) => item.id === userId)

  const [fetchedUser, setFetchedUser] = useState(null)
  const [loadingDetail, setLoadingDetail] = useState(true)
  const [bookingStats, setBookingStats] = useState({ total: 0, completed: 0 })
  const [paymentStats, setPaymentStats] = useState({ successful: 0, total: 0 })
  const [message, setMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true
    const loadUserOverview = async () => {
      try {
        setLoadingDetail(true)
        const [detailRes, bookingRes, paymentRes] = await Promise.allSettled([
          getUserDetails(userId),
          getUserBookingSummary(userId),
          getUserPayments(userId),
        ])
        if (!active) return

        if (detailRes.status === 'fulfilled' && detailRes.value?.data) {
          const mapped = mapAdminUser(detailRes.value.data)
          setFetchedUser(mapped)
          setBookingStats((prev) => ({ ...prev, total: mapped.totalBookings ?? prev.total }))
          setPaymentStats((prev) => ({ ...prev, successful: mapped.totalPayments ?? prev.successful }))
        }

        if (bookingRes.status === 'fulfilled' && bookingRes.value?.data) {
          const summary = bookingRes.value.data.summary || {}
          const list = Array.isArray(bookingRes.value.data.bookings)
            ? bookingRes.value.data.bookings
            : []
          setBookingStats({
            total: summary.totalBookings ?? list.length,
            completed: summary.completedBookings ?? 0,
          })
        }

        if (paymentRes.status === 'fulfilled' && paymentRes.value?.data) {
          const pay = paymentRes.value.data
          setPaymentStats({
            successful: pay.successfulPayments ?? 0,
            total: pay.totalTransactions ?? (Array.isArray(pay.payments) ? pay.payments.length : 0),
          })
        }
      } finally {
        if (active) setLoadingDetail(false)
      }
    }

    loadUserOverview()
    return () => {
      active = false
    }
  }, [userId])

  const user = cachedUser || fetchedUser

  if (!loadingUsers && !loadingDetail && !user) {
    return <Navigate to="/users" replace />
  }

  if (!user) {
    return (
      <main className="details-page">
        <p className="empty-users">Loading user details...</p>
      </main>
    )
  }

  const changeStatus = async () => {
    const blocking = user.status === 'Active'
    const action = blocking ? 'block' : 'unblock'
    if (!window.confirm(`Are you sure you want to ${action} ${user.name}'s account?`)) {
      return
    }

    setBusy(true)
    setErrorMessage('')
    setMessage('')
    try {
      await updateUser(user.id, blocking ? 'BLOCK' : 'UNBLOCK')
      const detailRes = await getUserDetails(user.id)
      if (detailRes?.data) {
        setFetchedUser(mapAdminUser(detailRes.data))
      }
      setMessage(`Account ${action}ed successfully.`)
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          error.response?.data ||
          error.message ||
          'Could not update account status.'
      )
    } finally {
      setBusy(false)
    }
  }

  const handleDeleteUser = async () => {
    if (!window.confirm(`Permanently delete ${user.name}? This action cannot be undone.`)) {
      return
    }

    setBusy(true)
    setErrorMessage('')
    try {
      await deleteUser(user.id)
      navigate('/users')
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          error.response?.data ||
          error.message ||
          'Could not delete user.'
      )
      setBusy(false)
    }
  }

  return (
    <main className="details-page">
      <button
        className="history-back-button"
        onClick={() => navigate('/users')}
        type="button"
      >
        Back to User List
      </button>
      <header className="details-heading">
        <h1 className="page-heading">User Details</h1>
        <p className="page-subtitle">View and manage the details of the selected user</p>
      </header>
      <ProfileSummary
        user={user}
        onStatusChange={changeStatus}
        onDelete={handleDeleteUser}
        busy={busy}
      />
      <nav className="details-history-actions" aria-label="User history">
        <button
          className="pill-button pill-button--purple"
          onClick={() => navigate(`/users/details/${encodeURIComponent(user.id)}/bookings`)}
          type="button"
        >
          Booking History
        </button>
        <button
          className="pill-button pill-button--purple"
          onClick={() => navigate(`/users/details/${encodeURIComponent(user.id)}/payments`)}
          type="button"
        >
          Payment History
        </button>
      </nav>
      {message && <p className="details-message" role="status">{message}</p>}
      {errorMessage && <p className="details-message" role="alert">{errorMessage}</p>}
      <div className="details-tab-content">
        <div className="user-information-content">
          <section className="account-summary" aria-label="User account summary">
            <article className="account-summary-card">
              <span>Bookings</span>
              <strong>{bookingStats.total}</strong>
              <small>{bookingStats.completed} completed</small>
            </article>
            <article className="account-summary-card">
              <span>Successful payments</span>
              <strong>{paymentStats.successful}</strong>
              <small>{paymentStats.total} total transactions</small>
            </article>
          </section>
          <InfoRows user={user} />
        </div>
      </div>
    </main>
  )
}

export default UserDetails
