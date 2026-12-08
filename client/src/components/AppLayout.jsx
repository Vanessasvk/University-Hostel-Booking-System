import { Outlet } from 'react-router-dom';
import TabBar from './TabBar';

// Wraps every student page: phone-width column + bottom navigation.
export default function AppLayout() {
  return (
    <div className="app">
      <main className="page">
        <Outlet />
      </main>
      <TabBar />
    </div>
  );
}
