import { computed, Service, signal } from '@angular/core';
import { Ticket } from './ticket';

const INITIAL_TICKETS: Ticket[] = [
  {
    id: 'mock-1',
    plateNo: 'ABC-1234',
    arrival: new Date('2027-01-02T09:15:00'),
    location: 'Level 1 - A04',
  },
  {
    id: 'mock-2',
    plateNo: 'XYZ-5678',
    arrival: new Date('2027-01-02T10:30:00'),
    location: 'Level 2 - B12',
  },
  {
    id: 'mock-3',
    plateNo: 'KLM-9012',
    arrival: new Date('2027-01-02T11:45:00'),
    location: 'Level 1 - C02',
  },
  {
    id: 'mock-4',
    plateNo: 'JHG-3456',
    arrival: new Date('2027-01-02T13:10:00'),
    location: 'Level 3 - D07',
  },
];

@Service()
export class TicketStore {
  private readonly state = signal<Ticket[]>(INITIAL_TICKETS);

  readonly tickets = computed(() =>
    [...this.state()].sort((a, b) => b.arrival.getTime() - a.arrival.getTime()),
  );

  add(ticket: Ticket): Ticket {
    const newTicket: Ticket = {
      ...ticket,
      id: ticket.id ?? crypto.randomUUID(),
    };
    this.state.update((list) => [...list, newTicket]);
    return newTicket;
  }
}
