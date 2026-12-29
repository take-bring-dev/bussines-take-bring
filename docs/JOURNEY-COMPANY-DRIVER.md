# Company driver journey

This guide is for a company driver: a person who drives for a carrier company. It starts after the company gives the driver a login email and password. It covers first login, turning on location, notifications, and every driver screen.

A company driver does not sign up on the public form. The company creates the login on **Fleet & drivers**.

A seeded driver is already created for the test company:

| Item | Value |
|---|---|
| Email | `driver@gmail.com` |
| Password | `Test@2020@#$` |
| Name | Test Company Driver |
| Company | Test Carrier Logistics BV |
| Truck | Test Truck 01, plate `NL-TB-1001` |

A newly created driver uses the email and **temporary password** the company shares once.

## 1. What the company gives the driver

On **Fleet & drivers**, the company clicks **Add driver**, fills name, login email, phone, licence class, and optional truck, then clicks **Create driver**.

The company then shares:

- Login email
- Temporary password
- Optional GPS / Traccar link

The driver signs in with that email and password. Document check is already done for a company-created driver. The driver does not upload company papers.

## 2. Where to start

| Place | URL |
|---|---|
| Local | `http://localhost:3001` |
| Production | `https://app.take-bring.eu` |
| Sign in | `/` or `/login` |
| GPS setup | `/c/gps-setup` |
| Driver home | `/c/loads` |

On the sign-in page you can change language: English, Deutsch, or Română.

A driver does not use `/register`. That page is for shippers, carrier companies, and owner-operators.

## 3. How to sign in

1. Open `http://localhost:3001`.
2. Enter the login email the company gave you. For the seeded driver: `driver@gmail.com`.
3. Enter the password. For the seeded driver: `Test@2020@#$`. For a new driver: the temporary password.
4. Click **LOG IN**.

If the email or password is wrong, the page stays on sign-in and shows an error.

There is no password-change screen in Settings. Keep the password the company gave you, or ask the company if you cannot sign in.

## 4. What happens right after login

A company driver must share location before using jobs.

| GPS state | Where login sends you |
|---|---|
| No token, tracking off, or last location older than 30 minutes | **GPS setup** at `/c/gps-setup` |
| Location from the last 30 minutes | **My jobs** at `/c/loads` |

Opening `/c` also sends a driver to **My jobs**. The open-loads board is for the company and owner-operators.

Until GPS is fresh, opening **My jobs**, **My route**, or **Settings** sends the driver back to **GPS setup**.

## 5. Turn on location — `/c/gps-setup`

Purpose: share the truck location so the company office, the shipper, and Take & Bring can see it.

Heading: **GPS setup**. Hint: **Share location so the office can see the truck.**

### Status box

| Status | What it means |
|---|---|
| Turn on GPS before you can use driver jobs | Location is missing or older than 30 minutes. Jobs stay locked. |
| GPS is on — you can use jobs | A location arrived in the last 30 minutes. |
| Last location | Time of the last ping, or **never**. It must be within the last 30 minutes. |

The page checks again about every 20 seconds.

### Step 1 — Location while the app is open

While this app is open, it sends the phone location to the office.

1. Click **Send location now**.
2. Allow location in the browser.
3. Wait for **Location sent**.

If the browser blocks location, the page asks you to allow it first.

Keep this app open on the road. A bar at the bottom can say **Location sharing on**, with the last update time and **keep the app open**.

If location is blocked, the bar says: **Location is blocked. Allow it so the office can see the truck while this app is open.**

After a fresh ping, the driver can open jobs. The GPS setup page itself stays available from the menu, so the driver can send location again or set up Traccar.

### Step 2 — Traccar when the app is closed

The open app covers location while TBD is on screen. Traccar keeps location going when the app is closed.

| Control | What it does |
|---|---|
| New GPS link | Creates a new device link. Use this if the old link stopped working |
| Open Traccar | Opens Traccar Client with the server and device id filled in |
| QR code | Scan with the phone if one tap fails |
| Traccar Client / Get Traccar Client | Installs the Traccar app |
| Copy next to Server address | Copies the public server address |
| Copy next to Device id | Copies this driver’s device id |
| Copy next to GPS logger address | Copies the Android logger address |
| Check GPS again | Reloads GPS status |

On the phone:

1. Install Traccar Client.
2. Tap the green **Open Traccar** button.
3. Allow location **Always**, and unrestricted battery.
4. Start the service so GPS continues when TBD is closed.

The phone must use the public server address. A local test address can leave maps empty.

The company can also show this GPS link from the driver card on **Fleet & drivers**.

## 6. What appears after GPS is on

### Desktop layout

- Left sidebar with the TBD logo, a **Carrier** badge, and the driver menu.
- Top bar with the notification bell and the driver name.
- Main area with the current screen.
- Bottom of the sidebar: driver name and **Sign out**.
- Bottom location bar while sharing is on.

### Phone layout

- Menu button, logo, and notification bell.
- Open the menu for the same screens.
- **Sign out** is at the bottom of that menu.

### Driver menu

| Menu | URL | What it is for |
|---|---|---|
| My jobs | `/c/loads` | Loads assigned to you. |
| My route | `/c/route` | Pickup and delivery stops for those jobs. |
| GPS setup | `/c/gps-setup` | Turn location on, send a test, set up Traccar. |
| Settings | `/c/settings` | Profile, language, and notifications. |

A company driver does not see **Open loads**, **Fleet & drivers**, **Driver map**, or **My vehicle**. Opening those addresses sends the driver back to **My jobs**.

**Earnings** stays hidden. Payment is handled offline by Take & Bring.

`/c/notifications` opens **My jobs**. Alerts live in the bell.

## 7. Turn on notifications

Notifications are separate from GPS. GPS lets the office see the truck. Notifications tell the driver about jobs.

About one second after the dashboard opens, the app may ask **Allow notifications?**

- Click **Allow notifications**, then allow the browser prompt.
- Or click **Not now**. Alerts still appear in the bell.

If you skipped it, open **Settings → Notifications → Enable notifications**. Do this on each phone or laptop.

On iPhone, add TBD to the Home Screen first. The app may also show **Install TBD**: “Add to your home screen for one-tap access and push notifications.”

On iPhone Safari:

1. Tap Share.
2. Choose Add to Home Screen.
3. Tap Add.

The bell subtitle is **Offers, jobs, and delivery updates**.

| Bell control | What it does |
|---|---|
| Live | Alerts refresh while you stay signed in |
| Mark all read | Clears the unread count. Shown when there are unread alerts |
| An alert | Marks it read and opens the related job when there is a link |
| Close | Closes the drawer |

Empty bell: **No alerts yet. Load updates and document-check news appear here.**

Typical driver alerts:

| Alert | When it arrives | Where it opens |
|---|---|---|
| Your company sent an offer | The company named you on an offer | That load |
| You have a new job | Take & Bring awarded the company, and you were named on the offer | That load |
| You were assigned a load | The company assigned you after the award | That load |

Click an alert to open the job. On a phone with push allowed, the same alert can arrive even when the app is in the background.

## 8. My jobs — `/c/loads`

This is the driver home after GPS is on. Purpose: see loads assigned to you.

Heading: **My jobs**. Hint: **Loads assigned to you.**

The top chip shows how many jobs are **Assigned to you**. After seed that number is `0`.

### Filters

| Filter | What it shows |
|---|---|
| Assigned to you | Jobs the company or Take & Bring gave you |
| Not selected | Jobs that were not given to your company |
| All jobs | Every job on this login |

The page opens on **Assigned to you**. Empty text: **No assigned jobs yet**. **When Take & Bring assigns a job to you, it shows here.**

**All jobs** and **Not selected** can show **No offers in this filter**.

There is no **Waiting** filter and no **Open loads** button. A driver does not browse the board and does not send offers.

### Job cards

Each card shows:

- Load number
- Badge: **Assigned to you**, **Not selected**, **On the road**, or **Delivered**
- Load status
- Pickup and delivery by country, postcode, and city
- **Shipper details hidden** until the job is assigned
- Pickup time
- Weight and vehicle type
- Cargo text
- Your company offer amount
- When it was assigned or sent

| Button | What it does |
|---|---|
| View details | Opens the job |
| Mark picked up | Shown on an assigned job. Starts the trip |
| Mark delivered | Shown when the load is on the road. Finishes the trip |

## 9. Job detail — `/c/loads/[id]`

Purpose: follow one assigned job from pickup to delivery.

A driver can open a load only when it is linked to them. A board load with no assignment does not open.

**Back to my jobs** returns to the list.

You see:

- Load number, badge, and load status
- Route by city and weight
- **Your offer**, **Offer status**, and **Shipper** marked **Hidden**
- Who sent the offer, vehicle, plate, and driver name
- Cargo and vehicle details

### Addresses

Before the job is assigned, the page says: **The full address is shown after the job is given to you.**

After assignment, you see pickup and delivery company, street, contact name, and phone.

### After the job is yours

The page says: **Job assigned — mark picked up when the cargo is loaded**.

A live map can show the truck. If there is no location yet: **Waiting for driver location**.

A driver does not see **Assign driver and truck**. The company does that.

### Mark picked up

Shown when the load is assigned.

1. Click **Mark picked up**.
2. Confirm **Mark as picked up?**
3. Click **Confirm pickup**, or **Cancel**.

The shipper is told the load is on the road. The load becomes **On the road**. The page then says the cargo is on the road and to confirm delivery when finished.

### Mark delivered

Shown when the load is on the road.

1. Click **Mark delivered**.
2. Confirm **Mark as delivered?**
3. Click **Confirm delivery**, or **Cancel**.

The shipper is told delivery is finished. The page shows **Delivery complete**.

The company admin can also mark pickup and delivery. The driver should still keep location on during the trip.

Payment stays offline. There is no pay button.

## 10. My route — `/c/route`

Purpose: see numbered pickup and delivery stops for jobs that are assigned or on the road.

Hint: **Numbered pickup and delivery stops for your assigned loads. Open in Google Maps for turn-by-turn directions.**

- Each stop is numbered
- Pickup and delivery are labelled
- Each stop shows place and full address
- **Open planned route in Google Maps** starts turn-by-turn directions

If there is no assigned job on the road: **No assigned jobs on the road yet.** **My jobs** returns to the list.

## 11. Settings — `/c/settings`

Three tabs.

### Profile

- Change display name and phone
- Email cannot be changed here
- Document check status is shown. For the seeded driver it is **Approved**
- **Save profile** stores the changes

A driver profile does not show a company VAT block.

### Language

Choose English, Deutsch, or Română. Menus, screens, and new notifications use that language.

### Notifications

| Control | What it does |
|---|---|
| Enable notifications | Asks the browser, then turns push on for this device |
| Refresh device token | Renews push on a device that already allowed it |
| Unsubscribe this device | Stops push on this phone or laptop |

In-app alerts always appear in the bell. Push is per device.

## 12. What the driver does, and when

| Job | Where | When |
|---|---|---|
| Get login email and password | From the company | After **Add driver** |
| Sign in | `/` | First time, and every later visit |
| Turn on location in the app | `/c/gps-setup` | First login, and whenever location is older than 30 minutes |
| Set up Traccar | `/c/gps-setup` | Before trips, so location continues when the app is closed |
| Allow notifications | Prompt, or Settings | First login on each device |
| Add TBD to the Home Screen | Phone | Especially on iPhone, before push |
| Watch My jobs | `/c/loads` | After GPS is on |
| Open a job alert | Bell | When the company or Take & Bring assigns work |
| Follow the route | `/c/route` | After a job is assigned or on the road |
| Mark picked up | Job card or job detail | When cargo is loaded |
| Mark delivered | Job card or job detail | When delivery is finished |
| Keep location on | App open, plus Traccar | During the trip |
| Sign out | Sidebar or menu | End of the session |

The company sends offers, wins the job, and assigns the driver. The driver turns on location, follows the job, marks pickup and delivery, and keeps the truck visible on the map.
