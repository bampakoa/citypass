import { inject, Inject, Injectable, signal } from '@angular/core';
import {
  ChatSession,
  FunctionDeclarationsTool,
  getAI,
  getGenerativeModel,
  Schema
} from 'firebase/ai';
import { FirebaseApp } from 'firebase/app';
import { Ticket } from './ticket';
import { TicketStore } from './ticket-store';

export interface ChatMessage {
  sender: 'user' | 'agent' | 'error';
  text: string;
}

@Injectable({
  providedIn: 'root'
})
export class Parking {
  private readonly ticketStore = inject(TicketStore);
  readonly tickets = this.ticketStore.tickets;
  readonly messages = signal<ChatMessage[]>([
    {
      sender: 'agent',
      text: 'Hi! Describe a parking ticket (plate number, arrival time, and location) and I will add it for you.'
    }
  ]);
  private readonly chat: ChatSession;

  constructor(@Inject('FIREBASE_APP') firebaseApp: FirebaseApp) {

    const toolset: FunctionDeclarationsTool = {
      functionDeclarations: [
        {
          name: 'addTicket',
          description: 'Add one ticket',
          parameters: Schema.object({
            properties: {
              plateNo: Schema.string(),
              arrival: Schema.string(),
              location: Schema.string()
            }
          }),
          functionReference: async (args: Record<string, string>) => {
            const ticket: Ticket = {
              plateNo: args['plateNo'],
              arrival: new Date(args['arrival']),
              location: args['location']
            };
            const success = await this.createTicket(ticket);
            return {
              success,
              plateNo: ticket.plateNo,
              arrival: args['arrival'],
              location: ticket.location
            };
          }
        }
      ]
    };
    const instructions = `
      Welcome to citypass.
      You are an agent for this car parking validator.
      You will assist users by submitting parking tickets.
      You can also convert date phrases to ISO strings.
    `;

    const ai = getAI(firebaseApp);

    const model = getGenerativeModel(ai, {
      model: 'gemini-helium',
      systemInstruction: instructions,
      tools: [toolset]
    });

    this.chat = model.startChat();
  }

  private addMessage(message: ChatMessage): void {
    this.messages.update((list) => [...list, message]);
  }

  async ask(prompt: string): Promise<void> {
    this.addMessage({ sender: 'user', text: prompt });
    try {
      const result = await this.chat.sendMessage(prompt);
      const text = result.response.text();
      if (text) {
        this.addMessage({ sender: 'agent', text });
      }
    } catch (error) {
      this.addMessage({
        sender: 'error',
        text: error instanceof Error ? error.message : 'Failed to create ticket'
      });
    }
  }

  createTicket(ticket: Ticket): boolean {
    this.ticketStore.add(ticket);
    return true;
  }
}
