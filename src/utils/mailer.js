import sgMail from '@sendgrid/mail';

const apiKey = process.env.SENDGRID_API_KEY;
if (!apiKey) {
  throw new Error('SENDGRID_API_KEY environment variable is not set');
}
sgMail.setApiKey(apiKey);

export const sendEmail = async (to, subject, text, html) => {
    const msg = {
        to: to,
        from: 'mustkeem.baraskar.instagrp@gmail.com',
        subject: subject,
        text: text,
        html: html,
    };

    try {
        await sgMail.send(msg);
    } catch (error) {
        console.error('Error sending email:', error);
        throw error;
    }
};
