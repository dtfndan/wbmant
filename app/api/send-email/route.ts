import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(request: Request) {
  try {
    const { to, subject, html } = await request.json();

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.warn('Missing EMAIL_USER or EMAIL_PASS environment variables');
      // For demo purposes, we might just log this. In production, we'd error.
      // throw new Error('Server email configuration missing'); 
    }

    // Configure Transport
    // IMPORTANT: For Gmail, use App Password, not your login password.
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      tls: {
          rejectUnauthorized: false
      }
    });

    await transporter.verify();

    await transporter.sendMail({
      from: process.env.EMAIL_FROM || '"Aroma Scent" <noreply@aromascent.com>',
      to,
      subject,
      html,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error sending email:', error);
    return NextResponse.json(
      { error: 'Error sending email', details: (error as Error).message },
      { status: 500 }
    );
  }
}
