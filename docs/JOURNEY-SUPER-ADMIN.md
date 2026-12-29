# Super admin journey

This guide is for the Take & Bring office. It walks through the full super admin experience: where to open the app, how to sign in, what appears first, and what every menu and screen is for.

The seeded super admin account is:

| Item | Value |
|---|---|
| Email | `admin@take-bring.eu` |
| Password | `Test@2020@#$` |

## 1. Where to open the system

| Place | URL |
|---|---|
| Local | `http://localhost:3001` |
| Production | `https://app.take-bring.eu` |
| Sign-in page | `/` or `/login` |
| Super admin home | `/admin` |

If you are not signed in and you open `/admin`, the system sends you to the sign-in page.

On the sign-in page you can also change language with the language control. English, Deutsch, and Română are available. The rest of this guide uses the English labels.

## 2. How to sign in

1. Open `http://localhost:3001`.
2. Enter `admin@take-bring.eu`.
3. Enter `Test@2020@#$`.
4. Click **LOG IN**.

If the email or password is wrong, the page stays on sign-in and shows an error. If sign-in succeeds, the super admin lands on **Overview** at `/admin`.

A super admin does not go through the document-check waiting screen. That screen is for shippers and carriers.

## 3. What appears first

After sign-in you see the admin workspace.

### Desktop layout

- Left sidebar with the TBD logo, an **Admin** badge, and the main menu.
- Top bar with the notification bell and the admin name.
- Main area with the current screen.
- Bottom of the sidebar: admin name, **Take & Bring office**, and **Sign out**.

### Phone layout

- Top bar with a menu button, logo, and notification bell.
- Open the menu to reach the same screens.
- **Sign out** is at the bottom of that menu.

### Main menu

| Menu | URL | What it is for |
|---|---|---|
| Overview | `/admin` | Daily snapshot of accounts, documents, loads, and activity. |
| Activity | `/admin/activity` | Full office timeline of marketplace events. |
| All loads | `/admin/loads` | Every load, with filters and load detail. |
| Tracking | `/admin/tracking` | Live map of company fleet drivers. |
| Users | `/admin/users` | All accounts, roles, and document status. |
| Document review | `/admin/kyc` | Approve or reject uploaded documents. |
| Settings | `/admin/settings` | Profile, language, and push notifications. |

Payment screens stay hidden. Settlement is handled offline by Take & Bring after a carrier is assigned.

## 4. Turn on notifications after sign-in

The office needs alerts when a shipper sends a load, a carrier sends an offer, or a job moves.

### First prompt

About one second after the admin workspace opens, the app may ask:

**Allow notifications?**

- Click **Allow notifications**, then allow the browser prompt.
- Or click **Not now**. In-app alerts still appear in the bell.

This prompt appears once per browser session if permission has not been decided yet.

### Bell

Click the bell in the top bar.

- The drawer title is **Activity**.
- It lists office alerts: new loads, offers, awards, transit, delivery, and document submissions.
- Unread items are marked.
- Click an alert to open the related load or screen.
- **Mark all read** clears the unread count.
- The list refreshes live.

In-app alerts always appear in the bell, even if push is off.

### Settings fallback

If you skipped the prompt, or you are on a new phone or laptop:

1. Open **Settings**.
2. Open the **Notifications** tab.
3. Click **Enable notifications** and allow the browser prompt.

If permission is already allowed, the same tab shows:

- **Refresh device token**
- **Unsubscribe this device**

Push is per device. Enable it on each phone or laptop you use. On iPhone, add the app to the Home Screen first.

## 5. Overview — `/admin`

This is the first screen after sign-in. The heading is **Overview**, with the line: “Review documents, publish loads, and assign carriers.”

**Open activity** jumps to the full timeline.

### The four numbers

| Card | What the number means | When to act |
|---|---|---|
| Active accounts | How many accounts are active, including the office. After the current seed this is 5. | Use **Users** if you need the full list. |
| Documents waiting | Accounts whose documents were sent and still need an office decision. **Action needed** appears when this is above 0. **Clear** appears when it is 0. | Open **Review queue**. |
| Open loads | Loads that are published and waiting for, or receiving, carrier offers. The card also shows how many offers arrived today, and how many loads are on the road. | Open **All loads**. |
| On the road | Loads currently in transit. | Open **Tracking** or the load. |

### Recent loads

The left side shows the latest loads. Each card shows:

- Load reference
- Status
- Pickup city to delivery city
- Vehicle type and weight
- Shipper name
- Offer count
- How long ago it was created

Click a card to open that load. **All loads** opens the full list.

If the marketplace is empty, the screen says: “No loads yet. New loads appear here after shippers send them for review.”

### Recent activity

The right side shows the latest office alerts. Click a row to open the related detail. **View all** opens Activity.

## 6. Activity — `/admin/activity`

This is the office event log.

Use it when you want the full story of what happened, not only the latest few items on Overview.

Each row shows the event title, short description, and time. Open a row to go to the related load or screen.

Typical events:

- A shipper sent a load for review
- A carrier sent an offer
- Documents were sent for review
- A load went on the road
- A load was delivered

If nothing has happened yet: “No events yet. When shippers send loads or carriers make offers, they appear here.”

## 7. All loads — `/admin/loads`

This is the full marketplace list. Each load shows reference, status, route, pickup window, vehicle, weight, shipper, and offer count.

### Filters

| Filter | Meaning |
|---|---|
| All | Every load |
| Waiting for review | Shipper sent the load; carriers cannot see it yet |
| Receiving offers | Office published the load; carriers can bid |
| Assigned | Office chose a carrier |
| On the road | Carrier marked pickup |
| Delivered | Carrier marked delivery |

Click a load to open the detail screen.

## 8. Load detail — `/admin/loads/[id]`

This is where the office does the two main load jobs: **publish** and **assign**.

### What you see

- Back link to All loads
- Route: pickup city to delivery city
- Shipper, vehicle, weight, and shipper price
- Status badge
- Full pickup and delivery addresses and time windows
- Offer list with carrier name, time, message, price, and offer status
- Cargo: description, weight, pallets, vehicle
- Payment note: payment is handled offline by Take & Bring
- After assignment: live map of the assigned driver, once the load is assigned, on the road, or delivered

### When a load is waiting for review

1. Open the load from Overview, Activity, or All loads.
2. Check route, cargo, windows, and shipper price.
3. Click **Publish load**.

After publish:

- Status becomes **Receiving offers**
- Carriers can see the load and send offers
- The shipper is told the load is open

### When offers arrive

1. Open the load.
2. Compare carrier names and offer prices. Only the office sees these prices.
3. Click **Assign** on the chosen offer.
4. Confirm: “Assign this carrier?”

After confirm:

- That offer is accepted
- Other waiting offers are closed
- Load status becomes **Carrier assigned**
- Shipper and winning carrier are notified
- Payment stays offline

The assign buttons appear only while the load is open for offers and at least one offer is waiting.

### After assignment

The carrier, or the company driver, marks the job **On the road** and later **Delivered**. The office watches this on the load, on Activity, and on Tracking. The office does not mark pickup or delivery.

## 9. Tracking — `/admin/tracking`

This screen is the live fleet map.

- Heading: **Tracking**
- Map title: **Fleet drivers**
- **Refresh** reloads the latest positions
- Hover a pin for driver, vehicle, and load
- A list under the map shows each driver with a recent location
- If the driver has an active load, **Open** goes to that load

If nobody has sent a recent location, the map says **Waiting for driver location**.

This map shows company fleet drivers. A single assigned shipment can also be followed from that load’s detail screen.

## 10. Users — `/admin/users`

This is the account directory. It is for looking up who is on the platform.

### The three counts

| Card | Who it counts |
|---|---|
| Shippers | Companies that post loads |
| Carriers | Carrier companies, owner-operators, and drivers |
| Admins | Take & Bring office accounts |

### The list

Each row shows:

- Name and email
- Role
- Account status, such as Active
- Document-check status, such as Approved

After the current seed you will see:

| Name | Email | Role |
|---|---|---|
| Platform Admin | `admin@take-bring.eu` | Admin |
| Test Shipper GmbH | `shipper@gmail.com` | Shipper |
| Test Carrier Logistics BV | `carrier@gmail.com` | Carrier company |
| Test Company Driver | `driver@gmail.com` | Driver |
| Test Individual Driver | `idriver@gmail.com` | Owner-operator |

This screen does not edit or suspend accounts. Document decisions happen in Document review.

## 11. Document review — `/admin/kyc`

This is where the office approves marketplace accounts.

New shippers and carriers upload documents after signup. Until the office approves them, they cannot use the marketplace.

### Filters

| Filter | What it shows |
|---|---|
| Waiting | Accounts that sent documents and need a decision. This is the default queue. |
| Approved | Accounts already cleared |
| Rejected | Accounts sent back for an update |
| All | Every account with a document profile |

The header also shows how many accounts are waiting for a decision.

### Each account card

- Name, status, email, role, phone
- Company, VAT, address, fleet, or vehicle details, depending on role
- Document checklist: required items marked present or missing, optional items marked separately
- Uploaded files, which open in a new tab
- Expiry date when the file has one

### How to approve

1. Open **Waiting**.
2. Open each uploaded file and check the checklist.
3. Click **Approve**.

Approve works only when every required document is uploaded. If something is missing, the office sees which documents are still needed.

After approval, the account can use the app and is notified.

### How to reject

1. Click **Reject**.
2. Enter a reason, for example a missing insurance document.
3. Click **Confirm reject**.

The account is notified and can upload again.

Required documents by role:

| Role | Required documents |
|---|---|
| Shipper | Company registration, VAT paper, ID, owner declaration |
| Carrier company | Company registration, VAT paper, transport licence, cargo insurance, ID, owner declaration |
| Owner-operator | ID, driving licence, transport licence, cargo insurance |
| Driver | ID, driving licence, professional certificate |

The seeded test accounts are already approved, so the Waiting queue is empty until a new account submits documents. Use the **Approved** filter to see those seeded files.

## 12. Settings — `/admin/settings`

Settings has three tabs.

### Profile

- Change display name and phone
- Email is shown and cannot be changed here
- Document check status is shown
- **Save profile** stores the changes

### Language

Choose **English**, **Deutsch**, or **Română**. Menus, screens, and new notifications use that language. The choice is saved to the admin account.

### Notifications

This is the same push control described in section 4. Use it to enable, refresh, or unsubscribe this device.

## 13. Sign out

Use **Sign out** in the sidebar on desktop, or in the menu on a phone. You return to the sign-in page.

## 14. Daily office journey

Use this order on a normal day:

1. Sign in at `/`.
2. Allow notifications if the prompt appears.
3. On **Overview**, check **Documents waiting** and **Open loads**.
4. If documents are waiting, open **Document review**, inspect files, then approve or reject.
5. If a load is waiting for review, open it, check the details, and **Publish load**.
6. When offers arrive, open the load, compare prices, and **Assign** one carrier.
7. Watch **On the road** loads on **Tracking** and on the load detail.
8. Use **Activity** and the bell for anything new.
9. Use **Users** when you need to find an account.
10. Sign out when finished.

## 15. What the office does, and when

| Job | Where | When |
|---|---|---|
| Sign in | `/` | Start of the session |
| Enable alerts | Prompt after login, or Settings → Notifications | First login on each device |
| Check the day | Overview | Right after sign-in, and through the day |
| Review documents | Document review | When a new account submits papers |
| Publish a load | Load detail | When a shipper sends a load for review |
| Assign a carrier | Load detail | When offers are in and one carrier should win |
| Follow a trip | Tracking, or the load map | After a carrier is assigned |
| Look up an account | Users | When you need role or document status |
| Change language or profile | Settings | Any time |
| Sign out | Sidebar or mobile menu | End of the session |

The office does not post loads, send carrier offers, or mark pickup and delivery. Those jobs belong to shippers and carriers. The office reviews, publishes, assigns, and watches.
