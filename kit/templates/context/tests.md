# Checks that prove it works

Report each one as passed, failed, blocked or untested, with what you observed.

1. The main journey works for every role, on a phone width.
2. The same record shows the same reference for both roles after a refresh.
3. Two people trying to take the same thing at once: one succeeds, one sees a clear message.
4. One user cannot read or change another user's private records.
5. (If payments) Cancel, retry, confirm once. A repeated webhook does not count twice. A changed price in the browser has no effect.
6. The live link works in a private window. (A private window only signs you out; the link is usually public, so use test services and fictional data.)
7. No secret key appears in the code the browser downloads.
