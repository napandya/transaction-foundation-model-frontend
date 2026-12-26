import { useRouteError } from 'react-router';
import Nav from '../components/Nav';
import { Head } from '../components/ui';
import { errorText } from '../export/files';

export default function ErrorPage() {
  const error = useRouteError();
  return (
    <>
      <Nav />
      <main id="main" className="width page">
        <Head
          title="This page stopped working"
          sub={`Reload to try again. Details: ${errorText(error)}`}
        />
        <div>
          <button className="btn white" type="button" onClick={() => window.location.reload()}>
            Reload
          </button>
        </div>
      </main>
    </>
  );
}
