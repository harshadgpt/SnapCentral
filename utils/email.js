const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const transporter = nodemailer.createTransport({
    service: 'gmail',
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: process.env.EMAIL_PORT || 587,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const sendEmail = async (to, subject, templateName, replacements) => {
    try {
        let templatePath = path.join(__dirname, '../templates', `${templateName}.html`);
        let html = fs.readFileSync(templatePath, 'utf8');

        if (replacements) {
            for (const key in replacements) {
                const regex = new RegExp(`{{${key}}}`, 'g');
                html = html.replace(regex, replacements[key]);
            }
        }

        const info = await transporter.sendMail({
            from: `"SnapCentral" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            html
        });
        
        console.log("Message sent: %s", info.messageId);
        return true;
    } catch (error) {
        console.error("Error sending email: ", error);
        return false;
    }
};

module.exports = { sendEmail };
