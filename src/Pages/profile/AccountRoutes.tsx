import { Navigate, Route, Routes } from "react-router-dom";
import AccountLayout from "./AccountLayout";
import Overview from "./Overview";
import Profile from "./Profile";
import Addresses from "./Addresses";
import PageHeader from "./PageHeader";
import EmptyState from "../../Components/Ui/EmptyState";
import { ButtonLink } from "../../Components/Ui/Button";
import ComingSoon from "./ComingSoon";
import Settings from "../settings/Settings";
import Security from "../settings/Security";
import Privacy from "../settings/Privacy";
import Permissions from "../settings/Permissions";
import Safety from "../settings/Safety";
import MyReviews from "../reviews/MyReviews";
import Orders from "../delivery/Orders";
import Delivery from "../delivery/Delivery";
import { lazyWithRetry } from "../../Components/errorBoundary/lazyWithRetry";
import TrackOrder from "../delivery/TrackOrder";

// The receipt page (barcode + PDF tools) only loads when someone opens a receipt.
const ReceiptPage = lazyWithRetry(() => import("../delivery/ReceiptPage"));

const COMING_SOON = [
  { path: "coupons", title: "Coupons" },
  { path: "planner", title: "Smart Planner" },
];

function AccountNotFound() {
  return (
    <>
      <PageHeader title="Page not found" />
      <EmptyState
        title="We couldn’t find that page"
        actions={<ButtonLink to="/account">Go to my account</ButtonLink>}
      >
        The address may be wrong, or the page may have moved.
      </EmptyState>
    </>
  );
}

/** Everything under /account/*. Loaded lazily by App.tsx. */
function AccountRoutes() {
  return (
    <Routes>
      <Route element={<AccountLayout />}>
        <Route index element={<Overview />} />
        <Route path="profile" element={<Profile />} />
        <Route path="addresses" element={<Addresses />} />
        <Route path="settings" element={<Settings />} />
        <Route path="settings/security" element={<Security />} />
        <Route path="settings/privacy" element={<Privacy />} />
        <Route path="settings/permissions" element={<Permissions />} />
        <Route path="settings/safety" element={<Safety />} />
        <Route path="orders" element={<Orders />} />
        <Route path="orders/:orderId" element={<TrackOrder />} />
        <Route path="orders/:orderId/receipt" element={<ReceiptPage />} />
        <Route path="help" element={<Navigate to="/help" replace />} />
        <Route path="reviews" element={<MyReviews />} />
        <Route path="delivery" element={<Delivery />} />
        {COMING_SOON.map(({ path, title }) => (
          <Route
            key={path}
            path={path}
            element={<ComingSoon title={title} />}
          />
        ))}
        <Route path="*" element={<AccountNotFound />} />
      </Route>
    </Routes>
  );
}

export default AccountRoutes;
