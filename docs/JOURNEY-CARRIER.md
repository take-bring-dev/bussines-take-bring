# Carrier journey

This guide is for carriers: companies, owner-operators, and company drivers. It covers signup, every required document, office approval, first login, and every carrier screen.

Three kinds of carrier use `/c`. The menus change with the role.

| Kind | Who it is | Seeded login |
|---|---|---|
| Carrier company | Transport firm with trucks and drivers | `carrier@gmail.com` |
| Company driver | Driver who works for that company | `driver@gmail.com` |
| Owner-operator | One person with their own truck | `idriver@gmail.com` |

Password for all three: `Test@2020@#$`

A company driver does not sign up on the public form. The company creates that login on **Fleet & drivers**.

## 1. Where to start

| Place | URL |
|---|---|
| Local | `http://localhost:3001` |
| Production | `https://app.take-bring.eu` |
| Sign up | `/register` |
| Carrier type chooser | `/register/carrier` |
| Company signup form | `/register/carrier/company` |
| Owner-operator signup form | `/register/carrier/individual` |
| Sign in | `/` or `/login` |
| Document check | `/activation` |
| Carrier home | `/c` |

On these pages you can change language: English, Deutsch, or Română.

## 2. How a company signs up

1. Open `http://localhost:3001/register`.
2. Choose **Carrier company** — “Send offers with your fleet”.
3. Fill the form. Every field marked `*` is required.

| Field | What to enter |
|---|---|
| Registered carrier company name | Legal company name |
| VAT number | EU VAT number, for example `NL 809 456 781 B01` |
| Fleet size | 2–5, 6–20, 21–50, or 50+ vehicles |
| Transport licence number | EU or national haulage licence |
| Cargo insurance policy number | CMR / cargo insurance reference |
| Dispatch contact | Person Take & Bring can reach |
| Operations email | Email used to sign in and receive job updates |
| Fleet desk phone (with country code) | For example `+31 13 549 7111` |
| Create password | At least 10 characters |
| Confirm password | Same password again |
| Terms checkbox | Must be ticked. The company confirms it holds a valid transport licence |

4. Click **Create carrier company account**.

The VAT number and licence number are checked for a valid shape. If they look wrong, the form asks you to correct them.

After the account is created, the company is signed in and sent to the document-check screen. The dashboard stays locked until Take & Bring approves the documents.

The side panel says: **Offers open after document approval**.

## 3. How an owner-operator signs up

1. Open `http://localhost:3001/register`.
2. Choose **Owner-operator** — “Send offers with your own truck”.
3. Fill the form. Every field marked `*` is required.

| Field | What to enter |
|---|---|
| Full legal name | Name on ID and driving licence |
| Trade registration number | Trade or company registration |
| VAT number | Optional |
| Main vehicle type | 3.5 t van, tractor unit, 7.5 t box truck with tail lift, curtainsider van, or other freight vehicle |
| Work email | Email used to sign in |
| Mobile phone | For example `+48 601 234 567` |
| Create password | At least 10 characters |
| Confirm password | Same password again |
| Terms checkbox | Must be ticked. You confirm a valid freight permit and EU driving licence |

4. Click **Create owner-operator account**.

After the account is created, you are signed in and sent to the document-check screen.

The side panel says: **Document check after signup**.

`/register/carrier` is the same choice, with **Owner-operator** or **Company**.

## 4. How a company driver gets an account

A company driver does not use the public signup page.

1. The company admin opens **Fleet & drivers**.
2. Clicks **Add driver**.
3. Enters full name, login email, phone, licence class, and optional truck.
4. Clicks **Create driver**.
5. The screen shows a **Temporary password** and the GPS link. Share the password once.

The driver then signs in with that email and temporary password. Document check is already done for a company-created driver. The first job of the driver is **GPS setup**.

## 5. Documents a carrier must upload

Open `/activation`. The heading is **Document check needed**.

Allowed files: PDF, JPG, PNG, or WebP. Maximum size: 5 MB each.

### Carrier company

| Document | Required? | What it should show |
|---|---|---|
| Company registration paper | Yes | Official extract with legal name and registration number |
| VAT paper | Yes | Proof of a valid EU VAT number |
| Transport licence | Yes | EU or national operating licence and expiry date |
| Cargo insurance | Yes | Insurance paper with limit, area, and expiry date |
| ID or passport | Yes | Government ID of the director or transport manager |
| Owner declaration | Yes | Names and details of owners with 25% or more |
| Professional certificate | No | Transport manager certificate, where required |

### Owner-operator

| Document | Required? | What it should show |
|---|---|---|
| ID or passport | Yes | Government photo ID |
| Driving licence | Yes | Both sides; vehicle class must match |
| Transport licence | Yes | National or EU operating licence |
| Cargo insurance | Yes | Insurance paper with expiry date |
| VAT paper | No | Needed if you charge VAT |
| Professional certificate | No | Code 95 / driver CPC, where required |

### Company driver

A driver created by the company is approved with the company. If a driver account ever needs its own check, the list is:

| Document | Required? | What it should show |
|---|---|---|
| ID or passport | Yes | Government photo ID |
| Driving licence | Yes | Number, classes, issue and expiry, both sides |
| Professional certificate | Yes | Driver Qualification Card / Code 95 |
| Tachograph card | No | For truck work, if you have one |
| Residence or work permit | No | If you are not an EU/EEA citizen |

### How to send the documents

1. Click **Choose file** on each required row.
2. The file is held on this device. It is not sent yet.
3. When every required file is chosen, click **Send documents for review**.
4. The status becomes waiting for Take & Bring.

You can still **Edit documents** and **Send documents again** while the office is reviewing.

If a file is the wrong type or larger than 5 MB, the page shows an error and does not accept it.

## 6. Office approval

The super admin opens **Document review**, checks the files, and either approves or rejects the account.

### If approved

- The carrier is notified: documents approved, you can use the app.
- If the carrier is still on the document-check screen, it opens the dashboard automatically.
- A company or owner-operator goes to `/c`.
- A company driver goes to `/c/gps-setup` until location is on, then to **My jobs**.
- The carrier can send offers, manage fleet or vehicle, and follow jobs.

### If rejected

- The office writes a reason.
- The carrier is notified and stays locked.
- The carrier uploads corrected files and sends them again.

Until approval, opening `/c` sends the carrier back to `/activation`.

The seeded carriers are already approved, so those accounts skip this waiting screen.

## 7. How to sign in after approval

### Company

1. Open `http://localhost:3001`.
2. Enter `carrier@gmail.com`.
3. Enter `Test@2020@#$`.
4. Click **LOG IN**.

You land on **Open loads** at `/c`. The sidebar shows **Test Carrier Logistics BV** and VAT `NL123456789B01`.

### Owner-operator

1. Open `http://localhost:3001`.
2. Enter `idriver@gmail.com`.
3. Enter `Test@2020@#$`.
4. Click **LOG IN**.

You land on **Open loads** at `/c`. The sidebar shows **Test Individual Driver** and VAT `DE987654321`.

### Company driver

1. Open `http://localhost:3001`.
2. Enter `driver@gmail.com`.
3. Enter `Test@2020@#$`.
4. Click **LOG IN**.

If GPS is not on, you land on **GPS setup**. After a fresh location, **My jobs** opens. Opening `/c` also sends a driver to **My jobs**.

## 8. What appears first

### Desktop layout

- Left sidebar with the TBD logo, a **Carrier** badge, and the menu for this role.
- Top bar with the notification bell and the company or driver name.
- Main area with the current screen.
- Bottom of the sidebar: name, VAT when there is one, and **Sign out**.

### Phone layout

- Top bar with a menu button, logo, and notification bell.
- Open the menu to reach the same screens.
- **Sign out** is at the bottom of that menu.

### Company menu

| Menu | URL | What it is for |
|---|---|---|
| Open loads | `/c` | Board of published loads. Send an offer. |
| My offers | `/c/loads` | Offers you sent and jobs you won. |
| Fleet & drivers | `/c/fleet` | Trucks, drivers, GPS links, and the fleet map. |
| Driver map | `/c/tracking` | Live locations of company drivers. |
| Settings | `/c/settings` | Profile, language, and notifications. |

### Owner-operator menu

| Menu | URL | What it is for |
|---|---|---|
| Open loads | `/c` | Board of published loads. Send an offer. |
| My offers | `/c/loads` | Offers you sent and jobs you won. |
| My vehicle | `/c/fleet` | Your truck details. |
| My route | `/c/route` | Pickup and delivery stops for assigned jobs. |
| Settings | `/c/settings` | Profile, language, and notifications. |

### Company driver menu

| Menu | URL | What it is for |
|---|---|---|
| My jobs | `/c/loads` | Jobs assigned to you. |
| My route | `/c/route` | Pickup and delivery stops for those jobs. |
| GPS setup | `/c/gps-setup` | Turn location on so the office can see the truck. |
| Settings | `/c/settings` | Profile, language, and notifications. |

A company driver does not see **Open loads**, **Fleet & drivers**, or **Driver map**.

**Earnings** stays hidden. Payment is handled offline by Take & Bring.

`/c/notifications` opens the carrier home. Alerts live in the bell.

### Turn on notifications

About one second after the dashboard opens, the app may ask **Allow notifications?**

- Click **Allow notifications**, then allow the browser prompt.
- Or click **Not now**. Alerts still appear in the bell.

If you skipped it, open **Settings → Notifications → Enable notifications**. Do this on each phone or laptop. On iPhone, add the app to the Home Screen first.

The bell shows **Offers, jobs, and delivery updates**. Click an alert to open the related load. **Mark all read** clears the unread count.

Typical carrier alerts:

- A new load is published, so you can send an offer
- Take & Bring accepted your offer
- Another carrier was chosen
- Your company sent an offer that names you as driver
- A job was assigned to you

## 9. Open loads — `/c`

This is the home for a company and an owner-operator. Purpose: see published loads and send an offer.

A company driver is sent to **My jobs**. Drivers do not browse this board and do not send offers.

The hint says: **Send an offer. Take & Bring chooses the carrier.**

### The three numbers

| Number | What it means |
|---|---|
| Open loads | How many loads are published or receiving offers right now. |
| My waiting offers | Offers you sent that are still waiting. The line under it says **Waiting for Take & Bring**. |
| Assigned to you | Offers Take & Bring accepted. The line under it says **Assigned to you so far**. |

On a fresh seeded account all three numbers are `0`.

### Tools on the board

| Control | What it does |
|---|---|
| Search city, postal code, or cargo | Finds a load by city, postcode, or cargo text |
| All | Shows every open load |
| 10 t and over | Full-size loads, 10 tonnes or more |
| Under 10 t | Loads under 10 tonnes |
| Pickup soonest first | Sorts by pickup time |
| Newest first | Sorts by when the load was posted |
| Most offers | Sorts by how many offers the load already has |
| All loads (count) | How many loads match the current filters |
| Hazardous goods only | Shows only dangerous-goods loads |
| Previous / Next | Moves through pages of 4 loads |

### Load cards

Each card shows:

- Load number and vehicle type
- **Shipper details hidden**
- Pickup city, country, and postcode
- Delivery city, country, and postcode
- **The full address is shown after the job is given to you.**
- Pickup and delivery times
- Weight, pallets, cargo text
- Standard or hazardous goods
- **Pickup soon** when pickup is in the next 24 hours
- When the load was posted
- **Your offer** with **Price hidden**. You send your full price. The shipper’s target is not shown.
- How many offers the load already has

| Button | What it does |
|---|---|
| Send offer | Opens the offer sheet |
| View load | Opens the load detail |
| View offer | Same detail, after you already sent an offer |
| Offer sent | Shown after your offer is in. You cannot send a second waiting offer on that load |

If nothing matches: **No open loads match**. New loads appear after Take & Bring publishes them.

### Bottom notes

- **Payment after the job**: after assignment, payment is handled offline.
- **Take & Bring chooses**: you send an offer. Take & Bring picks one carrier.
- **Address after assignment**: full pickup and delivery address appears after the job is given to you.

## 10. Send offer sheet

Purpose: send your full price for one load.

The sheet says shipper target price and name stay private. Enter your full offer only.

| Field or button | What it does |
|---|---|
| Your full offer (€) | Required. Must be more than zero |
| Driver (optional) | Company only, if the fleet has drivers. **Assign later** is allowed |
| Truck (optional) | Company only, if the fleet has trucks. Choosing a driver can fill the truck |
| Message (optional) | Short note, for example same-day pickup |
| Send offer | Sends the offer. Take & Bring is notified. The shipper does not see it |
| Cancel | Closes the sheet |

A company can name a driver and truck now, or wait until the job is awarded.

After send, the card shows **Offer sent**. The offer waits on **My offers**.

## 11. My offers — `/c/loads`

Purpose: follow offers you sent and jobs you won.

Company heading: **My offers**. Hint: **Offers you sent and jobs you won.**

The top chips show how many jobs are **Assigned to you** and how many offers are **My waiting offers**. **Open loads** returns to the board.

### Filters

| Filter | What it shows |
|---|---|
| Assigned to you | Jobs Take & Bring gave you |
| Waiting | Offers still waiting for the office |
| Not selected | Offers that lost |
| All offers | Every offer and job |

The page opens on **Assigned to you**. After seed that list is empty: **No assigned jobs yet**. **Waiting** says **No waiting offers**. **See open loads** returns to the board.

### Offer cards

Each card shows load number, badge, load status, route by city and postcode, **Shipper details hidden**, pickup time, weight, vehicle type, cargo, your offer amount, and when it was sent or assigned.

| Badge | Meaning |
|---|---|
| Assigned to you | You won the job |
| Waiting for Take & Bring | Your offer is still in review |
| Not selected | Another carrier was chosen |
| On the road / Delivered | The won job has started or finished |

**View details** opens the load. On a won job that is assigned or on the road, **Mark picked up** or **Mark delivered** can also appear on the card.

A company list also includes jobs awarded to the company, even when the winning offer was stored on the company.

## 12. My jobs — `/c/loads` for a driver

Purpose: see loads assigned to you.

Heading: **My jobs**. Hint: **Loads assigned to you.**

Filters: **Assigned to you**, **Not selected**, **All jobs**. There is no **Waiting** filter and no **Open loads** button.

Empty state: **No assigned jobs yet**.

A driver sees jobs named on them, plus jobs they can open after the company assigns them.

Until GPS is fresh, opening this page sends the driver back to **GPS setup**.

## 13. Load detail — `/c/loads/[id]`

Purpose: read one load, send an offer, or run a won job.

### Before you send an offer

You see load number, status, cities, and weight. **Back to open loads** returns to the board.

**Send an offer** explains that shipper name and target price stay private. The full address is shown after the job is given to you.

**Send offer** opens the same offer sheet as the board.

Route shows city, country, and postcode only. **Cargo and vehicle** shows cargo, weight, pallets, vehicle type, hazardous goods, and temperature.

A driver cannot open a board load that is not assigned to them.

### After you sent an offer

You see three boxes:

| Box | What it shows |
|---|---|
| Your offer | The price you sent |
| Offer status | Waiting, assigned, or not selected, with how long ago |
| Shipper | **Hidden**. Account details stay with Take & Bring |

**Your offer** also shows who sent it, the vehicle, and the driver, or **Assign later**.

If the offer is waiting: **Waiting for Take & Bring**.

If another carrier was chosen: **Another carrier was chosen for this load**.

### After the job is assigned to you

The badge is **Assigned to you**. Full pickup and delivery address, company name, contact, and phone appear.

The page says: **Job assigned — mark picked up when the cargo is loaded**.

**Back to my offers** or **Back to my jobs** returns to the list.

#### Assign driver and truck — company only

The company sees **Assign driver and truck**. Drivers are ranked:

- **Already near pickup**
- **Can arrive by pickup time**
- **Free or other drivers**

Each driver shows a reason, such as distance, no active job, or on another job. Tap a suggested driver, or choose **Select driver** and **Select truck**. **Save assignment** stores it.

#### Live map

When the job is assigned, on the road, or delivered, a live map can show the truck. If there is no location yet: **Waiting for driver location**.

#### Mark picked up

Shown when the load is assigned. Click **Mark picked up**. Confirm **Mark as picked up?** The shipper is told the load is on the road. The load becomes **On the road**.

#### Mark delivered

Shown when the load is on the road. Click **Mark delivered**. Confirm **Mark as delivered?** The shipper is told delivery is finished. The page then shows **Delivery complete**.

Company admin, the assigned driver, and the owner-operator can mark pickup and delivery on a won job.

Payment stays offline. There is no pay button in the current app.

## 14. Fleet & drivers — `/c/fleet` for a company

Purpose: keep trucks and drivers ready for offers and assigned jobs.

The seeded company already has:

- Truck **Test Truck 01**, plate `NL-TB-1001`, 12 t truck, 8,000 kg
- Driver **Test Company Driver**, `driver@gmail.com`, truck assigned

### The three numbers

| Number | What it means |
|---|---|
| Vehicles | How many trucks are in the fleet |
| Active drivers | Active drivers, shown as active / total |
| Assigned trucks | How many drivers already have a truck |

### Tools

| Control | What it does |
|---|---|
| Search trucks, plates, drivers | Filters the lists |
| Add driver | Opens the new-driver sheet |
| Add vehicle | Opens the new-truck sheet |
| All / Active / Unassigned / Maintenance | Filters the truck cards |
| Sort drivers | Status, name, or assigned vehicle |
| Assign vehicle to a driver | Puts a truck on that driver, or **Unassigned** |
| Phone | Calls the driver |
| Driver card | Opens jobs, waiting offers, and the GPS link |

### Driver map on this page

**Driver map** shows company drivers. **Refresh** reloads positions. If no truck has sent a location: **Waiting for driver location**.

### Add vehicle

| Field | What to enter |
|---|---|
| Name | Truck name, for example Sprinter 01 |
| Plate number | Plate |
| Vehicle type | 3.5 t van, 7.5 t, 12 t, 24 t, 40 t, car, or other |
| Payload (kg) | Maximum load |

**Save vehicle** adds the truck.

### Add driver

| Field | What to enter |
|---|---|
| Full name | Driver name |
| Email (login) | Email the driver will use to sign in |
| Phone | Driver phone |
| Licence class | For example C / CE |
| Assign truck | A fleet truck, or **Assign later** |

**Create driver** makes the login, shows the temporary password, and shows the GPS link. **Done** closes the sheet.

The driver must turn on location before jobs.

### Driver detail

Tap a driver to see email, phone, truck, GPS device link, **Jobs**, and **Waiting offers**.

**Show GPS link** reveals the Traccar setup. **New GPS link** replaces the old one. Open a job from the list to go to the load.

## 15. My vehicle — `/c/fleet` for an owner-operator

Purpose: see the truck on this account.

The seeded owner-operator shows:

- Test Individual Driver
- Plate `B-TB-2002`
- 3.5 t van
- Max 1,200 kg
- Berlin, DE

The note says an owner-operator uses a company account to manage a fleet and drivers.

A company driver who opens this page is sent to **My jobs**.

## 16. Driver map — `/c/tracking`

Company only. Purpose: see live locations of company drivers.

- Heading: **Driver map**
- Hint: **Company drivers with a recent location.**
- **Refresh** reloads positions
- Tap a vehicle for driver, truck, and the load they are carrying
- **Open** goes to that load

If no driver has sent a location: **Waiting for driver location**.

An owner-operator or driver who opens this page is sent away. The owner-operator lands on **My vehicle**.

## 17. My route — `/c/route`

For a company driver and an owner-operator. Purpose: see numbered pickup and delivery stops for assigned jobs that are assigned or on the road.

- The map lists each stop in order
- Each stop shows place, city, and full address
- **Open planned route in Google Maps** starts turn-by-turn directions

If there is no assigned job on the road: **No assigned jobs on the road yet.** **My jobs** returns to the list. For an owner-operator that list is **My offers**.

A company admin who opens this page is sent to **Open loads**.

## 18. GPS setup — `/c/gps-setup`

Company driver only. Purpose: share location so the office can see the truck.

This screen is required. Until a location from the last 30 minutes is stored, other driver pages send you back here.

The status line says **Turn on GPS before you can use driver jobs**, or **GPS is on — you can use jobs**. It also shows the last location time.

### Step 1 — Location while the app is open

While this app is open, it sends the phone location. Click **Send location now**, then allow location in the browser.

Keep the app open on the road. A green bar can say **Location sharing on**.

### Step 2 — Traccar when the app is closed

**New GPS link** creates a fresh link. The panel shows:

- **Open Traccar**
- QR code if one tap fails
- Install Traccar Client
- Server address, with **Copy**
- Device id, with **Copy**
- GPS logger address on Android, with **Copy**

Keep Traccar running on trips so the office still sees the truck when this app is closed.

The phone must use the public server address. A local test address can leave maps empty.

**Check GPS again** reloads the status. When GPS is fresh, the driver can use jobs.

Owner-operators share location while they have an assigned job on the road. They do not have this setup page.

## 19. Settings — `/c/settings`

Three tabs, same idea as the other roles.

### Profile

- Change display name and phone
- Email cannot be changed here
- Company or owner-operator VAT is shown when present
- Document check status is shown
- **Save profile** stores the changes

### Language

Choose English, Deutsch, or Română. Menus and new notifications use that language.

### Notifications

Enable, refresh, or unsubscribe push on this device. In-app alerts always appear in the bell.

## 20. What each carrier does, and when

| Job | Who | Where | When |
|---|---|---|---|
| Create a company account | Company | `/register/carrier/company` | First time |
| Create an owner-operator account | Owner-operator | `/register/carrier/individual` | First time |
| Upload documents | Company or owner-operator | `/activation` | Right after signup |
| Wait for approval | Company or owner-operator | `/activation` | Until the office decides |
| Create a driver login | Company | Fleet & drivers | When a new driver joins |
| Sign in | All three | `/` | After approval, and every later visit |
| Turn on GPS | Company driver | `/c/gps-setup` | First login, and whenever location is older than 30 minutes |
| Allow alerts | All three | Prompt, or Settings | First login on each device |
| Browse open loads | Company and owner-operator | `/c` | After Take & Bring publishes a load |
| Send an offer | Company and owner-operator | Board or load detail | When the load fits the truck |
| Watch waiting offers | Company and owner-operator | `/c/loads` | After sending an offer |
| See a won job | All three | `/c/loads` | After Take & Bring assigns the job |
| Assign truck and driver | Company | Load detail | After the job is won |
| Follow driver location | Company | Fleet map or Driver map | After drivers share GPS |
| Follow the route | Driver and owner-operator | `/c/route` | After a job is assigned or on the road |
| Mark picked up | Awarded company, driver, or owner-operator | Job card or load detail | When cargo is loaded |
| Mark delivered | Awarded company, driver, or owner-operator | Job card or load detail | When delivery is finished |
| Sign out | All three | Sidebar or menu | End of the session |

The carrier sees published loads and sends an offer. Take & Bring chooses one carrier. The shipper does not see offers. After the award, the carrier collects the freight, marks it on the road, and marks it delivered. Payment is handled offline by Take & Bring.
