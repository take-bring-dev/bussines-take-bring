# Google Maps — Feasibility Brief (TBD)

**Audience:** Engineering / product leadership  
**Date:** 15 Dec 2026  
**Status:** Decision support (no implementation yet)  
**Stack today:** Live maps = Leaflet + OpenStreetMap (free); driver nav = Google Maps **deep link** (free)

---

## 1. Question

Should TBD embed **in-app Google Maps** for live driver tracking and/or routing, or keep the current free stack?

---

## 2. Recommendation (summary)

| Need | Recommended approach | Google bill |
|------|----------------------|-------------|
| Live pin on shipper / carrier / admin maps | Keep **Leaflet + OSM** + existing Traccar / in-app GPS | **$0** |
| Driver turn-by-turn | Keep **“Open in Google Maps”** deep link | **$0** |
| Full in-app Google map + Google routing APIs | Possible, but **pay-as-you-go** after free caps | See §5 |

**Leadership takeaway:** GPS collection (Traccar / PWA) is unrelated to Google billing. Cost only appears if we **embed** Google Maps JS or call **Routes / Directions APIs** inside the app.

---

## 3. Assumed production scale

| Role | Count |
|------|------:|
| Company drivers | 50 |
| Individual carriers | 4 |
| Carrier companies (admins) | 6 |
| Shippers | 10 |
| Super admins | 2 |
| **Approx. map-capable users** | **~72** |

Live-map viewers in practice: shippers, company admins, super admins (~18), plus drivers when they open route/tracking screens (~54).

---

## 4. Google free usage (current model)

As of **March 2025**, Google replaced the old flat **$200/month credit** with **per-SKU monthly free caps**:

| Category | Free events / SKU / month |
|----------|--------------------------:|
| Essentials | **10,000** |
| Pro | **5,000** |
| Enterprise | **1,000** |

Relevant SKUs for TBD:

| Capability | SKU (typical) | Free / month | After free (1st paid tier) |
|------------|---------------|-------------:|----------------------------|
| In-app interactive map | Dynamic Maps (Maps JavaScript) | **10,000 map loads** | **$7.00 / 1,000** |
| In-app route calculation | Routes: Compute Routes Essentials | **10,000 requests** | **$5.00 / 1,000** |

Notes:
- Free caps are **separate per SKU** (map loads do not share the routes bucket).
- A **map load** ≈ creating/loading a Google map in the browser (not each GPS ping).
- Caps reset monthly; a Cloud Billing account is required.
- India-eligible accounts may have higher free caps (see Google India pricing).
- Official references: [Pricing overview](https://developers.google.com/maps/billing-and-pricing/overview) · [Price list](https://developers.google.com/maps/billing-and-pricing/pricing)

---

## 5. Cost examples (same fleet)

Assumptions for examples: good implementation (map created once per page open; GPS polling does **not** remount the map).

### Example A — Stay free (current architecture)

- Live tracking: Leaflet + OSM  
- Driver navigation: Google Maps deep link  

| Item | Monthly cost |
|------|-------------:|
| Dynamic Maps | $0 |
| Routes API | $0 |
| **Total** | **$0** |

---

### Example B — Light in-app Google (fits free tier)

- ~8,000 map loads / month across shippers, admins, drivers  
- ~3,000 in-app route requests / month  

| Item | Usage | Billable | Cost |
|------|------:|---------:|-----:|
| Dynamic Maps | 8,000 | 0 | $0 |
| Routes | 3,000 | 0 | $0 |
| **Total** | | | **$0** |

---

### Example C — Frequent use (realistic paid)

- ~25,000 map loads / month  
- ~8,000 route requests / month  

| Item | Usage | Free | Billable | Rate | Cost |
|------|------:|-----:|---------:|-----:|-----:|
| Dynamic Maps | 25,000 | 10,000 | 15,000 | $7 / 1k | **$105** |
| Routes | 8,000 | 10,000 | 0 | — | **$0** |
| **Total** | | | | | **~$105 / month** |

---

### Example D — Worst case (heavy / multi-company peak)

- ~60,000 map loads / month (many opens, multi-load screens, busy ops)  
- ~25,000 route requests / month  

| Item | Usage | Free | Billable | Rate | Cost |
|------|------:|-----:|---------:|-----:|-----:|
| Dynamic Maps | 60,000 | 10,000 | 50,000 | $7 / 1k | **$350** |
| Routes | 25,000 | 10,000 | 15,000 | $5 / 1k | **$75** |
| **Total** | | | | | **~$425 / month** |

**Risk note:** If the UI recreates the Google map on every live poll (~every 15s), map loads can explode and push cost well above Example D. Implementation must keep a single map instance per view.

---

## 6. Feasibility verdict

| Option | Feasible? | Monthly Google cost (this fleet) | Fit for TBD |
|--------|-----------|----------------------------------|-------------|
| **A. Leaflet live + Google deep-link nav** | Yes | **$0** | **Recommended** for launch / cost control |
| **B. In-app Google Maps (light)** | Yes | **$0–~$100** | Acceptable if brand/UX requires Google tiles |
| **C. In-app Google Maps + Routes (heavy)** | Yes | **~$100–~$425+** | Only if product priority justifies spend |

**Decision ask:** Approve staying on **Option A** for production, or authorize budget / API key for **Option B/C** with usage alerts (e.g. Cloud budget alerts at $50 / $150 / $300).

---

## 7. What does *not* affect Google cost

- Traccar Client / GPS Logger ingest  
- In-app browser geolocation pings  
- Supabase / Prisma storage of `driver_location_*`  
- Leaflet marker updates on existing OSM map  

These already power live location; swapping only the **map renderer** (OSM → Google) is what introduces Maps Platform charges.
