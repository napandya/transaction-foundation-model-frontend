import { lazy } from 'react';
import type { RouteObject } from 'react-router';
import NotFound from '../components/NotFound';
import ErrorPage from './ErrorPage';
import Layout from './Layout';
import RunsProvider from './RunsProvider';

const HomePage = lazy(() => import('../features/home/HomePage'));
const RunsPage = lazy(() => import('../features/runs/RunsPage'));
const RunPage = lazy(() => import('../features/runs/RunPage'));
const EvalsPage = lazy(() => import('../features/evals/EvalsPage'));
const PresentPage = lazy(() => import('../features/present/PresentPage'));
const LearnPage = lazy(() => import('../features/learn/LearnPage'));
const BriefPage = lazy(() => import('../features/brief/BriefPage'));
const TeamPage = lazy(() => import('../features/team/TeamPage'));

export const routes: RouteObject[] = [
  {
    element: <Layout />,
    errorElement: <ErrorPage />,
    children: [
      {
        element: <RunsProvider />,
        children: [
          { path: '/', element: <HomePage /> },
          { path: '/runs', element: <RunsPage /> },
          { path: '/runs/:id/:tab?', element: <RunPage /> },
          { path: '/evals/:id?', element: <EvalsPage /> },
          { path: '/present/:id?', element: <PresentPage /> },
        ],
      },
      { path: '/learn', element: <LearnPage /> },
      { path: '/brief', element: <BriefPage /> },
      { path: '/team', element: <TeamPage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
];
