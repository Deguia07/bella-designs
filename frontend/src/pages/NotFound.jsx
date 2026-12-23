import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="page">
      <div className="container">
        <div className="empty-state lg">
          <img src="/images/logo.png" alt="Bella Designs" className="notfound-logo" />
          <h1 className="h-serif">Page not found</h1>
          <p>The page you're looking for doesn't exist or has moved.</p>
          <div className="row-gap">
            <Link to="/" className="btn btn-primary">Back to Home</Link>
            <Link to="/shop" className="btn btn-outline">Shop Products</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
