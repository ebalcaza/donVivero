import { Link } from 'react-router-dom';
import { EmptyState } from '../components/Feedback';

export function NotFoundPage() {
  return (
    <EmptyState title="Página no encontrada">
      <Link to="/" className="text-primary underline">
        Volver a los productos
      </Link>
    </EmptyState>
  );
}
