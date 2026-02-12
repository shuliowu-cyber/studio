'use server';
/**
 * @fileOverview An email sending utility flow.
 *
 * - sendEmail - A function that handles sending an email.
 * - SendEmailInput - The input type for the sendEmail function.
 * - SendEmailOutput - The return type for the sendEmail function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const SendEmailInputSchema = z.object({
  to: z.string().email().describe('The recipient of the email.'),
  subject: z.string().describe('The subject of the email.'),
  body: z.string().describe('The HTML body of the email.'),
});
export type SendEmailInput = z.infer<typeof SendEmailInputSchema>;

export const SendEmailOutputSchema = z.object({
  success: z.boolean().describe('Whether the email was sent successfully.'),
  message: z.string().describe('A message indicating the result.'),
});
export type SendEmailOutput = z.infer<typeof SendEmailOutputSchema>;

export async function sendEmail(input: SendEmailInput): Promise<SendEmailOutput> {
  return sendEmailFlow(input);
}

const sendEmailFlow = ai.defineFlow(
  {
    name: 'sendEmailFlow',
    inputSchema: SendEmailInputSchema,
    outputSchema: SendEmailOutputSchema,
  },
  async (input) => {
    // In a real application, you would integrate with an email service
    // like SendGrid, Nodemailer, or Resend here.
    console.log(`
      ================================
      📧 SIMULATING EMAIL SEND 📧
      To: ${input.to}
      Subject: ${input.subject}
      Body: 
      ---
      ${input.body}
      ---
      ================================
    `);

    // For this example, we'll just simulate a successful send.
    return {
      success: true,
      message: `Email successfully simulated for: ${input.to}`,
    };
  }
);
