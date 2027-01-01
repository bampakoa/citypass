import { Component, inject, model, viewChild } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTimepickerModule } from '@angular/material/timepicker';
import { Parking } from '../../parking';
import { AiCreatorDialog } from './ai-creator-dialog';

@Component({
  selector: 'app-ticket',
  imports: [
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatTimepickerModule,
    MatButtonModule,
    MatDialogModule
  ],
  templateUrl: './tickets.html',
  styleUrl: './tickets.scss'
})
export class Tickets {
  private readonly parkingService = inject(Parking);
  private readonly dialog = inject(MatDialog);
  private readonly form = viewChild.required(NgForm);

  readonly plateNo = model('');
  readonly arrival = model<Date>(new Date());
  readonly location = model('');

  async add() {
    const saved = await this.parkingService.createTicket({
      plateNo: this.plateNo(),
      arrival: this.arrival(),
      location: this.location()
    });
    if (saved) {
      this.form().reset();
    }
  }

  openAiCreator() {
    this.dialog.open(AiCreatorDialog, {
      width: '480px'
    });
  }
}
