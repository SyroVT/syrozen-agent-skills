# When you collect

## Matching a run

Act in this order:

1. **Collected twice** and **more than agreed**: refund check today. These become disputes.
2. **Disputed**: stop collecting, find the mandate, contact the customer.
3. **No result**: ask the provider. Never collect again on a guess, or the customer pays twice.
4. **Unpaid**: follow the action beside each one.
5. **Rates over the limit**: 10% unpaid, 0.5% disputed. Tell the user first, because the provider can stop their service.

## Retry rules

- Unpaid: try again only on the next agreed date.
- Insufficient funds twice in a row: stop until there is a new mandate. (Netcash's code list says three times and its rules page says two. This uses the safer one. Confirm with the provider.)
- Account closed, payment stopped or disputed: do not resend.
- At most once a day and twice per payment cycle for the same item.
- Never above the mandate amount, and never arrears added to a normal debit. Arrears need their own mandate.

## Building or reviewing billing

Check each one and give a `file:line`:

1. **Mandate stored** with reference, type, amount, day, frequency, start date, status, and proof of the customer's yes. No collection without an active one.
2. **DebiCheck is not active until approved.** The live request (TT1) lapses at 20:00 the same day, the batch request (TT2) after two days, and card with PIN (TT3) is immediate. Handle "no answer" by sending it again.
3. **A change of amount, day or account** is a new or amended mandate, approved before it is used.
4. **One collection per mandate per cycle**, enforced by a unique key in the database, so a retry or double click cannot debit twice.
5. **States:** due, submitted, paid, unpaid, disputed, refunded. "Submitted" is not "paid".
6. **Paid can be reversed for 60 days.** Keep the item open to dispute until then, and record a dispute against the original payment.
7. **Unpaid codes** drive the next step (`references/codes.json`), not a blanket retry.
8. **Access** follows the user's answer on failed payments. If they gave none, list it as a decision, do not invent one.
9. **Provider messages** are checked as genuine and handled once. Use `payment-webhook-safety` if it is installed.
10. **A daily match** of expected against actual, with `NO RESULT` raised to a person.
11. **Account numbers** encrypted, hidden in the interface, and never in logs or prompts.

Prove 4, 5, 6 and 7 with tests in the provider's test mode or with fake data. Never run a live collection.
