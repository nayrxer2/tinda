import { transition } from "../domain/operations";
import type {
  ApplicationState,
  OperationResult,
  StoreCommand,
} from "../domain/types";

export interface StoreRepository {
  getSnapshot(): ApplicationState;
  subscribe(listener: () => void): () => void;
  execute(command: StoreCommand): OperationResult;
}

export class InMemoryStoreRepository implements StoreRepository {
  private snapshot: ApplicationState;
  private readonly listeners = new Set<() => void>();

  constructor(initialState: ApplicationState) {
    this.snapshot = initialState;
  }

  getSnapshot = (): ApplicationState => this.snapshot;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  execute = (command: StoreCommand): OperationResult => {
    const result = transition(this.snapshot, command);

    if (result.result.ok && result.state !== this.snapshot) {
      this.snapshot = result.state;
      this.listeners.forEach((listener) => listener());
    }

    return result.result;
  };
}
