import { Gamepad2 } from 'lucide-react';
import { Link } from '../router';

export default function NetrunnerLink() {
  return (
    <Link to="/netrunner/" className="deck-link" title="Explore the interactive portfolio">
      <Gamepad2 size={19} aria-hidden="true" /> Netrunner
    </Link>
  );
}
