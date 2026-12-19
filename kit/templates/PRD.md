# PRD template (one page)

Fill this in together. Keep it to one page. Plain English. No code.

## Problem
Who has the problem, and what does it cost them today? One or two sentences.

## Roles and journeys
For each kind of user, list the screens they move through, in order.
Example: **Player:** Search, then Venue and slots, then Checkout, then My bookings.

## Scope for the first release
What is in. What is out, and why it can wait.

## Business rules and acceptance checks

| When | Required outcome |
|---|---|
| Two people try to take the same slot at the same time | Only one succeeds. The other sees a clear message. |
| Payment succeeds, the page is refreshed, or the button is tapped twice | Confirmed once, only after the server verifies the payment. |
| Payment fails or is abandoned | The hold is released. The person can retry. |
| Someone cancels | The terms shown at checkout apply. |

Write each rule so someone who cannot read code can test it.

## Assumptions and open decisions
Anything you guessed. Anything still to decide, such as the payment provider, the refund policy or who receives the money.

## Later work
Good ideas that are not needed to prove the first version works.
