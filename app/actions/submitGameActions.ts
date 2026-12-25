'use server';

import nodemailer from 'nodemailer';
import { adminDb } from '@/lib/firebase-admin';

export interface GameSubmissionInput {
  title: string;
  gameUrl: string;
  coverUrl?: string;
  cardUrl?: string;
  category: string;
  mobileReady: string;
  mobileOrientation?: string;
  embedSupport?: string;
  creatorName: string;
  contactHandle: string;
  notes?: string;
  websiteHp?: string; // Hidden honeypot field against spam bots
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Saves creator game submissions to Admin Inbox (contact_messages) and also attempts
 * Gmail notification if SMTP credentials are valid. Zero Cloudinary usage.
 */
export async function submitIndieGameAction(
  input: GameSubmissionInput
): Promise<{ success: boolean; message: string }> {
  if (input.websiteHp && input.websiteHp.trim().length > 0) {
    return { success: true, message: 'Submission received!' };
  }

  const title = (input.title || '').trim();
  const gameUrl = (input.gameUrl || '').trim();
  const coverUrl = (input.coverUrl || '').trim();
  const cardUrl = (input.cardUrl || '').trim();
  const creatorName = (input.creatorName || '').trim();
  const contactHandle = (input.contactHandle || '').trim();
  const category = (input.category || 'Other').trim();
  const mobileReady = (input.mobileReady || 'Desktop & Mobile').trim();
  const mobileOrientation = (input.mobileOrientation || '').trim();
  const embedSupport = (input.embedSupport || '').trim();
  const notes = (input.notes || '').trim();

  if (!title || title.length < 2 || title.length > 100) {
    return { success: false, message: 'Please enter a valid game title.' };
  }
  if (!isValidHttpUrl(gameUrl)) {
    return { success: false, message: 'Please enter a valid https:// playable game URL.' };
  }
  if (coverUrl && !isValidHttpUrl(coverUrl)) {
    return { success: false, message: 'Cover artwork URL must start with https:// or leave it blank.' };
  }
  if (cardUrl && !isValidHttpUrl(cardUrl)) {
    return { success: false, message: 'Card 3:4 URL must start with https:// or leave it blank.' };
  }
  if (!creatorName || !contactHandle) {
    return { success: false, message: 'Please enter your name/studio and email or Instagram handle.' };
  }

  const inboxSummary = [
    `Play URL: ${gameUrl}`,
    `Category: ${category} | Support: ${mobileReady}${mobileOrientation ? ` | Orientation: ${mobileOrientation}` : ''}${embedSupport ? ` | Embed: ${embedSupport}` : ''}`,
    coverUrl ? `Cover URL: ${coverUrl}` : 'Cover URL: Not provided',
    cardUrl ? `Card 3:4 URL: ${cardUrl}` : null,
    notes ? `Notes: ${notes}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  let savedToInbox = false;
  try {
    await adminDb.collection('contact_messages').add({
      name: creatorName,
      email: contactHandle,
      subject: `[Game Submission] ${title}`,
      message: inboxSummary,
      status: 'new',
      read: false,
      createdAt: new Date(),
    });
    savedToInbox = true;
  } catch (dbErr) {
    console.error('Submit game Firestore error:', dbErr);
  }

  // Optional bonus email notification (does not block submission if Gmail SMTP password expired)
  const emailUser = process.env.EMAIL_USER;
  const emailPass = process.env.EMAIL_PASS;
  let emailed = false;

  if (emailUser && emailPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        auth: {
          user: emailUser,
          pass: emailPass,
        },
      });

      const html = `
        <div style="font-family: Arial, sans-serif; color: #111827; max-width: 620px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; padding: 20px;">
          <h2 style="margin-top: 0; color: #0891b2;">🎮 New Indie Game Submission — AvatarPlay.in</h2>
          <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            <tr><td style="padding: 8px 0; font-weight: bold; width: 150px;">Game Title:</td><td>${escapeHtml(title)}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold;">Play URL:</td><td><a href="${escapeHtml(gameUrl)}">${escapeHtml(gameUrl)}</a></td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold;">Category:</td><td>${escapeHtml(category)}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold;">Mobile Support:</td><td>${escapeHtml(mobileReady)}</td></tr>
            ${embedSupport ? `<tr><td style="padding: 8px 0; font-weight: bold;">Iframe Embed:</td><td>${escapeHtml(embedSupport)}</td></tr>` : ''}
            <tr><td style="padding: 8px 0; font-weight: bold;">Cover Image Link:</td><td>${coverUrl ? `<a href="${escapeHtml(coverUrl)}">${escapeHtml(coverUrl)}</a>` : 'Not provided (can ask on reply)'}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold;">Creator / Studio:</td><td>${escapeHtml(creatorName)}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold;">Contact / IG:</td><td>${escapeHtml(contactHandle)}</td></tr>
          </table>
          ${notes ? `<div style="margin-top: 14px; padding: 12px; background: #f3f4f6; border-radius: 8px;"><strong>Notes / Controls:</strong><br/>${escapeHtml(notes).replace(/\n/g, '<br/>')}</div>` : ''}
        </div>
      `;

      await transporter.sendMail({
        from: `"Avatar Play Submissions" <${emailUser}>`,
        to: emailUser,
        subject: `[Game Submission] ${title} by ${creatorName}`,
        html,
      });
      emailed = true;
    } catch (mailErr) {
      console.warn('Optional game submission email skipped:', mailErr);
    }
  }

  if (savedToInbox || emailed) {
    return {
      success: true,
      message: 'Submitted! We will review your game for Homepage or 3D Action Arcade and contact you soon.',
    };
  }

  return {
    success: false,
    message: 'Could not deliver submission right now. Please DM @gamer__lens on Instagram or email avatarplay.in@gmail.com.',
  };
}
