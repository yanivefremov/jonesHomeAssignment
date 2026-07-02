# Answers: Billing "Account Information" UI Mock-up

## a. Problems found

**Security**

**No CVV / security code field.** This is the most severe issue on the screen. No PCI-DSS-compliant card-payment flow processes a transaction without a CVV. It means the form can't defend against card-testing/fraud attempts the way CVV verification does.

**No visible security/trust indicators** (padlock, "Secure checkout" messaging, accepted-card-brand icons beyond the pre-selected Visa). Users distrust payment forms that don't visibly signal security.


**Functional / Logic**
**No country field, but State/Province is required.** International cardholders without a US/CA-style state won't be able to complete a required field. This will hard-block non-US customers from paying at all.
**Two "Credit Card Billing Street Address" lines**, but only the first is marked required — reasonable for an apartment/suite line, but nothing labels the second line ("Address Line 2" / "Apt, suite, etc."), so its purpose isn't obvious.

**Usability / Accessibility**
**Required fields are marked only with a red asterisk.** For colorblind users (~8% of men) and screen-reader users, this is an insufficient and partially inaccessible signal — there's no `aria-required` implied by a visual-only marker, and no text label like "(required)".
**No inline/real-time validation shown** — it's unclear if the form validates card number length/Luhn-checks, expiration date being in the future, or postal code format before submit, versus only failing after clicking Continue.
**"MI" (middle initial) field has no visible required/optional distinction styling difference** from the required fields beyond the absence of an asterisk — easy to miss it's optional at a glance.

**Performance / Other**
Nothing observable about async behavior (e.g., what happens to the Continue button while a charge is processing) — no loading state is shown, which risks users double-clicking Continue and creating duplicate charges if the real implementation doesn't disable the button on submit.

## b. Sample test cases

| # | Test Case | Steps | Expected Result |
|---|-----------|-------|------------------|
| 1 | **Reject invalid/expired expiration date** | Fill all required fields with valid data; set Expiration Month/Year to a date in the past; click Continue | Form blocks submission and shows a clear inline error on the Expiration field; no charge attempt is made |
| 2 | **Card number / Card Type mismatch** | Select "Visa" as Card Type; enter a valid Mastercard test number (starts with 5xxxxxxx...); click Continue | Form detects the mismatch and either auto-corrects the Card Type or blocks submission with a specific error — it should not silently process the transaction as the wrong network |
| 3 | **Non-US billing address handling** | Select a country other than the US if available (or note if no country field exists at all); attempt to complete State/Province and Postal Code with a UK address (e.g., letters in postcode, no matching "state") | Form either provides a country-appropriate address flow or clearly explains US-only support — it must not force a non-US user into an unusable required field |
| 4 (bonus/security) | **Script injection in text fields** | Enter `<script>alert(1)</script>` into Cardholder Name / Address fields; submit | Input is sanitized/escaped everywhere it's later rendered (confirmation screen, emails, admin dashboards); no script execution anywhere downstream |

## c. Product solution for the most severe bug (missing CVV)

Add a required **CVV / Security Code** field next to Card Number, with:
- Field-level help text/tooltip explaining where to find it (back of card for Visa/Mastercard, front for Amex).
- Input masking (numeric only, 3–4 digit max depending on Card Type).
- **Do not persist CVV anywhere** — per PCI-DSS, it should be used once for the authorization call to the payment processor and never stored, even encrypted, in application logs or the database.
- Ideally, route the entire card-capture flow (number, expiry, CVV) through a PCI-compliant tokenization provider (Stripe Elements, Braintree Hosted Fields, etc.) so raw card data never touches the company's own servers at all — this fixes the CVV gap *and* meaningfully reduces the company's PCI compliance scope at the same time, which is the real "product" fix rather than just a UI patch.
