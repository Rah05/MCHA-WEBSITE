
import Home from './pages/Home'
import Registration from './pages/Registration'
import Login from './pages/Login'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import OrderHistory from './pages/OrderHistory'
import OrderDetail from './pages/OrderDetail'
import Wholesale from './pages/Wholesale'
import WholesaleInquiry from './pages/WholesaleInquiry'
import Schedule from './pages/Schedule'
import Events from './pages/Events'
import AdminWholesale from './pages/AdminWholesale'
import Rewards from './pages/Rewards'
import Profile from './pages/Profile'
import AdminProducts from './pages/AdminProducts'
import AdminDashboard from './pages/AdminDashboard'
import AdminPopups from './pages/AdminPopups'
import AdminOrders from './pages/AdminOrders'
import EventRequests from './pages/EventRequests'
import EventBooking from './pages/EventBooking'
import WhereAreWeToday from './components/WhereAreWeToday'
import Shop from './pages/ShopPage'
import TeaInfo from './pages/TeaInfo'
import About from './pages/About'
import ProductDetail from './pages/ProductDetail'
import EmployeeSchedules from './schedules/EmployeeSchedules'
import MySchedule from './schedules/MySchedule'
import { getSessionToken } from './api/auth'

import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import PaymentPage from './pages/PaymentPage'

function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'

  // Identify pages that need a signed-in admin or staff member.
  const isAdminPage =
    path === '/admin' ||
    path === '/admin/popups' ||
    path === '/admin/products' ||
    path === '/admin/orders' ||
    path === '/admin/events' ||
    path === '/admin/wholesale' ||
    path === '/admin/schedules'
  const isStaffPage = path === '/staff/schedule'

  // Protect admin and staff pages.
  if (isAdminPage || isStaffPage) {
    const token = getSessionToken()
    const user = JSON.parse(localStorage.getItem('user') || 'null')

    // Redirect signed-out users to login.
    if (!token) {
      window.location.replace('/login')
      return null
    }

    // Employee Schedules is admin only. Everything else here is for admins and staff.
    const allowed = path === '/admin/schedules' ? ['admin'] : ['admin', 'staff']
    if (!user || !allowed.includes(user.role)) {
      window.location.replace('/')
      return null
    }
  }

  if (path === '/register') return <Registration />
  if (path === '/login') return <Login />
  if (path === '/forgot-password') return <ForgotPassword />
  if (path === '/reset-password') return <ResetPassword />

  if (path === '/orders') return <OrderHistory />
  if (path.startsWith('/orders/')) return <OrderDetail />

  if (path === '/admin') return <AdminDashboard />
  if (path === '/admin/popups') return <AdminPopups />
  if (path === '/admin/products') return <AdminProducts />
  if (path === '/admin/orders') return <AdminOrders />
  if (path === '/admin/events') return <EventRequests />
  if (path === '/admin/wholesale') return <AdminWholesale />
  if (path === '/admin/schedules') return <EmployeeSchedules />
  if (path === '/staff/schedule') return <MySchedule />

  if (path === '/events/book') return <EventBooking />

  if (path === '/schedule') return <Schedule />
  if (path === '/events') return <Events />

  if (path === '/preview/location-banner') return <WhereAreWeToday />

  if (path === '/shop' || path === '/preview/shop') return <Shop />

  if (path.startsWith('/products/')) return <ProductDetail />

  if (path === '/tea-info') return <TeaInfo />
  if (path === '/about') return <About />

  if (path === '/wholesale') return <Wholesale />
  if (path === '/wholesale/inquiry') return <WholesaleInquiry />

  // Customer account pages.
  if (path === '/rewards') return <Rewards />
  if (path === '/profile') return <Profile />

  // Shopping cart and checkout routes.
  if (path === '/cart') return <CartPage />
  if (path === '/checkout') return <CheckoutPage />
  if (path === '/payment') return <PaymentPage />

  return <Home />
}

export default App
