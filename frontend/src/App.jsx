
import { useEffect, useState } from 'react'
import { api } from './api.js'

const isStaging = window.location.hostname.includes('-dev.')

export default function App() {
  const [user, setUser] = useState(null)

  // Light and Dark Mode (saved in the browser)
  const [theme, setTheme] = useState(
    () => localStorage.getItem('bangkatanaw-theme') || 'light'
  )

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('bangkatanaw-theme', theme)
  }, [theme])

  // Login
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  // Quick demo login buttons for instructor testing
  function fillPortOfficer() {
    setEmail('officer@bangkatanaw.com')
    setPassword('Port@12345')
    setError('')
  }

  function fillBoatOperator() {
    setEmail('operator@bangkatanaw.com')
    setPassword('Boat@12345')
    setError('')
  }

  // Boats
  const [boats, setBoats] = useState([])
  const [boatName, setBoatName] = useState('')
  const [registration, setRegistration] = useState('')
  const [capacity, setCapacity] = useState('')
  const [editingId, setEditingId] = useState(null)

  // Trips
  const [trips, setTrips] = useState([])
  const [tripBoat, setTripBoat] = useState('')
  const [departure, setDeparture] = useState('')
  const [origin, setOrigin] = useState('')
  const [destination, setDestination] = useState('')
  const [editingTripId, setEditingTripId] = useState(null)

  // Passengers
  const [passengers, setPassengers] = useState([])
  const [passengerTrip, setPassengerTrip] = useState('')
  const [passengerName, setPassengerName] = useState('')
  const [passengerAge, setPassengerAge] = useState('')
  const [passengerGender, setPassengerGender] = useState('')
  const [passengerContact, setPassengerContact] = useState('')
  const [editingPassengerId, setEditingPassengerId] = useState(null)
  const [passengerSearch, setPassengerSearch] = useState('')
  const [passengerPage, setPassengerPage] = useState(1)
  const passengersPerPage = 20

  // General
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const isOperator = user?.role === 'boat_operator'
  const isOfficer = user?.role === 'port_officer'

  // Check login session
  useEffect(() => {
    async function checkLogin() {
      try {
        const result = await api.get('me.php')
        setUser(result.user)
      } catch {
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    checkLogin()
  }, [])

  // Load data after login
  useEffect(() => {
    if (user) {
      loadBoats()
      loadTrips()
      loadPassengers()
    }
  }, [user])

  async function loadBoats() {
    try {
      const result = await api.get('boats.php')
      setBoats(result.boats || [])
    } catch (e) {
      setError(e.message)
    }
  }

  async function loadTrips() {
    try {
      const result = await api.get('trips.php')
      setTrips(result.trips || [])
    } catch (e) {
      setError(e.message)
    }
  }

  async function loadPassengers() {
    try {
      const result = await api.get('passengers.php')
      setPassengers(result.passengers || [])
      setPassengerPage(1)
    } catch (e) {
      setError(e.message)
    }
  }

// Login
async function handleLogin(e) {
  e.preventDefault()
  setError('')
  setSubmitting(true)

  try {
    const result = await api.post('login.php', {
      email,
      password,
    })

    if (!result || !result.user) {
      throw new Error('Login failed: No user information returned by the server.')
    }

    setUser(result.user)
    setPassword('')
  } catch (e) {
    const message =
      typeof e?.message === 'string'
        ? e.message
        : 'Login failed. Please try again.'

    setError(message)
  } finally {
    setSubmitting(false)
  }
}

  // Logout
  async function handleLogout() {
    try {
      await api.post('logout.php', {})

      setUser(null)
      setBoats([])
      setTrips([])
      setPassengers([])
      setEmail('')
      setPassword('')
      setError('')
      setSuccess('')

      resetForm()
      resetTripForm()
      resetPassengerForm()
    } catch (e) {
      setError(e.message)
    }
  }

  // Boat form
  function resetForm() {
    setBoatName('')
    setRegistration('')
    setCapacity('')
    setEditingId(null)
  }

  async function handleBoatSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    const details = {
      boat_name: boatName,
      registration_number: registration,
      capacity: Number(capacity)
    }

    try {
      if (editingId) {
        await api.put(`boats.php?id=${editingId}`, details)
        setSuccess('Boat updated successfully!')
      } else {
        await api.post('boats.php', details)
        setSuccess('Boat added successfully!')
      }

      resetForm()
      await loadBoats()
    } catch (e) {
      setError(e.message)
    }
  }

  function editBoat(boat) {
    setEditingId(boat.id)
    setBoatName(boat.boat_name)
    setRegistration(boat.registration_number)
    setCapacity(String(boat.capacity))
    setError('')
    setSuccess('')
  }

  async function deleteBoat(id) {
    if (!confirm('Are you sure you want to delete this boat?')) {
      return
    }

    setError('')
    setSuccess('')

    try {
      await api.del(`boats.php?id=${id}`)
      setSuccess('Boat deleted successfully!')
      await loadBoats()
    } catch (e) {
      setError(e.message)
    }
  }

  // Trip form
  function resetTripForm() {
    setTripBoat('')
    setDeparture('')
    setOrigin('')
    setDestination('')
    setEditingTripId(null)
  }

  async function handleTripSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    const details = {
      boat_id: Number(tripBoat),
      departure_time: departure.replace('T', ' '),
      origin,
      destination
    }

    try {
      if (editingTripId) {
        await api.put(`trips.php?id=${editingTripId}`, details)
        setSuccess('Trip updated successfully!')
      } else {
        await api.post('trips.php', details)
        setSuccess('Trip created successfully!')
      }

      resetTripForm()
      await loadTrips()
    } catch (e) {
      setError(e.message)
    }
  }

  function editTrip(trip) {
    setEditingTripId(trip.id)
    setTripBoat(String(trip.boat_id))
    setDeparture(
      trip.departure_time.replace(' ', 'T').slice(0, 16)
    )
    setOrigin(trip.origin)
    setDestination(trip.destination)
    setError('')
    setSuccess('')
  }

  async function deleteTrip(id) {
    if (!confirm('Are you sure you want to delete this trip?')) {
      return
    }

    setError('')
    setSuccess('')

    try {
      await api.del(`trips.php?id=${id}`)
      setSuccess('Trip deleted successfully!')
      await loadTrips()
      await loadPassengers()
    } catch (e) {
      setError(e.message)
    }
  }

  // Port Officer: Approve or cancel trip
  async function handleTripAction(tripId, action) {
    setError('')
    setSuccess('')

    let reason = ''

    if (action === 'approve') {
      if (!confirm('Are you sure you want to approve this manifest?')) {
        return
      }
    }

    if (action === 'cancel') {
      reason = prompt(
        'Enter cancellation reason (e.g. Bad weather):'
      )

      if (!reason || !reason.trim()) {
        return
      }
    }

    try {
      await api.post('trip_actions.php', {
        trip_id: Number(tripId),
        action,
        reason
      })

      setSuccess(
        action === 'approve'
          ? 'Manifest approved successfully!'
          : 'Trip cancelled successfully!'
      )

      await loadTrips()
    } catch (e) {
      setError(e.message)
    }
  }

  // Boat Operator: Depart approved trip
  async function handleDepartTrip(tripId) {
    setError('')
    setSuccess('')

    if (!confirm('Are you sure this boat is ready to depart?')) {
      return
    }

    try {
      await api.post('depart_trip.php', {
        trip_id: Number(tripId)
      })

      setSuccess('Trip marked as departed successfully!')
      await loadTrips()
    } catch (e) {
      setError(e.message)
    }
  }

  // Passenger form
  function resetPassengerForm() {
    setPassengerTrip('')
    setPassengerName('')
    setPassengerAge('')
    setPassengerGender('')
    setPassengerContact('')
    setEditingPassengerId(null)
  }

  async function handlePassengerSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    const details = {
      trip_id: Number(passengerTrip),
      full_name: passengerName,
      age: Number(passengerAge),
      gender: passengerGender,
      contact_number: passengerContact
    }

    try {
      if (editingPassengerId) {
        await api.put(
          `passengers.php?id=${editingPassengerId}`,
          details
        )
        setSuccess('Passenger updated successfully!')
      } else {
        await api.post('passengers.php', details)
        setSuccess('Passenger added successfully!')
      }

      resetPassengerForm()
      await loadPassengers()
    } catch (e) {
      setError(e.message)
    }
  }

  function editPassenger(passenger) {
    setEditingPassengerId(passenger.id)
    setPassengerTrip(String(passenger.trip_id))
    setPassengerName(passenger.full_name)
    setPassengerAge(String(passenger.age))
    setPassengerGender(passenger.gender)
    setPassengerContact(passenger.contact_number)
    setError('')
    setSuccess('')
  }

  async function deletePassenger(id) {
    if (!confirm('Are you sure you want to delete this passenger?')) {
      return
    }

    setError('')
    setSuccess('')

    try {
      await api.del(`passengers.php?id=${id}`)
      setSuccess('Passenger deleted successfully!')
      await loadPassengers()
    } catch (e) {
      setError(e.message)
    }
  }

  // Selected trip and capacity information
  const selectedTrip = trips.find(
    (trip) => String(trip.id) === String(passengerTrip)
  )

  const selectedBoat = selectedTrip
    ? boats.find(
        (boat) => String(boat.id) === String(selectedTrip.boat_id)
      )
    : null

  const selectedPassengerCount = passengers.filter(
    (passenger) => String(passenger.trip_id) === String(passengerTrip)
  ).length

  const remainingCapacity = selectedBoat
    ? Math.max(
        0,
        Number(selectedBoat.capacity) - selectedPassengerCount
      )
    : 0

  // Passenger search and trip filter
  const visiblePassengers = passengers.filter((passenger) => {
    const matchesTrip =
      !passengerTrip ||
      String(passenger.trip_id) === String(passengerTrip)

    const search = passengerSearch.toLowerCase().trim()

    const matchesSearch =
      String(passenger.full_name || '')
        .toLowerCase()
        .includes(search) ||
      String(passenger.contact_number || '')
        .toLowerCase()
        .includes(search)

    return matchesTrip && matchesSearch
  })

  // Passenger pagination
  const totalPassengerPages = Math.ceil(
    visiblePassengers.length / passengersPerPage
  )

  const paginatedPassengers = visiblePassengers.slice(
    (passengerPage - 1) * passengersPerPage,
    passengerPage * passengersPerPage
  )

  // Loading screen
  if (loading) {
    return <main className="wrap">Loading...</main>
  }

  return (
    <div className={user ? 'app-shell' : 'login-shell'}>
      {user && (
        <aside className="sidebar">
          <div className="brand-mark">
            <div className="brand-icon">⚓</div>
            <h2>BangkaTanaw</h2>
            <p>Pump Boat Passenger<br />Manifest System</p>
          </div>
          <nav className="side-nav">
            <a className="active" href="#dashboard">▦ <span>Dashboard</span></a>
            <a href="#boats">⛴ <span>Boats</span></a>
            <a href="#trips">▣ <span>Trips</span></a>
            <a href="#passengers">♟ <span>Passengers</span></a>
            <a href="#passengers">▤ <span>Manifest</span></a>
          </nav>
          <button className="sidebar-logout" onClick={handleLogout}>↪ <span>Logout</span></button>
        </aside>
      )}
      <main className={user ? 'app-main' : 'login-card'}>
      <div className="topbar">
        {user && <div><span className="eyebrow">PUMP BOAT MANAGEMENT</span><h1>Dashboard</h1></div>}
        <div className="theme-switch">
        <button
          type="button"
          className="theme-toggle"
          onClick={() =>
            setTheme((current) => current === 'light' ? 'dark' : 'light')
          }
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode'}
        </button>
        </div>
        {user && <div className="user-chip"><span className="avatar">{(user.full_name || 'U').charAt(0).toUpperCase()}</span><span><strong>{user.full_name}</strong><small>{isOperator ? 'Boat Operator' : 'Port Officer'}</small></span></div>}
      </div>

      {isStaging && (
        <div className="staging">
          STAGING: Development Version
        </div>
      )}

      {!user ? (
        <section>
          <h1>BangkaTanaw</h1>

          <p className="muted">
            Pump Boat Passenger Manifest System
          </p>

          <h2>Login</h2>

          <form onSubmit={handleLogin}>
            <div className="login-field">
              <label>Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
              />
            </div>

            <div className="login-field">
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />
            </div>

            <div className="demo-login">
              <p>Quick Demo Login</p>
              <button
                type="button"
                className="ghost"
                onClick={fillPortOfficer}
              >
                Port Officer Demo
              </button>
              <button
                type="button"
                className="ghost"
                onClick={fillBoatOperator}
              >
                Boat Operator Demo
              </button>
            </div>

            {error && <p className="error">{error}</p>}

            <button type="submit" disabled={submitting}>
              {submitting ? 'Logging in...' : 'Login'}
            </button>
          </form>
        </section>
      ) : (
        <section>
          <section className="hero-banner" id="dashboard">
            <div><span className="hero-kicker">WELCOME ABOARD</span><h2>Welcome back, {isOperator ? 'Boat Operator' : 'Port Officer'}!</h2><p>BangkaTanaw — Safe, Organized, and Reliable Boat Travel</p></div>
            <div className="hero-boat" aria-hidden="true">⛴</div>
          </section>

          <div className="stats-grid">
            <article className="stat-card boats-stat"><span className="stat-icon">⛴</span><div><p>Total Boats</p><strong>{boats.length}</strong></div></article>
            <article className="stat-card trips-stat"><span className="stat-icon">▣</span><div><p>Total Trips</p><strong>{trips.length}</strong></div></article>
            <article className="stat-card passengers-stat"><span className="stat-icon">♟</span><div><p>Total Passengers</p><strong>{passengers.length}</strong></div></article>
            <article className="stat-card approved-stat"><span className="stat-icon">✓</span><div><p>Approved Trips</p><strong>{trips.filter((trip) => trip.status === 'approved').length}</strong></div></article>
          </div>

          <div className="dashboard-heading"><div><span className="eyebrow">MANAGE YOUR OPERATIONS</span><h2>{isOperator ? 'Boat Operator Dashboard' : 'Port Officer Dashboard'}</h2></div><span className="role-pill">{user.role.replace('_', ' ')}</span></div>

          {error && <p className="error">⚠ {error}</p>}
          {success && <p className="success">{success}</p>}

          <hr />

          {/* BOAT MANAGEMENT */}
          <h2 id="boats" className="section-title">Boat Management</h2>

          {isOperator && (
            <>
              <h3>
                {editingId ? 'Edit Boat' : 'Add New Boat'}
              </h3>

              <form onSubmit={handleBoatSubmit}>
                <div className="login-field">
                  <label>Boat Name</label>
                  <input
                    value={boatName}
                    onChange={(e) => setBoatName(e.target.value)}
                    placeholder="Enter boat name"
                    required
                  />
                </div>

                <div className="login-field">
                  <label>Registration Number</label>
                  <input
                    value={registration}
                    onChange={(e) => setRegistration(e.target.value)}
                    placeholder="Enter registration number"
                    required
                  />
                </div>

                <div className="login-field">
                  <label>Passenger Capacity</label>
                  <input
                    type="number"
                    min="1"
                    value={capacity}
                    onChange={(e) => setCapacity(e.target.value)}
                    placeholder="Enter maximum passengers"
                    required
                  />
                </div>

                <button type="submit">
                  {editingId ? 'Update Boat' : 'Add Boat'}
                </button>

                {editingId && (
                  <button
                    type="button"
                    className="ghost"
                    onClick={resetForm}
                  >
                    Cancel Edit
                  </button>
                )}
              </form>
            </>
          )}

          <h3>Boat List</h3>

          {boats.length === 0 ? (
            <p className="muted">No boats registered yet.</p>
          ) : (
            <ul className="list">
              {boats.map((boat) => (
                <li key={boat.id}>
                  <div>
                    <strong>{boat.boat_name}</strong>
                    <p>Registration: {boat.registration_number}</p>
                    <p>Capacity: {boat.capacity} passengers</p>
                  </div>

                  {isOperator && (
                    <div className="actions">
                      <button
                        type="button"
                        className="ghost"
                        onClick={() => editBoat(boat)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="ghost danger"
                        onClick={() => deleteBoat(boat.id)}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}

          <hr />

          {/* TRIP MANAGEMENT */}
          <h2 id="trips" className="section-title">Trip Management</h2>

          {isOperator && (
            <>
              <h3>
                {editingTripId ? 'Edit Trip' : 'Create New Trip'}
              </h3>

              <form onSubmit={handleTripSubmit}>
                <div className="login-field">
                  <label>Select Boat</label>
                  <select
                    value={tripBoat}
                    onChange={(e) => setTripBoat(e.target.value)}
                    required
                  >
                    <option value="">Choose your boat</option>

                    {boats.map((boat) => (
                      <option key={boat.id} value={boat.id}>
                        {boat.boat_name} (Capacity: {boat.capacity})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="login-field">
                  <label>Departure Date and Time</label>
                  <input
                    type="datetime-local"
                    value={departure}
                    onChange={(e) => setDeparture(e.target.value)}
                    required
                  />
                </div>

                <div className="login-field">
                  <label>Origin</label>
                  <input
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    placeholder="Enter origin"
                    required
                  />
                </div>

                <div className="login-field">
                  <label>Destination</label>
                  <input
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="Enter destination"
                    required
                  />
                </div>

                <button type="submit" disabled={boats.length === 0}>
                  {editingTripId ? 'Update Trip' : 'Create Trip'}
                </button>

                {editingTripId && (
                  <button
                    type="button"
                    className="ghost"
                    onClick={resetTripForm}
                  >
                    Cancel Edit
                  </button>
                )}

                {boats.length === 0 && (
                  <p className="muted">
                    Add a boat before creating a trip.
                  </p>
                )}
              </form>
            </>
          )}

          <h3>Trip List</h3>

          {trips.length === 0 ? (
            <p className="muted">No trips created yet.</p>
          ) : (
            <ul className="list">
              {trips.map((trip) => (
                <li key={trip.id}>
                  <div>
                    <strong>{trip.boat_name}</strong>
                    <p>Departure: {trip.departure_time}</p>
                    <p>
                      Route: {trip.origin} to {trip.destination}
                    </p>
                    <p>
                      Status: <strong>{trip.status}</strong>
                    </p>
                  </div>

                  {/* OPERATOR ACTIONS */}
                  {isOperator && (
                    <div className="actions">
                      {trip.status === 'scheduled' && (
                        <>
                          <button
                            type="button"
                            className="ghost"
                            onClick={() => editTrip(trip)}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="ghost danger"
                            onClick={() => deleteTrip(trip.id)}
                          >
                            Delete
                          </button>
                        </>
                      )}

                      {trip.status === 'approved' && (
                        <button
                          type="button"
                          onClick={() => handleDepartTrip(trip.id)}
                        >
                          Depart Trip
                        </button>
                      )}
                    </div>
                  )}

                  {/* PORT OFFICER ACTIONS */}
                  {isOfficer && (
                    <div className="actions">
                      {trip.status === 'scheduled' && (
                        <button
                          type="button"
                          onClick={() =>
                            handleTripAction(trip.id, 'approve')
                          }
                        >
                          Approve Manifest
                        </button>
                      )}

                      {(trip.status === 'scheduled' ||
                        trip.status === 'approved') && (
                        <button
                          type="button"
                          className="ghost danger"
                          onClick={() =>
                            handleTripAction(trip.id, 'cancel')
                          }
                        >
                          Cancel Trip
                        </button>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}

          <hr />

          {/* PASSENGER MANAGEMENT */}
          <h2 id="passengers" className="section-title">Passenger Management</h2>

          {isOperator && (
            <>
              <h3>
                {editingPassengerId
                  ? 'Edit Passenger'
                  : 'Add New Passenger'}
              </h3>

              <form onSubmit={handlePassengerSubmit}>
                <div className="login-field">
                  <label>Select Trip</label>
                  <select
                    value={passengerTrip}
                    onChange={(e) => setPassengerTrip(e.target.value)}
                    required
                    disabled={Boolean(editingPassengerId)}
                  >
                    <option value="">Choose a trip</option>

                    {trips
                      .filter((trip) => trip.status === 'scheduled')
                      .map((trip) => (
                        <option key={trip.id} value={trip.id}>
                          {trip.boat_name}: {trip.origin} to {trip.destination}
                        </option>
                      ))}
                  </select>
                </div>

                {selectedTrip && selectedBoat && (
                  <p className="muted">
                    Passengers: {selectedPassengerCount} / {selectedBoat.capacity}
                    <br />
                    Remaining capacity: {remainingCapacity}
                  </p>
                )}

                <div className="login-field">
                  <label>Passenger Full Name</label>
                  <input
                    value={passengerName}
                    onChange={(e) => setPassengerName(e.target.value)}
                    placeholder="Enter full name"
                    required
                  />
                </div>

                <div className="login-field">
                  <label>Age</label>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    value={passengerAge}
                    onChange={(e) => setPassengerAge(e.target.value)}
                    placeholder="Enter age"
                    required
                  />
                </div>

                <div className="login-field">
                  <label>Gender</label>
                  <select
                    value={passengerGender}
                    onChange={(e) => setPassengerGender(e.target.value)}
                    required
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="login-field">
                  <label>Contact Number</label>
                  <input
                    type="tel"
                    value={passengerContact}
                    onChange={(e) => setPassengerContact(e.target.value)}
                    placeholder="Enter contact number"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={
                    !editingPassengerId &&
                    (!passengerTrip || remainingCapacity <= 0)
                  }
                >
                  {editingPassengerId
                    ? 'Update Passenger'
                    : 'Add Passenger'}
                </button>

                {editingPassengerId && (
                  <button
                    type="button"
                    className="ghost"
                    onClick={resetPassengerForm}
                  >
                    Cancel Edit
                  </button>
                )}
              </form>
            </>
          )}

          <h3>Passenger List</h3>

          {/* SEARCH PASSENGER */}
          <div className="login-field">
            <label>Search Passenger</label>
            <input
              type="text"
              value={passengerSearch}
              onChange={(e) => {
                setPassengerSearch(e.target.value)
                setPassengerPage(1)
              }}
              placeholder="Search name or contact number"
            />
          </div>

          {/* FILTER BY TRIP */}
          <div className="login-field">
            <label>Filter by Trip</label>
            <select
              value={passengerTrip}
              onChange={(e) => {
                setPassengerTrip(e.target.value)
                setPassengerPage(1)
                setEditingPassengerId(null)
                setPassengerName('')
                setPassengerAge('')
                setPassengerGender('')
                setPassengerContact('')
              }}
            >
              <option value="">All trips</option>

              {trips.map((trip) => (
                <option key={trip.id} value={trip.id}>
                  {trip.boat_name}: {trip.origin} to {trip.destination}
                </option>
              ))}
            </select>
          </div>

          {visiblePassengers.length === 0 ? (
            <p className="muted">
              No matching passengers found.
            </p>
          ) : (
            <>
              <ul className="list">
                {paginatedPassengers.map((passenger) => (
                  <li key={passenger.id}>
                    <div>
                      <strong>{passenger.full_name}</strong>
                      <p>Age: {passenger.age}</p>
                      <p>Gender: {passenger.gender}</p>
                      <p>Contact: {passenger.contact_number}</p>
                      <p>
                        Trip: {passenger.origin} to {passenger.destination}
                      </p>
                    </div>

                    {isOperator && (
                      <div className="actions">
                        <button
                          type="button"
                          className="ghost"
                          onClick={() => editPassenger(passenger)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="ghost danger"
                          onClick={() => deletePassenger(passenger.id)}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>

              {/* PAGINATION */}
              <div className="actions">
                <button
                  type="button"
                  className="ghost"
                  disabled={passengerPage <= 1}
                  onClick={() =>
                    setPassengerPage((page) => page - 1)
                  }
                >
                  Previous
                </button>

                <span>
                  Page {passengerPage} of {totalPassengerPages}
                </span>

                <button
                  type="button"
                  className="ghost"
                  disabled={passengerPage >= totalPassengerPages}
                  onClick={() =>
                    setPassengerPage((page) => page + 1)
                  }
                >
                  Next
                </button>
              </div>
            </>
          )}

          <hr />

        </section>
      )}
      </main>
    </div>
  )
}
