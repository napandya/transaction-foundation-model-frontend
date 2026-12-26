import type { Content, Person } from './types';

// Public wording. Everything in [brackets] is a blank to fill in, in program.local.ts if it is private.
const blank: Person = {
  name: '[Name]',
  title: '[Title]',
  bio: '[Role on the program, background, and what to ask them about.]',
};

export const defaults: Content = {
  program: {
    classification: '[Classification]',
    tagline: 'It learns the patterns in payment activity once, so many decisions can build on it.',
    statement: '[One sentence on what this program changes, and for whom.]',
    facts: [
      ['Sponsor', '[Name, title]'],
      ['Business line', '[Business line]'],
      ['First use', '[First decision the model will support]'],
      ['Success measure', '[Metric, baseline and target]'],
      ['Next milestone', '[Milestone, date]'],
    ],
  },
  teams: [
    {
      name: 'Engineering',
      owns: 'Builds the training pipeline, runs the GPU server and maintains this app.',
      people: [blank, blank, blank, blank],
    },
    {
      name: 'Data science',
      owns: 'Designs the model, chooses what it learns from and measures how good it is.',
      people: [blank, blank, blank, blank],
    },
    {
      name: 'Data engineering',
      owns: 'Sources transaction data, turns it into tokens and keeps it traceable.',
      people: [blank, blank, blank, blank],
    },
    {
      name: 'Business',
      owns: 'Chooses the use cases and sets the measure of success.',
      people: [blank, blank, blank, blank],
    },
    {
      name: 'TPM and program management',
      owns: 'Runs the plan, tracks risks and dependencies, and reports to leadership.',
      people: [blank, blank, blank, blank],
    },
  ],
  brief: {
    runId: '',
    date: '[date]',
    author: '[author]',
    title: '[The one thing leadership should remember]',
    lead: '[Two or three sentences: what happened, what it means, and what is still open.]',
    known: [
      ['[First thing that is proven]', '[The evidence]'],
      ['[Second thing that is proven]', '[The evidence]'],
    ],
    unknown: [
      ['[First open question]', '[What would answer it]'],
      ['[Second open question]', '[What would answer it]'],
    ],
    decisions: [
      ['[First decision]', '[Why it is needed now]'],
      ['[Second decision]', '[Why it is needed now]'],
    ],
    next: [
      ['[First milestone]', '[What it proves]'],
      ['[Second milestone]', '[What it proves]'],
    ],
  },
};
