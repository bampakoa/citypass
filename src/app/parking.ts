import { computed, inject, Inject, Injectable, signal } from '@angular/core';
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
import { MatSnackBar } from '@angular/material/snack-bar';
import { Ticket } from './ticket';

@Injectable({
  providedIn: 'root'
})
export class Parking {
  readonly tickets = signal<Ticket[]>([]);
  private readonly pendingCount = signal(0);
  readonly isLoading = computed(() => this.pendingCount() > 0);
  private readonly db: Firestore;
  private readonly chat: ChatSession;
  private readonly snackBar = inject(MatSnackBar);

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
          functionReference: (args: Record<string, string>) => {
            return this.createTicket({
              plateNo: args['plateNo'],
              arrival: new Date(args['arrival']),
              location: args['location']
            });
          }
        }
      ]
    };
    const instructions = `
      Welcome to citypass.
      You are an agent for this car parking validator.
      You will assist users by submitting parking tickets.
      You can convert date phrases to ISO strings and
      act as a geocode service to convert a location or address
      to coordinates long/lat.
    `;

    const ai = getAI(firebaseApp);

    const model = getGenerativeModel(ai, {
      model: 'gemini-3.8-flash',
      systemInstruction: instructions,
      tools: [toolset]
    });

    this.chat = model.startChat();
  }

  async ask(prompt: string) {
    this.pendingCount.update((count) => count + 1);
    try {
      await this.chat.sendMessage(prompt);
    } catch (error) {
      this.snackBar.open(
        error instanceof Error ? error.message : 'Failed to create ticket',
        'Close',
        { duration: 5000 }
      );
    } finally {
      this.pendingCount.update((count) => Math.max(0, count - 1));
    }
  }

  async loadTickets(): Promise<void> {
    this.pendingCount.update((count) => count + 1);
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
      this.snackBar.open(
        error instanceof Error ? error.message : 'Failed to load tickets',
        'Close',
        { duration: 5000 }
      );
    } finally {
      this.pendingCount.update((count) => Math.max(0, count - 1));
    }
  }

  async createTicket(ticket: Ticket): Promise<boolean> {
    this.pendingCount.update((count) => count + 1);
    try {
      await addDoc(collection(this.db, 'tickets'), {
        plateNo: ticket.plateNo,
        arrival: ticket.arrival,
        location: ticket.location
      });

      await this.loadTickets();

      this.snackBar.open('Ticket Added: ' + ticket.plateNo, 'Close', {
        duration: 4000
      });
      return true;
    } catch (error) {
      this.snackBar.open(
        error instanceof Error ? error.message : 'Failed to save ticket',
        'Close',
        { duration: 5000 }
      );
      return false;
    } finally {
      this.pendingCount.update((count) => Math.max(0, count - 1));
    }
  }
}
