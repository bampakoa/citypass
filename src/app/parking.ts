import { Inject, Injectable, signal } from '@angular/core';
import {
  ChatSession,
  FunctionDeclarationsTool,
  getAI,
  getGenerativeModel,
  Schema
} from 'firebase/ai';
import { FirebaseApp } from 'firebase/app';
import {
  addDoc,
  collection,
  Firestore,
  getDocs,
  getFirestore,
  orderBy,
  query,
  Timestamp
} from 'firebase/firestore/lite';
import { Ticket } from './ticket';

export interface ChatMessage {
  sender: 'user' | 'agent' | 'error';
  text: string;
}

@Injectable({
  providedIn: 'root'
})
export class Parking {
  readonly tickets = signal<Ticket[]>([]);
  readonly messages = signal<ChatMessage[]>([
    {
      sender: 'agent',
      text: 'Hi! Describe a parking ticket (plate number, arrival time, and location) and I will add it for you.'
    }
  ]);
  private readonly db: Firestore;
  private readonly chat: ChatSession;

  constructor(@Inject('FIREBASE_APP') firebaseApp: FirebaseApp) {
    this.db = getFirestore(firebaseApp);
    void this.loadTickets();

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

  async loadTickets(): Promise<void> {
    try {
      const ticketsQuery = query(collection(this.db, 'tickets'), orderBy('arrival', 'desc'));
      const snapshot = await getDocs(ticketsQuery);
      this.tickets.set(
        snapshot.docs.map((doc) => {
          const data = doc.data();
          const arrival = data['arrival'];
          return {
            id: doc.id,
            plateNo: String(data['plateNo'] ?? ''),
            arrival: arrival instanceof Timestamp ? arrival.toDate() : new Date(arrival),
            location: String(data['location'] ?? '')
          };
        })
      );
    } catch (error) {
      this.addMessage({
        sender: 'error',
        text: error instanceof Error ? error.message : 'Failed to load tickets'
      });
    }
  }

  async createTicket(ticket: Ticket): Promise<boolean> {
    try {
      await addDoc(collection(this.db, 'tickets'), {
        plateNo: ticket.plateNo,
        arrival: ticket.arrival,
        location: ticket.location
      });

      await this.loadTickets();

      this.addMessage({
        sender: 'agent',
        text: 'Ticket Added: ' + ticket.plateNo
      });
      return true;
    } catch (error) {
      this.addMessage({
        sender: 'error',
        text: error instanceof Error ? error.message : 'Failed to save ticket'
      });
      return false;
    }
  }
}
