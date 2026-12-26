import { Link } from 'react-router';
import Nav from './Nav';
import { Head } from './ui';

export default function NotFound() {
  return (
    <>
      <title>Page not found | Transaction foundation model</title>
      <Nav />
      <main id="main" className="width page">
        <Head
          title="There is no page here"
          sub="The run or page in this link does not exist. It may have been removed, or the link may be cut short."
        />
        <div className="btns">
          <Link className="btn white" to="/runs">
            See all runs
          </Link>
          <Link className="btn" to="/">
            Go to Home
          </Link>
        </div>
      </main>
    </>
  );
}
