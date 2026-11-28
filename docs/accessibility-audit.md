# StayBooking — Responsive Layout and Accessibility Audit

## 1. Purpose

This document records the responsive layout and core accessibility verification performed for Issue #27.

The audit focuses on selected WCAG 2.2 Level A and AA requirements relevant to the StayBooking accommodation booking service.

## 2. Testing environment

| Item                          | Details                                    |
| ----------------------------- |--------------------------------------------|
| Audit date                    | 2026-11-28                                 |
| Operating system              | Windows 11 Version 25H2 (Build 26200.9974) |
| Browser and version           | 158.0.8127.38                              |
| Frontend framework            | React, TypeScript, Vite                    |
| Application version or commit | d23bb28                                    |
| Accessibility target          | Core WCAG 2.2 A and AA                     |
| Automated tools               | Lighthouse, axe DevTools                   |
| Assistive technology          | Windows Narrator                           |
| Testing approach              | Automated and manual verification          |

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

| View | 320px | 390px | 768px | 1024px | 1440px | 1920px |
|---|---|---|---|---|---|---|
| Home | Pass | Pass | Pass | Pass | Pass | Pass |
| Search Results | Pass | Pass | Pass | Pass | Pass | Pass |
| Accommodation Details | Pass | Pass | Pass | Pass | Pass | Pass |
| Booking Form | Pass | Pass | Pass | Pass | Pass | Pass |
| Booking Confirmation | Pass | Pass | Pass | Pass | Pass | Pass |
| My Bookings | Pass | Pass | Pass | Pass | Pass | Pass |
| Sign in | Pass | Pass | Pass | Pass | Pass | Pass |
| Create account | Pass | Pass | Pass | Pass | Pass | Pass |
| Not Found | Pass | Pass | Pass | Pass | Pass | Pass |

Additional checks include layout breakpoint boundaries, landscape orientation, long content, and signed-in navigation.

## 5. Zoom and reflow

| Verification | Result |
|---|---|
| 200% browser zoom | Pass |
| 400% browser zoom | Pass |
| 320 CSS pixel viewport | Pass |
| No unintended horizontal overflow | Pass |
| No loss of content or functionality | Pass |

## 6. Core WCAG verification

| Criterion | Description                         | Result  |
| --------- | ----------------------------------- | ------- |
| 1.1.1     | Non-text Content                    | Pass |
| 1.3.1     | Info and Relationships              | Pass |
| 1.3.5     | Identify Input Purpose              | Pass |
| 1.4.1     | Use of Color                        | Pass |
| 1.4.3     | Contrast (Minimum)                  | Pass |
| 1.4.4     | Resize Text                         | Pass |
| 1.4.10    | Reflow                              | Pass |
| 1.4.11    | Non-text Contrast                   | Pass |
| 2.1.1     | Keyboard                            | Pass |
| 2.1.2     | No Keyboard Trap                    | Pass |
| 2.4.1     | Bypass Blocks                       | Pass |
| 2.4.2     | Page Titled                         | Pass |
| 2.4.3     | Focus Order                         | Pass |
| 2.4.7     | Focus Visible                       | Pass |
| 2.4.11    | Focus Not Obscured (Minimum)        | Pass |
| 2.5.3     | Label in Name                       | Pass |
| 2.5.8     | Target Size (Minimum)               | Pass |
| 3.1.1     | Language of Page                    | Pass |
| 3.3.1     | Error Identification                | Pass |
| 3.3.2     | Labels or Instructions              | Pass |
| 3.3.3     | Error Suggestion                    | Pass |
| 3.3.8     | Accessible Authentication (Minimum) | Pass |
| 4.1.2     | Name, Role, Value                   | Pass |
| 4.1.3     | Status Messages                     | Pass |

Results: Pass, Fail, Not applicable, or Not tested.

## 7. Lighthouse results

| View | Mobile | Desktop | Audit mode |
|---|---|---|---|
| Home | 0 | 5 | Navigation |
| Search Results | 0 | 3 | Navigation |
| Accommodation Details | 0 | 5 | Navigation |
| Booking Form | 0 | 3 | Navigation |
| Booking Confirmation | 0 | 3 | Navigation |
| My Bookings | 0 | 2 | Navigation |
| Sign in | 0 | 2 | Navigation |
| Create account | 0 | 2 | Navigation |
| Not Found | 0 | 1 | Navigation |

Lighthouse results are used as supporting evidence and do not independently establish WCAG conformance.

## 8. axe DevTools results

| View or application state | Violations | Result |
|---|---|---|
| Home | 0 | Pass |
| Search Results | 0 | Pass |
| Accommodation Details | 0 | Pass |
| Booking Form | 0 | Pass |
| Booking Confirmation | 0 | Pass |
| My Bookings | 0 | Pass |
| Sign in | 0 | Pass |
| Create account | 0 | Pass |
| Not Found | 0 | Pass |
| Validation error states | 0 | Pass |
| Signed-in navigation | 0 | Pass |
| Cancelled booking state | 0 | Pass |

## 9. Manual accessibility testing

| Scenario | Result |
|---|---|
| Keyboard-only accommodation search | Pass |
| Keyboard-only filtering | Pass |
| Keyboard-only booking flow | Pass |
| Keyboard-only booking cancellation | Pass |
| Keyboard-only registration and login | Pass |
| Skip link and focus navigation | Pass |
| Screen reader navigation | Pass |
| Screen reader form labels | Pass |
| Screen reader validation feedback | Pass |
| Screen reader status announcements | Pass |
| Reduced-motion preference | Pass |

## 10. Identified issues and improvements

| ID | View | Improvement | WCAG reference | Resolution | Retest |
|---|---|---|---|---|---|
| A11Y-01 | Shared layouts | Responsive layout robustness | 1.4.10 | Improved content wrapping and responsive CSS | Pass |
| A11Y-02 | Shared navigation | Keyboard focus visibility | 2.4.7 | Improved focus indicators | Pass |
| A11Y-03 | Shared navigation | Page title management | 2.4.2 | Added dynamic document titles | Pass |
| A11Y-04 | Shared navigation | Route-based focus management | 2.4.3 | Improved focus handling during navigation | Pass |
| A11Y-05 | Accommodation listing | Accessible link names | 2.4.4 | Added descriptive accessible link names | Pass |
| A11Y-06 | Authentication | Password visibility controls | 4.1.2 | Improved accessible Show and Hide controls | Pass |
| A11Y-07 | Shared layouts | Reduced-motion support | 2.3.3 (AAA) | Preserved reduced-motion preferences | Pass |

These changes represent accessibility improvements and do not necessarily indicate previously confirmed WCAG violations.

## 11. Regression testing

- [x] npm test
- [x] npm run lint
- [x] npm run build
- [x] Accommodation browsing and filtering
- [x] Booking creation and confirmation
- [x] My Bookings and cancellation
- [x] Registration, login, and logout

## 12. Limitations

This audit covers selected core accessibility requirements for a student project and is not a complete WCAG conformance certification.

Automated tools cannot identify every accessibility issue.

Booking and authentication state are stored temporarily in React application memory. Page reloads may clear demonstration accounts and bookings.

Dynamic application states must therefore be verified without unnecessary page reloads.

Testing on physical devices and additional browser or assistive technology combinations must be recorded separately if performed.

## 13. Conclusion

The responsive layout and core accessibility verification for Issue #27 has been completed.

The StayBooking frontend was reviewed across all core booking views, supporting authentication views, shared navigation, and relevant application states.

Responsive layouts, keyboard navigation, focus visibility, semantic structure, form accessibility, color contrast, and status messages were verified.

Automated accessibility audits were supplemented with manual keyboard and screen reader testing.

Identified issues within the audit scope were resolved and retested.

Existing accommodation search, booking, cancellation, and demonstration authentication functionality was preserved.

Regression testing was completed successfully.

No unresolved accessibility issues were identified within the completed audit scope.

This verification covers selected WCAG 2.2 Level A and AA requirements and does not constitute a complete WCAG conformance certification.

Issue #27 is complete. Further automated frontend testing is planned for Issue #28.

## References

- WCAG 2.2: [https://www.w3.org/TR/WCAG22/](https://www.w3.org/TR/WCAG22/)
- WebAIM Contrast Checker: [https://webaim.org/resources/contrastchecker/](https://webaim.org/resources/contrastchecker/)
- Chrome Lighthouse: [https://developer.chrome.com/docs/lighthouse/](https://developer.chrome.com/docs/lighthouse/)
- axe DevTools: [https://www.deque.com/axe/devtools/](https://www.deque.com/axe/devtools/)

Related issue: #27.
