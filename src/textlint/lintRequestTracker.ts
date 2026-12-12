export type LintRequest<TView> = {
  id: string;
  view: TView;
  document: string;
  compositionGeneration: number;
};

export class LintRequestTracker<TView> {
  private nextRequestId = 0;
  private latestRequest: LintRequest<TView> | null = null;
  private compositionGeneration = 0;
  private compositionStarted = false;
  private responsesInvalidated = false;
  private relintAfterComposition = false;

  createRequest(view: TView, document: string): LintRequest<TView> {
    const request: LintRequest<TView> = {
      id: String(++this.nextRequestId),
      view,
      document,
      compositionGeneration: this.compositionGeneration,
    };
    this.latestRequest = request;
    return request;
  }

  getRequest(requestId: string | undefined): LintRequest<TView> | undefined {
    if (!requestId || this.latestRequest?.id !== requestId) return;
    return this.latestRequest;
  }

  startComposition(relintAfterComposition: boolean) {
    this.compositionStarted = true;
    this.compositionGeneration++;
    this.responsesInvalidated = true;
    this.relintAfterComposition = relintAfterComposition;
  }

  endComposition() {
    this.compositionStarted = false;
    this.compositionGeneration++;

    const shouldRelint = this.relintAfterComposition;
    this.relintAfterComposition = false;
    if (!shouldRelint) this.responsesInvalidated = false;
    return shouldRelint;
  }

  shouldAcceptResponse(request: LintRequest<TView>, view: TView, document: string, composing: boolean) {
    return (
      this.latestRequest?.id === request.id &&
      request.view === view &&
      request.document === document &&
      request.compositionGeneration === this.compositionGeneration &&
      !this.compositionStarted &&
      !composing
    );
  }

  markResponseAccepted(request: LintRequest<TView>) {
    if (this.latestRequest?.id === request.id) this.responsesInvalidated = false;
  }

  canDispatchDiagnostics(composing: boolean) {
    return !this.compositionStarted && !composing && !this.responsesInvalidated;
  }
}
