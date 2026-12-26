import { useState } from 'react';
import Nav from '../../components/Nav';
import { Choice, Head } from '../../components/ui';
import { resources } from '../../content';
import type { Pair } from '../../content/types';
import { keysAsOptions } from '../../lib/options';

const WORDS: Pair[] = [
  ['Token', 'A small piece of a transaction, such as the merchant type or amount band.'],
  ['Training', 'Hiding parts of the history and correcting each guess, over and over.'],
  ['Loss', 'How wrong the guesses are. Lower is better.'],
  [
    'Embedding',
    'A list of numbers that sums up one customer. The encoder makes it, and the offer model uses it.',
  ],
  [
    'Encoder',
    'A model that reads a whole history at once and describes it. It does not write or generate.',
  ],
  ['Step', 'One round of guessing and correcting.'],
  ['Checkpoint', 'A saved copy of the model, like a save point in a game.'],
  ['Eval', 'An exam on questions the model has not seen.'],
  ['Baseline', 'What we do today. The model has to beat it.'],
  ['GPU utilisation', 'How often a chip has any work. It does not show how hard it works.'],
  ['HBM', 'Fast memory on the GPU that holds the model and its data.'],
  [
    'Leakage',
    'When a test accidentally shows the model the answer. It makes a bad model look good.',
  ],
];
export default function LearnPage() {
  const [who, setWho] = useState(Object.keys(resources)[0] ?? '');
  return (
    <>
      <title>Learn | Transaction foundation model</title>
      <Nav />
      <main id="main" className="width page">
        <Head
          title="Understand the model, in plain words"
          sub="These words explain most of this app."
        />
        <div className="cards">
          {WORDS.map(([a, b]) => (
            <section key={a} className="card" style={{ minHeight: 150 }}>
              <h2 className="big" style={{ fontSize: 34 }}>
                {a}
              </h2>
              <p className="soft" style={{ fontSize: 17 }}>
                {b}
              </p>
            </section>
          ))}
        </div>
        <section className="section" style={{ paddingTop: 56, gap: 24 }}>
          <div className="split">
            <h2 className="xl">Go further</h2>
            <Choice
              label="Your role"
              options={keysAsOptions(resources)}
              value={who}
              onChange={setWho}
            />
          </div>
          <div>
            {(resources[who] ?? []).map(([t, m, d, u]) => (
              <a key={u} className="res" href={u} target="_blank" rel="noreferrer">
                <b>{t}</b>
                <i>{m}</i>
                <span>{d}</span>
              </a>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
