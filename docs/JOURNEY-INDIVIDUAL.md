# Owner-operator journey

This guide is for an owner-operator: one person who bids and drives with their own truck. In the app this role is the individual carrier.

It covers signup, every required document, office approval, first login, location sharing, and every owner-operator screen.

A seeded owner-operator is already approved:

| Item | Value |
|---|---|
| Email | `idriver@gmail.com` |
| Password | `Test@2020@#$` |
| Name | Test Individual Driver |
| VAT | `DE987654321` |
| Vehicle | 3.5 t van, plate `B-TB-2002`, max 1,200 kg |
| Home after login | `/c` |

Use the steps below when a new owner-operator creates an account.

## 1. Where to start

| Place | URL |
|---|---|
| Local | `http://localhost:3001` |
| Production | `https://app.take-bring.eu` |
| Sign up | `/register` |
| Owner-operator signup form | `/register/carrier/individual` |
| Sign in | `/` or `/login` |
| Document check | `/activation` |
| Owner-operator home | `/c` |

On these pages you can change language: English, Deutsch, or Română.

## 2. How to sign up

1. Open `http://localhost:3001/register`.
2. Choose **Owner-operator** — “Send offers with your own truck”.
3. Fill the form. Every field marked `*` is required.

| Field | What to enter |
|---|---|
| Full legal name | Name on your ID and driving licence |
| Trade registration number | Sole trader or trade registration code |
| VAT number | Optional if you are not VAT-registered |
| Main vehicle type | See the vehicle list below |
| Work email | Email used to sign in. Load updates go here |
| Mobile phone | Used for pickup and delivery contact, for example `+48 601 234 567` |
| Create password | At least 10 characters. **Show** reveals it |
| Confirm password | Same password again |
| Terms checkbox | Must be ticked. You confirm a valid freight permit and EU driving licence |

Vehicle types:

| Choice | Hint on the form |
|---|---|
| 3.5 t van | High-roof van for lighter loads |
| Tractor unit | Cab only, trailer arranged separately |
| 7.5 t box truck with tail lift | Tail lift, regional loads |
| Curtainsider van | About 8–10 pallets |
| Other freight vehicle | You can add details during the document check |

4. Click **Create owner-operator account**.

If the two passwords differ, the form asks you to enter them again.

After the account is created, you are signed in and sent to the document-check screen. The dashboard stays locked until Take & Bring approves the documents.

The side panel says: **Document check after signup**. Take & Bring reviews driving licence, vehicle papers, and insurance. After approval, you can send offers on open loads.

`/register/carrier` offers the same choice: **Owner-operator** or **Company**.

## 3. Documents an owner-operator must upload

Open `/activation`. The heading is **Document check needed**.

Allowed files: PDF, JPG, PNG, or WebP. Maximum size: 5 MB each.

| Document | Required? | What it should show |
|---|---|---|
| ID or passport | Yes | Government photo ID |
| Driving licence | Yes | Both sides; vehicle class must match |
| Transport licence | Yes | National or EU operating licence |
| Cargo insurance | Yes | Insurance paper with expiry date |
| VAT paper | No | Needed if you charge VAT |
| Professional certificate | No | Code 95 / driver CPC, where required |

### How to send the documents

1. Click **Choose file** on each required row.
2. The file stays on this device. The row says it is not sent yet.
3. When every required file is chosen, click **Send documents for review**.
4. The status becomes waiting for Take & Bring. The page says: **Your documents are with Take & Bring for review.**

You can still **Edit documents** and **Send documents again** while the office is reviewing.

**View** opens a file you already sent. **Replace file** chooses a new file for that row.

If a file is the wrong type or larger than 5 MB, the page shows an error and does not accept it.

**Sign out** is on this screen if you need to leave before approval.

## 4. Office approval

The super admin opens **Document review**, checks the files, and either approves or rejects the account.

### If approved

- You are notified: **Documents approved**. You can use the app now.
- If you are still on the document-check screen, it opens the dashboard automatically.
- The next login goes straight to `/c`.
- You can see open loads, send offers, drive won jobs, and follow the route.

### If rejected

- The office writes a reason.
- You are notified and stay locked.
- Upload corrected files and send them again.

Until approval, opening `/c` sends you back to `/activation`.

The seeded account `idriver@gmail.com` is already approved, so that account skips this waiting screen.

## 5. How to sign in after approval

1. Open `http://localhost:3001`.
2. Enter `idriver@gmail.com`.
3. Enter `Test@2020@#$`.
4. Click **LOG IN**.

If the documents are approved, you land on **Open loads** at `/c`. The sidebar shows **Test Individual Driver** and VAT `DE987654321`.

An owner-operator does not go through **GPS setup**. That screen is for company drivers.

## 6. What appears first

### Desktop layout

- Left sidebar with the TBD logo, a **Carrier** badge, and the owner-operator menu.
- Top bar with the notification bell, name, and VAT number.
- Main area with the current screen.
- Bottom of the sidebar: name, VAT, and **Sign out**.

### Phone layout

- Menu button, logo, and notification bell.
- Open the menu for the same screens.
- **Sign out** is at the bottom of that menu.

### Owner-operator menu

| Menu | URL | What it is for |
|---|---|---|
| Open loads | `/c` | Board of published loads. Send an offer. |
| My offers | `/c/loads` | Offers you sent and jobs you won. |
| My vehicle | `/c/fleet` | Your truck details. |
| My route | `/c/route` | Pickup and delivery stops for assigned jobs. |
| Settings | `/c/settings` | Profile, language, and notifications. |

**GPS setup** is not in this menu. Opening `/c/gps-setup` returns you to **Open loads**.

**Driver map** is for company fleets. Opening `/c/tracking` returns you to **My vehicle**.

**Earnings** stays hidden. Payment is handled offline by Take & Bring.

`/c/notifications` opens **Open loads**. Alerts live in the bell.

## 7. Turn on notifications

About one second after the dashboard opens, the app may ask **Allow notifications?**

- Click **Allow notifications**, then allow the browser prompt.
- Or click **Not now**. Alerts still appear in the bell.

If you skipped it, open **Settings → Notifications → Enable notifications**. Do this on each phone or laptop.

On iPhone, add TBD to the Home Screen first. The app may also show **Install TBD**: “Add to your home screen for one-tap access and push notifications.”

The bell subtitle is **Offers, jobs, and delivery updates**.

| Bell control | What it does |
|---|---|
| Live | Alerts refresh while you stay signed in |
| Mark all read | Clears the unread count |
| An alert | Marks it read and opens the related load when there is a link |
| Close | Closes the drawer |

Typical owner-operator alerts:

| Alert | When it arrives |
|---|---|
| New load available | Take & Bring publishes a load to the board |
| Documents approved | The office approves your files |
| Documents need an update | The office rejects the files |
| Offer accepted | Take & Bring awards your offer |
| Offer not selected | Another carrier was chosen |

## 8. Location and Traccar

An owner-operator both bids and drives. Location starts when you have a won job that is assigned or on the road.

### While the TBD app is open

When you have an active job, the app asks for location and keeps sending it while TBD stays open.

A bar at the bottom can say **Location sharing on**, with the update time and **keep the app open**.

If the browser blocks location: **Location is blocked. Allow it so the office can see the truck while this app is open.**

Allow location in the browser. Keep TBD open during pickup and delivery so the company office, the shipper, and Take & Bring can see the truck.

With no assigned job on the road, this location bar stays off. After seed there is no active job, so the bar does not appear.

### Traccar when the app is closed

Traccar Client is the phone app that keeps GPS running when TBD is closed.

Company drivers set up Traccar on **GPS setup**. That page creates a device link, **Open Traccar**, a QR code, and copy fields for server address and device id.

An owner-operator account does not get that GPS setup page or a Traccar device link. For an owner-operator trip, keep TBD open and allow location so the live map can update.

The Traccar steps used by company drivers are:

1. Install Traccar Client from the store link.
2. Open Traccar with the server and device id filled in.
3. Allow location **Always**, and unrestricted battery.
4. Start the service so GPS continues when TBD is closed.

The phone must use the public server address. A local test address can leave maps empty.

On a won job, the load detail can show a live map. If no location has arrived yet: **Waiting for driver location**.

## 9. Open loads — `/c`

This is the owner-operator home. Purpose: see published loads and send an offer.

Hint: **Send an offer. Take & Bring chooses the carrier.**

### The three numbers

| Number | What it means |
|---|---|
| Open loads | How many loads are published or receiving offers right now |
| My waiting offers | Offers you sent that are still waiting. The line under it says **Waiting for Take & Bring** |
| Assigned to you | Offers Take & Bring accepted. The line under it says **Assigned to you so far** |

On a fresh seeded account all three numbers are `0`.

### Tools on the board

| Control | What it does |
|---|---|
| Search city, postal code, or cargo | Finds a load by city, postcode, or cargo text |
| All | Shows every open load |
| 10 t and over | Loads of 10 tonnes or more |
| Under 10 t | Loads under 10 tonnes |
| Pickup soonest first | Sorts by pickup time |
| Newest first | Sorts by when the load was posted |
| Most offers | Sorts by how many offers the load already has |
| All loads (count) | How many loads match the current filters |
| Hazardous goods only | Shows only dangerous-goods loads |
| Previous / Next | Moves through pages of 4 loads |

### Load cards

Each card shows load number, vehicle type, **Shipper details hidden**, pickup and delivery city with country and postcode, **The full address is shown after the job is given to you.**, pickup and delivery times, weight, pallets, cargo, standard or hazardous goods, and how many offers the load already has.

**Your offer** shows **Price hidden**. You send your full price. The shipper’s target is not shown.

| Button | What it does |
|---|---|
| Send offer | Opens the offer sheet |
| View load | Opens the load detail |
| View offer | Same detail, after you already sent an offer |
| Offer sent | Shown after your offer is in |

If nothing matches: **No open loads match**. New loads appear after Take & Bring publishes them.

### Bottom notes

- **Payment after the job**: after assignment, payment is handled offline.
- **Take & Bring chooses**: you send an offer. Take & Bring picks one carrier.
- **Address after assignment**: full address appears after the job is given to you.

## 10. Send offer sheet

Purpose: send your full price for one load.

The sheet says shipper target price and name stay private.

| Field or button | What it does |
|---|---|
| Your full offer (€) | Required. Must be more than zero |
| Message (optional) | Short note, for example same-day pickup |
| Send offer | Sends the offer. Take & Bring is notified. The shipper does not see it |
| Cancel | Closes the sheet |

An owner-operator offer has no driver or truck picker. You drive your own vehicle.

After send, the card shows **Offer sent**. The offer waits on **My offers**.

## 11. My offers — `/c/loads`

Purpose: follow offers you sent and jobs you won.

Heading: **My offers**. Hint: **Offers you sent and jobs you won.**

The top chips show how many jobs are **Assigned to you** and how many offers are **My waiting offers**. **Open loads** returns to the board.

### Filters

| Filter | What it shows |
|---|---|
| Assigned to you | Jobs Take & Bring gave you |
| Waiting | Offers still waiting for the office |
| Not selected | Offers that lost |
| All offers | Every offer and job |

The page opens on **Assigned to you**. Empty text: **No assigned jobs yet**. **Waiting** says **No waiting offers**. **See open loads** returns to the board.

### Offer cards

Each card shows load number, badge, load status, route, **Shipper details hidden**, pickup time, weight, vehicle type, cargo, your offer amount, and when it was sent or assigned.

| Badge | Meaning |
|---|---|
| Assigned to you | You won the job |
| Waiting for Take & Bring | Your offer is still in review |
| Not selected | Another carrier was chosen |
| On the road / Delivered | The won job has started or finished |

**View details** opens the load. On a won job that is assigned or on the road, **Mark picked up** or **Mark delivered** can also appear on the card.

## 12. Load detail — `/c/loads/[id]`

Purpose: read one load, send an offer, or run a won job.

### Before you send an offer

You see load number, status, cities, and weight. **Back to open loads** returns to the board.

**Send an offer** explains that shipper name and target price stay private. The full address is shown after the job is given to you.

**Send offer** opens the same offer sheet as the board.

Route shows city, country, and postcode only. **Cargo and vehicle** shows cargo, weight, pallets, vehicle type, hazardous goods, and temperature.

### After you sent an offer

| Box | What it shows |
|---|---|
| Your offer | The price you sent |
| Offer status | Waiting, assigned, or not selected |
| Shipper | **Hidden**. Account details stay with Take & Bring |

If the offer is waiting: **Waiting for Take & Bring**.

If another carrier was chosen: **Another carrier was chosen for this load**.

### After the job is assigned to you

The badge is **Assigned to you**. Full pickup and delivery address, company name, contact, and phone appear.

The page says: **Job assigned — mark picked up when the cargo is loaded**.

**Back to my offers** returns to the list.

A live map can show the truck while the job is assigned, on the road, or delivered.

An owner-operator does not see **Assign driver and truck**. That panel is for a company.

### Mark picked up

1. Click **Mark picked up**.
2. Confirm **Mark as picked up?**
3. Click **Confirm pickup**, or **Cancel**.

The shipper is told the load is on the road.

### Mark delivered

1. Click **Mark delivered**.
2. Confirm **Mark as delivered?**
3. Click **Confirm delivery**, or **Cancel**.

The shipper is told delivery is finished. The page shows **Delivery complete**.

Payment stays offline. There is no pay button.

## 13. My vehicle — `/c/fleet`

Purpose: see the truck on this account.

The seeded owner-operator shows:

- Test Individual Driver
- Plate `B-TB-2002`
- 3.5 t van
- Max 1,200 kg
- Berlin, DE

The note says an owner-operator uses a company account to manage a fleet and drivers.

This page is a profile view. There is no **Add vehicle** or **Add driver** button.

## 14. My route — `/c/route`

Purpose: see numbered pickup and delivery stops for jobs that are assigned or on the road.

Hint: **Numbered pickup and delivery stops for your assigned loads. Open in Google Maps for turn-by-turn directions.**

- Each stop is numbered
- Pickup and delivery are labelled
- Each stop shows place and full address
- **Open planned route in Google Maps** starts turn-by-turn directions

If there is no assigned job on the road: **No assigned jobs on the road yet.** **My jobs** returns to **My offers**.

## 15. Settings — `/c/settings`

Three tabs.

### Profile

- Change display name and phone
- Email cannot be changed here
- VAT number is shown
- Document check status is shown. For the seeded account it is **Approved**
- **Save profile** stores the changes

### Language

Choose English, Deutsch, or Română. Menus, screens, and new notifications use that language.

### Notifications

| Control | What it does |
|---|---|
| Enable notifications | Asks the browser, then turns push on for this device |
| Refresh device token | Renews push on a device that already allowed it |
| Unsubscribe this device | Stops push on this phone or laptop |

In-app alerts always appear in the bell. Push is per device.

## 16. What the owner-operator does, and when

| Job | Where | When |
|---|---|---|
| Create account | `/register/carrier/individual` | First time |
| Upload documents | `/activation` | Right after signup |
| Wait for approval | `/activation` | Until the office decides |
| Sign in | `/` | After approval, and every later visit |
| Allow alerts | Prompt, or Settings | First login on each device |
| Browse open loads | `/c` | After Take & Bring publishes a load |
| Send an offer | Board or load detail | When the load fits your truck |
| Watch waiting offers | `/c/loads` | After sending an offer |
| See a won job | `/c/loads` | After Take & Bring assigns the job |
| Allow location and keep TBD open | Browser prompt, during the trip | After a job is assigned or on the road |
| Follow the route | `/c/route` | After a job is assigned or on the road |
| Mark picked up | Offer card or load detail | When cargo is loaded |
| Mark delivered | Offer card or load detail | When delivery is finished |
| Check vehicle details | `/c/fleet` | Anytime after approval |
| Sign out | Sidebar or menu | End of the session |

The owner-operator sees published loads, sends an offer, and drives the job after Take & Bring assigns it. The shipper does not see offers. Payment is handled offline by Take & Bring.
