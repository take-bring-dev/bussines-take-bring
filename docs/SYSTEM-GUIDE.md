# System guide

This guide explains the shared rules that sit between the role journeys. Use it when you want one load from start to finish, the status words, who sees which prices and addresses, alerts, language, phone install, account limits, and which map shows which truck.

Role guides:

| Who | Guide |
|---|---|
| Take & Bring office | `JOURNEY-SUPER-ADMIN.md` |
| Shipper | `JOURNEY-SHIPPER.md` |
| Carrier company, and a shorter carrier overview | `JOURNEY-CARRIER.md` |
| Company driver | `JOURNEY-COMPANY-DRIVER.md` |
| Owner-operator | `JOURNEY-INDIVIDUAL.md` |
| Product overview | `INTRODUCTION.md` |

## 1. One load through the whole system

Take & Bring sits in the middle. The shipper posts the work. Carriers offer. The office chooses one carrier. The carrier then moves the freight.

Accounts must be approved before they can post loads or send offers. A company-created driver is already approved.

### Step 1 — Shipper sends the load

The shipper opens **Create load**, fills pickup, delivery, cargo, vehicle, times, and a price, then clicks **Send to Take & Bring for review**.

After send:

- Status becomes **Waiting for review**
- Carriers cannot see the load
- The office is told **New load waiting for review**

The shipper can also click **Save draft**. That keeps the load private as **Draft**. A draft does not notify the office and does not reach carriers.

### Step 2 — Office publishes the load

The office opens the load from Overview, Activity, or All loads, checks the details, and clicks **Publish load**.

After publish:

- Status becomes **Receiving offers**
- Approved carrier companies and owner-operators see the load on **Open loads**
- Those carriers are told **New load available**
- The shipper is told **Your load is open**
- Company drivers do not see the open board

### Step 3 — Carriers send offers

A carrier company or an owner-operator opens the load and clicks **Send offer**. They enter their own price. The shipper’s target price stays hidden.

A company can name a truck and driver on the offer, or leave them as **Assign later**. If a driver is named, that driver is told **Your company sent an offer**.

After the first offer, the load stays **Receiving offers**. The office is told **New offer on a load**. The shipper is not told who offered.

One carrier can send one waiting offer on a load. A second offer from the same carrier is blocked.

### Step 4 — Office assigns one carrier

The office opens the load, compares carrier names and offer prices, clicks **Assign** on one offer, and confirms.

After assign:

- That offer is **Accepted**
- Other waiting offers become **Not selected**
- Status becomes **Carrier assigned**
- The shipper is told **A carrier was assigned**
- The winning carrier is told **Offer accepted**
- Other carriers who offered are told **Offer not selected**
- If a company driver was already named on the winning offer, that driver is told **You have a new job**
- Payment stays offline

The shipper then sees the carrier name, vehicle, plate if known, and driver if named. The shipper still does not see the carrier’s offer price.

### Step 5 — Company assigns a driver, if needed

This step is only for a carrier company.

If the winning offer did not name a driver, or the company wants a different truck and driver, the company opens the load and uses **Assign driver and truck**. **Save assignment** stores it. The chosen driver is told **You were assigned a load**.

An owner-operator skips this step. The owner-operator is the driver.

### Step 6 — Pickup

The awarded company, the assigned company driver, or the owner-operator clicks **Mark picked up** and confirms.

After pickup:

- Status becomes **On the road**
- The shipper is told **Load on the road**
- The office is told **Load on the road**

The office watches this. The office does not mark pickup.

### Step 7 — Delivery

The same awarded side clicks **Mark delivered** and confirms.

After delivery:

- Status becomes **Delivered**
- The shipper is told **Load delivered**
- The office is told **Load delivered**
- Payment stays offline. There is no pay button in the current app.

### Who does each job

| Job | Who | When |
|---|---|---|
| Create and send a load | Shipper | When freight needs to move |
| Publish the load | Office | After the shipper sends it for review |
| Send an offer | Carrier company or owner-operator | After the load is published |
| Assign one carrier | Office | After offers arrive |
| Assign truck and driver | Carrier company | After the job is awarded, if a driver still needs to be named |
| Mark picked up | Awarded company, assigned driver, or owner-operator | When cargo is loaded |
| Mark delivered | Awarded company, assigned driver, or owner-operator | When delivery is finished |
| Follow the truck | Shipper, company, office | After assignment, while a location is arriving |

## 2. Load statuses

These are the words on the badges.

| Status on screen | Meaning | Who acts next |
|---|---|---|
| Draft | The shipper saved the load and did not send it | Shipper |
| Waiting for review | The shipper sent the load. Carriers cannot see it yet | Office publishes it |
| Receiving offers | The office published the load. Carriers can send offers | Carriers offer. Office assigns |
| Carrier assigned | The office chose one carrier | Carrier collects the freight |
| On the road | The carrier marked pickup | Carrier finishes delivery |
| Delivered | The carrier marked delivery | The job is finished |

Other words you may see:

| Word | Meaning |
|---|---|
| Open for offers | An older label for a published load. After publish, the usual badge is **Receiving offers**. |
| Waiting | An offer is still waiting for the office |
| Accepted | That offer won |
| Not selected | Another carrier was chosen |
| Cancelled / Expired | These labels exist in the language list. The everyday load path does not use them. |

Offer badges are separate from load badges. A load can be **Receiving offers** while one carrier’s offer is **Waiting**.

## 3. Who sees what

Each role sees the slice it needs.

### Prices

| Who | What they see |
|---|---|
| Shipper | Their own price. The page says carriers do not see this. After award they see the carrier name. They never see the carrier’s offer price. The page says the carrier’s offer stays with Take & Bring. |
| Carrier company or owner-operator | Their own offer price. They never see the shipper’s target. The board says the shipper’s price is hidden. |
| Company driver | Jobs assigned to them. Drivers do not send offers. |
| Office | The shipper price and every carrier offer price. |

### Addresses and names

| Who | Before award | After award |
|---|---|---|
| Shipper | Full pickup and delivery they entered | Same, plus carrier, vehicle, and driver if named |
| Carrier on an open load | City, country, and postcode. The page says the full address is shown after the job is given. Shipper name stays **Shipper details hidden**. | Full address, company or place name, contact, and phone. Shipper account details stay with Take & Bring. |
| Office | Full addresses and the shipper name | Same, plus the assigned carrier |

### Load lists

| Who | Which loads they see |
|---|---|
| Shipper | Only their own loads |
| Carrier company or owner-operator | Published loads, plus loads they offered on or won |
| Company driver | Jobs named on them, after GPS is on |
| Office | Every load |

## 4. Alerts by role

Alerts always appear in the bell, even if push is off. Push is per device. On iPhone, add TBD to the Home Screen first. Click an alert to open the related load or screen. **Mark all read** clears the unread count.

### Shipper

| Alert | When it arrives |
|---|---|
| Your load is open | The office publishes the load |
| A carrier was assigned | The office awards one carrier |
| Load on the road | The carrier marks pickup |
| Load delivered | The carrier marks delivery |
| Documents approved | The office approves the files |
| Documents need an update | The office rejects the files |

The shipper is not told who offered or what they offered.

### Carrier company or owner-operator

| Alert | When it arrives |
|---|---|
| New load available | The office publishes a load to the board |
| Offer accepted | The office awards their offer |
| Offer not selected | Another carrier was chosen |
| Documents approved | The office approves the files |
| Documents need an update | The office rejects the files |
| Your company sent an offer | Company only, and only if a driver was named. This alert goes to that driver. |

### Company driver

| Alert | When it arrives |
|---|---|
| You were added as a driver | The company creates the driver login |
| Your company sent an offer | The company named this driver on an offer |
| You have a new job | The office awards the company, and this driver was already named |
| You were assigned a load | The company assigns this driver after the award |

A company driver does not get **New load available**. Drivers do not browse the open board.

### Office

| Alert | When it arrives |
|---|---|
| New load waiting for review | A shipper sends a load |
| New offer on a load | A carrier sends an offer |
| Documents sent for review | A shipper or carrier sends documents |
| Load on the road | The carrier marks pickup |
| Load delivered | The carrier marks delivery |

The office also uses **Activity** for the full timeline.

Payment alerts such as **Payment noted** belong to the hidden payment screens. Those screens stay off. Settlement is handled offline.

## 5. Language

The app has three languages: **English**, **Deutsch**, and **Română**. English is the default.

Page addresses stay the same in every language. `/s`, `/c`, `/admin`, and `/login` do not change when you switch language.

### Before sign-in

On login and signup, a language control sits at the top right on a computer and at the bottom right on a phone. Open it and choose English, Deutsch, or Română.

### After sign-in

Open **Settings → Language** and choose the same three languages. Menus, screens, and new notifications use that language.

### Where the choice is saved

When you pick a language, the choice is saved:

- on this device
- in the language cookie, for one year
- on the signed-in account

If you choose a language on the login page and then sign in, that choice is also saved on the account.

If you have not chosen a language yet, a signed-in account uses the language already stored on that account. If there is no saved choice, the app uses English.

## 6. Install TBD

TBD can be installed on a phone. The install prompt can appear for any phone user: shipper, carrier, driver, owner-operator, or office.

The banner says **Install TBD**: “Add to your home screen for one-tap access and push notifications.”

It appears on a phone-sized screen when the app is not already installed. **Not now** closes it on this device.

### Android or a browser that can install

Tap **Install / Download** and accept the browser prompt.

If the browser cannot install from the banner, it says: **Install from browser menu**. Use the browser menu → Install app / Add to Home screen. Then tap **Got it**.

### iPhone or iPad in Safari

1. Tap Share.
2. Choose Add to Home Screen.
3. Tap Add.

Install TBD is optional. The app still works in the browser. On iPhone, push notifications need the Home Screen app.

## 7. Account limits people will look for

These are the current rules of the live app.

### Passwords

There is no forgot-password page and no change-password page in Settings. Keep the password you use to sign in.

A company driver uses the email and password the company shares. If that driver cannot sign in, they ask the company.

### Users screen

**Users** is a directory. It shows name, email, role, account status, and document-check status. It does not edit, suspend, or delete accounts. Document decisions happen in **Document review**.

### Office load actions

On a load, the office can **Publish load** and **Assign** one waiting offer. The office does not reject a whole load from that screen, and does not cancel it. Pickup and delivery belong to the awarded carrier.

### Saved drafts

**Save draft** keeps a load private. The shipper can open it later from **My loads** or **All my loads** and see the details as **Draft**.

The current app has no edit screen and no **Send for review** button on a saved draft. **Create similar** starts a new load. To send work to Take & Bring, the shipper fills **Create load** and clicks **Send to Take & Bring for review**.

Office **All loads** can still list a draft. Carriers cannot see a draft.

### Other everyday limits

- A shipper cannot see carrier offers and cannot choose the carrier.
- A company driver cannot see the open board or send offers.
- Payment, billing, earnings, and escrow screens stay hidden. Payment is handled offline by Take & Bring after award.
- A session stays signed in with a refresh lasting 14 days. **Sign out** ends it.

## 8. Which map shows which truck

Live maps need a recent location. If none has arrived, the map says **Waiting for driver location**.

### How location is sent

| Who | When location is sent |
|---|---|
| Company driver | After GPS setup. While TBD is open, the app sends location. Traccar can keep sending when the app is closed. |
| Owner-operator | While TBD is open, and only when that owner-operator has a won job that is **Carrier assigned** or **On the road**. There is no GPS setup page and no Traccar device link for this role. |
| Carrier company admin | Does not drive. The company follows its drivers on the Driver map. |

A phone on a real trip must use the public server address. A local test address can leave maps empty.

### Which screen shows which truck

| Screen | Who uses it | Which trucks it shows |
|---|---|---|
| Shipper **Track shipments** `/s/tracking` | Shipper | Trucks on that shipper’s loads that are **Carrier assigned** or **On the road**. This includes a company driver and an owner-operator. |
| Load detail map | Shipper, carrier, or office, on that load | The assigned truck, when the load is assigned, on the road, or delivered |
| Company **Driver map** `/c/tracking` | Carrier company | Company drivers with a recent location |
| Company **Fleet & drivers** map | Carrier company | The same company drivers |
| Office **Tracking** `/admin/tracking` | Office | Company fleet drivers with a recent location |

Admin **Tracking** lists company drivers. An owner-operator has no company driver record, so that fleet map does not list owner-operators. To follow an owner-operator, the office opens that assigned load and uses the load map. The shipper can also see that owner-operator on **Track shipments** and on the load map.

The admin Tracking hint on screen currently mentions owner-operators. The fleet map itself follows company fleet drivers. The load map is the place to follow one awarded owner-operator.

A company driver or owner-operator can also open **My route** for numbered stops and **Open planned route in Google Maps** for turn-by-turn directions.
