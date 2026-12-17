import { Outlet } from 'react-router-dom';
import Bibi from './Bibi';
import TabBar from './TabBar';

// Wraps every student page: page column, navigation and the Bibi assistant.
export default function AppLayout() {
  return (
    <div className="app">
      <main className="page">
        <Outlet />
      </main>
      <TabBar />
      <Bibi />
    </div>
  );
}
