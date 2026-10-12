const nodemailer = require("nodemailer");

// 1-Create a transporter using SMTP
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

//   2- send email
const sendEmail = async (options) => {
  const result = await transporter.sendMail({
    from: process.env.SMTP_USER,
    to: "samaali2h@gmail.com",
    subject: "your reset code is valid for 10 minutes",
    text: `your reset code is ${options.text}`,
  });
  if (!result) {
    return new ApiError("Failed to send email", 500);
  }
  console.log("Email sent successfully ✅");
};

module.exports = sendEmail;
