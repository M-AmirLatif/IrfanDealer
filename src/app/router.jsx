import React, { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate, useRouteError } from 'react-router-dom';
import Layout from './Layout';
import NotFound from '../pages/NotFound';
import ProtectedRoute from '../components/admin/ProtectedRoute';
import AdminLayout from '../components/admin/AdminLayout';

/**
 * Automatically reload once if a stale hashed JS chunk fails to fetch after a deployment.
 */
function lazyWithRetry(importFn) {
  return lazy(async () => {
    const storageKey = 'umri_chunk_reload_attempted';
    try {
      const module = await importFn();
      if (typeof window !== 'undefined') {
        window.sessionStorage.removeItem(storageKey);
      }
      return module;
    } catch (error) {
      if (typeof window !== 'undefined' && !window.sessionStorage.getItem(storageKey)) {
        window.sessionStorage.setItem(storageKey, 'true');
        window.location.reload();
        return new Promise(() => {});
      }
      throw error;
    }
  });
}

function AdminLoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-300 text-sm">
      Loading dealer portal...
    </div>
  );
}

function AdminErrorFallback() {
  const error = useRouteError();
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-slate-100 px-4 text-center">
      <h1 className="text-xl font-bold mb-2">Page Update Available</h1>
      <p className="text-sm text-slate-400 max-w-md mb-5">
        {error?.message?.includes('dynamically imported module')
          ? 'A newer version of the site was just published. Tap below to load the latest version.'
          : 'Something went wrong while loading this page. Please reload and try again.'}
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition"
      >
        Reload Page
      </button>
    </div>
  );
}

// Lazy-loaded pages for optimized code splitting
const Home = lazyWithRetry(() => import('../pages/Home'));
const Properties = lazyWithRetry(() => import('../pages/Properties'));
const PropertyDetails = lazyWithRetry(() => import('../pages/PropertyDetails'));
const Areas = lazyWithRetry(() => import('../pages/Areas'));
const AreaDetails = lazyWithRetry(() => import('../pages/AreaDetails'));
const Dealers = lazyWithRetry(() => import('../pages/Dealers'));
const DealerProfile = lazyWithRetry(() => import('../pages/DealerProfile'));
const About = lazyWithRetry(() => import('../pages/About'));
const Contact = lazyWithRetry(() => import('../pages/Contact'));

// Admin pages
const AdminLogin = lazyWithRetry(() => import('../pages/admin/AdminLogin'));
const AdminDashboard = lazyWithRetry(() => import('../pages/admin/AdminDashboard'));
const PropertyForm = lazyWithRetry(() => import('../pages/admin/PropertyForm'));

export const router = createBrowserRouter([
  // Public Customer Facing Routes
  {
    path: '/',
    element: <Layout />,
    errorElement: (
      <Layout>
        <NotFound />
      </Layout>
    ),
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: 'properties',
        element: <Properties />,
      },
      {
        path: 'properties/:slug',
        element: <PropertyDetails />,
      },
      {
        path: 'areas',
        element: <Areas />,
      },
      {
        path: 'areas/:areaSlug',
        element: <AreaDetails />,
      },
      {
        path: 'dealers',
        element: <Dealers />,
      },
      {
        path: 'dealers/:dealerSlug',
        element: <DealerProfile />,
      },
      {
        path: 'about',
        element: <About />,
      },
      {
        path: 'contact',
        element: <Contact />,
      },
      // Shortcuts
      {
        path: 'buy',
        element: <Navigate to="/properties?listingType=sale" replace />,
      },
      {
        path: 'rent',
        element: <Navigate to="/properties?listingType=rent" replace />,
      },
      // 404 Catch-all
      {
        path: '*',
        element: <NotFound />,
      },
    ],
  },

  // Dedicated Admin Authentication
  {
    path: '/admin/login',
    errorElement: <AdminErrorFallback />,
    element: (
      <Suspense fallback={<AdminLoadingFallback />}>
        <AdminLogin />
      </Suspense>
    ),
  },

  // Protected Admin Portal (Irfan Umri only)
  {
    path: '/admin',
    errorElement: <AdminErrorFallback />,
    element: (
      <ProtectedRoute>
        <AdminLayout>
          <Suspense fallback={<AdminLoadingFallback />}>
            <AdminDashboard />
          </Suspense>
        </AdminLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/admin/properties',
    element: <Navigate to="/admin" replace />,
  },
  {
    path: '/admin/properties/new',
    errorElement: <AdminErrorFallback />,
    element: (
      <ProtectedRoute>
        <AdminLayout>
          <Suspense fallback={<AdminLoadingFallback />}>
            <PropertyForm />
          </Suspense>
        </AdminLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/admin/properties/:id/edit',
    errorElement: <AdminErrorFallback />,
    element: (
      <ProtectedRoute>
        <AdminLayout>
          <Suspense fallback={<AdminLoadingFallback />}>
            <PropertyForm />
          </Suspense>
        </AdminLayout>
      </ProtectedRoute>
    ),
  },
]);
