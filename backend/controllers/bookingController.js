const Booking = require('../models/Booking');
const nodemailer = require('nodemailer');

const createTransporter = () => nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  tls: { rejectUnauthorized: false },
});

// @desc  Create booking request
// POST /api/booking/request
const createBooking = async (req, res) => {
  try {
    const { name, email, phone, destination, dateOfStay, dateOfLeaving, travelMode, groupSize, specialRequests } = req.body;

    if (!name || !email || !destination || !dateOfStay || !dateOfLeaving)
      return res.status(400).json({ success: false, message: 'Please fill all required fields' });

    const booking = await Booking.create({
      name, email, phone, destination, dateOfStay, dateOfLeaving, travelMode, groupSize, specialRequests,
    });

    // Send confirmation email to user
    if (process.env.EMAIL_USER && !process.env.EMAIL_USER.includes('youremail')) {
      try {
        const transporter = createTransporter();

        // Email to customer
        await transporter.sendMail({
          from: `"Travel Buddy 🌏" <${process.env.EMAIL_USER}>`,
          to: email,
          subject: `✅ Booking Request Confirmed — ${destination}`,
          html: `
            <div style="font-family: 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #e2e8f0; border-radius: 16px; overflow: hidden;">
              <div style="background: linear-gradient(135deg, #6366f1, #8b5cf6); padding: 32px; text-align: center;">
                <h1 style="margin: 0; color: white; font-size: 28px;">🌏 Travel Buddy</h1>
                <p style="color: rgba(255,255,255,0.85); margin-top: 8px;">Your trip is being prepared!</p>
              </div>
              <div style="padding: 32px;">
                <h2 style="color: #818cf8;">Hello, ${name}! 👋</h2>
                <p>Your booking request has been received. Here are your trip details:</p>
                <div style="background: #1e293b; border-radius: 12px; padding: 20px; margin: 20px 0;">
                  <table style="width: 100%; border-collapse: collapse;">
                    <tr><td style="padding: 8px 0; color: #94a3b8;">📍 Destination</td><td style="color: #e2e8f0; font-weight: 600;">${destination}</td></tr>
                    <tr><td style="padding: 8px 0; color: #94a3b8;">📅 Check-in</td><td style="color: #e2e8f0;">${new Date(dateOfStay).toDateString()}</td></tr>
                    <tr><td style="padding: 8px 0; color: #94a3b8;">📅 Check-out</td><td style="color: #e2e8f0;">${new Date(dateOfLeaving).toDateString()}</td></tr>
                    <tr><td style="padding: 8px 0; color: #94a3b8;">🚗 Travel Mode</td><td style="color: #e2e8f0;">${travelMode || 'Bike'}</td></tr>
                    <tr><td style="padding: 8px 0; color: #94a3b8;">👥 Group Size</td><td style="color: #e2e8f0;">${groupSize || 1} person(s)</td></tr>
                  </table>
                </div>
                <p style="color: #94a3b8;">Our team will reach out within 24 hours to confirm your booking. Safe travels! 🙏</p>
              </div>
              <div style="background: #1e293b; padding: 20px; text-align: center; color: #475569; font-size: 12px;">
                Travel Buddy — Your AI-powered trip planner for Odisha & beyond
              </div>
            </div>
          `,
        });

        // Email to admin
        await transporter.sendMail({
          from: `"Travel Buddy Bookings" <${process.env.EMAIL_USER}>`,
          to: process.env.EMAIL_RECEIVER || process.env.EMAIL_USER,
          subject: `🆕 New Booking: ${destination} — ${name}`,
          html: `<h2>New Booking Request</h2>
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Phone:</strong> ${phone || 'N/A'}</p>
            <p><strong>Destination:</strong> ${destination}</p>
            <p><strong>Check-in:</strong> ${new Date(dateOfStay).toDateString()}</p>
            <p><strong>Check-out:</strong> ${new Date(dateOfLeaving).toDateString()}</p>
            <p><strong>Travel Mode:</strong> ${travelMode || 'Bike'}</p>
            <p><strong>Group Size:</strong> ${groupSize || 1}</p>
            <p><strong>Special Requests:</strong> ${specialRequests || 'None'}</p>`,
        });
      } catch (emailErr) {
        console.warn('Email sending failed (non-fatal):', emailErr.message);
      }
    }

    res.status(201).json({ success: true, booking, message: 'Booking request submitted! Check your email.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { createBooking };
