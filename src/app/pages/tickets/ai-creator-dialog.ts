import { Component, inject, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Parking } from '../../parking';

@Component({
  selector: 'app-ai-creator-dialog',
  imports: [
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule
  ],
  template: `
    <h2 mat-dialog-title>AI Creator</h2>
    <mat-dialog-content>
      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Ticket details</mat-label>
        <textarea
          matInput
          rows="3"
          placeholder="Enter ticket details"
          [(ngModel)]="prompt"
        ></textarea>
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button type="button" (click)="cancel()">Cancel</button>
      <button
        mat-flat-button
        type="button"
        [disabled]="!prompt()"
        (click)="submit()"
      >
        OK
      </button>
    </mat-dialog-actions>
  `,
  styles: `
    .full-width {
      width: 100%;
      margin-top: 8px;
    }
  `
})
export class AiCreatorDialog {
  private readonly parkingService = inject(Parking);
  private readonly dialogRef = inject(MatDialogRef<AiCreatorDialog>);

  readonly prompt = model('');

  cancel() {
    this.dialogRef.close();
  }

  async submit() {
    await this.parkingService.ask(this.prompt());
    this.prompt.set('');
    this.dialogRef.close();
  }
}
