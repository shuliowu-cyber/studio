
import emailjs from '@emailjs/browser';

// ONE-CLICK EMAILJS CREDENTIALS
export const EMAILJS_CONFIG = {
    publicKey: 'fQVzAAvVR_64xx7Sg',
    serviceId: 'service_js7pmtm',
    templateId: 'template_tpbn3u5'
};

emailjs.init(EMAILJS_CONFIG.publicKey);

// Matches the variables in your EmailJS template (template_tpbn3u5)
export interface PickupNotificationParams {
    to_email: string;
    citizen_name: string;
    reference_number: string;
    office: string;
    service: string;
    slot: string; // The full date and time string, e.g., "September 20, 2026 10:30 AM"
    requirements: string;
    year: string;
}

const sendPickupNotification = async (params: PickupNotificationParams): Promise<{ success: boolean; response?: any }> => {
    try {
        const response = await emailjs.send(
            EMAILJS_CONFIG.serviceId,
            EMAILJS_CONFIG.templateId,
            params
        );
        return { success: true, response };
    } catch (error: any) {
        console.error('EmailJS Error:', error);
        // Re-throwing the error so the calling component can handle it and show a toast.
        throw error;
    }
};

export const emailJSService = {
    sendPickupNotification,
};
