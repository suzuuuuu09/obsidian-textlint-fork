import { EditorState, StateEffect, StateField, Transaction } from '@codemirror/state';
import { TextlintWorkerCommandResponseLint } from '@textlint/script-compiler';

type State = {
  requestId: string | null;
  document: string;
  response: TextlintWorkerCommandResponseLint['result'];
};

const getDefaultState = (): State => {
  return {
    requestId: null,
    document: '',
    response: { filePath: '', messages: [] },
  };
};

export const textlintResponseEffect = StateEffect.define<{
  requestId: string;
  document: string;
  response: State['response'];
}>();
export const resetTextlintResponseEffect = StateEffect.define();

export const textlintResponseField = StateField.define<State>({
  create(state: EditorState): State {
    return getDefaultState();
  },
  update(oldValue: State, transaction: Transaction): State {
    let response = oldValue;

    for (const effect of transaction.effects) {
      if (effect.is(resetTextlintResponseEffect)) {
        response = getDefaultState();
      }
      if (effect.is(textlintResponseEffect)) {
        response = {
          requestId: effect.value.requestId,
          document: effect.value.document,
          response: effect.value.response,
        };
      }
    }
    return response;
  },
});
