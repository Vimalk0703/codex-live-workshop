# Sports centre booking · Product requirements

Players need to find an available court, know the full price and trust that a paid booking will be honoured. Owners need one calendar for bookings, walk-ins and closures. Launch across tier 1, 2 and 3 cities in Tamil Nadu for badminton, pickleball, tennis, squash, football turfs and cricket turfs. Each booking covers one court or turf for one hour, at its fixed price in rupees. All times use Indian Standard Time.

## Roles, screens and journeys

**Venue owner — My venues → Listing editor → Court calendar.** Publish the venue name, city, locality, address, map pin and contact number. Add amenities, photos and arrival instructions. Set each court’s name, sport, indoor or outdoor setting, hours and hourly price. Block free hours for walk-ins or closures. See holds, confirmed bookings, player contact details for confirmed bookings, and payment or refund status. Owners manage only their venues.

**Player — Search → Venue and slots → Checkout → My bookings.** Browse by city, locality, sport and date. Compare facilities, availability and price. Sign in, provide a name and mobile number, and request a slot. Checkout shows the court, date, start and end times, full price including any fees, cancellation terms and hold expiry. Pay online once. After verified payment, receive a booking reference, receipt, directions and venue contact. Players can return to their own bookings to check payment, cancellation or refund progress.

## Business rules and acceptance checks

| When | Required outcome |
|---|---|
| Two players request the same slot, or an owner blocks it during selection | Only one hold or block succeeds. Recheck availability before checkout. Exclude past slots and any hour that extends beyond closing. Other courts stay available. |
| A request succeeds | Hold the slot exclusively and lock the quoted total and terms. Show “Awaiting payment” in both portals. Later price or schedule edits preserve active holds and paid bookings. |
| The player pays, refreshes, taps twice or closes the browser | Confirm once, only after the server verifies the provider received the full INR amount for that request while the hold is valid. Both portals show the same booking. Repeated notifications issue one receipt. |
| Payment fails, is abandoned or has an unknown result | Allow a retry after a verified failure while the hold lasts. For an unknown result, show “Checking payment” and check with the provider before offering another charge. Release an unconfirmed slot at expiry or its start time, whichever comes first. |
| Money arrives after release, twice, or for the wrong amount | Preserve the current slot holder. Refund unmatched or excess collections to the original payment method. Recheck missed payment updates and flag unresolved cases for support using the request reference. |
| A player cancels or a venue closes | Apply the terms shown at checkout. Reopen a cancelled slot only if playable. A venue closure cancels affected bookings, alerts players and triggers full refunds. Show “Refund pending” until verified, and flag failed refunds for follow-up. |

## Assumptions and decisions for review

Proposed defaults are a five-minute hold and a full refund for player cancellations before the slot starts, with no refund for no-shows. Before launch, choose the payment provider, who receives collections, how owners are paid, who covers fees and who handles payment disputes.

**Later work** includes peak-hour pricing, recurring bookings, waitlists and reminders.
