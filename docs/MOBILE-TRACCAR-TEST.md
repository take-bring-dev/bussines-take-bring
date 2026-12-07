# Mobile Traccar test — production

**App:** https://bussines-take-bring.vercel.app  
**Ingest:** `https://bussines-take-bring.vercel.app/api/location/ingest`

Use **3 browsers / profiles** (laptop) + **1 Android/iPhone** with Traccar Client.

| Who | Email | Password |
|-----|--------|----------|
| Admin | `admin@take-bring.eu` | `ChangeMeAdmin10!` |
| Shipper | `shipper@take-bring.eu` | `ChangeMeAdmin10!` |
| Carrier admin | `carrier@take-bring.eu` | `ChangeMeAdmin10!` |
| Driver | you create in fleet (below) | shown once at create |

**Vercel env (required for correct copy-paste URLs):**

```
NEXT_PUBLIC_APP_URL=https://bussines-take-bring.vercel.app
```

Redeploy after changing it. If wrong, manually use the ingest URL above in Traccar.

---

## Part A — Create a driver + GPS link (laptop)

### A1. Login as carrier

1. Open https://bussines-take-bring.vercel.app/login  
2. Login: `carrier@take-bring.eu` / `ChangeMeAdmin10!`  
3. Go to **Fleet** → `/c/fleet`

### A2. Add a truck (optional but useful)

1. **Add vehicle**  
2. Plate e.g. `TEST-GPS-01`, any class/label  
3. Save

### A3. Add a driver (login user for maps)

1. **Add driver**  
2. Full name: e.g. `Test Driver`  
3. Email: something unique you control, e.g. `driver1@take-bring.eu`  
4. Optional: assign the truck  
5. Save — **copy the temporary password** (shown once)  
6. Driver can later login at `/login` with that email + temp password (role = driver, jobs only — not open board)

### A4. Create Traccar credentials

1. Open that driver in fleet  
2. Under **GPS device link (Traccar)** → **Create GPS link**  
3. Copy both (keep them safe):

| Field | What it is |
|--------|------------|
| **Server URL** | Must be `https://bussines-take-bring.vercel.app/api/location/ingest` |
| **Device identifier** | Secret token (this is Traccar’s “device id”) |

If Server URL shows `localhost`, ignore it and type the production ingest URL instead (fix env).

---

## Part B — Phone: install & configure Traccar

### B1. Install

- Android: Play Store → **Traccar Client** (by Traccar Ltd)  
- iPhone: App Store → **Traccar Client**  
- Or https://www.traccar.org/client/

### B2. Configure

Open Traccar Client → settings:

1. **Server URL**  
   `https://bussines-take-bring.vercel.app/api/location/ingest`  
   - No trailing slash after `ingest`  
   - Must be **https**  
2. **Device identifier**  
   Paste the **exact** token from Part A4 (not the driver’s email)  
3. **Frequency** — start with `10` or `30` seconds for testing  
4. **Location accuracy** — High / fine  
5. Permissions:
   - Location = **Always** / Allow all the time  
   - Disable battery optimization for Traccar  
   - Allow background activity  
6. **Start service** / enable tracking (toggle ON)

### B3. Confirm the phone is sending

On the phone:

- Service status should show **running / online**  
- Wait 30–60 seconds outdoors or near a window (GPS lock)

**Quick API check** (laptop, replace TOKEN):

```bash
curl "https://bussines-take-bring.vercel.app/api/location/ingest?id=TOKEN&lat=50.1109&lon=8.6821&timestamp=1730000000&speed=5"
```

Expect: `{"ok":true,...}`  
If `401` → wrong/old token (rotate again and update Traccar).

---

## Part C — See the driver on the map (fast path)

You do **not** need a load for the **fleet map**.

1. Laptop: still logged in as **carrier** → `/c/fleet`  
2. Scroll to **fleet live map**  
3. Within ~8–15 seconds of a successful Traccar ping, a marker should appear at the phone’s position  
4. Walk / drive a bit → marker should move after the next ping

If empty:

- Token mismatch / service not started  
- Tracking disabled / driver suspended  
- No GPS fix yet (indoor)  
- Wrong Server URL (typo, http, localhost)

---

## Part D — Full marketplace + load live map (complete product flow)

Maps on **load detail** (admin / shipper / carrier) appear when the load is **ASSIGNED**, **IN_TRANSIT**, or **DELIVERED** and a tracker user is linked (assigned driver or winning applicant).

### D1. Shipper creates load

1. Login shipper → https://bussines-take-bring.vercel.app/s/loads/new  
2. Fill route + cargo + windows + budget → submit  
3. Status should be **PENDING_ADMIN**

### D2. Admin publishes

1. Login admin → `/admin/loads`  
2. Open load → **Publish**  
3. Status → **RECEIVING_OFFERS**

### D3. Carrier bids (and preferably assigns driver)

1. Login carrier → `/c/loads` → open the load → place a bid  
2. If the bid UI lets you pick **vehicle/driver**, select the Traccar driver from Part A  
3. If not, after award use **assign fleet** on the won load to attach that driver

### D4. Admin awards

1. Admin → load → **Award** the carrier bid  
2. Status → **ASSIGNED**  
3. Confirm the load shows your test driver (or assign them now)

### D5. Start transit (optional but good)

1. Carrier (or driver login) → load → set **IN_TRANSIT**  
2. Phone: Traccar still running

### D6. Watch live maps

Open the same load as:

| Role | Where |
|------|--------|
| Admin | `/admin/loads/[id]` → Live location |
| Shipper | `/s/loads/[id]` → Live location |
| Carrier | `/c/loads/[id]` → Live location |

Map polls about every **8 seconds**. Marker follows the phone.

---

## Part E — What “success” looks like

| Check | Pass |
|-------|------|
| Traccar service ON, Always location | ☐ |
| curl ingest with token returns `ok: true` | ☐ |
| `/c/fleet` map shows driver marker | ☐ |
| Load ASSIGNED/IN_TRANSIT | ☐ |
| Admin/shipper/carrier load map shows same position | ☐ |
| Rotate GPS link → old token fails; new token works after updating Traccar | ☐ |

---

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| `401 Invalid token` | Create/rotate link again; paste **new** device id into Traccar |
| Fleet map empty | Wait for GPS; check service ON; try curl smoke test |
| Load map empty but fleet map works | Driver not linked to that load — assign fleet / bid with driver |
| Server URL shows localhost | Set Vercel `NEXT_PUBLIC_APP_URL` and redeploy; or type prod URL manually |
| Works on Wi‑Fi only | Allow background location + unrestricted battery |
| iOS kills tracking | Background App Refresh ON; don’t force-quit Traccar |

---

## Mental model (one sentence)

**Fleet admin creates a secret token in TBD → you paste it into Traccar on the phone → Traccar pushes GPS to your Vercel API → TBD stores it → Leaflet maps poll and draw the marker.**

TBD does **not** open Traccar. The phone **pushes** to you.
