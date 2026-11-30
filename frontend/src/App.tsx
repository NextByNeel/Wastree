import { useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { PortalLayout } from "@/components/layout/PortalLayout";
import { GuidedDemo } from "@/components/layout/GuidedDemo";
import Home from "@/pages/Home";
import { Shop, ProductDetail, LegacyProductRedirect } from "@/pages/public/Shop";
import BusinessPlan from "@/pages/public/BusinessPlan";
import { CollectionServices, Compliance, CSR, FAQ, ForBusiness, Funding, HowItWorks, KabadiPoint, Partners } from "@/pages/public/Ecosystem";
import Cart from "@/pages/public/Cart";
import Track from "@/pages/public/Track";
import BusinessModel from "@/pages/public/BusinessModel";
import Research from "@/pages/public/Research";
import { About, Impact, Login, RequestPickup } from "@/pages/public/Pages";
import { CustomerForest, CustomerHome, CustomerImpact, CustomerOrders, CustomerProfile, CustomerWaste } from "@/pages/customer/Customer";
import { DealerCatalogue, DealerDashboard, DealerForest, DealerOrders, DealerRFQ, DealerTools, DealerWaste } from "@/pages/dealer/Dealer";
import { PickupDropoff, PickupEarnings, PickupLeaderboard, PickupProfile, PickupToday } from "@/pages/pickup/Pickup";
import { WHDispatch, WHInbound, WHInventory, WHOverview, WHProduction, WHSorting } from "@/pages/warehouse/Warehouse";
import { TPAssignments, TPDashboard, TPPayouts, TPSites, TPUpdates } from "@/pages/treepartner/TreePartner";
import { AdminCatalogue, AdminIncentives, AdminOrders, AdminOverview, AdminPickups, AdminReports, AdminSettings, AdminTrace, AdminTrees, AdminUsers } from "@/pages/admin/Admin";

import { AdminApplications, AdminKPI, AdminResearch, AdminSchemes, DealerCSR, DealerGiftKit, DealerInfra, DealerServices, PickupLot, PickupRates, PickupWelfare, WHJobWork, WHSources } from "@/pages/portal/V2";

import SurveyPage from "@/survey/SurveyPage";
import SurveyResults from "@/survey/SurveyResults";

// One <Route> per page; BrowserRouter already wraps this in main.tsx.
export default function App() {
  const { pathname } = useLocation();
  const { hash } = useLocation();
  const isSurvey = pathname === "/form" || pathname.startsWith("/form/");
  // Every new page opens at the top (hash links like /research#ref-R4 scroll to their anchor instead).
  useEffect(() => { if (!hash) window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior }); }, [pathname, hash]);
  return (
    <>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/shop/:id" element={<LegacyProductRedirect />} />
          <Route path="/product/:slug" element={<ProductDetail />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/partners" element={<Partners />} />
          <Route path="/partner" element={<Navigate to="/partners" replace />} />
          <Route path="/kabadi-point" element={<KabadiPoint />} />
          <Route path="/collection-services" element={<CollectionServices />} />
          <Route path="/csr" element={<CSR />} />
          <Route path="/funding" element={<Funding />} />
          <Route path="/compliance" element={<Compliance />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/business-model" element={<BusinessPlan />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/track" element={<Track />} />
          <Route path="/impact" element={<Impact />} />
          <Route path="/request-pickup" element={<RequestPickup />} />
          <Route path="/about" element={<About />} />
          <Route path="/b2b" element={<ForBusiness />} />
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
          <Route path="giftkit" element={<DealerGiftKit />} />
          <Route path="infra" element={<DealerInfra />} />
          <Route path="services" element={<DealerServices />} />
          <Route path="csr" element={<DealerCSR />} />
        </Route>
        <Route path="/pickup" element={<PortalLayout role="pickup" />}>
          <Route index element={<PickupToday />} />
          <Route path="dropoff" element={<PickupDropoff />} />
          <Route path="lot" element={<PickupLot />} />
          <Route path="rates" element={<PickupRates />} />
          <Route path="welfare" element={<PickupWelfare />} />
          <Route path="earnings" element={<PickupEarnings />} />
          <Route path="leaderboard" element={<PickupLeaderboard />} />
          <Route path="profile" element={<PickupProfile />} />
        </Route>
        <Route path="/warehouse" element={<PortalLayout role="warehouse" />}>
          <Route index element={<WHOverview />} />
          <Route path="inbound" element={<WHInbound />} />
          <Route path="sorting" element={<WHSorting />} />
          <Route path="sources" element={<WHSources />} />
          <Route path="jobwork" element={<WHJobWork />} />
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
          <Route path="applications" element={<AdminApplications />} />
          <Route path="schemes" element={<AdminSchemes />} />
          <Route path="research" element={<AdminResearch />} />
          <Route path="kpi" element={<AdminKPI />} />
        </Route>
        <Route path="/business-model/slide" element={<BusinessModel />} />
        <Route path="/form" element={<SurveyPage />} />
        <Route path="/form/results" element={<SurveyResults />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {!isSurvey && <GuidedDemo />}
    </>
  );
}
