import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CheckCircle2, CreditCard, Minus, Plus, ShoppingBag, Smartphone, TreeDeciduous, Truck, Wallet } from "lucide-react";
import { toast } from "sonner";
import { PRODUCT_MAP } from "@/data/products";
import type { Order } from "@/data/types";
import { useWastree } from "@/store/store";
import { inr } from "@/lib/format";
import { cn } from "@/lib/utils";
import { EmptyState, KV, PageTitle } from "@/components/common/Bits";
import { Img } from "@/components/common/Img";
import { IdLink } from "@/components/common/IdLink";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const SLOTS = ["Tomorrow, 9 AM – 1 PM", "Tomorrow, 2 PM – 6 PM", "Day after, 9 AM – 1 PM", "Weekend, 10 AM – 2 PM"];
const PAYMENTS = [{ k: "UPI", icon: Smartphone, d: "GPay / PhonePe / Paytm" }, { k: "Card", icon: CreditCard, d: "Credit or debit card" }, { k: "COD", icon: Wallet, d: "Cash on delivery" }];

export default function Cart() {
  const st = useWastree();
  const { s, me, setCartQty, removeFromCart, placeOrder, loginAs } = st;
  const navigate = useNavigate();
  const cust = s.customers.find((c) => c.email === s.session.email);
  const [address, setAddress] = useState(cust?.address ?? "604, Sea Breeze CHS, Lokhandwala, Andheri West, Mumbai 400053");
  const [slot, setSlot] = useState(SLOTS[0]);
  const [payment, setPayment] = useState("UPI");
  const [usePoints, setUsePoints] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Order | null>(null);

  const lines = s.cart.map((c) => ({ ...c, p: PRODUCT_MAP[c.productId] }));
  const subtotal = lines.reduce((n, l) => n + l.p.b2cPrice * l.qty, 0);
  const points = cust?.points ?? 0;
  const discount = usePoints ? Math.min(points, Math.floor(subtotal * 0.3)) : 0;
  const delivery = subtotal >= 1499 || subtotal === 0 ? 0 : 49;
  const total = subtotal - discount + delivery;
  const isCustomer = me?.role === "customer";

  const pay = () => {
    if (!address.trim()) { toast.error("Please add a delivery address"); return; }
    setBusy(true);
    setTimeout(() => {
      const o = placeOrder({ address, city: cust?.city ?? "Mumbai", slot, payment, pointsRedeemed: discount });
      setBusy(false);
      setDone(o);
    }, 900);
  };

  if (lines.length === 0 && !done) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-12">
        <EmptyState icon={ShoppingBag} title="Your cart is empty" body="Every product you add plants one tracked tree." action={<Link to="/shop"><Button className="rounded-full bg-forest" data-testid="cart-empty-shop">Browse the shop</Button></Link>} />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 md:px-6">
      <PageTitle title="Cart & checkout" sub={`${lines.length} product${lines.length === 1 ? "" : "s"} • ${lines.reduce((n, l) => n + l.qty, 0)} tree${lines.reduce((n, l) => n + l.qty, 0) === 1 ? "" : "s"} will be allocated (one per product line)`} />
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-3">
          {lines.map((l) => (
            <div key={l.productId} className="flex items-center gap-3 rounded-2xl border border-forest/10 bg-white p-3 shadow-warm" data-testid={`cart-line-${l.productId}`}>
              <Img src={l.p.image} alt={l.p.name} className="h-20 w-20 rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <p className="font-heading text-base font-bold text-forest">{l.p.name}</p>
                <p className="text-xs text-muted-foreground">{inr(l.p.b2cPrice)} each • <TreeDeciduous size={11} className="inline text-leaf" /> plants 1 tree</p>
                <div className="mt-2 flex items-center gap-2">
                  <button aria-label="Decrease" className="grid h-7 w-7 place-items-center rounded-full border border-forest/20" onClick={() => setCartQty(l.productId, l.qty - 1)}><Minus size={12} /></button>
                  <span className="w-6 text-center text-sm font-bold">{l.qty}</span>
                  <button aria-label="Increase" className="grid h-7 w-7 place-items-center rounded-full border border-forest/20" onClick={() => setCartQty(l.productId, l.qty + 1)}><Plus size={12} /></button>
                  <button className="ml-3 text-xs font-bold text-terracotta hover:underline" onClick={() => removeFromCart(l.productId)} data-testid={`cart-remove-${l.productId}`}>Remove</button>
                </div>
              </div>
              <p className="font-extrabold text-forest">{inr(l.p.b2cPrice * l.qty)}</p>
            </div>
          ))}
        </div>

        <div className="space-y-4 rounded-2xl border border-forest/10 bg-white p-5 shadow-warm">
          {!isCustomer ? (
            <div className="rounded-xl bg-leaf-soft p-4 text-sm">
              <p className="font-bold text-forest">Sign in to check out</p>
              <p className="mt-1 text-muted-foreground">Checkout is a mock — continue as the demo customer Priya Sharma.</p>
              <Button className="mt-3 w-full rounded-full bg-forest" data-testid="cart-login-as-customer" onClick={() => loginAs("customer")}>Continue as Priya (B2C customer)</Button>
            </div>
          ) : (
            <>
              <div>
                <Label htmlFor="addr" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Delivery address</Label>
                <Input id="addr" className="mt-1.5" value={address} onChange={(e) => setAddress(e.target.value)} data-testid="checkout-address-input" />
              </div>
              <div>
                <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">Delivery slot</p>
                <div className="grid grid-cols-2 gap-2">
                  {SLOTS.map((x) => <button key={x} onClick={() => setSlot(x)} data-testid={`checkout-slot-${SLOTS.indexOf(x)}`} className={cn("rounded-xl border px-2.5 py-2 text-left text-xs font-semibold transition-colors duration-200", slot === x ? "border-forest bg-forest text-sand" : "border-forest/15 hover:bg-leaf-soft")}><Truck size={12} className="mb-0.5" />{x}</button>)}
                </div>
              </div>
              <div>
                <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">Payment (mock — always succeeds)</p>
                <div className="grid gap-2">
                  {PAYMENTS.map((pm) => <button key={pm.k} onClick={() => setPayment(pm.k)} data-testid={`checkout-pay-${pm.k.toLowerCase()}`} className={cn("flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors duration-200", payment === pm.k ? "border-forest bg-leaf-soft" : "border-forest/15 hover:bg-sand")}><pm.icon size={16} className="text-forest" /><span className="text-sm font-bold text-forest">{pm.k}</span><span className="text-xs text-muted-foreground">{pm.d}</span></button>)}
                </div>
              </div>
              <label className="flex items-center gap-2.5 rounded-xl border border-dashed border-leaf/50 bg-leaf-soft/50 px-3 py-2.5 text-sm">
                <Checkbox checked={usePoints} onCheckedChange={(v) => setUsePoints(Boolean(v))} data-testid="checkout-use-points" disabled={points === 0} />
                <span>Redeem reward points <b className="text-forest">({points} available)</b> — 1 point = ₹1, up to 30% off</span>
              </label>
            </>
          )}
          <div className="border-t border-forest/10 pt-3">
            <KV k="Subtotal" v={inr(subtotal)} />
            {discount > 0 && <KV k="Points discount" v={<span className="text-leaf">− {inr(discount)}</span>} />}
            <KV k="Delivery" v={delivery === 0 ? "Free" : inr(delivery)} />
            <div className="mt-1 flex items-baseline justify-between border-t border-forest/10 pt-2"><span className="font-bold text-forest">Total</span><span className="text-2xl font-extrabold text-forest" data-testid="checkout-total">{inr(total)}</span></div>
          </div>
          {isCustomer && (
            <Button className="h-12 w-full rounded-full bg-forest text-base hover:bg-forest-deep" disabled={busy} onClick={pay} data-testid="checkout-pay-button">
              {busy ? "Processing payment…" : `Pay ${inr(total)} via ${payment}`}
            </Button>
          )}
        </div>
      </div>

      <Dialog open={Boolean(done)} onOpenChange={(o) => { if (!o) { setDone(null); navigate("/customer/orders"); } }}>
        <DialogContent data-testid="order-confirmation-dialog">
          <DialogHeader>
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-leaf-soft text-leaf"><CheckCircle2 size={30} /></span>
            <DialogTitle className="text-center font-heading text-2xl text-forest">Order placed!</DialogTitle>
            <DialogDescription className="text-center">Order <b className="text-forest" data-testid="confirmation-order-id">{done?.id}</b> is confirmed. Payment via {done?.payment} succeeded (mock).</DialogDescription>
          </DialogHeader>
          <div className="rounded-2xl border border-leaf/40 bg-leaf-soft p-4 text-center">
            <TreeDeciduous className="mx-auto text-forest" size={26} />
            {done?.treeIds.map((t) => <p key={t} className="mt-1 text-sm font-bold text-forest" data-testid="confirmation-tree-allocated">Your tree <IdLink id={t} className="text-sm" /> has been allocated</p>)}
            <p className="mt-1 text-xs text-muted-foreground">It'll appear in My Forest. You'll be notified when it's planted and verified.</p>
          </div>
          <DialogFooter className="gap-2 sm:justify-center">
            <Button variant="outline" onClick={() => { setDone(null); navigate("/customer/orders"); }} data-testid="confirmation-view-orders">View my orders</Button>
            <Button className="bg-forest" onClick={() => { setDone(null); navigate("/customer/forest"); }} data-testid="confirmation-view-forest">Open My Forest</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
