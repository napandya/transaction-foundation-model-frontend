import { Suspense } from 'react';
import { Outlet, ScrollRestoration } from 'react-router';
import Nav from '../components/Nav';

function skipToMain() {
  const main = document.getElementById('main');
  if (!main) return;
  main.tabIndex = -1;
  main.focus();
}

export default function Layout() {
  return (
    <>
      <button type="button" className="skip" onClick={skipToMain}>
        Skip to content
      </button>
      <Suspense fallback={<Nav />}>
        <Outlet />
      </Suspense>
      <ScrollRestoration />
    </>
  );
}
