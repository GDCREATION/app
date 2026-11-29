import { Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import AuthShell from "@/components/auth/AuthShell";
import SiteLayout from "@/components/site/SiteLayout";
import { CartProvider } from "@/lib/cart";
import About from "@/pages/About";
import Admin from "@/pages/Admin";
import Contact from "@/pages/Contact";
import Home from "@/pages/Home";
import HomeDelivery from "@/pages/HomeDelivery";
import Legal from "@/pages/Legal";
import NotFound from "@/pages/NotFound";
import ProductDetail from "@/pages/ProductDetail";
import Products from "@/pages/Products";
import SignInPage from "@/pages/SignInPage";

// One <Route> per page in src/pages; BrowserRouter already wraps this in main.tsx.
export default function App() {
  return (
    <CartProvider>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/category/:slug" element={<Products />} />
          <Route path="/product/:slug" element={<ProductDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="/home-delivery" element={<HomeDelivery />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy-policy" element={<Legal kind="privacy" />} />
          <Route path="/terms-and-conditions" element={<Legal kind="terms" />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route element={<AuthShell />}>
          <Route path="/admin" element={<Admin />} />
          <Route path="/sign-in/*" element={<SignInPage mode="sign-in" />} />
          <Route path="/sign-up/*" element={<SignInPage mode="sign-up" />} />
        </Route>
      </Routes>
      <Toaster richColors />
    </CartProvider>
  );
}
