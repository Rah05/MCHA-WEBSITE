
import { useEffect, useState } from 'react'
import AdminSidebar from '../components/AdminSidebar'
import { getInquiries, updateInquiry } from '../api/wholesale'
import { getAdminBookings, updateBooking } from '../api/eventBookings'
import { longDate } from '../utils/dates'
import {
  getAdminOrders,
  getAdminOrderById,
  updateAdminOrderStatus,
} from '../api/adminOrders'
import './AdminOrders.css'

// Wholesale inquiry statuses (backend) and their labels on this page.
const INQUIRY_LABELS = { new: 'New', contacted: 'In Progress', closed: 'Done' }
const INQUIRY_VALUES = Object.fromEntries(Object.entries(INQUIRY_LABELS).map(([value, label]) => [label, value]))

// Event booking statuses (backend) and their labels. Same as the Event Requests page.
const BOOKING_LABELS = { pending: 'Pending', approved: 'Approved', declined: 'Declined' }
const BOOKING_VALUES = Object.fromEntries(Object.entries(BOOKING_LABELS).map(([value, label]) => [label, value]))

function initials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

// GET /api/wholesale/inquiries row -> the shape this page shows.
function mapInquiry(inquiry) {
  const summary = `${inquiry.businessType} in ${inquiry.location}${
    inquiry.monthlyVolume ? `, about ${inquiry.monthlyVolume}` : ''
  }.${inquiry.wantsPricing ? ' Wants wholesale pricing.' : ''}`
  return {
    id: String(inquiry.id),
    apiId: inquiry.id,
    initials: initials(inquiry.contactName),
    name: `${inquiry.contactName} · ${inquiry.businessName}`,
    email: inquiry.email,
    phone: inquiry.phone,
    website: inquiry.website,
    message: inquiry.message ? `${summary} ${inquiry.message}` : summary,
    date: new Date(inquiry.createdAt).toLocaleString('en-US'),
    status: INQUIRY_LABELS[inquiry.status] || inquiry.status,
    adminNote: inquiry.adminNote || '',
  }
}

// GET /api/admin/event-bookings row -> the shape this page shows.
function mapBooking(booking) {
  return {
    id: String(booking.id),
    apiId: booking.id,
    reference: booking.reference,
    name: `${booking.eventType} · ${booking.contactName}`,
    customer: booking.contactName,
    email: booking.email,
    phone: booking.phone,
    eventType: booking.eventType,
    date: longDate(booking.eventDate),
    location: booking.location || '—',
    guests: booking.guests,
    message: booking.details || '—',
    status: BOOKING_LABELS[booking.status] || booking.status,
    adminNote: booking.adminNote || '',
  }
}

// Backend status values and their display labels
const STATUS_LABELS = {
  pending: 'Pending',
  paid: 'Paid',
  preparing: 'Preparing',
  ready: 'Ready',
  fulfilled: 'Fulfilled',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
}

const STATUS_VALUES = Object.fromEntries(
  Object.entries(STATUS_LABELS).map(([value, label]) => [
    label,
    value,
  ])
)

// Allowed transitions must match the backend.
const STATUS_TRANSITIONS = {
  pending: ['paid', 'cancelled'],
  paid: ['preparing', 'fulfilled', 'cancelled', 'refunded'],
  preparing: ['ready', 'cancelled'],
  ready: ['fulfilled', 'cancelled'],
  fulfilled: ['refunded'],
  cancelled: [],
  refunded: [],
}

function mapOrderStatus(status) {
  return STATUS_LABELS[status] || status
}

// Convert the admin orders list response into the UI format.
function mapAdminOrder(order) {
  return {
    id: String(order.id),
    customer: order.customerName || 'Guest Customer',
    channel:
      order.orderType === 'wholesale' ? 'Wholesale' : 'Retail',
    total: Number(order.total) || 0,
    status: mapOrderStatus(order.status),
    email: order.customerEmail || '—',
    customerId: order.userId ? String(order.userId) : 'Guest',
    pickup: '—',
    date: order.createdAt
      ? new Date(order.createdAt).toLocaleString()
      : '—',
    items: [],
    note: '',
    apiStatus: order.status,
  }
}

// Convert the order detail response into the UI format.
function mapOrderDetails(order) {
  return {
    ...mapAdminOrder(order),
    items: (order.items || []).map((item) => ({
      name: item.name,
      quantity: Number(item.quantity),
      price: Number(item.unitPrice),
    })),
    note: '',
  }
}

function AdminOrders() {
  // Orders from the real backend
  const [orders, setOrders] = useState([])
  const [selectedOrderId, setSelectedOrderId] = useState(null)
  const [selectedOrder, setSelectedOrder] = useState(null)

  const [ordersLoading, setOrdersLoading] = useState(true)
  const [ordersError, setOrdersError] = useState('')
  const [detailLoading, setDetailLoading] = useState(false)
  const [savingStatus, setSavingStatus] = useState(false)

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [channelFilter, setChannelFilter] = useState('All')
  const [activeTab, setActiveTab] = useState('Orders')

  const [newStatus, setNewStatus] = useState('Pending')
  const [customerNote, setCustomerNote] = useState('')

  // Wholesale inquiries (GET /api/wholesale/inquiries)
  const [inquiries, setInquiries] = useState([])
  const [inquiriesError, setInquiriesError] = useState('')
  const [selectedInquiryId, setSelectedInquiryId] = useState(null)
  const [inquiryStatus, setInquiryStatus] = useState('New')
  const [inquiryNote, setInquiryNote] = useState('')
  const [savingInquiry, setSavingInquiry] = useState(false)
  const [inquiryStatusFilter, setInquiryStatusFilter] = useState('All')

  // Event booking requests (GET /api/admin/event-bookings)
  const [bookings, setBookings] = useState([])
  const [bookingsError, setBookingsError] = useState('')
  const [selectedBookingId, setSelectedBookingId] = useState(null)
  const [bookingStatus, setBookingStatus] = useState('Pending')
  const [bookingNote, setBookingNote] = useState('')
  const [savingBooking, setSavingBooking] = useState(false)
  const [bookingStatusFilter, setBookingStatusFilter] = useState('All')

  // Load real orders from the backend.
  async function loadOrders() {
    setOrdersLoading(true)
    setOrdersError('')

    try {
      const data = await getAdminOrders({ limit: 100 })
      const mappedOrders = (data.orders || []).map(mapAdminOrder)

      setOrders(mappedOrders)

      setSelectedOrderId((currentId) => {
        if (
          currentId &&
          mappedOrders.some((order) => order.id === currentId)
        ) {
          return currentId
        }

        return mappedOrders[0]?.id || null
      })
    } catch (error) {
      setOrdersError(error.message || 'Could not load orders.')
    } finally {
      setOrdersLoading(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      loadOrders()
    }, 0)

    return () => clearTimeout(timer)
  }, [])

  // Load inquiries and event bookings once; the tabs filter them in the browser.
  useEffect(() => {
    let active = true

    getInquiries()
      .then((list) => active && setInquiries(list.map(mapInquiry)))
      .catch((error) => active && setInquiriesError(error.message || 'Could not load inquiries.'))

    getAdminBookings()
      .then((list) => active && setBookings(list.map(mapBooking)))
      .catch((error) => active && setBookingsError(error.message || 'Could not load event bookings.'))

    return () => {
      active = false
    }
  }, [])

  // Load the full details whenever the selected order changes.
  useEffect(() => {
    if (!selectedOrderId) {
      setSelectedOrder(null)
      setDetailLoading(false)
      return
    }

    let active = true

    async function loadOrderDetails() {
      setDetailLoading(true)

      try {
        const order = await getAdminOrderById(selectedOrderId)

        if (!active) return

        const mappedOrder = mapOrderDetails(order)

        setSelectedOrder(mappedOrder)
        setNewStatus(mappedOrder.status)
        setCustomerNote('')
      } catch (error) {
        if (!active) return

        setSelectedOrder(null)
        setOrdersError(error.message || 'Could not load order details.')
      } finally {
        if (active) setDetailLoading(false)
      }
    }

    loadOrderDetails()

    return () => {
      active = false
    }
  }, [selectedOrderId])

  // Filter orders.
  const filteredOrders = orders.filter((order) => {
    const searchText = search.toLowerCase()

    const searchMatch =
      order.id.toLowerCase().includes(searchText) ||
      order.customer.toLowerCase().includes(searchText)

    const statusMatch =
      statusFilter === 'All' || order.status === statusFilter

    const channelMatch =
      channelFilter === 'All' || order.channel === channelFilter

    return searchMatch && statusMatch && channelMatch
  })

  // Filter inquiries.
  const filteredInquiries = inquiries.filter((inquiry) => {
    const searchText = search.toLowerCase()

    const searchMatch =
      inquiry.name.toLowerCase().includes(searchText) ||
      inquiry.email.toLowerCase().includes(searchText) ||
      inquiry.message.toLowerCase().includes(searchText)

    const statusMatch =
      inquiryStatusFilter === 'All' ||
      inquiry.status === inquiryStatusFilter

    return searchMatch && statusMatch
  })

  const selectedInquiry =
    filteredInquiries.find(
      (inquiry) => inquiry.id === selectedInquiryId
    ) || filteredInquiries[0] || null

  // Filter bookings.
  const filteredBookings = bookings.filter((booking) => {
    const searchText = search.toLowerCase()

    const searchMatch =
      booking.reference.toLowerCase().includes(searchText) ||
      booking.name.toLowerCase().includes(searchText) ||
      booking.location.toLowerCase().includes(searchText) ||
      booking.customer.toLowerCase().includes(searchText) ||
      booking.email.toLowerCase().includes(searchText) ||
      booking.eventType.toLowerCase().includes(searchText)

    const statusMatch =
      bookingStatusFilter === 'All' ||
      booking.status === bookingStatusFilter

    return searchMatch && statusMatch
  })

  const selectedBooking =
    filteredBookings.find(
      (booking) => booking.id === selectedBookingId
    ) || filteredBookings[0] || null

  // Keep selected inquiry synchronized with its filtered list.
  useEffect(() => {
    if (!filteredInquiries.length) return

    const currentInquiry = filteredInquiries.find(
      (inquiry) => inquiry.id === selectedInquiryId
    )

    if (!currentInquiry) {
      const firstInquiry = filteredInquiries[0]

      setSelectedInquiryId(firstInquiry.id)
      setInquiryStatus(firstInquiry.status)
      setInquiryNote(firstInquiry.adminNote)
    }
  }, [filteredInquiries, selectedInquiryId])

  // Keep selected booking synchronized with its filtered list.
  useEffect(() => {
    if (!filteredBookings.length) return

    const currentBooking = filteredBookings.find(
      (booking) => booking.id === selectedBookingId
    )

    if (!currentBooking) {
      const firstBooking = filteredBookings[0]

      setSelectedBookingId(firstBooking.id)
      setBookingStatus(firstBooking.status)
      setBookingNote(firstBooking.adminNote)
    }
  }, [filteredBookings, selectedBookingId])

  // Select an order.
  function selectOrder(order) {
    // Do nothing if the order is already selected
    if (order.id === selectedOrderId) return
    setSelectedOrderId(order.id)
    setSelectedOrder(null)
    setNewStatus(order.status)
    setCustomerNote('')
  }

  // Save status and status-history note to the backend.
  async function saveStatusAndNote() {
    if (!selectedOrder) return

    const apiStatus = STATUS_VALUES[newStatus]

    if (!apiStatus) {
      alert('Please select a valid order status.')
      return
    }

    if (apiStatus === selectedOrder.status.toLowerCase()) {
      alert('Please select a different status.')
      return
    }

    setSavingStatus(true)

    try {
      await updateAdminOrderStatus(
        selectedOrder.id,
        apiStatus,
        customerNote
      )

      alert('Order status updated successfully.')

      await loadOrders()

      const updatedOrder = await getAdminOrderById(selectedOrder.id)
      setSelectedOrder(mapOrderDetails(updatedOrder))
      setNewStatus(mapOrderStatus(updatedOrder.status))
      setCustomerNote('')
    } catch (error) {
      alert(error.message || 'Could not update order status.')
    } finally {
      setSavingStatus(false)
    }
  }

  // Cancel order through the backend.
  async function cancelOrder() {
    if (!selectedOrder) return

    const currentApiStatus = selectedOrder.status.toLowerCase()
    const allowedStatuses =
      STATUS_TRANSITIONS[currentApiStatus] || []

    if (!allowedStatuses.includes('cancelled')) {
      alert('This order cannot be cancelled from its current status.')
      return
    }

    if (!window.confirm(`Cancel order ${selectedOrder.id}?`)) return

    setSavingStatus(true)

    try {
      await updateAdminOrderStatus(
        selectedOrder.id,
        'cancelled',
        customerNote
      )

      alert('Order cancelled successfully.')

      await loadOrders()

      const updatedOrder = await getAdminOrderById(selectedOrder.id)
      setSelectedOrder(mapOrderDetails(updatedOrder))
      setNewStatus('Cancelled')
      setCustomerNote('')
    } catch (error) {
      alert(error.message || 'Could not cancel order.')
    } finally {
      setSavingStatus(false)
    }
  }

  // Export filtered orders.
  function exportOrders() {
    const header = ['Order', 'Customer', 'Channel', 'Total', 'Status']

    const rows = filteredOrders.map((order) => [
      order.id,
      order.customer,
      order.channel,
      order.total,
      order.status,
    ])

    const csv = [header, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value).replaceAll('"', '""')}"`)
          .join(',')
      )
      .join('\n')

    const blob = new Blob([csv], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'mcha-orders.csv'
    link.click()

    URL.revokeObjectURL(url)
  }

  // Select inquiry.
  function selectInquiry(inquiry) {
    setSelectedInquiryId(inquiry.id)
    setInquiryStatus(inquiry.status)
    setInquiryNote(inquiry.adminNote)
  }

  // Save inquiry status and note to the backend.
  async function saveInquiry() {
    if (!selectedInquiry) return

    setSavingInquiry(true)

    try {
      const saved = mapInquiry(
        await updateInquiry(selectedInquiry.apiId, {
          status: INQUIRY_VALUES[inquiryStatus],
          adminNote: inquiryNote,
        })
      )

      setInquiries((currentInquiries) =>
        currentInquiries.map((inquiry) =>
          inquiry.id === saved.id ? saved : inquiry
        )
      )
      setInquiryStatus(saved.status)
      setInquiryNote(saved.adminNote)
      alert('Inquiry updated.')
    } catch (error) {
      alert(error.message || 'Could not update the inquiry.')
    } finally {
      setSavingInquiry(false)
    }
  }

  // Select booking.
  function selectBooking(booking) {
    setSelectedBookingId(booking.id)
    setBookingStatus(booking.status)
    setBookingNote(booking.adminNote)
  }

  // Save booking status and note to the backend.
  async function saveBooking() {
    if (!selectedBooking) return

    setSavingBooking(true)

    try {
      const saved = mapBooking(
        await updateBooking(selectedBooking.apiId, {
          status: BOOKING_VALUES[bookingStatus],
          adminNote: bookingNote,
        })
      )

      setBookings((currentBookings) =>
        currentBookings.map((booking) =>
          booking.id === saved.id ? saved : booking
        )
      )
      setBookingStatus(saved.status)
      setBookingNote(saved.adminNote)
      alert('Event booking updated.')
    } catch (error) {
      alert(error.message || 'Could not update the event booking.')
    } finally {
      setSavingBooking(false)
    }
  }

  const currentApiStatus = selectedOrder
    ? selectedOrder.status.toLowerCase()
    : ''

  const allowedNextStatuses = STATUS_TRANSITIONS[currentApiStatus] || []

  const canCancel = allowedNextStatuses.includes('cancelled')

  return (
    <div className="admin-orders-layout">
      <AdminSidebar active="/admin/orders" />

      {/* Main content */}
      <main className="admin-orders-main">
        <header className="admin-orders-header">
          <div>
            <p className="admin-orders-eyebrow">MANAGEMENT</p>
            <h1>Orders & Inquiries</h1>

            <p>
              Everything customers have sent in — online orders,
              walk-in purchases, questions and event bookings.
            </p>
          </div>
        </header>

        {/* Search and filters */}
        <div className="admin-orders-toolbar">
          <input
            type="search"
            placeholder={
              activeTab === 'Inquiries'
                ? 'Search by name, business, email or message'
                : activeTab === 'Event bookings'
                  ? 'Search by event, customer, email or reference'
                  : 'Search by name or order #'
            }
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          {activeTab === 'Orders' && (
            <>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Paid">Paid</option>
                <option value="Preparing">Preparing</option>
                <option value="Ready">Ready</option>
                <option value="Fulfilled">Fulfilled</option>
                <option value="Cancelled">Cancelled</option>
                <option value="Refunded">Refunded</option>
              </select>

              <select
                value={channelFilter}
                onChange={(event) => setChannelFilter(event.target.value)}
              >
                <option value="All">All Order Types</option>
                <option value="Retail">Retail</option>
                <option value="Wholesale">Wholesale</option>
              </select>

              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setStatusFilter('All')
                  setChannelFilter('All')
                }}
              >
                Clear Filters
              </button>

              <button type="button" onClick={exportOrders}>
                Export
              </button>
            </>
          )}

          {activeTab === 'Inquiries' && (
            <>
              <select
                value={inquiryStatusFilter}
                onChange={(event) =>
                  setInquiryStatusFilter(event.target.value)
                }
              >
                <option value="All">All Statuses</option>
                <option value="New">New</option>
                <option value="In Progress">In Progress</option>
                <option value="Done">Done</option>
              </select>

              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setInquiryStatusFilter('All')
                }}
              >
                Clear Filters
              </button>
            </>
          )}

          {activeTab === 'Event bookings' && (
            <>
              <select
                value={bookingStatusFilter}
                onChange={(event) =>
                  setBookingStatusFilter(event.target.value)
                }
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Declined">Declined</option>
              </select>

              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setBookingStatusFilter('All')
                }}
              >
                Clear Filters
              </button>
            </>
          )}
        </div>

        {/* Tabs */}
        <div className="admin-orders-tabs">
          {['Orders', 'Inquiries', 'Event bookings'].map((tab) => (
            <button
              key={tab}
              type="button"
              className={activeTab === tab ? 'active' : ''}
              onClick={() => {
                setActiveTab(tab)
                setSearch('')
              }}
            >
              {tab}

              {tab === 'Orders' && <span>{orders.length}</span>}
              {tab === 'Inquiries' && <span>{inquiries.length}</span>}
              {tab === 'Event bookings' && <span>{bookings.length}</span>}
            </button>
          ))}
        </div>

        {/* Orders tab */}
        {activeTab === 'Orders' ? (
          <>
            {ordersError && (
              <div className="admin-orders-error">
                {ordersError}
                <button type="button" onClick={loadOrders}>
                  Try again
                </button>
              </div>
            )}

            <div className="admin-orders-content">
              <section className="admin-orders-list">
                <div className="admin-list-heading">
                  <h2>All orders</h2>
                  <span>
                    Showing {filteredOrders.length} of {orders.length} orders
                  </span>
                </div>

                <div className="admin-orders-table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>ORDER</th>
                        <th>CUSTOMER</th>
                        <th>TYPE</th>
                        <th>TOTAL</th>
                        <th>STATUS</th>
                      </tr>
                    </thead>

                    <tbody>
                      {ordersLoading ? (
                        <tr>
                          <td colSpan="5">Loading orders...</td>
                        </tr>
                      ) : (
                        <>
                          {filteredOrders.map((order) => (
                            <tr
                              key={order.id}
                              className={
                                selectedOrderId === order.id ? 'selected' : ''
                              }
                              onClick={() => selectOrder(order)}
                            >
                              <td>#{order.id}</td>
                              <td>{order.customer}</td>
                              <td>{order.channel}</td>
                              <td>${order.total.toFixed(2)}</td>
                              <td>
                                <span
                                  className={`order-status ${order.status.toLowerCase()}`}
                                >
                                  {order.status}
                                </span>
                              </td>
                            </tr>
                          ))}

                          {filteredOrders.length === 0 && (
                            <tr>
                              <td colSpan="5">No orders found.</td>
                            </tr>
                          )}
                        </>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>

              {detailLoading && (
                <section className="admin-order-detail">
                  <p>Loading order details...</p>
                </section>
              )}

              {!detailLoading && selectedOrder && (
                <section className="admin-order-detail">
                  <div className="admin-order-detail-top">
                    <div>
                      <p>ORDER DETAILS</p>
                      <h2>#{selectedOrder.id}</h2>
                    </div>

                    <span
                      className={`order-status ${selectedOrder.status.toLowerCase()}`}
                    >
                      {selectedOrder.status}
                    </span>
                  </div>

                  <div className="admin-order-customer">
                    <h3>{selectedOrder.customer}</h3>
                    <p>{selectedOrder.customerId}</p>
                    <p>{selectedOrder.email}</p>
                  </div>

                  <div className="admin-order-info">
                    <div>
                      <span>Order Type</span>
                      <strong>{selectedOrder.channel}</strong>
                    </div>

                    <div>
                      <span>Date</span>
                      <strong>{selectedOrder.date}</strong>
                    </div>
                  </div>

                  <h3>Items ordered</h3>

                  {selectedOrder.items.length === 0 ? (
                    <p>Order item details are not available.</p>
                  ) : (
                    selectedOrder.items.map((item, index) => (
                      <div
                        className="admin-order-item"
                        key={`${item.name}-${index}`}
                      >
                        <span>
                          {item.name} × {item.quantity}
                        </span>
                        <strong>
                          ${(item.price * item.quantity).toFixed(2)}
                        </strong>
                      </div>
                    ))
                  )}

                  <div className="admin-order-total">
                    <span>Total</span>
                    <strong>${selectedOrder.total.toFixed(2)}</strong>
                  </div>

                  <button
                    className="admin-order-edit-button"
                    type="button"
                    disabled
                    title="Order editing is not available yet."
                  >
                    Edit Order (Unavailable)
                  </button>

                  <label htmlFor="order-status">Update status</label>

                  <select
                    id="order-status"
                    value={newStatus}
                    onChange={(event) => setNewStatus(event.target.value)}
                    disabled={savingStatus}
                  >
                    <option value={selectedOrder.status}>
                      {selectedOrder.status} (Current)
                    </option>

                    {allowedNextStatuses.map((status) => (
                      <option
                        key={status}
                        value={mapOrderStatus(status)}
                      >
                        {mapOrderStatus(status)}
                      </option>
                    ))}
                  </select>

                  <label htmlFor="customer-note">
                    Status update note
                  </label>

                  <textarea
                    id="customer-note"
                    rows="3"
                    maxLength="1000"
                    value={customerNote}
                    onChange={(event) =>
                      setCustomerNote(event.target.value)
                    }
                    placeholder="Add a note to the order status history..."
                    disabled={savingStatus}
                  />

                  <button
                    className="save-order-button"
                    type="button"
                    onClick={saveStatusAndNote}
                    disabled={
                      savingStatus ||
                      newStatus === selectedOrder.status
                    }
                  >
                    {savingStatus ? 'Saving...' : 'Save Status'}
                  </button>

                  {canCancel && (
                    <button
                      className="cancel-order-button"
                      type="button"
                      onClick={cancelOrder}
                      disabled={savingStatus}
                    >
                      Cancel Order
                    </button>
                  )}
                </section>
              )}

              {!ordersLoading && !selectedOrder && !ordersError && (
                <section className="admin-order-detail">
                  <p>Select an order to view its details.</p>
                </section>
              )}
            </div>

            {/* Recent inquiries and event bookings */}
            <div className="admin-orders-bottom">
              <section className="admin-orders-preview">
                <h2>Recent inquiries</h2>

                <div className="admin-orders-preview-list">
                  {inquiries.map((inquiry) => (
                    <div className="admin-inquiry-item" key={inquiry.id}>
                      <div className="admin-inquiry-avatar">
                        {inquiry.initials}
                      </div>

                      <div className="admin-inquiry-info">
                        <strong>{inquiry.name}</strong>
                        <p>{inquiry.message}</p>
                      </div>

                      <span className="admin-inquiry-time">
                        {inquiry.date}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="admin-orders-preview">
                <h2>Event bookings</h2>

                <div className="admin-booking-list">
                  {bookings.map((booking) => (
                    <div className="admin-booking-item" key={booking.id}>
                      <div className="admin-booking-info">
                        <strong>{booking.name}</strong>
                        <p>
                          {booking.date} · {booking.guests} guests
                        </p>
                      </div>

                      <span
                        className={`admin-booking-status ${booking.status.toLowerCase()}`}
                      >
                        {booking.status}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </>
        ) : activeTab === 'Inquiries' ? (
          <div className="admin-inquiries-content">
            <section className="admin-inquiries-list">
              <div className="admin-list-heading">
                <h2>All inquiries</h2>
                <span>
                  Showing {filteredInquiries.length} of {inquiries.length} inquiries
                </span>
              </div>

              {filteredInquiries.map((inquiry) => (
                <button
                  type="button"
                  className={`admin-inquiry-row ${
                    selectedInquiry?.id === inquiry.id ? 'selected' : ''
                  }`}
                  key={inquiry.id}
                  onClick={() => selectInquiry(inquiry)}
                >
                  <div className="admin-inquiry-avatar">
                    {inquiry.initials}
                  </div>

                  <div className="admin-inquiry-row-info">
                    <strong>{inquiry.name}</strong>
                    <span>{inquiry.email}</span>
                    <p>{inquiry.message}</p>
                  </div>

                  <span
                    className={`inquiry-status ${inquiry.status
                      .toLowerCase()
                      .replace(' ', '-')}`}
                  >
                    {inquiry.status}
                  </span>
                </button>
              ))}

              {inquiriesError && <p role="alert">{inquiriesError}</p>}

              {!inquiriesError && filteredInquiries.length === 0 && (
                <p>No inquiries found.</p>
              )}
            </section>

            {selectedInquiry && (
              <section className="admin-inquiry-detail">
                <div className="admin-order-detail-top">
                  <div>
                    <p>WHOLESALE INQUIRY</p>
                    <h2>#{selectedInquiry.id}</h2>
                  </div>

                  <span
                    className={`inquiry-status ${inquiryStatus
                      .toLowerCase()
                      .replace(' ', '-')}`}
                  >
                    {inquiryStatus}
                  </span>
                </div>

                <div className="admin-order-customer">
                  <h3>{selectedInquiry.name}</h3>
                  <p>
                    <a href={`mailto:${selectedInquiry.email}`}>{selectedInquiry.email}</a>
                  </p>
                  {selectedInquiry.phone && <p>{selectedInquiry.phone}</p>}
                  {selectedInquiry.website && <p>{selectedInquiry.website}</p>}
                  <p>{selectedInquiry.date}</p>
                </div>

                <h3>Message</h3>

                <p className="admin-inquiry-full-message">
                  {selectedInquiry.message}
                </p>

                <label htmlFor="inquiry-status">Update status</label>

                <select
                  id="inquiry-status"
                  value={inquiryStatus}
                  onChange={(event) => setInquiryStatus(event.target.value)}
                >
                  <option value="New">New</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Done">Done</option>
                </select>

                <label htmlFor="inquiry-note">Admin Notes (only the team sees these)</label>

                <textarea
                  id="inquiry-note"
                  rows="5"
                  value={inquiryNote}
                  onChange={(event) => setInquiryNote(event.target.value)}
                  placeholder="Add an internal note..."
                />

                <button
                  className="save-order-button"
                  type="button"
                  onClick={saveInquiry}
                  disabled={savingInquiry}
                >
                  {savingInquiry ? 'Saving…' : 'Save Changes'}
                </button>
              </section>
            )}
          </div>
        ) : activeTab === 'Event bookings' ? (
          <div className="admin-bookings-content">
            <section className="admin-inquiries-list">
              <div className="admin-list-heading">
                <h2>All event bookings</h2>
                <span>
                  Showing {filteredBookings.length} of {bookings.length} bookings
                </span>
              </div>

              {filteredBookings.map((booking) => (
                <button
                  type="button"
                  className={`admin-inquiry-row ${
                    selectedBooking?.id === booking.id ? 'selected' : ''
                  }`}
                  key={booking.id}
                  onClick={() => selectBooking(booking)}
                >
                  <div className="admin-inquiry-row-info">
                    <strong>{booking.name}</strong>

                    <span>
                      {booking.customer} · {booking.email}
                    </span>

                    <p>
                      {booking.date} · {booking.guests} guests
                    </p>
                  </div>

                  <span
                    className={`inquiry-status ${booking.status.toLowerCase()}`}
                  >
                    {booking.status}
                  </span>
                </button>
              ))}

              {bookingsError && <p role="alert">{bookingsError}</p>}

              {!bookingsError && filteredBookings.length === 0 && (
                <p>No event bookings found.</p>
              )}
            </section>

            {selectedBooking && (
              <section className="admin-inquiry-detail">
                <div className="admin-order-detail-top">
                  <div>
                    <p>EVENT BOOKING DETAILS</p>
                    <h2>{selectedBooking.reference}</h2>
                  </div>

                  <span
                    className={`inquiry-status ${bookingStatus.toLowerCase()}`}
                  >
                    {bookingStatus}
                  </span>
                </div>

                <div className="admin-order-customer">
                  <h3>{selectedBooking.name}</h3>
                  <p>{selectedBooking.customer}</p>
                  <p>
                    <a href={`mailto:${selectedBooking.email}`}>{selectedBooking.email}</a>
                  </p>
                  {selectedBooking.phone && <p>{selectedBooking.phone}</p>}
                </div>

                <h3>Event Information</h3>

                <div className="admin-order-info">
                  <div>
                    <span>Event Type</span>
                    <strong>{selectedBooking.eventType}</strong>
                  </div>

                  <div>
                    <span>Event Date</span>
                    <strong>{selectedBooking.date}</strong>
                  </div>

                  <div>
                    <span>Location</span>
                    <strong>{selectedBooking.location}</strong>
                  </div>

                  <div>
                    <span>Expected Guests</span>
                    <strong>{selectedBooking.guests} guests</strong>
                  </div>
                </div>

                <h3>Customer Message</h3>

                <p className="admin-booking-message">
                  {selectedBooking.message}
                </p>

                <label htmlFor="booking-status">Update status</label>

                <select
                  id="booking-status"
                  value={bookingStatus}
                  onChange={(event) => setBookingStatus(event.target.value)}
                >
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Declined">Declined</option>
                </select>

                <label htmlFor="booking-note">Internal Note (the customer never sees this)</label>

                <textarea
                  id="booking-note"
                  rows="5"
                  value={bookingNote}
                  onChange={(event) => setBookingNote(event.target.value)}
                  placeholder="Add an internal note..."
                />

                <button
                  className="save-order-button"
                  type="button"
                  onClick={saveBooking}
                  disabled={savingBooking}
                >
                  {savingBooking ? 'Saving…' : 'Save Changes'}
                </button>
              </section>
            )}
          </div>
        ) : (
          <div className="admin-orders-placeholder">
            <h2>{activeTab}</h2>
            <p>Choose a tab above.</p>
          </div>
        )}
      </main>
    </div>
  )
}

export default AdminOrders
