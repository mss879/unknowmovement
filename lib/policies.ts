import type { PolicySlug } from "@/lib/site";

/**
 * Policy copy.
 *
 * Structured rather than HTML strings so the page can style it with our own
 * tokens and so a lawyer can read a diff. Never render this with
 * dangerouslySetInnerHTML — the shape exists precisely to avoid that.
 *
 * These are the terms customers buy under. Treat edits as you would a price
 * change: deliberate, and reflected in the "Last updated" date on the page.
 */

export type PolicySection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
};

export type Policy = {
  slug: PolicySlug;
  title: string;
  /** Doubles as the meta description — keep it to a line or two. */
  intro: string;
  sections: PolicySection[];
};

export const policies: Record<PolicySlug, Policy> = {
  "shipping-policy": {
    slug: "shipping-policy",
    title: "Shipping Policy",
    intro:
      "Flat-rate delivery anywhere in Sri Lanka. Orders leave us within one to two working days.",
    sections: [
      {
        heading: "Where we deliver",
        paragraphs: [
          "We deliver anywhere in Sri Lanka. We do not ship outside the country.",
          "Parcels go to the address given at checkout. We cannot redirect one once it has been dispatched, so check the address before you confirm the order.",
        ],
      },
      {
        heading: "Rates",
        paragraphs: [
          "Shipping is a flat Rs. 450 per order, wherever you are on the island. Orders of Rs. 15,000 or more ship free.",
          "One rate per order, however many items are in it.",
        ],
        bullets: [
          "Flat rate — Rs. 450",
          "Free over Rs. 15,000",
          "Calculated on the order subtotal at checkout",
        ],
      },
      {
        heading: "Dispatch",
        paragraphs: [
          "Orders are packed and dispatched within one to two working days.",
          "Working days are Monday to Friday, excluding public holidays. An order placed over a weekend is dispatched the following working week.",
          "Bank transfer orders are dispatched once we have received your payment and checked the receipt. The one to two day window starts from that point, not from when the order was placed.",
        ],
      },
      {
        heading: "Delivery times",
        paragraphs: [
          "Delivery time is counted from dispatch, not from when you place the order.",
          "These are the windows our courier quotes. Weather, holidays and the occasional bad day on the road can add to them. If we know your order is running late, we will tell you rather than wait for you to ask.",
        ],
        bullets: ["Colombo — 2-3 working days", "Rest of Sri Lanka — 3-5 working days"],
      },
      {
        heading: "Tracking your order",
        paragraphs: [
          "You will get an email when your order is dispatched.",
          "You can check the status of an order at any time from the order lookup page, using your order number and the email address you ordered with.",
        ],
      },
      {
        heading: "Cash on delivery",
        paragraphs: [
          "Cash on delivery orders are paid in full, in cash, to the courier at the door. The courier cannot take a card, and cannot take part of the amount.",
          "Have the amount ready. If a cash on delivery parcel is refused, or nobody is there to pay for it after the courier has tried, it comes back to us and the order is cancelled.",
        ],
      },
      {
        heading: "Failed deliveries",
        paragraphs: [
          "Our courier will attempt delivery and will usually call the number on the order first. Answer it and the parcel arrives.",
          "If a parcel returns to us because the address was wrong or incomplete, or because nobody was available, we will get in touch. Sending it out again costs another Rs. 450.",
        ],
      },
    ],
  },

  "refund-policy": {
    slug: "refund-policy",
    title: "Refund & Returns Policy",
    intro:
      "Fourteen days to send anything back unworn. If an item is faulty or we sent the wrong thing, it is on us.",
    sections: [
      {
        heading: "The window",
        paragraphs: [
          "You have 14 days from the day your order is delivered to ask for a return.",
          "Ask within those 14 days. The parcel itself can reach us after the window closes — it is the request that has to be inside it. Requests made after 14 days cannot be accepted.",
        ],
      },
      {
        heading: "Condition",
        paragraphs: [
          "Try kit on the way you would in a shop. Once an item has been worn on a ride, it cannot come back.",
          "We inspect every return. Anything that arrives worn, washed, altered or missing its tags is sent back to you and no refund is issued.",
        ],
        bullets: [
          "Unworn and unwashed",
          "All tags still attached",
          "In its original packaging",
          "Free of stains, odour, hair and damage",
        ],
      },
      {
        heading: "What cannot be returned",
        paragraphs: [
          "Some items are final sale. We cannot take them back if you change your mind.",
          "This does not affect your rights where an item is faulty or is not what you ordered. Those always come back, whatever they cost.",
        ],
        bullets: [
          "Sale items — anything bought at a reduced price",
          "Socks — hygiene",
          "Caps — hygiene",
        ],
      },
      {
        heading: "How to start a return",
        paragraphs: [
          "Email hello@unknownmovement.cc within 14 days of delivery. Put your order number in the subject line.",
          "Tell us what you are sending back and why. If it is faulty, attach photographs — it usually saves a round trip.",
          "We will reply with the return address and confirm what to include. Wait for that reply before you post anything. An unannounced parcel is hard to match to an order, and that delays your refund.",
          "We do not run exchanges as a separate process. If you need another size, return the item for a refund and place a new order. Stock on a drop is limited, so order the size you want before you send the first one back.",
        ],
      },
      {
        heading: "Return shipping",
        paragraphs: [
          "You pay return shipping if you changed your mind, ordered the wrong size, or simply do not want the item.",
          "We pay return shipping if the item is faulty, arrived damaged, or is not what you ordered. Send it back by the method we agree and we will cover the cost.",
          "Until a return reaches us it is your responsibility. Use a trackable service and keep the receipt. We cannot refund a parcel that never arrives.",
        ],
      },
      {
        heading: "Refunds",
        paragraphs: [
          "Once your return reaches us we inspect it and refund within 7-10 working days of that inspection.",
          "Every refund is paid by bank transfer. If you paid by bank transfer, the money goes back to the account it came from. If you paid cash on delivery, we will ask for your bank details so we can transfer it — we do not refund in cash.",
          "We refund what you paid for the item. The Rs. 450 shipping charge is refunded only when the return is our fault: a faulty item, a damaged item, or the wrong item sent.",
        ],
      },
      {
        heading: "Faulty or incorrect items",
        paragraphs: [
          "If something arrives faulty, damaged, or is not what you ordered, tell us as soon as you notice and within 14 days of delivery. Send photographs with the first email.",
          "We will replace it or refund it in full, including shipping. Your choice, subject to stock. You will not pay to send it back.",
          "Fair wear is not a fault. Kit ridden hard on Sri Lankan roads will age, and we will say so. A manufacturing defect is a different thing, and we deal with it properly.",
        ],
      },
    ],
  },

  "privacy-policy": {
    slug: "privacy-policy",
    title: "Privacy Policy",
    intro:
      "What we collect, why we hold it, and who can see it. No advertising trackers, and no card data anywhere.",
    sections: [
      {
        heading: "What we collect",
        paragraphs: [
          "We collect what we need to get an order to your door and to talk to you about it. If a field is not needed to fulfil an order, we do not ask for it.",
          "For a typical order, that means:",
        ],
        bullets: [
          "Your name",
          "Delivery address",
          "Phone number, so the courier can find you",
          "Email address",
          "What you ordered and what you paid",
          "A bank transfer receipt, if that is how you paid",
        ],
      },
      {
        heading: "Payment information",
        paragraphs: [
          "We accept cash on delivery and bank transfer. We do not accept cards.",
          "No card number, expiry date, security code or cardholder name is ever entered on this site, and none is stored or processed by us or by anyone on our behalf. There is no card field to fill in, because there is no card processing.",
          "If you pay by bank transfer you send us a receipt. Receipts are stored privately and can only be viewed by store staff checking your payment against your order. They are not public, not indexed, and not shared.",
        ],
      },
      {
        heading: "Why we hold it",
        paragraphs: [
          "We use your details to pack and deliver your order, to contact you about it, and to handle a return if you make one.",
          "We keep a record of orders for our own accounts, and so that we can answer a question about an order you placed months ago.",
          "We do not sell your data. We do not rent it, trade it, or hand it to anyone building a profile of you.",
        ],
      },
      {
        heading: "Where it is stored",
        paragraphs: [
          "Order data is stored in Supabase, our database provider. Access is limited to store staff.",
          "Order confirmations, dispatch notices and replies about a return are sent through Resend, our email provider.",
          "Those two, plus the courier carrying your parcel, are the only third parties that see any part of an order. The courier gets your name, address and phone number, because otherwise the parcel does not arrive.",
        ],
      },
      {
        heading: "Tracking",
        paragraphs: [
          "We run no third-party advertising trackers. No advertising pixels, no cross-site profiling, no data brokers.",
          "Your cart is kept on your own device so it survives a reload. That data stays with you.",
          "Nothing here follows you around the internet after you leave.",
        ],
      },
      {
        heading: "How long we keep it",
        paragraphs: [
          "We keep order records for as long as we need them for our accounts and for handling returns or disputes.",
          "Bank transfer receipts are kept while an order is open, and for a reasonable period afterwards in case the payment is queried. Then they go.",
          "If you ask us to delete your data, and no order is still open and nothing legal requires us to keep it, we will.",
        ],
      },
      {
        heading: "Your rights",
        paragraphs: [
          "Email hello@unknownmovement.cc to ask what we hold on you, to have it corrected, or to have it deleted.",
          "We need to be sure it is you before we hand anything over. Usually that means the order number and the email address the order was placed with.",
          "If this policy changes, the date at the top of this page changes with it.",
        ],
      },
    ],
  },

  "terms-of-service": {
    slug: "terms-of-service",
    title: "Terms of Service",
    intro:
      "The terms you buy under. Plain, and as short as we can honestly make them.",
    sections: [
      {
        heading: "These terms",
        paragraphs: [
          "Unknown Movement is a cycling apparel brand based in Sri Lanka. This site is ours. These terms cover your use of it and anything you buy through it.",
          "Placing an order means you accept them. If you do not, do not order.",
          "We may change these terms. The version that applies to your order is the one published when you placed it.",
        ],
      },
      {
        heading: "Orders",
        paragraphs: [
          "An order placed on this site is an offer to buy. It becomes a contract when we confirm the order and dispatch it.",
          "We can decline an order. The reasons are usually dull: the item sold out between your click and our shelf, we cannot verify the address, or the order looks fraudulent. If we decline one you have already paid for, we refund it in full.",
          "Check the order before you confirm it. Once a parcel is dispatched we cannot change what is in it or where it is going.",
        ],
      },
      {
        heading: "Prices and payment",
        paragraphs: [
          "All prices are in Sri Lankan Rupees and include any applicable taxes. Shipping is added at checkout: a flat Rs. 450, or free on orders of Rs. 15,000 or more.",
          "We accept cash on delivery and bank transfer only. We do not accept cards, and we never store or process card details.",
          "The price you pay is the price shown when you order. Prices change, and a drop is priced for that drop.",
          "Mistakes happen. If an item is listed at an obviously wrong price, we are not obliged to sell it at that price. We will tell you, and you can pay the correct price or cancel.",
        ],
      },
      {
        heading: "Stock and drops",
        paragraphs: [
          "Much of what we make is released in limited drops. When a drop is gone it is gone, and we do not promise a restock.",
          "We may limit quantities per order or per customer to keep a drop out of the hands of resellers.",
          "We photograph our kit honestly, but screens differ. A small variation between the colour on your screen and the garment in your hands is not a fault.",
        ],
      },
      {
        heading: "Fit and use",
        paragraphs: [
          "What we sell is cycling apparel. It is not protective equipment. It will not protect you in a crash, and it is no substitute for a helmet, lights, or your own judgement on the road.",
          "Read the fit guide before you order. Race fit and club fit are different cuts and the sizes are not interchangeable.",
          "Ride within your ability. What you do in our kit is on you.",
        ],
      },
      {
        heading: "Returns",
        paragraphs: [
          "Returns and refunds are governed by our Refund & Returns Policy, which forms part of these terms.",
          "In short: 14 days, unworn, tags attached. Sale items, socks and caps are final sale. Nothing in that policy limits your rights in respect of goods that are faulty or not as described.",
        ],
      },
      {
        heading: "Liability and law",
        paragraphs: [
          "The name Unknown Movement, our logo, our photography and the words on this site are ours. Do not use them commercially without our permission.",
          "We keep this site accurate and available as best we can, but we do not guarantee it is uninterrupted or error-free.",
          "So far as the law allows, our liability in connection with an order is limited to the amount you paid for it. Nothing here excludes liability that cannot lawfully be excluded, including for death or personal injury caused by our negligence.",
          "These terms are governed by the laws of Sri Lanka, and the courts of Sri Lanka have jurisdiction over any dispute. Nothing in them affects your statutory rights as a consumer.",
          "If something is wrong with your order, email hello@unknownmovement.cc first. We would rather fix it than argue about it.",
        ],
      },
    ],
  },
};
