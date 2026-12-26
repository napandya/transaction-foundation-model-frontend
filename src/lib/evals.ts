export interface EvalSpec {
  id: string;
  name: string;
  question: string;
  measure: string;
  how: string;
}

// For an encoder trained on masked history. In run order: each group is only worth reading if the one before it passes.
export const EVAL_GROUPS: [group: string, tests: EvalSpec[]][] = [
  [
    'Is the test fair?',
    [
      {
        id: 'leakage',
        name: 'Leakage check',
        question: 'Could the answer have slipped into the input?',
        measure: 'Pass or fail',
        how: 'Test on new customers and later months. Cut each history at the moment of the offer. If this fails, ignore every other result.',
      },
    ],
  ],
  [
    'Did the encoder learn?',
    [
      {
        id: 'heldOutMaskedLoss',
        name: 'Held-out masked loss',
        question: 'Can it fill in blanks for customers it has never seen?',
        measure: 'Loss for each field',
        how: 'Compare with the training loss. A small gap is good. One average can hide a field it never learned.',
      },
      {
        id: 'maskedRecovery',
        name: 'Hidden-field recovery',
        question: 'How often does it name the hidden merchant, amount or time?',
        measure: 'Top-1 and top-5 accuracy for each field',
        how: "It has to beat two simple rules: the most common value, and this customer's own most common value.",
      },
      {
        id: 'embeddingHealth',
        name: 'Embedding health',
        question: 'Do different customers get different fingerprints?',
        measure: 'Effective rank, and same-customer match across two periods',
        how: 'If most customers look alike, the encoder has collapsed and nothing after this will work.',
      },
    ],
  ],
  [
    'Does it improve offers?',
    [
      {
        id: 'addedValue',
        name: "Added value over today's inputs",
        question: "Does adding the embedding beat today's inputs alone?",
        measure: 'PR-AUC on offer acceptance',
        how: "Score three versions on the same rows: today's inputs, embedding only, and both. Both has to beat today's inputs.",
      },
      {
        id: 'offerRanking',
        name: 'Offer ranking',
        question: 'Does the best offer come out on top?',
        measure: 'NDCG@3 and mAP, for each product',
        how: 'Compare with the order customers get today. Check each product, because a popular one can hide the rest.',
      },
      {
        id: 'calibration',
        name: 'Calibration',
        question: 'When it says 5%, do 5% accept?',
        measure: 'Calibration error and Brier score',
        how: 'A decision engine that weighs probability against value needs true probabilities, not only a good order.',
      },
    ],
  ],
  [
    'Is pretraining worth it?',
    [
      {
        id: 'pretrainingGain',
        name: 'Pretrained against untrained',
        question:
          'Does pretraining help, or would the same network trained from scratch do as well?',
        measure: 'PR-AUC gain at equal labels',
        how: 'No gain means the pretraining cost buys nothing for this task.',
      },
      {
        id: 'secondTask',
        name: 'A second task',
        question: 'Does the same encoder help with something other than offers?',
        measure: "That task's own metric",
        how: 'One task is a single-purpose model. Try attrition or spend change next.',
      },
    ],
  ],
  [
    'Does it pay?',
    [
      {
        id: 'policyValue',
        name: 'Offline policy value',
        question: 'What would its choices have earned on past traffic?',
        measure: 'SNIPS and doubly robust estimate, with a confidence range',
        how: 'It needs the probability of each offer that was shown. Without that log, this number cannot be trusted.',
      },
      {
        id: 'liveTest',
        name: 'Live test',
        question: 'Do real customers respond better?',
        measure: 'Extra acceptances and value against a control group',
        how: 'The only proof of business value. Run it after every test in the other groups passes.',
      },
    ],
  ],
  [
    'Is it safe to run?',
    [
      {
        id: 'fairness',
        name: 'Fairness',
        question: 'Does any customer group get worse treatment?',
        measure: 'Offer rate and calibration for each group',
        how: 'Look for the worst group, not the average. Legal and compliance choose the groups and limits.',
      },
      {
        id: 'stability',
        name: 'Stability over time',
        question: 'Does it hold up month after month?',
        measure: 'PR-AUC and score drift by month',
        how: 'Test on months after training ends. A steady slide sets how often to retrain.',
      },
      {
        id: 'serving',
        name: 'Speed and match in production',
        question: 'Is it fast enough, and are live scores the same as test scores?',
        measure: 'p99 latency, and live against offline score difference',
        how: 'Time the whole path: fetch history, tokenize, encode, score.',
      },
    ],
  ],
];
export const EVALS = EVAL_GROUPS.flatMap(([, tests]) => tests);
