import type { Example, Resource } from './types';

// null is the merchant the model has to work out.
export const examples: Record<string, Example> = {
  'Planning a trip': {
    tx: [
      ['Mon 08:05', 'Coffee shop', '$5 to $10', 'Tap to pay'],
      ['Wed 21:12', null, '$250 to $500', 'Online'],
      ['Wed 21:20', 'Hotel', '$250 to $500', 'Online'],
    ],
    guesses: [
      ['Airline', 46],
      ['Travel agency', 28],
      ['Car rental', 15],
    ],
  },
  'Moving home': {
    tx: [
      ['Sat 09:30', 'Truck rental', '$75 to $100', 'Chip'],
      ['Sat 11:05', null, '$100 to $250', 'Chip'],
      ['Sun 14:40', 'Furniture', '$500 to $1,000', 'Online'],
    ],
    guesses: [
      ['Hardware store', 41],
      ['Home goods', 30],
      ['Fuel', 12],
    ],
  },
  'Working week': {
    tx: [
      ['Mon 07:10', 'Transit', '$2 to $5', 'Tap to pay'],
      ['Mon 12:25', null, '$10 to $20', 'Tap to pay'],
      ['Mon 18:02', 'Transit', '$2 to $5', 'Tap to pay'],
    ],
    guesses: [
      ['Lunch spot', 38],
      ['Pharmacy', 21],
      ['Grocery', 17],
    ],
  },
};

export const resources: Record<string, Resource[]> = {
  'I lead': [
    [
      'Large language models explained briefly',
      '3Blue1Brown, video, 8 minutes',
      'The close cousin of our model. It guesses the next word, ours guesses hidden pieces.',
      'https://www.3blue1brown.com/lessons/mini-llm/',
    ],
    [
      'Why banks are building transaction foundation models',
      'NVIDIA blog, article',
      'Why financial firms are investing in this kind of model.',
      'https://blogs.nvidia.com/blog/financial-institutions-transaction-foundation-models/',
    ],
  ],
  'I own a business area': [
    [
      'How to build transaction foundation models in banking',
      'Thoughtworks, article',
      'The steps from data to first use case.',
      'https://www.thoughtworks.com/insights/articles/how-to-build-transaction-foundation-models-in-banking-and-payments',
    ],
    [
      'Machine Learning Crash Course',
      'Google, course, about 15 hours',
      'Core ideas with short videos and exercises. Skip to the parts you need.',
      'https://developers.google.com/machine-learning/crash-course',
    ],
    [
      'Neural networks',
      '3Blue1Brown, video series',
      'How a network learns, shown in animation.',
      'https://3blue1brown.com/topics/neural-networks',
    ],
  ],
  'I build': [
    [
      'PRAGMA: Revolut foundation model',
      'arXiv, paper',
      'An encoder-only model for banking events, and how it was evaluated.',
      'https://arxiv.org/abs/2604.08649',
    ],
    [
      'Build your own transaction foundation model',
      'NVIDIA, technical blog',
      'A worked example with a decoder. Its pooling and loss do not carry over to an encoder.',
      'https://developer.nvidia.com/blog/build-your-own-transaction-foundation-model-for-financial-intelligence/',
    ],
    [
      'Neural networks: zero to hero',
      'Andrej Karpathy, course',
      'Build a GPT-style model from scratch in Python.',
      'https://karpathy.ai/zero-to-hero.html',
    ],
    [
      'PyTorch performance tuning guide',
      'PyTorch, tutorial',
      'Faster data loading and better GPU use.',
      'https://docs.pytorch.org/tutorials/recipes/recipes/tuning_guide.html',
    ],
    [
      'Hugging Face courses',
      'Hugging Face, free courses',
      'Tokenizers, transformers and fine-tuning, with notebooks.',
      'https://huggingface.co/learn',
    ],
  ],
};
