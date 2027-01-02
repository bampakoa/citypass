import { Component, inject, model, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Parking } from '../parking';
import { Markdown } from './markdown';

@Component({
  selector: 'app-parking-assistant',
  imports: [
    FormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    Markdown,
  ],
  templateUrl: './parking-assistant.html',
  styleUrl: './parking-assistant.scss',
})
export class ParkingAssistant {
  private readonly parkingService = inject(Parking);

  readonly prompt = model('');
  readonly closed = output<void>();
  readonly isThinking = signal(false);
  readonly messages = this.parkingService.messages;

  close() {
    this.closed.emit();
  }

  async submit() {
    const text = this.prompt().trim();
    if (!text) {
      return;
    }

    this.prompt.set('');
    this.isThinking.set(true);
    try {
      await this.parkingService.ask(text);
    } finally {
      this.isThinking.set(false);
    }
  }
}
