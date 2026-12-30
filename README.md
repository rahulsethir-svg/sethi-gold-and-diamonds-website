# Sethi Gold & Diamonds — website starter

Brand direction: luxury ivory / champagne gold / warm white. Tagline: **Wear Your Worth**.

## Included in this package
- Responsive luxury homepage, collections and product cards
- Product category filters and local wishlist
- Product enquiry and showroom contact form
- Two showroom locations: Samba and Vijaypur
- Jewellery price calculator with purity selection, weight, category-wise making charge, wastage, stones, tax and itemized breakdown
- Local demo Admin panel for rates, category charges, products and enquiries
- Virtual Studio portrait upload and local visual mock-up (not AI try-on)
- Firebase Auth/Firestore integration hooks for enquiry capture and owner login
- Firebase Functions backend scaffold, rules template and deployment notes

## Important: what is and is not live
This is a functioning **starter/prototype**. The frontend interactions work locally. It is not a production commerce platform yet.
- Gold/silver rates are intentionally blank until the owner enters verified rates or a rate API is configured. Do not publish estimates with zero/demo rates.
- Automatic live-rate retrieval requires a paid/approved rate provider, server-side API key and provider-specific adapter in `functions/index.js`.
- Firebase needs a new project, web config, Authentication, Firestore and Storage setup. No project credentials are embedded.
- The Admin local demo is browser-local and NOT secure. Production admin must use Firebase Auth plus Firestore rules and custom claims / owner role.
- Virtual Studio is a local product-overlay mock-up. Photorealistic AI try-on needs a separately selected and tested AI service, secure server endpoint, explicit photo consent and deletion/retention policy.
- 360-degree viewing requires a sequence of real product photos or a 3D model per product. The product data schema has a `media360` field reserved for this.
- Product photos currently use illustrative remote imagery; replace with your actual jewellery photography and ensure usage rights.
- Product prices are estimates only. Final invoice logic, hallmarking, stone grading, tax treatment and rounding must be reviewed by the business accountant and owner.

## Run locally
1. Install Node.js 20 or newer.
2. Extract the ZIP.
3. In this folder run `npm install`.
4. Run `npm run dev`.
5. Open the local URL printed by Vite.

## Firebase setup
1. Create a Firebase project dedicated to Sethi Gold & Diamonds (separate from BookMyFunction).
2. Enable Email/Password Authentication, Firestore and Storage.
3. Copy `src/firebase-config.example.js` to `public/firebase-config.js` and fill in the Firebase web app config. Then load it before `/src/main.js` in `index.html` or set `window.SETHI_FIREBASE_CONFIG` in a script.
4. Deploy Firestore rules: `firebase deploy --only firestore:rules`.
5. Deploy Functions after configuring provider credentials: `firebase deploy --only functions`.
6. Create owner accounts in Firebase Auth and restrict admin operations with custom claims / role rules before going live.

## Pricing model used by the starter
Metal value = weight × purity-specific per-gram rate.
Wastage = metal value × wastage %.
Making = metal value × category making %.
Subtotal = metal + wastage + making + stones.
Tax = subtotal × configured tax %.
Estimated total = subtotal + tax.

Confirm this calculation and applicable tax rules with your accountant before production use. Silver purity uses 999 / 925. The current interface supports rate entry for both metals in admin settings.

## Recommended production completion
- Implement provider-specific live rates API adapter and cache/update history.
- Move calculator and quote generation to a trusted backend; never trust client-side totals for billing.
- Add product image upload, editing, availability, branch stock, 360 sequences and search.
- Add appointment workflow, customer accounts, wishlist sync and enquiry dashboard.
- Add secure AI try-on service and consent workflow.
- Add privacy, terms, exchange/refund, shipping (if applicable) and contact details.
- Run security, accessibility, mobile, performance and payment tests before launch.
