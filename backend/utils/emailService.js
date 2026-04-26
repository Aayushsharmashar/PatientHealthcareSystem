import nodemailer from 'nodemailer';

// Create a transporter
// Note: For real use, you would use environment variables for these
const transporter = nodemailer.createTransport({
  host: 'smtp.ethereal.email',
  port: 587,
  auth: {
    user: 'brandy.keebler11@ethereal.email', // Replace with real credentials or use Ethereal for testing
    pass: '7RjWzH5yvNBTvT4VTY'
  }
});

/**
 * Send Appointment Confirmation Email
 */
export const sendAppointmentEmail = async (patientEmail, patientName, doctorName, date, timeSlot) => {
  try {
    const mailOptions = {
      from: '"HealthCarePro" <notifications@healthcarepro.com>',
      to: patientEmail,
      subject: 'Appointment Confirmation - HealthCarePro',
      html: `
        <div style="font-family: sans-serif; padding: 20px; color: #333;">
          <h2 style="color: #2563eb;">Appointment Confirmed! ✅</h2>
          <p>Hello <strong>${patientName}</strong>,</p>
          <p>Your appointment with <strong>Dr. ${doctorName}</strong> has been successfully booked.</p>
          <div style="background: #f3f4f6; padding: 15px; border-radius: 10px; margin: 20px 0;">
            <p style="margin: 5px 0;">📅 <strong>Date:</strong> ${new Date(date).toLocaleDateString()}</p>
            <p style="margin: 5px 0;">⏰ <strong>Time:</strong> ${timeSlot}</p>
          </div>
          <p>If you need to reschedule, please log in to your dashboard.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
          <p style="font-size: 12px; color: #999;">This is an automated message, please do not reply.</p>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent: %s', info.messageId);
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

/**
 * Send New Message Notification
 */
export const sendMessageNotification = async (recipientEmail, senderName) => {
  try {
    const mailOptions = {
      from: '"HealthCarePro" <notifications@healthcarepro.com>',
      to: recipientEmail,
      subject: 'New Message from ' + senderName,
      html: `
        <div style="font-family: sans-serif; padding: 20px; color: #333;">
          <h2 style="color: #2563eb;">New Message Received 💬</h2>
          <p>Hello,</p>
          <p>You have received a new message from <strong>${senderName}</strong> on HealthCarePro.</p>
          <p>Log in to your account to view the message and reply.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
          <p style="font-size: 12px; color: #999;">This is an automated message from HealthCarePro.</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Error sending message notification:', error);
  }
};
