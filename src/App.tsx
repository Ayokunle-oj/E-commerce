import { useEffect, useRef } from "react";
import {
  Route,
  Routes,
  useLocation,
  useNavigationType,
} from "react-router-dom";
import Navbar from "./Components/navbar/Navbar";
import BottomNav from "./Components/navbar/BottomNavbar/BottomNav";
import MobileNav from "./Components/navbar/mobileNav/MobileNav";
import Footer from "./Components/footer/Footer";
import ErrorBoundary from "./Components/errorBoundary/ErrorBoundary";
import { lazyWithRetry } from "./Components/errorBoundary/lazyWithRetry";
import NotFound from "./Components/errorBoundary/NotFound";
import { AccountProvider } from "./Pages/profile/AccountProvider";
import Login from "./Pages/login/Login";
import Signup from "./Pages/login/Signup";
import ForgotPassword from "./Pages/login/ForgotPassword";
import RequireAuth from "./Components/auth/RequireAuth";
import { useAuth } from "./auth/authContext";
import { useCart } from "./context/useCart";
import { Heart, ShoppingBag, UserRound } from "lucide-react";
import RouteBoundary from "./Components/skeleton/RouteBoundary";
import HomeSkeleton from "./Components/skeleton/pages/HomeSkeleton";
import { CategoriesRouteSkeleton } from "./Components/skeleton/pages/CategoriesSkeleton";
import CartSkeleton from "./Components/skeleton/pages/CartSkeleton";
import WishlistSkeleton from "./Components/skeleton/pages/WishlistSkeleton";
import ProductPageSkeleton from "./Components/skeleton/pages/ProductPageSkeleton";
import { AccountRouteSkeleton } from "./Components/skeleton/pages/AccountSkeletons";
import { todaysDates } from "./services/specialDates";
import "./App.css";

const Home = lazyWithRetry(() => import("./Pages/home/Home"));
const Cart = lazyWithRetry(() => import("./Pages/cart/Cart"));
const Wishlist = lazyWithRetry(() => import("./Pages/wishlist/Wishlist"));
const Categories = lazyWithRetry(() => import("./Pages/categories/Categories"));
const SearchResults = lazyWithRetry(
  () => import("./Pages/search/SearchResults"),
);

// Checkout and the order screen load only when someone pays
const Checkout = lazyWithRetry(() => import("./Pages/checkout/Checkout"));
const OrderStatus = lazyWithRetry(() => import("./Pages/checkout/OrderStatus"));
const RefundPolicy = lazyWithRetry(() => import("./Pages/policy/RefundPolicy"));

const HelpCenter = lazyWithRetry(() => import("./Pages/help/HelpCenter"));
const SupportChat = lazyWithRetry(() => import("./Pages/help/SupportChat"));

// The product page loads only when someone opens a product.
// If the file fails to load, the page reloads once before showing the error screen.
const ProductPage = lazyWithRetry(
  () => import("./Components/products/productPage/ProductPage"),
);

const ProductReviews = lazyWithRetry(
  () => import("./Pages/reviews/ProductReviews"),
);

// The account area loads only when someone opens /account
const AccountRoutes = lazyWithRetry(
  () => import("./Pages/profile/AccountRoutes"),
);

// Every new page opens at the top. Changing only ?cat= or ?q= does not scroll,
// and going back (the browser back button) leaves the scroll position to the browser.
function ScrollToTop() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const latestType = useRef(navigationType);
  useEffect(() => {
    latestType.current = navigationType;
  });
  useEffect(() => {
    if (latestType.current !== "POP") window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function App() {
  const { pathname } = useLocation();
  const { itemCount, subtotal } = useCart();
  const { user } = useAuth();
  const navUser = user
    ? { name: user.fullName, avatarUrl: user.avatarUrl ?? undefined }
    : null;
  // Saved special dates that fall today, for the Home greeting
  const today = user ? todaysDates(user.id) : [];
  const wishes = {
    birthday: today.includes("Birthday")
      ? `${new Date().getMonth() + 1}-${new Date().getDate()}`
      : undefined,
    occasion: today.find((label) => label !== "Birthday")?.toLowerCase(),
  };
  // The login and sign-up pages are full screens with their own header
  const isAuthPage = pathname === "/login" || pathname === "/signup";
  const isCheckout = pathname === "/checkout";

  const isChat = pathname === "/help/chat";

  return (
    <>
      <ScrollToTop />
      {/* Guests get the "Sign in" state in all three navs. Signed in: their name and avatar. */}
      {!isAuthPage && (
        <Navbar user={navUser} cartCount={itemCount} cartTotal={subtotal} />
      )}

      {/* The phone greeting + search belongs to Home. Other pages bring their own top section. */}
      {pathname === "/" && (
        <MobileNav user={navUser && { ...navUser, ...wishes }} />
      )}

      <main className="app_main">
        <AccountProvider key={user?.id ?? "guest"}>
          {/* A crash in a page shows the retry screen here, and the navbars stay usable.
              Moving to another page clears the error. */}
          <ErrorBoundary resetKey={pathname}>
            <Routes>
              <Route
                path="/"
                element={
                  <RouteBoundary skeleton={<HomeSkeleton />}>
                    <Home />
                  </RouteBoundary>
                }
              />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />

              <Route
                path="/categories"
                element={
                  <RouteBoundary skeleton={<CategoriesRouteSkeleton />}>
                    <Categories />
                  </RouteBoundary>
                }
              />
              <Route
                path="/cart"
                element={
                  <RequireAuth
                    icon={ShoppingBag}
                    title="Sign in to see your cart"
                    message="Log in or create an account to add items to your cart and check out."
                  >
                    <RouteBoundary skeleton={<CartSkeleton />}>
                      <Cart />
                    </RouteBoundary>
                  </RequireAuth>
                }
              />
              <Route
                path="/wishlist"
                element={
                  <RequireAuth
                    icon={Heart}
                    title="Sign in to see your wishlist"
                    message="Log in or create an account to save items you like for later."
                  >
                    <RouteBoundary skeleton={<WishlistSkeleton />}>
                      <Wishlist />
                    </RouteBoundary>
                  </RequireAuth>
                }
              />
              <Route
                path="/product/:id"
                element={
                  <RouteBoundary skeleton={<ProductPageSkeleton />}>
                    <ProductPage />
                  </RouteBoundary>
                }
              />
              <Route
                path="/product/:id/reviews"
                element={
                  <RouteBoundary skeleton={<ProductPageSkeleton />}>
                    <ProductReviews />
                  </RouteBoundary>
                }
              />
              <Route
                path="/checkout"
                element={
                  <RequireAuth
                    icon={ShoppingBag}
                    title="Sign in to check out"
                    message="Log in or create an account to place your order."
                  >
                    <RouteBoundary skeleton={<CartSkeleton />}>
                      <Checkout />
                    </RouteBoundary>
                  </RequireAuth>
                }
              />
              <Route
                path="/order-status/:orderId"
                element={
                  <RequireAuth
                    icon={ShoppingBag}
                    title="Sign in to see your order"
                    message="Log in to see the status of your order."
                  >
                    <RouteBoundary skeleton={<CartSkeleton />}>
                      <OrderStatus />
                    </RouteBoundary>
                  </RequireAuth>
                }
              />
              <Route
                path="/refund-policy"
                element={
                  <RouteBoundary skeleton={<HomeSkeleton />}>
                    <RefundPolicy />
                  </RouteBoundary>
                }
              />
              <Route
                path="/account/*"
                element={
                  <RequireAuth
                    icon={UserRound}
                    title="Sign in to see your profile"
                    message="Log in or create an account to manage your details, addresses and orders."
                  >
                    <RouteBoundary skeleton={<AccountRouteSkeleton />}>
                      <AccountRoutes />
                    </RouteBoundary>
                  </RequireAuth>
                }
              />
              <Route
                path="/search"
                element={
                  <RouteBoundary skeleton={<CategoriesRouteSkeleton />}>
                    <SearchResults />
                  </RouteBoundary>
                }
              />
              <Route
                path="/help"
                element={
                  <RouteBoundary skeleton={<HomeSkeleton />}>
                    <HelpCenter />
                  </RouteBoundary>
                }
              />
              <Route
                path="/help/chat"
                element={
                  <RouteBoundary skeleton={<HomeSkeleton />}>
                    <SupportChat />
                  </RouteBoundary>
                }
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </ErrorBoundary>
        </AccountProvider>
      </main>

      {!isAuthPage && !isCheckout && !isChat && pathname !== "/cart" && (
        <div className="app_footer">
          <Footer />
        </div>
      )}
      {/* The product page has its own purchase bar in that spot */}
      {/* The checkout has its own payment sheet in that spot */}
      {!isAuthPage &&
        !isCheckout &&
        !isChat &&
        !pathname.startsWith("/product/") && (
          <BottomNav user={navUser} cartCount={itemCount} />
        )}
    </>
  );
}

export default App;
