import { sendSMS, isSMSConfigured } from '@/lib/sms';

const WHATSAPP_API_KEY = process.env.WHATSAPP_API_KEY;

export function isWhatsAppConfigured(): boolean {
  return !!WHATSAPP_API_KEY;
}

interface WhatsAppResult {
  success: boolean;
  channel: 'whatsapp' | 'sms' | 'none';
  error?: string;
}

export async function sendWhatsApp(
  phone: string,
  templateName: string,
  params: Record<string, string>,
): Promise<WhatsAppResult> {
  if (!isWhatsAppConfigured()) {
    if (isSMSConfigured()) {
      const fallbackMessage = Object.values(params).join(' – ');
      const smsResult = await sendSMS(phone, fallbackMessage);
      return {
        success: smsResult.success,
        channel: smsResult.success ? 'sms' : 'none',
        error: smsResult.error,
      };
    }
    return {
      success: false,
      channel: 'none',
      error: 'WhatsApp not configured – set WHATSAPP_API_KEY',
    };
  }

  try {
    const response = await fetch(
      'https://control.msg91.com/api/v5/whatsapp/whatsapp-outbound-message/bulk/',
      {
        method: 'POST',
        headers: {
          authkey: WHATSAPP_API_KEY!,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          integrated_number: phone.replace('+', ''),
          content_type: 'template',
          payload: {
            messaging_product: 'whatsapp',
            type: 'template',
            template: {
              name: templateName,
              language: { code: 'en', policy: 'deterministic' },
              components: [
                {
                  type: 'body',
                  parameters: Object.entries(params).map(([, value]) => ({
                    type: 'text',
                    text: value,
                  })),
                },
              ],
            },
          },
        }),
      },
    );

    if (response.ok) {
      return { success: true, channel: 'whatsapp' };
    }

    const body = await response.text();
    console.error(`WhatsApp delivery failed (${response.status}): ${body}`);

    if (isSMSConfigured()) {
      const fallbackMessage = Object.values(params).join(' – ');
      const smsResult = await sendSMS(phone, fallbackMessage);
      return {
        success: smsResult.success,
        channel: smsResult.success ? 'sms' : 'none',
        error: smsResult.success
          ? undefined
          : `WhatsApp failed, SMS fallback also failed: ${smsResult.error}`,
      };
    }

    return {
      success: false,
      channel: 'none',
      error: `WhatsApp delivery failed: ${body}`,
    };
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);

    if (isSMSConfigured()) {
      const fallbackMessage = Object.values(params).join(' – ');
      const smsResult = await sendSMS(phone, fallbackMessage);
      return {
        success: smsResult.success,
        channel: smsResult.success ? 'sms' : 'none',
        error: smsResult.success
          ? undefined
          : `WhatsApp error, SMS fallback also failed: ${smsResult.error}`,
      };
    }

    return { success: false, channel: 'none', error: errMsg };
  }
}
