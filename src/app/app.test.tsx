import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { describe, expect, it } from 'vitest';
import { routes } from './routes';

const open = (path: string) =>
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />);
const heading = (name: RegExp | string) =>
  screen.findByRole('heading', { level: 1, name }, { timeout: 5000 });

describe('every page', () => {
  it.each([
    ['/', /reads transactions like language/],
    ['/runs', /^Runs: 1 finished, 1 training, 1 never started$/],
    ['/runs/demo-0003', /Training finished/],
    ['/runs/demo-0003/training', /levelled off/],
    ['/runs/demo-0003/compute', /barely draw power/],
    ['/runs/demo-0003/checkpoints', /3 checkpoints saved/],
    ['/runs/demo-0003/data', /Data is in place/],
    ['/runs/demo-0004/compute', /No GPU telemetry yet/],
    ['/runs/demo-0002/training', /No training metrics yet/],
    ['/evals', /Is the model any good/],
    ['/present', /something you can present/],
    ['/learn', /plain words/],
    ['/brief', /leadership should remember/],
    ['/team', /people behind the model/],
    ['/runs/missing', /no page here/],
    ['/nowhere', /no page here/],
  ])('%s renders with no accessibility errors', async (path, name) => {
    const { container } = open(path);
    expect(await heading(name)).toBeVisible();
    // jsdom does not compute colours, so contrast is checked in a browser instead.
    const { violations } = await axe.run(container, {
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.html ?? ''}`)).toEqual([]);
  });
});

it('switches run from the picker and keeps the tab', async () => {
  open('/runs/demo-0003/compute');
  await heading(/barely draw power/);
  await userEvent.selectOptions(screen.getByLabelText('Run'), 'demo-0004');
  expect(await heading('No GPU telemetry yet')).toBeVisible();
});

it('changes the slides with the chosen audience', async () => {
  open('/present');
  await heading(/something you can present/);
  expect(screen.getByText(/^Slide 1 of/)).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Needs attention' })).toBeNull();
  await userEvent.click(
    within(screen.getByRole('group', { name: 'Who is it for?' })).getByRole('button', {
      name: 'Technical team',
    }),
  );
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'Needs attention' })).toBeVisible(),
  );
});
