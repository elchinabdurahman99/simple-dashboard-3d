import { NavLink, Outlet } from 'react-router-dom';

function Layout() {
  return (
    <div className="app-root">
      <header className="app-header">
        <h1 className="app-title">Simple Dashboard 3D</h1>
        <nav aria-label="Main navigation" className="app-nav">
          <NavLink
            to="/"
            end
            className={({ isActive }) => (isActive ? 'nav-link nav-link-active' : 'nav-link')}
          >
            Designers
          </NavLink>
          <NavLink
            to="/editor"
            className={({ isActive }) => (isActive ? 'nav-link nav-link-active' : 'nav-link')}
          >
            Editor (3D)
          </NavLink>
        </nav>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;

