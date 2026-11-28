# StayBooking — Responsive Layout and Accessibility Audit

## 1. Purpose

This document records the responsive layout and core accessibility verification performed for Issue #27.

The audit focuses on selected WCAG 2.2 Level A and AA requirements relevant to the StayBooking accommodation booking service.

## 2. Testing environment

| Item                          | Details                           |
| ----------------------------- | --------------------------------- |
| Audit date                    | To be recorded                    |
| Operating system              | Windows                           |
| Browser and version           | To be recorded                    |
| Frontend framework            | React, TypeScript, Vite           |
| Application version or commit | To be recorded                    |
| Accessibility target          | Core WCAG 2.2 A and AA            |
| Automated tools               | Lighthouse, axe DevTools          |
| Assistive technology          | Windows Narrator or NVDA          |
| Testing approach              | Automated and manual verification |

## 3. Application views

The audit covers:

- Home
- Search Results
- Accommodation Details
- Booking Form
- Booking Confirmation
- My Bookings
- Sign in
- Create account
- Not Found

Shared navigation, forms, status messages, and booking cancellation controls are also included.

## 4. Responsive layout verification

| View                  | 320px   | 390px   | 768px   | 1024px  | 1440px  | 1920px  |
| --------------------- | ------- | ------- | ------- | ------- | ------- | ------- |
| Home                  | Pending | Pending | Pending | Pending | Pending | Pending |
| Search Results        | Pending | Pending | Pending | Pending | Pending | Pending |
| Accommodation Details | Pending | Pending | Pending | Pending | Pending | Pending |
| Booking Form          | Pending | Pending | Pending | Pending | Pending | Pending |
| Booking Confirmation  | Pending | Pending | Pending | Pending | Pending | Pending |
| My Bookings           | Pending | Pending | Pending | Pending | Pending | Pending |
| Sign in               | Pending | Pending | Pending | Pending | Pending | Pending |
| Create account        | Pending | Pending | Pending | Pending | Pending | Pending |
| Not Found             | Pending | Pending | Pending | Pending | Pending | Pending |

Additional checks include layout breakpoint boundaries, landscape orientation, long content, and signed-in navigation.

## 5. Zoom and reflow

| Verification                        | Result  |
| ----------------------------------- | ------- |
| 200% browser zoom                   | Pending |
| 400% browser zoom                   | Pending |
| 320 CSS pixel viewport              | Pending |
| No unintended horizontal overflow   | Pending |
| No loss of content or functionality | Pending |

## 6. Core WCAG verification

| Criterion | Description                         | Result  |
| --------- | ----------------------------------- | ------- |
| 1.1.1     | Non-text Content                    | Pending |
| 1.3.1     | Info and Relationships              | Pending |
| 1.3.5     | Identify Input Purpose              | Pending |
| 1.4.1     | Use of Color                        | Pending |
| 1.4.3     | Contrast (Minimum)                  | Pending |
| 1.4.4     | Resize Text                         | Pending |
| 1.4.10    | Reflow                              | Pending |
| 1.4.11    | Non-text Contrast                   | Pending |
| 2.1.1     | Keyboard                            | Pending |
| 2.1.2     | No Keyboard Trap                    | Pending |
| 2.4.1     | Bypass Blocks                       | Pending |
| 2.4.2     | Page Titled                         | Pending |
| 2.4.3     | Focus Order                         | Pending |
| 2.4.7     | Focus Visible                       | Pending |
| 2.4.11    | Focus Not Obscured (Minimum)        | Pending |
| 2.5.3     | Label in Name                       | Pending |
| 2.5.8     | Target Size (Minimum)               | Pending |
| 3.1.1     | Language of Page                    | Pending |
| 3.3.1     | Error Identification                | Pending |
| 3.3.2     | Labels or Instructions              | Pending |
| 3.3.3     | Error Suggestion                    | Pending |
| 3.3.8     | Accessible Authentication (Minimum) | Pending |
| 4.1.2     | Name, Role, Value                   | Pending |
| 4.1.3     | Status Messages                     | Pending |

Results: Pass, Fail, Not applicable, or Not tested.

## 7. Lighthouse results

| View                  | Mobile  | Desktop | Audit mode |
| --------------------- | ------- | ------- | ---------- |
| Home                  | Pending | Pending | Pending    |
| Search Results        | Pending | Pending | Pending    |
| Accommodation Details | Pending | Pending | Pending    |
| Booking Form          | Pending | Pending | Pending    |
| Booking Confirmation  | Pending | Pending | Pending    |
| My Bookings           | Pending | Pending | Pending    |
| Sign in               | Pending | Pending | Pending    |
| Create account        | Pending | Pending | Pending    |
| Not Found             | Pending | Pending | Pending    |

Lighthouse results are used as supporting evidence and do not independently establish WCAG conformance.

## 8. axe DevTools results

| View or application state | Violations | Result  |
| ------------------------- | ---------- | ------- |
| Home                      | Pending    | Pending |
| Search Results            | Pending    | Pending |
| Accommodation Details     | Pending    | Pending |
| Booking Form              | Pending    | Pending |
| Booking Confirmation      | Pending    | Pending |
| My Bookings               | Pending    | Pending |
| Sign in                   | Pending    | Pending |
| Create account            | Pending    | Pending |
| Not Found                 | Pending    | Pending |
| Validation error states   | Pending    | Pending |
| Signed-in navigation      | Pending    | Pending |
| Cancelled booking state   | Pending    | Pending |

## 9. Manual accessibility testing

| Scenario                             | Result  |
| ------------------------------------ | ------- |
| Keyboard-only accommodation search   | Pending |
| Keyboard-only filtering              | Pending |
| Keyboard-only booking flow           | Pending |
| Keyboard-only booking cancellation   | Pending |
| Keyboard-only registration and login | Pending |
| Skip link and focus navigation       | Pending |
| Screen reader navigation             | Pending |
| Screen reader form labels            | Pending |
| Screen reader validation feedback    | Pending |
| Screen reader status announcements   | Pending |
| Reduced-motion preference            | Pending |

## 10. Identified issues and improvements

| ID      | View           | Issue          | WCAG reference | Resolution | Retest  |
| ------- | -------------- | -------------- | -------------- | ---------- | ------- |
| A11Y-01 | To be recorded | To be recorded | To be recorded | Pending    | Pending |

Add one row for each confirmed accessibility or responsive layout issue.

## 11. Regression testing

- [x] npm test
- [x] npm run lint
- [x] npm run build
- [x] Accommodation browsing and filtering
- [x] Booking creation and confirmation
- [x] My Bookings and cancellation
- [x] Registration, login, and logout

## 12. Evidence

Screenshots and supporting audit evidence are stored in `docs/evidence/issue-27/`.

Evidence should include the tested view, viewport, audit mode, and relevant result.

## 13. Limitations

This audit covers selected core accessibility requirements for a student project and is not a complete WCAG conformance certification.

Automated tools cannot identify every accessibility issue.

Booking and authentication state are stored temporarily in React application memory. Page reloads may clear demonstration accounts and bookings.

Dynamic application states must therefore be verified without unnecessary page reloads.

Testing on physical devices and additional browser or assistive technology combinations must be recorded separately if performed.

## 14. Conclusion

Final audit results: Pending.

Outstanding issues: Pending review.

The conclusion will be updated after automated audits, manual testing, issue resolution, and regression verification are completed.

## References

- WCAG 2.2: [https://www.w3.org/TR/WCAG22/](https://www.w3.org/TR/WCAG22/)
- WebAIM Contrast Checker: [https://webaim.org/resources/contrastchecker/](https://webaim.org/resources/contrastchecker/)
- Chrome Lighthouse: [https://developer.chrome.com/docs/lighthouse/](https://developer.chrome.com/docs/lighthouse/)
- axe DevTools: [https://www.deque.com/axe/devtools/](https://www.deque.com/axe/devtools/)

Related issue: #27.
