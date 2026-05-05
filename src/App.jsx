import { useEffect, useState } from 'react';
import AdminPanel from './pages/AdminPanel.jsx';
import WebsiteDemo from './pages/WebsiteDemo.jsx';

function normalizeBasePath(value = '/') {
  if (!value || value === '/') return '';
  return `/${value.replace(/^\/|\/$/g, '')}`;
}

const basePath = normalizeBasePath(import.meta.env.BASE_URL);

function routeFromLocation(pathname) {
  if (basePath && pathname.startsWith(basePath)) {
    return pathname.slice(basePath.length) || '/';
  }

  return pathname || '/';
}

function publicPath(route) {
  if (!basePath) return route;
  return `${basePath}${route === '/' ? '' : route}`;
}

function useRoute() {
  const [path, setPath] = useState(routeFromLocation(window.location.pathname));

  useEffect(() => {
    const handlePopState = () => setPath(routeFromLocation(window.location.pathname));
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  function navigate(nextPath) {
    window.history.pushState({}, '', publicPath(nextPath));
    setPath(nextPath);
  }

  return { path, navigate };
}

export default function App() {
  const { path, navigate } = useRoute();

  if (path.startsWith('/admin')) {
    return <AdminPanel navigate={navigate} />;
  }

  return <WebsiteDemo navigate={navigate} />;
}
