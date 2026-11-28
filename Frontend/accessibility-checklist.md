# Saavutettavuuden tarkistuslista

- [x] Näkymällä on looginen otsikkorakenne.
- [x] Kaikki toiminnot onnistuvat näppäimistöllä.
- [x] Näkyvä fokus ei katoa.
- [x] Lomakekentillä on ohjelmallisesti liitetyt nimet ja ymmärrettävät virheilmoitukset.
- [x] Kuvilla, ikoneilla ja animaatioilla on tarkoituksenmukainen tekstivastine tai ne on merkitty koristeellisiksi.
- [x] Väri ei ole ainoa tapa välittää tietoa.
- [x] Tekstin ja käyttöliittymäelementtien kontrasti on tarkistettu.
- [x] Sisältö toimii kapealla näytöllä, suurella tekstillä ja zoomattuna.
- [x] Liike voidaan vähentää tai poistaa käyttäjän asetuksen mukaisesti.
- [x] Lataus-, virhe-, tyhjä- ja onnistumistilat ovat ymmärrettäviä.
- [x] Automaattiset tarkistukset on täydennetty käsin tehdyllä näppäimistö- ja ruudunlukijakokeella.


## StayBooking — Issue #27 Accessibility Verification

**Target:** Core WCAG 2.2 Level A and AA accessibility requirements.

### Responsive layouts

- [x] All core booking views work on mobile, tablet, and desktop.
- [x] Login and registration views are responsive.
- [x] Content works at a viewport width of 320 CSS pixels.
- [x] Text remains readable at 200% browser zoom.
- [x] Content reflows at 400% browser zoom.
- [x] No unintended horizontal page overflow.
- [x] Navigation and form controls remain usable on narrow screens.

### Keyboard accessibility

- [x] All essential actions are available using a keyboard.
- [x] Keyboard focus is clearly visible.
- [x] Focus order follows a logical sequence.
- [x] Skip to content navigation works.
- [x] Focus is managed appropriately during route changes.
- [x] Focus is not lost after filtering or cancellation.
- [x] No keyboard traps are present.
- [x] Focused elements are not obscured.

### Semantic structure

- [x] Each view has a meaningful page title.
- [x] Heading structure is logical.
- [x] Main content and navigation landmarks are present.
- [x] The document language is English.
- [x] Buttons and links have meaningful accessible names.

### Forms and feedback

- [x] Form controls have associated labels.
- [x] Required fields are identifiable.
- [x] Validation messages are understandable.
- [x] Relevant errors are associated with their controls.
- [x] Status messages are available to assistive technologies.
- [x] Password visibility controls are accessible.
- [x] Password paste and password managers are not blocked.

### Visual accessibility

- [x] Normal text meets the minimum contrast ratio of 4.5:1.
- [x] Large text meets the minimum contrast ratio of 3:1.
- [x] Relevant non-text UI elements meet the 3:1 contrast requirement.
- [x] Color is not the only means of conveying information.
- [x] Images have appropriate text alternatives.
- [x] Interactive target sizes meet applicable WCAG requirements.
- [x] Reduced-motion preferences are respected.

### Verification

- [x] Lighthouse accessibility audits completed.
- [x] axe DevTools accessibility scans completed.
- [x] Manual keyboard testing completed.
- [x] Basic screen reader testing completed.
- [x] Identified accessibility issues reviewed and resolved or documented.
- [x] Regression tests completed.
- [x] Accessibility audit report and evidence added.

### Scope

This checklist documents selected accessibility requirements and verification activities for the StayBooking student project.

It does not constitute a complete WCAG conformance certification.

Detailed results are documented in `../docs/accessibility-audit.md`.
