
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, Plus } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import emailjs from '@emailjs/browser';
import { format } from 'date-fns';

export function PickupCalendar() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [docNumber, setDocNumber] = useState('');
  const [name, setName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [pickupDateTime, setPickupDateTime] = useState('');
  const { toast } = useToast();

  const handleAddEvent = async () => {
    if (!docNumber || !name || !contactInfo || !pickupDateTime) {
      toast({
        title: 'Missing Information',
        description: 'Please fill out all fields to schedule the pickup.',
        variant: 'destructive',
      });
      return;
    }

    const newEventDate = new Date(pickupDateTime);
    if (isNaN(newEventDate.getTime())) {
      toast({
        title: 'Invalid Date',
        description: 'Please enter a valid date and time.',
        variant: 'destructive',
      });
      return;
    }
    
    setIsSending(true);
    
    const emailjsServiceId = 'service_tsfbjju';
    const emailjsTemplateId = 'template_uq16akn';
    const emailjsPublicKey = '93-aYvgbxAJDfCdxl';

    emailjs.init(emailjsPublicKey);

    const templateParams = {
        to_email: contactInfo,
        citizen_name: name,
        document_number: docNumber,
        pickup_date: format(newEventDate, 'MMMM d, yyyy'),
        pickup_time: format(newEventDate, 'h:mm a'),
        year: new Date().getFullYear().toString()
    };
    
    try {
        await emailjs.send(emailjsServiceId, emailjsTemplateId, templateParams);
        
        toast({
            title: 'Notification Sent!',
            description: `An email has been sent to ${contactInfo}.`,
        });

        setIsAddDialogOpen(false);
        setDocNumber('');
        setName('');
        setContactInfo('');
        setPickupDateTime('');

    } catch (error: any) {
        console.error('Failed to send email via EmailJS:', error);
        toast({
            title: 'An Error Occurred',
            description: error.text || 'Could not send the email notification. Please try again.',
            variant: 'destructive',
        });
    } finally {
        setIsSending(false);
    }
  };

  return (
    <div>
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogTrigger asChild>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Manually Add Pickup Event
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Pickup Event</DialogTitle>
            <DialogDescription>
              Fill in the details below. An email notification will be sent
              automatically.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="doc-number">Document Number</Label>
              <Input
                id="doc-number"
                placeholder="e.g., T-12345"
                value={docNumber}
                onChange={(e) => setDocNumber(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                placeholder="e.g., Juan Dela Cruz"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-info">Contact Email</Label>
              <Input
                id="contact-info"
                type="email"
                placeholder="juan.cruz@example.com"
                value={contactInfo}
                onChange={(e) => setContactInfo(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pickup-datetime">Pickup Date & Time</Label>
              <Input
                id="pickup-datetime"
                type="datetime-local"
                value={pickupDateTime}
                onChange={(e) => setPickupDateTime(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              onClick={() => setIsAddDialogOpen(false)}
              variant="outline"
              disabled={isSending}
            >
              Cancel
            </Button>
            <Button onClick={handleAddEvent} disabled={isSending}>
              {isSending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Plus className="mr-2 h-4 w-4" />
              )}
              {isSending ? 'Sending Email...' : 'Add New Pickup Event'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
