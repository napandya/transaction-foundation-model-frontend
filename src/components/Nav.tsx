import { Link, NavLink } from 'react-router';

const LINKS = [
  ['/', 'Home'],
  ['/runs', 'Runs'],
  ['/evals', 'Evals'],
  ['/learn', 'Learn'],
  ['/brief', 'Executive brief'],
  ['/team', 'Team'],
] as const;

export default function Nav() {
  return (
    <header className="nav width">
      <Link className="brand" to="/">
        <span className="logo" aria-hidden="true">
          TFM
        </span>
        <span>
          Transaction
          <br />
          foundation model
        </span>
      </Link>
      <nav className="links" aria-label="Main">
        {LINKS.map(([to, name]) => (
          <NavLink key={to} to={to} end={to === '/'}>
            {name}
          </NavLink>
        ))}
      </nav>
      <Link className="btn white" to="/present">
        Present or export
      </Link>
    </header>
  );
}
