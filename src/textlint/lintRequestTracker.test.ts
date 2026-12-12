import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { LintRequestTracker } from './lintRequestTracker.ts';

describe('LintRequestTracker', () => {
  it('rejects a result while an editor is composing', () => {
    const tracker = new LintRequestTracker<string>();
    const request = tracker.createRequest('editor', 'before');

    assert.equal(tracker.shouldAcceptResponse(request, 'editor', 'before', true), false);
  });

  it('invalidates a pre-composition result until a fresh request is accepted', () => {
    const tracker = new LintRequestTracker<string>();
    const beforeComposition = tracker.createRequest('editor', 'before');

    tracker.startComposition(true);
    assert.equal(tracker.shouldAcceptResponse(beforeComposition, 'editor', 'before', false), false);
    assert.equal(tracker.canDispatchDiagnostics(false), false);

    assert.equal(tracker.endComposition(), true);
    const afterComposition = tracker.createRequest('editor', 'after');
    assert.equal(tracker.shouldAcceptResponse(afterComposition, 'editor', 'after', false), true);

    tracker.markResponseAccepted(afterComposition);
    assert.equal(tracker.canDispatchDiagnostics(false), true);
  });

  it('rejects a request created during composition after composition ends', () => {
    const tracker = new LintRequestTracker<string>();
    tracker.startComposition(true);
    const duringComposition = tracker.createRequest('editor', 'during');

    tracker.endComposition();

    assert.equal(tracker.shouldAcceptResponse(duringComposition, 'editor', 'during', false), false);
  });

  it('rejects results for a different editor or document', () => {
    const tracker = new LintRequestTracker<string>();
    const request = tracker.createRequest('editor-a', 'expected');

    assert.equal(tracker.shouldAcceptResponse(request, 'editor-b', 'expected', false), false);
    assert.equal(tracker.shouldAcceptResponse(request, 'editor-a', 'changed', false), false);
  });

  it('rejects a response when a newer request exists', () => {
    const tracker = new LintRequestTracker<string>();
    const first = tracker.createRequest('editor', 'first');
    const second = tracker.createRequest('editor', 'second');

    assert.equal(tracker.shouldAcceptResponse(first, 'editor', 'first', false), false);
    assert.equal(tracker.shouldAcceptResponse(second, 'editor', 'second', false), true);
  });

  it('allows an old response after composition when relint is not requested', () => {
    const tracker = new LintRequestTracker<string>();
    const request = tracker.createRequest('editor', 'text');

    tracker.startComposition(false);
    assert.equal(tracker.endComposition(), false);

    assert.equal(tracker.canDispatchDiagnostics(false), true);
    assert.equal(tracker.shouldAcceptResponse(request, 'editor', 'text', false), false);
  });
});
