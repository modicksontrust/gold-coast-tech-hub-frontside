import { type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import {
  Route,
  Switch,
  useLocation,
  Router as WouterRouter,
} from 'wouter';

import { Layout } from './components/layout';
import Home from './pages/home';
import About from './pages/about';
import Products from './pages/products';
import Partners from './pages/partners';
import Team from './pages/team';
import Membership from './pages/membership';
import News from './pages/news';
import NewsSingle from './pages/news-single';
import Contact from './pages/contact';
import Login from './pages/login';
import Register from './pages/register';
import Verify from './pages/verify';
import Dashboard from './pages/dashboard';
import Admin from './pages/admin';
import Apply from './pages/apply';
import Terms from './pages/terms';
import ApplicationStatus from './pages/application-status';

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <RoutedErrorBoundary>
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/about" component={About} />
          <Route path="/products" component={Products} />
          <Route path="/partners" component={Partners} />
          <Route path="/team" component={Team} />
          <Route path="/membership" component={Membership} />
          <Route path="/news" component={News} />
          <Route path="/news/:id" component={NewsSingle} />
          <Route path="/contact" component={Contact} />
          <Route path="/login" component={Login} />
          <Route path="/register" component={Register} />
          <Route path="/verify" component={Verify} />
          <Route path="/apply" component={Apply} />
          <Route path="/terms" component={Terms} />
          <Route path="/application-status" component={ApplicationStatus} />
          <Route path="/dashboard" component={Dashboard} />
          <Route path="/admin" component={Admin} />
          <Route component={NotFound} />
        </Switch>
      </RoutedErrorBoundary>
    </Layout>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;