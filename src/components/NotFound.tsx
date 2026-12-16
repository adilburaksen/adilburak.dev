import { ArrowLeft } from 'lucide-react';
import { Link } from '../router';

export default function NotFound() {
  return (
    <section className="page-missing">
      <div aria-hidden="true">4<span>0</span>4</div>
      <h1><span className="sr-only">404. </span>Page not found</h1>
      <Link to="/" className="button">
        <ArrowLeft aria-hidden="true" size={18} /> Back to home
      </Link>
    </section>
  );
}
