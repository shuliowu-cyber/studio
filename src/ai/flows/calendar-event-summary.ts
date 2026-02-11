'use server';

/**
 * @fileOverview Provides human-readable summaries of calendar events.
 *
 * - summarizeCalendarEvent - A function that summarizes a calendar event.
 * - CalendarEventSummaryInput - The input type for the summarizeCalendarEvent function.
 * - CalendarEventSummaryOutput - The return type for the summarizeCalendarEvent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CalendarEventSummaryInputSchema = z.object({
  calendarEvent: z
    .string()
    .describe('The full description of the calendar event to summarize.'),
});
export type CalendarEventSummaryInput = z.infer<typeof CalendarEventSummaryInputSchema>;

const CalendarEventSummaryOutputSchema = z.object({
  summary: z.string().describe('A human-readable summary of the calendar event.'),
});
export type CalendarEventSummaryOutput = z.infer<typeof CalendarEventSummaryOutputSchema>;

export async function summarizeCalendarEvent(
  input: CalendarEventSummaryInput
): Promise<CalendarEventSummaryOutput> {
  return calendarEventSummaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'calendarEventSummaryPrompt',
  input: {schema: CalendarEventSummaryInputSchema},
  output: {schema: CalendarEventSummaryOutputSchema},
  prompt: `You are an AI assistant that summarizes calendar events.

  Summarize the following calendar event in a concise and human-readable way:

  Calendar Event: {{{calendarEvent}}}`,
});

const calendarEventSummaryFlow = ai.defineFlow(
  {
    name: 'calendarEventSummaryFlow',
    inputSchema: CalendarEventSummaryInputSchema,
    outputSchema: CalendarEventSummaryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
