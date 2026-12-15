import { useState } from 'react'
import {
  useLocation as useAppLocation,
  useNavigate as useAppNavigate,
} from 'react-router-dom'
import Navbar from '../NavBar/Navbar/navbar.jsx'
import initialData from './data.json'
import BookingHistory from './bookinghistory/BookingHistory.jsx'
import PaymentHistory from './paymenthistory/PaymentHistory.jsx'
import UserDetails from './userdetails/UserDetails.jsx'
import UserList from './userlist/userlist.jsx'
import { Outlet, UserManagementRouterProvider } from './UserManagementRouter.jsx'
import './usermanagement.css'

const navigationCategories = [
  'User List',
  'User Details',
  'Block / Unblock User',
  'Booking History',
  'Payment History',
]

function UserManagementLayout({
  basePath = '/users',
  email = '',
  onLogout,
}) {
  const location = useAppLocation()
  const appNavigate = useAppNavigate()
  const pathname = basePath === '/users'
    ? location.pathname
    : `/users${location.pathname.slice(basePath.length)}`
  const [data, setData] = useState(() => structuredClone(initialData))
  const [searchValue, setSearchValue] = useState('')

  const navigate = (to, { replace = false } = {}) => {
    const internalPath = to.replace(/^\/users(?=\/|$)/, '')
    appNavigate(`${basePath}${internalPath}`, { replace })
  }

  const updateUser = async (userId, changes) => {
    setData((current) => ({
      ...current,
      users: current.users.map((user) => user.id === userId
        ? { ...user, ...changes }
        : user),
    }))
  }

  const deleteUser = async (userId) => {
    setData((current) => ({
      ...current,
      users: current.users.filter((user) => user.id !== userId),
    }))
  }

  const addActivity = async (activity) => {
    setData((current) => ({
      ...current,
      activities: [{
        ...activity,
        id: `ACT-${Date.now()}`,
        timestamp: new Date().toISOString(),
      }, ...current.activities],
    }))
  }

  const detailMatch = pathname.match(/^\/users\/details\/([^/]+)(?:\/(block|bookings|payments))?\/?$/)
  const params = detailMatch ? { userId: decodeURIComponent(detailMatch[1]) } : {}
  const activeCategory = pathname === '/users' || pathname === '/users/'
    ? 'User List'
    : detailMatch?.[2] === 'block'
      ? 'Block / Unblock User'
      : detailMatch?.[2] === 'bookings'
        ? 'Booking History'
        : detailMatch?.[2] === 'payments'
          ? 'Payment History'
          : 'User Details'
  const selectedUserId = detailMatch?.[1] || data.users[0]?.id
  const userPath = selectedUserId
    ? `/users/details/${encodeURIComponent(selectedUserId)}`
    : '/users'
  const categoryPaths = {
    'User List': '/users',
    'User Details': userPath,
    'Block / Unblock User': `${userPath}/block`,
    'Booking History': `${userPath}/bookings`,
    'Payment History': `${userPath}/payments`,
  }
  const handleSelectCategory = (category) => {
    navigate(categoryPaths[category] || '/users')
  }
  const screen = pathname === '/users'
    ? <UserList />
    : detailMatch?.[2] === 'bookings'
      ? <BookingHistory />
      : detailMatch?.[2] === 'payments'
        ? <PaymentHistory />
        : detailMatch
          ? <UserDetails />
          : <UserList />
  const navigateFromRouter = (to, options) => navigate(to, options)

  return (
    <UserManagementRouterProvider
      value={{ pathname, navigate: navigateFromRouter, params, outletContext: null }}
    >
      <div className="user-management-area">
        <Navbar
          email={email}
          location="Tamil Nadu"
          categories={navigationCategories}
          activeCategory={activeCategory}
          searchValue={searchValue}
          suggestions={navigationCategories}
          onSearchChange={setSearchValue}
          onSelectCategory={handleSelectCategory}
          onLogout={onLogout}
        />
        <div className="admin-shell">
          <div className="admin-main">
            <div className="admin-page-content">
              <Outlet context={{ data, updateUser, deleteUser, addActivity }}>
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
