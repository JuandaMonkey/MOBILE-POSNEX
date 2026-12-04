/**
 * Identificador con el que la API reconoce un reintento y evita duplicados.
 * Los mismos datos conservan el identificador; si cambian, se genera otro.
 */
export class RequestKey {
  private id = '';
  private content = '';

  for(payload: unknown): string {
    const content = JSON.stringify(payload);
    if (content !== this.content) {
      this.content = content;
      this.id = crypto.randomUUID();
    }
    return this.id;
  }

  /** Tras guardar, una operación igual es nueva y necesita otro identificador. */
  reset(): void { this.content = ''; }
}
