import { Routes, Route, Navigate } from "react-router-dom";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { PortalLayout } from "@/components/layout/PortalLayout";
import { GuidedDemo } from "@/components/layout/GuidedDemo";
import Home from "@/pages/Home";
import { Shop, ProductDetail } from "@/pages/public/Shop";
import Cart from "@/pages/public/Cart";
import Track from "@/pages/public/Track";
import BusinessModel from "@/pages/public/BusinessModel";
import Research from "@/pages/public/Research";
import { About, B2BPage, Impact, Login, PartnerPage, RequestPickup } from "@/pages/public/Pages";
import { CustomerForest, CustomerHome, CustomerImpact, CustomerOrders, CustomerProfile, CustomerWaste } from "@/pages/customer/Customer";
import { DealerCatalogue, DealerDashboard, DealerForest, DealerOrders, DealerRFQ, DealerTools, DealerWaste } from "@/pages/dealer/Dealer";
import { PickupDropoff, PickupEarnings, PickupLeaderboard, PickupProfile, PickupToday } from "@/pages/pickup/Pickup";
import { WHDispatch, WHInbound, WHInventory, WHOverview, WHProduction, WHSorting } from "@/pages/warehouse/Warehouse";
import { TPAssignments, TPDashboard, TPPayouts, TPSites, TPUpdates } from "@/pages/treepartner/TreePartner";
import { AdminCatalogue, AdminIncentives, AdminOrders, AdminOverview, AdminPickups, AdminReports, AdminSettings, AdminTrace, AdminTrees, AdminUsers } from "@/pages/admin/Admin";

// One <Route> per page; BrowserRouter already wraps this in main.tsx.
export default function App() {
  return (
    <>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/shop/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/track" element={<Track />} />
          <Route path="/impact" element={<Impact />} />
          <Route path="/request-pickup" element={<RequestPickup />} />
          <Route path="/about" element={<About />} />
          <Route path="/b2b" element={<B2BPage />} />
          <Route path="/partner" element={<PartnerPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/research" element={<Research />} />
        </Route>
        <Route path="/customer" element={<PortalLayout role="customer" />}>
          <Route index element={<CustomerHome />} />
          <Route path="orders" element={<CustomerOrders />} />
          <Route path="forest" element={<CustomerForest />} />
          <Route path="impact" element={<CustomerImpact />} />
          <Route path="waste" element={<CustomerWaste />} />
          <Route path="profile" element={<CustomerProfile />} />
        </Route>
        <Route path="/dealer" element={<PortalLayout role="dealer" />}>
          <Route index element={<DealerDashboard />} />
          <Route path="catalogue" element={<DealerCatalogue />} />
          <Route path="rfq" element={<DealerRFQ />} />
          <Route path="orders" element={<DealerOrders />} />
          <Route path="forest" element={<DealerForest />} />
          <Route path="waste" element={<DealerWaste />} />
          <Route path="tools" element={<DealerTools />} />
        </Route>
        <Route path="/pickup" element={<PortalLayout role="pickup" />}>
          <Route index element={<PickupToday />} />
          <Route path="dropoff" element={<PickupDropoff />} />
          <Route path="earnings" element={<PickupEarnings />} />
          <Route path="leaderboard" element={<PickupLeaderboard />} />
          <Route path="profile" element={<PickupProfile />} />
        </Route>
        <Route path="/warehouse" element={<PortalLayout role="warehouse" />}>
          <Route index element={<WHOverview />} />
          <Route path="inbound" element={<WHInbound />} />
          <Route path="sorting" element={<WHSorting />} />
          <Route path="production" element={<WHProduction />} />
          <Route path="inventory" element={<WHInventory />} />
          <Route path="dispatch" element={<WHDispatch />} />
        </Route>
        <Route path="/treepartner" element={<PortalLayout role="treepartner" />}>
          <Route index element={<TPDashboard />} />
          <Route path="assignments" element={<TPAssignments />} />
          <Route path="updates" element={<TPUpdates />} />
          <Route path="sites" element={<TPSites />} />
          <Route path="payouts" element={<TPPayouts />} />
        </Route>
        <Route path="/admin" element={<PortalLayout role="admin" />}>
          <Route index element={<AdminOverview />} />
          <Route path="trace" element={<AdminTrace />} />
          <Route path="pickups" element={<AdminPickups />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="catalogue" element={<AdminCatalogue />} />
          <Route path="incentives" element={<AdminIncentives />} />
          <Route path="trees" element={<AdminTrees />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
        <Route path="/business-model" element={<BusinessModel />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <GuidedDemo />
    </>
  );
}
