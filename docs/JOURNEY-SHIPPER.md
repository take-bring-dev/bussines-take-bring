# Shipper journey

This guide is for a shipper: a company that needs freight moved. It covers signup, every required document, office approval, first login, and every shipper screen.

A seeded shipper is already approved, so you can skip signup and sign in with:

| Item | Value |
|---|---|
| Email | `shipper@gmail.com` |
| Password | `Test@2020@#$` |
| Home after login | `/s` |

Use the steps below when a new shipper creates an account.

## 1. Where to start

| Place | URL |
|---|---|
| Local | `http://localhost:3001` |
| Production | `https://app.take-bring.eu` |
| Sign up | `/register` |
| Shipper signup form | `/register/shipper` |
| Sign in | `/` or `/login` |
| Document check | `/activation` |
| Shipper home | `/s` |

On these pages you can change language: English, Deutsch, or Română.

## 2. How to sign up

1. Open `http://localhost:3001/register`.
2. Choose **Shipper** — “Post loads”.
3. Fill the form. Every field marked `*` is required.

| Field | What to enter |
|---|---|
| Registered company name | Legal company name |
| VAT number | EU VAT number, for example `DE 811 123 456` |
| Contact person | Person Take & Bring can reach |
| Work email | Email used to sign in and receive load updates |
| Phone number with country code | For example `+49 40 8221 490` |
| Create password | At least 10 characters |
| Confirm password | Same password again |
| Terms checkbox | Must be ticked |

4. Click **Create shipper account**.

The VAT number is checked for a valid EU shape. If it looks wrong, the form asks you to correct it.

After the account is created, the shipper is signed in and sent to the document-check screen. The dashboard stays locked until Take & Bring approves the documents.

## 3. Documents a shipper must upload

Open `/activation`. The heading is **Document check needed**.

Allowed files: PDF, JPG, PNG, or WebP. Maximum size: 5 MB each.

| Document | Required? | What it should show |
|---|---|---|
| Company registration paper | Yes | Official extract with legal name and registration number |
| VAT paper | Yes | Proof of a valid EU VAT number |
| ID or passport | Yes | Government ID of the authorised person |
| Owner declaration | Yes | Names and details of owners with 25% or more |
| Extra declaration | No | Signed extra declaration, if you have one |

### How to send the documents

1. Click **Choose file** on each required row.
2. The file is held on this device. It is not sent yet.
3. When every required file is chosen, click **Send documents for review**.
4. The status becomes waiting for Take & Bring.

You can still **Edit documents** and **Send documents again** while the office is reviewing.

If a file is the wrong type or larger than 5 MB, the page shows an error and does not accept it.

## 4. Office approval

The super admin opens **Document review**, checks the files, and either approves or rejects the account.

### If approved

- The shipper is notified: documents approved, you can use the app.
- If the shipper is still on the document-check screen, it opens the dashboard automatically.
- The next login goes straight to `/s`.
- The shipper can create loads, follow loads, and track shipments.

### If rejected

- The office writes a reason.
- The shipper is notified and stays locked.
- The shipper uploads corrected files and sends them again.

Until approval, opening `/s` sends the shipper back to `/activation`.

The seeded shipper `shipper@gmail.com` is already approved, so that account skips this waiting screen.

## 5. How to sign in after approval

1. Open `http://localhost:3001`.
2. Enter `shipper@gmail.com`.
3. Enter `Test@2020@#$`.
4. Click **LOG IN**.

If the documents are approved, the shipper lands on **Your loads** at `/s`.

## 6. What appears first

### Desktop layout

- Left menu: **My loads**, **All my loads**, **Track shipments**, **Settings**.
- Top bar: notification bell and **Create load**.
- Company name and VAT number in the sidebar.
- **Sign out** at the bottom of the sidebar.

### Phone layout

- Menu button, bell, and **Create load**.
- Open the menu for the same pages and **Sign out**.

### Turn on notifications

About one second after the dashboard opens, the app may ask **Allow notifications?**

- Click **Allow notifications**, then allow the browser prompt.
- Or click **Not now**. Alerts still appear in the bell.

If you skipped it, open **Settings → Notifications → Enable notifications**. Do this on each phone or laptop. On iPhone, add the app to the Home Screen first.

The bell shows load and delivery updates. Click an alert to open the related load.

## 7. My loads — `/s`

This is the shipper home. Purpose: see your loads and which carrier Take & Bring assigned.

**Create load** opens the new-load form.

### The four numbers

| Number | What it means |
|---|---|
| Open loads | Your loads that are still open: drafts, waiting for office review, published, or receiving offers. The line under it says **Waiting for Take & Bring**. |
| Open for offers | Loads the office has published. Carriers can send offers. You do not see those offers. |
| Assigned (30 days) | Loads that got a carrier in the last 30 days, including loads now on the road or delivered. |
| On the road | Loads the carrier has picked up. The line under it shows how many are assigned and still waiting for pickup. |

### Load cards

Each card shows load number, status, pickup, delivery, your price, and **View load**. If the truck is on the road, the button says **Track shipment**.

You see **Your price**. You do not see carrier offer amounts. Take & Bring assigns the carrier.

If there are no loads: “No loads yet. Create a load. Take & Bring will review it and assign a carrier.”

### Right side

- **Recently assigned**: latest loads that received a carrier. **View load** opens the detail.
- **Payment**: you do not pay in the app. After a carrier is assigned, Take & Bring handles payment offline.

**View all loads** opens the full list.

## 8. Create load — `/s/loads/new`

Purpose: send a new freight job to Take & Bring.

**Cancel** returns without sending. **Save draft** keeps the load private. **Send to Take & Bring for review** submits it. A price is required when you send it for review.

### Pickup, delivery, and times

- Search or tap the map for pickup and delivery.
- Optional place name, such as a warehouse or gate.
- Pickup date and time.
- Delivery date and time.
- Optional: no loading ramp at delivery.

### Cargo

- What you are sending.
- Quick weight choices: 3.5 t, 7.5 t, 12 t, 24.5 t full truck.
- Weight in kg and pallet count.
- Pallets can be stacked.
- Dangerous goods.
- Temperature: normal, chilled, frozen, or controlled.

### Vehicle

- Full truck or part load.
- Curtain trailer, mega trailer, box truck, fridge trailer, flatbed, or van up to 3.5 t.
- Optional: need help loading, or a pallet jack on the truck.

### Your price

Enter the price you want in euro. Carriers do not see this price. Take & Bring reviews the load first, then opens it for offers.

After send, the load waits for the office. Carriers cannot see it until the office publishes it.

## 9. All my loads — `/s/loads`

Purpose: find and filter every load you created.

### The four numbers

| Number | What it means |
|---|---|
| Open loads | Active loads that are not finished. Also shows how many are open for offers. |
| Assigned | Loads Take & Bring has given to a carrier. |
| On the road | Loads in transit. |
| Your prices | Total of the prices you entered on unfinished loads. Only your prices, never carrier offers. |

### Tools on this page

| Control | What it does |
|---|---|
| Download list (CSV) | Saves your load list as a file |
| Create load | Opens the new-load form |
| Search | Finds a load by number, city, postcode, or cargo |
| Cards / List | Changes how the loads are shown |
| Sort by | Earliest pickup, your price, or newest first |
| All loads / Open for offers / Assigned / On the road | Filters the list |
| Previous / Next | Moves through pages of loads |

Open a load to see its detail.

## 10. Load detail — `/s/loads/[id]`

Purpose: follow one load from review to delivery.

You see:

- Load number, status, route, and weight
- Pickup window
- Your price, hidden from carriers
- Assigned carrier, or **Waiting**
- Route and cargo details
- Payment note: offline by Take & Bring

**Back to my loads** returns to the list. **Create similar** starts a new load.

Before assignment, the page says Take & Bring is reviewing offers. You do not see who offered or what they offered.

After assignment, you see the carrier name, vehicle, plate if known, and driver if named. When the load is assigned, on the road, or delivered, a live map can show the truck.

You can call the office from this page: `+49 40 8221 490`.

## 11. Track shipments — `/s/tracking`

Purpose: see trucks that are moving your assigned loads.

- The map shows recent truck locations.
- Filter by one load or all loads.
- **Refresh** reloads positions.
- Open a load from the list.

If no truck has sent a location yet: **Waiting for driver location**.

## 12. Settings — `/s/settings`

Three tabs, same idea as the other roles.

### Profile

- Change display name and phone
- Email cannot be changed here
- Company name and VAT number are shown
- Document check status is shown
- **Save profile** stores the changes

### Language

Choose English, Deutsch, or Română. Menus and new notifications use that language.

### Notifications

Enable, refresh, or unsubscribe push on this device.

## 13. What the shipper does, and when

| Job | Where | When |
|---|---|---|
| Create account | `/register/shipper` | First time |
| Upload documents | `/activation` | Right after signup |
| Wait for approval | `/activation` | Until the office decides |
| Sign in | `/` | After approval, and every later visit |
| Allow alerts | Prompt, or Settings | First login on each device |
| Create a load | `/s/loads/new` | When freight needs to move |
| Watch status | `/s` and `/s/loads` | After the load is sent |
| See the assigned carrier | Load detail | After Take & Bring assigns one |
| Track the truck | `/s/tracking` or the load map | After assignment, especially on the road |
| Sign out | Sidebar or menu | End of the session |

The shipper posts the load and follows it. The shipper does not see offers and does not choose the carrier. Take & Bring reviews the load, publishes it, and assigns one carrier.
