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

function Router() {
  return (
    <Switch>
      {/* Public routes */}
      <Route path={"/"} component={Home} />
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
      
      {/* Admin routes */}
      <Route path={"/admin"} component={AdminDashboard} />
      <Route path={"/admin/products"} component={AdminProducts} />
      <Route path={"/admin/orders"} component={AdminOrders} />
      <Route path={'/admin/sync'} component={AdminSync} />
      <Route path="/admin/settings" component={AdminSettings} />
      <Route path="/admin/brands" component={AdminBrands} />
      <Route path="/admin/banners" component={AdminBanners} />
      <Route path="/admin/chat" component={AdminChat} />
      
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
