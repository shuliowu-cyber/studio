import { add, format, isSaturday, isSunday } from 'date-fns';

const generateNextAvailableSlot = async (officeId: string, date?: Date, time?: string) => {
    let nextDate = date || new Date();
    
    // If it's past 3 PM, schedule for the next business day.
    if (nextDate.getHours() >= 15) {
        nextDate = add(nextDate, { days: 1 });
    }
    
    // Move to Monday if it's a weekend
    if (isSaturday(nextDate)) {
        nextDate = add(nextDate, { days: 2 });
    } else if (isSunday(nextDate)) {
        nextDate = add(nextDate, { days: 1 });
    }
    
    const timeSlot = time || '10:00 AM - 11:00 AM';

    return {
        date: nextDate,
        timeSlot: timeSlot,
        formattedDate: format(nextDate, 'EEEE, MMMM d, yyyy'),
        formattedTime: timeSlot
    };
};

export const pickupScheduler = {
    generateNextAvailableSlot,
};
