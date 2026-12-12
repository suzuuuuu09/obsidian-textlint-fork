import { TextlintWorker, WorkerManager } from './worker';

let lintTimer: ReturnType<typeof setTimeout>;

export const runLint = (worker: TextlintWorker, text: string, id: string) => {
  clearTimeout(lintTimer);
  lintTimer = setTimeout(() => {
    run(worker, text, id);
  }, 100);
};

const run = (worker: TextlintWorker, text: string, id: string) => {
  WorkerManager.postLintTextToWorker(worker, text, id);
};
