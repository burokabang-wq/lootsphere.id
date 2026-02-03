import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import BrandDetail from "./pages/BrandDetail";
import ProductDetail from "./pages/ProductDetail";
import WinRateCalculator from "./pages/WinRateCalculator";
import MagicWheelCalculator from "./pages/MagicWheelCalculator";
import ZodiacCalculator from "./pages/ZodiacCalculator";
import CheckTransaction from "./pages/CheckTransaction";
import PaymentStatus from "./pages/PaymentStatus";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import Contact from "./pages/Contact";
import FAQ from "./pages/FAQ";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminProducts from "./pages/admin/Products";
import AdminOrders from "./pages/admin/Orders";
import AdminSettings from "./pages/admin/Settings";
import AdminBrands from "./pages/admin/Brands";
import AdminSync from "./pages/admin/Sync";
import AdminBanners from "./pages/admin/Banners";
import AdminChat from "./pages/admin/Chat";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminFeaturedBrands from "./pages/admin/FeaturedBrands";
import AdminHotPromo from "./pages/admin/HotPromo";
import AdminProductPromos from "./pages/admin/ProductPromos";
import AdminTestimonials from "./pages/admin/Testimonials";

import SearchResults from "./pages/SearchResults";
import { AdminRoute } from "./components/AdminRoute";

function Router() {
  return (
    <Switch>
      {/* Public routes */}
      <Route path={"/"} component={Home} />
      <Route path={"/search"} component={SearchResults} />
      <Route path={"/brand/:slug"} component={BrandDetail} />
      <Route path={"/product/:slug"} component={ProductDetail} />
      <Route path={"/calculator/winrate"} component={WinRateCalculator} />
      <Route path={"/calculator/magic-wheel"} component={MagicWheelCalculator} />
      <Route path={"/calculator/zodiac"} component={ZodiacCalculator} />
      <Route path={"/check-transaction"} component={CheckTransaction} />
      <Route path={"/payment/:orderNumber"} component={PaymentStatus} />
      <Route path={"/terms"} component={Terms} />
      <Route path={"/privacy"} component={Privacy} />
      <Route path={"/contact"} component={Contact} />
      <Route path={"/faq"} component={FAQ} />
      
      {/* Admin login (public) */}
      <Route path={"/admin/login"} component={AdminLogin} />
      
      {/* Admin routes (protected) */}
      <Route path={"/admin"}>
        {() => (
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        )}
      </Route>
      <Route path={"/admin/products"}>
        {() => (
          <AdminRoute>
            <AdminProducts />
          </AdminRoute>
        )}
      </Route>
      <Route path={"/admin/orders"}>
        {() => (
          <AdminRoute>
            <AdminOrders />
          </AdminRoute>
        )}
      </Route>
      <Route path={'/admin/sync'}>
        {() => (
          <AdminRoute>
            <AdminSync />
          </AdminRoute>
        )}
      </Route>
      <Route path="/admin/settings">
        {() => (
          <AdminRoute>
            <AdminSettings />
          </AdminRoute>
        )}
      </Route>
      <Route path="/admin/brands">
        {() => (
          <AdminRoute>
            <AdminBrands />
          </AdminRoute>
        )}
      </Route>
      <Route path="/admin/banners">
        {() => (
          <AdminRoute>
            <AdminBanners />
          </AdminRoute>
        )}
      </Route>
      <Route path="/admin/featured-brands">
        {() => (
          <AdminRoute>
            <AdminFeaturedBrands />
          </AdminRoute>
        )}
      </Route>
      <Route path="/admin/hot-promo">
        {() => (
          <AdminRoute>
            <AdminHotPromo />
          </AdminRoute>
        )}
      </Route>
      <Route path="/admin/product-promos">
        {() => (
          <AdminRoute>
            <AdminProductPromos />
          </AdminRoute>
        )}
      </Route>
      <Route path="/admin/testimonials">
        {() => (
          <AdminRoute>
            <AdminTestimonials />
          </AdminRoute>
        )}
      </Route>
      <Route path="/admin/chat">
        {() => (
          <AdminRoute>
            <AdminChat />
          </AdminRoute>
        )}
      </Route>

      
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
