import { useCallback, useEffect, useState } from 'react'
import {
  useLocation as useAppLocation,
  useNavigate as useAppNavigate,
} from 'react-router-dom'
import {
  deleteUserAccount,
  getAllUsers,
  updateUserStatus,
} from '../../Api/userManagementApi.js'
import BookingHistory from './bookinghistory/BookingHistory.jsx'
import PaymentHistory from './paymenthistory/PaymentHistory.jsx'
import UserDetails from './userdetails/UserDetails.jsx'
import UserList from './userlist/userlist.jsx'
import { Outlet, UserManagementRouterProvider } from './UserManagementRouter.jsx'
import './usermanagement.css'

export const formatDisplayDate = (value) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export const normalizeUserStatus = (rawStatus) => {
  const upper = String(rawStatus || '').trim().toUpperCase()
  if (upper === 'ACTIVE') return 'Active'
  if (upper === 'BLOCKED') return 'Blocked'
  if (upper === 'INACTIVE') return 'Inactive'
  return rawStatus || 'Inactive'
}

export const mapAdminUser = (user) => ({
  id: user.userId,
  name: user.userName || user.email || user.userId || 'User',
  email: user.email || '-',
  mobile: user.phoneno != null && user.phoneno !== 0 ? String(user.phoneno) : '-',
  location: user.userLocation || '-',
  status: normalizeUserStatus(user.status),
  rawStatus: user.status || '',
  joined: formatDisplayDate(user.createdAt),
  createdAt: user.createdAt || null,
  totalBookings: user.totalBookings ?? 0,
  totalPayments: user.totalPayments ?? 0,
})

function UserManagementLayout({ basePath = '/users' }) {
  const location = useAppLocation()
  const appNavigate = useAppNavigate()
  const pathname = basePath === '/users'
    ? location.pathname
    : `/users${location.pathname.slice(basePath.length)}`

  const [users, setUsers] = useState([])
  const [userSummary, setUserSummary] = useState({
    totalUsers: 0,
    activeMembers: 0,
    inactiveMembers: 0,
  })
  const [loadingUsers, setLoadingUsers] = useState(true)
  const [usersError, setUsersError] = useState('')

  const refreshUsers = useCallback(async (params = {}) => {
    try {
      setLoadingUsers(true)
      setUsersError('')
      const response = await getAllUsers(params)
      const payload = response.data || {}
      const list = Array.isArray(payload.users)
        ? payload.users
        : Array.isArray(payload)
          ? payload
          : []
      const mapped = list.map(mapAdminUser)
      setUsers(mapped)
      setUserSummary({
        totalUsers: payload.totalUsers ?? mapped.length,
        activeMembers:
          payload.activeMembers ??
          mapped.filter((item) => item.status === 'Active').length,
        inactiveMembers:
          payload.inactiveMembers ??
          mapped.filter((item) => item.status !== 'Active').length,
      })
    } catch (error) {
      console.error('Failed to load users:', error)
      setUsersError(
        error.response?.data?.message ||
          error.message ||
          'Failed to load users from server.'
      )
    } finally {
      setLoadingUsers(false)
    }
  }, [])

  useEffect(() => {
    refreshUsers()
  }, [refreshUsers])

  const navigate = (to, { replace = false } = {}) => {
    const internalPath = to.replace(/^\/users(?=\/|$)/, '')
    appNavigate(`${basePath}${internalPath}`, { replace })
  }

  const updateUser = async (userId, action) => {
    const normalizedAction = String(action || '').toUpperCase() === 'UNBLOCK'
      ? 'UNBLOCK'
      : 'BLOCK'
    await updateUserStatus(userId, normalizedAction)
    await refreshUsers()
  }

  const deleteUser = async (userId) => {
    await deleteUserAccount(userId)
    await refreshUsers()
  }

  const detailMatch = pathname.match(/^\/users\/details\/([^/]+)(?:\/(block|bookings|payments))?\/?$/)
  const params = detailMatch ? { userId: decodeURIComponent(detailMatch[1]) } : {}

  const screen = pathname === '/users' || pathname === '/users/'
    ? <UserList />
    : detailMatch?.[2] === 'bookings'
      ? <BookingHistory />
      : detailMatch?.[2] === 'payments'
        ? <PaymentHistory />
        : detailMatch
          ? <UserDetails />
          : <UserList />

  const data = { users }

  return (
    <UserManagementRouterProvider
      value={{ pathname, navigate, params, outletContext: null }}
    >
      <div className="user-management-area">
        <div className="admin-shell">
          <div className="admin-main">
            <div className="admin-page-content">
              <Outlet
                context={{
                  data,
                  userSummary,
                  loadingUsers,
                  usersError,
                  refreshUsers,
                  updateUser,
                  deleteUser,
                }}
              >
                {screen}
              </Outlet>
            </div>
          </div>
        </div>
      </div>
    </UserManagementRouterProvider>
  )
}

export default UserManagementLayout
