import React, { useState, useEffect } from 'react';
import './App.css';
import Login from './Login';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    date: '',
    time: '',
    service: ''
  });

  useEffect(() => {
    if (isLoggedIn) {
      fetchAppointments();
    }
  }, [isLoggedIn]);

  const fetchAppointments = async () => {
    try {
      const response = await fetch(`${API_URL}/appointments`);
      const data = await response.json();
      setAppointments(data);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_URL}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      if (response.ok) {
        setFormData({
          name: '',
          email: '',
          phone: '',
          date: '',
          time: '',
          service: ''
        });
        fetchAppointments();
        alert('Appointment booked successfully!');
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Error booking appointment');
      }
    } catch (error) {
      console.error('Error booking appointment:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const updateStatus = async (id, status) => {
    try {
      await fetch(`${API_URL}/appointments/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });
      fetchAppointments();
    } catch (error) {
      console.error('Error updating appointment:', error);
    }
  };

  const deleteAppointment = async (id) => {
    try {
      await fetch(`${API_URL}/appointments/${id}`, {
        method: 'DELETE',
      });
      fetchAppointments();
    } catch (error) {
      console.error('Error deleting appointment:', error);
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
  };

  if (!isLoggedIn) {
    return <Login onLogin={setIsLoggedIn} />;
  }

  return (
    <div className="App">
      <header className="header">
        <h1>Appointment Booking System</h1>
        <button className="logout-btn" onClick={handleLogout}>Logout</button>
      </header>

      <div className="container">
        <div className="booking-form">
          <h2>Book an Appointment</h2>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={formData.name}
              onChange={handleChange}
              required
            />
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              required
            />
            <input
              type="tel"
              name="phone"
              placeholder="Phone Number"
              value={formData.phone}
              onChange={handleChange}
              required
            />
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              min={new Date().toISOString().split('T')[0]}
              required
            />
            <input
              type="time"
              name="time"
              value={formData.time}
              onChange={handleChange}
              required
            />
            <select
              name="service"
              value={formData.service}
              onChange={handleChange}
              required
            >
              <option value="">Select Service</option>
              <option value="consultation">Consultation</option>
              <option value="checkup">Health Checkup</option>
              <option value="treatment">Treatment</option>
              <option value="follow-up">Follow-up</option>
            </select>
            <button type="submit">Book Appointment</button>
          </form>
        </div>

        <div className="appointments-list">
          <h2>Appointments</h2>
          {appointments.length === 0 ? (
            <p>No appointments found.</p>
          ) : (
            appointments.map((appointment) => (
              <div key={appointment._id} className="appointment-card">
                <div className="appointment-info">
                  <h3>{appointment.name}</h3>
                  <p>Email: {appointment.email}</p>
                  <p>Phone: {appointment.phone}</p>
                  <p>Date: {new Date(appointment.date).toLocaleDateString()}</p>
                  <p>Time: {appointment.time}</p>
                  <p>Service: {appointment.service}</p>
                  <p className={`status ${appointment.status}`}>
                    Status: {appointment.status}
                  </p>
                </div>
                <div className="appointment-actions">
                  <button
                    onClick={() => updateStatus(appointment._id, 'confirmed')}
                    className="confirm-btn"
                  >
                    Confirm
                  </button>
                  <button
                    onClick={() => updateStatus(appointment._id, 'cancelled')}
                    className="cancel-btn"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => deleteAppointment(appointment._id)}
                    className="delete-btn"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default App;