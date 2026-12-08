import { Button } from '../components/ui';

export default function NotFound() {
  return (
    <div className="app">
      <main className="page page--no-tabs" style={{ minHeight: '100vh', justifyContent: 'center', textAlign: 'center' }}>
        <h1 className="title">Page not found</h1>
        <p className="subtitle">The page you were looking for doesn’t exist.</p>
        <Button to="/">Go home</Button>
      </main>
    </div>
  );
}
