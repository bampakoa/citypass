import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { Parking } from '../../parking';

@Component({
  selector: 'app-cars',
  imports: [MatTableModule, DatePipe],
  templateUrl: './cars.html',
  styleUrl: './cars.scss'
})
export class Cars {
  private readonly parkingService = inject(Parking);

  readonly displayedColumns = ['plateNo', 'arrival', 'location'];
  readonly tickets = this.parkingService.tickets;

  constructor() {
    void this.parkingService.loadTickets();
  }
}
