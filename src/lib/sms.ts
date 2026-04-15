import { prisma } from '@/lib/prisma';

const MSG91_AUTH_KEY = process.env.MSG91_AUTH_KEY;
const MSG91_TEMPLATE_ID = process.env.MSG91_TEMPLATE_ID;

export function isSMSConfigured(): boolean {
  return !!(MSG91_AUTH_KEY && MSG91_TEMPLATE_ID);
}

interface SMSResult {
  success: boolean;
  error?: string;
}

export async function sendSMS(phone: string, message: string): Promise<SMSResult> {
  if (!isSMSConfigured()) {
    return { success: false, error: 'SMS not configured – set MSG91_AUTH_KEY and MSG91_TEMPLATE_ID' };
  }

  let status = 'PENDING';
  let errorMessage: string | undefined;

  try {
    const response = await fetch('https://control.msg91.com/api/v5/flow/', {
      method: 'POST',
      headers: {
        authkey: MSG91_AUTH_KEY!,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        template_id: MSG91_TEMPLATE_ID,
        recipients: [{ mobiles: phone.replace('+', ''), message }],
      }),
    });

    if (response.ok) {
      status = 'SENT';
    } else {
      const body = await response.text();
      status = 'FAILED';
      errorMessage = `MSG91 ${response.status}: ${body}`;
    }
  } catch (err) {
    status = 'FAILED';
    errorMessage = err instanceof Error ? err.message : String(err);
  }

  try {
    await prisma.sMSLog.create({
      data: { phone, message, status, provider: 'MSG91', errorMessage },
    });
  } catch (logErr) {
    console.error('Failed to write SMSLog:', logErr);
  }

  if (status === 'FAILED') {
    return { success: false, error: errorMessage };
  }
  return { success: true };
}
