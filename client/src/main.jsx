import React, { Suspense, lazy, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { StoreProvider } from './store';
import { Header, Footer, Loading, Empty } from './components';
import { Home, Shop, Collections, ProductDetail, Wishlist, Info } from './catalog';
import { Auth, Cart, Checkout, Account, RequireAuth } from './commerce';
import './styles.css';
import './shoply.css';
import './retail.css';
const Admin = lazy(() => import('./admin'));
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    const titles = {
      '/': 'Your next favorites',
      '/shop': 'Shop',
      '/collections': 'Collections',
      '/wishlist': 'Wishlist',
      '/login': 'Sign in',
      '/cart': 'Cart',
      '/checkout': 'Checkout',
      '/account': 'My account',
      '/admin': 'Admin dashboard',
      '/about': 'About',
      '/help': 'Help and support',
      '/privacy': 'Privacy and terms',
      '/journal': 'Journal',
    };
    document.title =
      (titles[pathname] ||
        (pathname.startsWith('/product/') ? 'Product details' : 'Page not found')) + ' | Shoply';
  }, [pathname]);
  return null;
}
class ErrorBoundary extends React.Component {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? (
      <main className="page">
        <h1>Something went wrong.</h1>
        <p>Please reload the page to try again.</p>
        <button className="btn" onClick={() => window.location.reload()}>
          Reload
        </button>
      </main>
    ) : (
      this.props.children
    );
  }
}
function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <StoreProvider>
          <ScrollToTop />
          <a href="#content" className="skip-link">
            Skip to content
          </a>
          <Header />
          <div id="content">
            <Suspense
              fallback={
                <main className="page">
                  <Loading />
                </main>
              }
            >
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/shop" element={<Shop />} />
                <Route path="/collections" element={<Collections />} />
                <Route path="/product/:id" element={<ProductDetail />} />
                <Route path="/wishlist" element={<Wishlist />} />
                <Route path="/login" element={<Auth />} />
                <Route path="/cart" element={<Cart />} />
                <Route
                  path="/checkout"
                  element={
                    <RequireAuth>
                      <Checkout />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/account"
                  element={
                    <RequireAuth>
                      <Account />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <RequireAuth admin>
                      <Admin />
                    </RequireAuth>
                  }
                />
                {['about', 'help', 'privacy', 'journal'].map((type) => (
                  <Route key={type} path={`/${type}`} element={<Info type={type} />} />
                ))}
                <Route
                  path="*"
                  element={
                    <main className="page">
                      <Empty
                        heading="h1"
                        title="This page took a little detour."
                        link="/"
                        action="Back to home"
                      />
                    </main>
                  }
                />
              </Routes>
            </Suspense>
          </div>
          <Footer />
          <Toaster
            position="bottom-center"
            toastOptions={{
              style: {
                background: '#252a28',
                color: '#fff',
                borderRadius: '8px',
                fontSize: '14px',
              },
            }}
          />
        </StoreProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
