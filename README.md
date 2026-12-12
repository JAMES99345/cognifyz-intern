# Task 4: Complex Form Validation and Dynamic DOM

Open `index.html` in a browser to try the client-side account setup flow.

## What it demonstrates

- Password validation for length, uppercase and lowercase letters, a number, a symbol, and no whitespace.
- A live password-strength meter and checklist, password visibility controls, matching-password validation, email/name checks, and required terms acceptance.
- Dynamic review and company home screens rendered with JavaScript after the setup flow is completed.
- Hash-based client-side routes (`#/signup`, `#/review`, and `#/home`) that support browser back/forward navigation without reloading.
- A Bootstrap 5 responsive grid for the company home service cards, with original local SVG illustrations.
- Accessible validation feedback, live status messages, keyboard focus handling, responsive styling, and reduced-motion support.

This is a front-end learning demo: it does not create an account, send data to a server, or persist user input. Completing the form opens a sample Cognifyz company home page in the same tab. Bootstrap 5 is loaded from jsDelivr; the illustrations are local SVG files under `images/`. Form state (including the password) only remains in JavaScript memory for the current tab and is cleared by reloading the page. Never use this client-only validation as a substitute for server-side validation in a real account system.
