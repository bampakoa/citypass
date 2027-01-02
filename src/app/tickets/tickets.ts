import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { TicketStore } from '../ticket-store';

@Component({
  selector: 'app-tickets',
  imports: [MatTableModule, DatePipe],
  templateUrl: './tickets.html',
  styleUrl: './tickets.scss'
})
export class Tickets {
  private readonly ticketStore = inject(TicketStore);

  readonly displayedColumns = ['plateNo', 'arrival', 'location'];
  readonly tickets = this.ticketStore.tickets;
}
