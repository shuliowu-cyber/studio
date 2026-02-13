import emailjs from '@emailjs/browser';

const EMAILJS_CONFIG = {
    publicKey: 'fQVzAAvVR_64xx7Sg',
    serviceId: 'service_js7pmtm',
    templateId: 'template_tpbn3u5'
};

emailjs.init(EMAILJS_CONFIG.publicKey);

interface PickupNotificationParams {
    to_email: string;
    citizen_name: string;
    document_number: string;
    pickup_date: string;
    pickup_time: string;
    year: number;
    office_name: string;
    office_address: string;
    requirements: string;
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
        return { success: false, response: error };
    }
};

export const emailJSService = {
    sendPickupNotification,
};
