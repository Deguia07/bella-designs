import { Link } from 'react-router-dom';

// Official "bd · BELLA DESIGNS" logo (transparent PNGs cropped from the supplied logo).
export default function Logo({ onClick, light = false, className = '' }) {
  return (
    <Link to="/" className={`logo ${className}`} onClick={onClick} aria-label="Bella Designs home">
      <img
        src={light ? '/images/logo-light.png' : '/images/logo.png'}
        alt="Bella Designs"
        width="501"
        height="183"
      />
    </Link>
  );
}
