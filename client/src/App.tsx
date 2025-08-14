import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import AuthPage from "@/pages/auth-page";
import TestAuth from "@/pages/test-auth";
import Home from "@/pages/home";
import Products from "@/pages/products";
import ProductDetail from "@/pages/product-detail";
import Cart from "@/pages/cart";
import Admin from "@/pages/admin";
import ComparisonPage from "@/pages/comparison";
import BulkOrderPage from "@/pages/bulk-order";
import WishlistPage from "@/pages/wishlist-page";
import EmailSettings from "@/pages/email-settings";
import Profile from "@/pages/profile";
import Categories from "@/pages/categories";
import Support from "@/pages/support";
import Checkout from "@/pages/checkout";
import OrderConfirmation from "@/pages/order-confirmation";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading ? (
        <Route path="/" component={() => (
          <div className="min-h-screen flex items-center justify-center">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        )} />
      ) : !isAuthenticated ? (
        <>
          <Route path="/" component={Landing} />
          <Route path="/auth" component={AuthPage} />
          <Route path="/test-auth" component={TestAuth} />
          <Route path="/products" component={Products} />
          <Route path="/products/:id" component={ProductDetail} />
          <Route path="/categories" component={Categories} />
          <Route path="/support" component={Support} />
          <Route component={() => {
            // Redirect any other route to auth page when not authenticated
            window.location.href = "/auth";
            return null;
          }} />
        </>
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/products" component={Products} />
          <Route path="/products/:id" component={ProductDetail} />
          <Route path="/cart" component={Cart} />
          <Route path="/checkout" component={Checkout} />
          <Route path="/order-confirmation/:orderId" component={OrderConfirmation} />
          <Route path="/comparison" component={ComparisonPage} />
          <Route path="/bulk-order" component={BulkOrderPage} />
          <Route path="/wishlist" component={WishlistPage} />
          <Route path="/admin" component={Admin} />
          <Route path="/email-settings" component={EmailSettings} />
          <Route path="/profile" component={Profile} />
          <Route path="/categories" component={Categories} />
          <Route path="/support" component={Support} />
          <Route path="/auth" component={AuthPage} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
