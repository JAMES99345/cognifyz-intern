const app = document.querySelector("#app");

const formValues = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
  termsAccepted: false,
};

const passwordRules = [
  { id: "length", label: "At least 10 characters", test: (value) => value.length >= 10 },
  { id: "upper", label: "One uppercase letter", test: (value) => /[A-Z]/.test(value) },
  { id: "lower", label: "One lowercase letter", test: (value) => /[a-z]/.test(value) },
  { id: "number", label: "One number", test: (value) => /\d/.test(value) },
  { id: "symbol", label: "One symbol (e.g. !@#)", test: (value) => /[^A-Za-z0-9\s]/.test(value) },
  { id: "space", label: "No spaces", test: (value) => !/\s/.test(value) },
];

function currentRoute() {
  const route = window.location.hash.replace(/^#/, "") || "/signup";
  return ["/signup", "/review", "/complete", "/home"].includes(route) ? route : "/signup";
}

function setRoute(route, { replace = false } = {}) {
  const nextUrl = `#${route}`;
  if (replace) {
    window.history.replaceState(null, "", nextUrl);
    renderRoute();
  } else if (window.location.hash === nextUrl) {
    renderRoute();
  } else {
    window.location.hash = route;
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function hasValidAccountDetails() {
  const name = formValues.name.trim();
  const email = formValues.email.trim();
  return name.length >= 2 &&
    name.length <= 80 &&
    email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
    passwordRules.every((rule) => rule.test(formValues.password)) &&
    formValues.password === formValues.confirmPassword &&
    formValues.termsAccepted;
}

function renderSignup() {
  app.innerHTML = `
    <section class="flow-card" aria-labelledby="page-title">
      <div class="card-top">
        <div class="step-row">
          <span class="step-caption"><strong>01</strong> / 03 &nbsp; Create account</span>
          <span class="step-track" aria-label="Step 1 of 3"><span class="active"></span><span></span><span></span></span>
        </div>
        <p class="eyebrow">Your next chapter starts here</p>
        <h1 id="page-title">Make yourself at home.</h1>
        <p class="intro">A few details are all we need to get your space ready. Your password stays on this page and is never saved.</p>
      </div>
      <form class="form-body" id="signup-form" novalidate>
        <div class="form-grid">
          <div class="field">
            <label for="full-name">Full name <span class="required">*</span></label>
            <input id="full-name" name="name" autocomplete="name" placeholder="Jordan Lee" minlength="2" maxlength="80" required value="${escapeHtml(formValues.name)}" aria-describedby="name-error">
            <p class="field-error" id="name-error"></p>
          </div>
          <div class="field">
            <label for="email">Email address <span class="required">*</span></label>
            <input id="email" name="email" type="email" autocomplete="email" placeholder="jordan@example.com" maxlength="254" required value="${escapeHtml(formValues.email)}" aria-describedby="email-error">
            <p class="field-error" id="email-error"></p>
          </div>
          <div class="field full">
            <label for="password">Create a password <span class="required">*</span></label>
            <div class="input-wrap">
              <input class="password-input" id="password" name="password" type="password" autocomplete="new-password" placeholder="Choose a strong password" required aria-describedby="password-error" value="${escapeHtml(formValues.password)}">
              <button class="toggle-password" type="button" data-toggle="password" aria-label="Show password" aria-pressed="false">Show</button>
            </div>
            <div class="strength-wrap" aria-live="polite">
              <div class="strength-head"><span>Password strength</span><strong id="strength-label">Not entered</strong></div>
              <div class="strength-track" id="strength-track" role="progressbar" aria-label="Password strength" aria-valuemin="0" aria-valuemax="6" aria-valuenow="0">
                <div class="strength-fill" id="strength-fill"></div>
              </div>
              <ul class="password-rules" id="password-rules" aria-label="Password requirements">
                ${passwordRules.map((rule) => `<li data-rule="${rule.id}">${rule.label}</li>`).join("")}
              </ul>
            </div>
            <p class="field-error" id="password-error"></p>
          </div>
          <div class="field full">
            <label for="confirm-password">Confirm password <span class="required">*</span></label>
            <div class="input-wrap">
              <input class="password-input" id="confirm-password" name="confirmPassword" type="password" autocomplete="new-password" placeholder="Enter your password again" required aria-describedby="confirm-error" value="${escapeHtml(formValues.confirmPassword)}">
              <button class="toggle-password" type="button" data-toggle="confirm-password" aria-label="Show confirmation password" aria-pressed="false">Show</button>
            </div>
            <p class="field-error" id="confirm-error"></p>
          </div>
          <div class="field full">
            <label class="check-row" for="terms">
              <input id="terms" name="terms" type="checkbox" required ${formValues.termsAccepted ? "checked" : ""} aria-describedby="terms-error">
              <span>I agree to the <a href="#terms-note">terms of use</a> and understand this demo does not create a real account. <span class="required">*</span></span>
            </label>
            <p class="field-error" id="terms-error"></p>
          </div>
        </div>
        <p class="form-alert" id="form-alert" role="status" aria-live="polite"></p>
        <div class="action-row">
          <span class="step-caption">Fields marked <span class="required">*</span> are required</span>
          <button class="button" type="submit">Review details <span aria-hidden="true">→</span></button>
        </div>
        <p class="privacy-note" id="terms-note">For this learning demo, your details remain in this browser tab only.</p>
      </form>
    </section>`;

  const form = document.querySelector("#signup-form");
  const nameInput = document.querySelector("#full-name");
  const emailInput = document.querySelector("#email");
  const passwordInput = document.querySelector("#password");
  const confirmInput = document.querySelector("#confirm-password");
  const termsInput = document.querySelector("#terms");

  function updatePasswordFeedback() {
    const value = passwordInput.value;
    const passed = passwordRules.filter((rule) => rule.test(value)).length;
    const strength = value.length === 0 ? "Not entered" : passed <= 2 ? "Needs work" : passed <= 3 ? "Fair" : passed <= 5 ? "Good" : "Strong";
    const level = passed === 0 ? "empty" : passed <= 2 ? "weak" : passed <= 3 ? "fair" : passed <= 5 ? "good" : "strong";
    const fill = document.querySelector("#strength-fill");
    const progress = document.querySelector("#strength-track");

    document.querySelector("#strength-label").textContent = strength;
    fill.style.width = `${(passed / passwordRules.length) * 100}%`;
    fill.dataset.strength = level;
    progress.setAttribute("aria-valuenow", String(passed));
    passwordRules.forEach((rule) => {
      document.querySelector(`[data-rule="${rule.id}"]`).classList.toggle("pass", rule.test(value));
    });
    if (confirmInput.value) validateConfirm();
  }

  function markField(input, errorId, message) {
    const error = document.getElementById(errorId);
    input.setAttribute("aria-invalid", message ? "true" : "false");
    error.textContent = message;
    return !message;
  }

  function validateName(showError = true) {
    const value = nameInput.value.trim();
    const error = value.length < 2
      ? "Please enter at least 2 characters."
      : value.length > 80
        ? "Name must be 80 characters or fewer."
        : "";
    return markField(nameInput, "name-error", showError ? error : "");
  }

  function validateEmail(showError = true) {
    const value = emailInput.value.trim();
    const valid = emailInput.validity.valid && value.length <= 254;
    const error = !value ? "Please enter your email address." : !valid ? "Enter a valid email address." : "";
    return markField(emailInput, "email-error", showError ? error : "");
  }

  function validatePassword(showError = true) {
    const value = passwordInput.value;
    const allRulesPass = passwordRules.every((rule) => rule.test(value));
    const error = !value
      ? "Please create a password."
      : !allRulesPass
        ? "Meet every password requirement above."
        : "";
    return markField(passwordInput, "password-error", showError ? error : "");
  }

  function validateConfirm(showError = true) {
    const error = !confirmInput.value
      ? "Please confirm your password."
      : confirmInput.value !== passwordInput.value
        ? "Passwords do not match."
        : "";
    return markField(confirmInput, "confirm-error", showError ? error : "");
  }

  function validateTerms(showError = true) {
    const error = termsInput.checked ? "" : "Please accept the terms to continue.";
    termsInput.setAttribute("aria-invalid", error ? "true" : "false");
    document.querySelector("#terms-error").textContent = showError ? error : "";
    return !error;
  }

  nameInput.addEventListener("input", () => {
    formValues.name = nameInput.value;
    validateName();
  });
  emailInput.addEventListener("input", () => {
    formValues.email = emailInput.value;
    validateEmail();
  });
  passwordInput.addEventListener("input", () => {
    formValues.password = passwordInput.value;
    updatePasswordFeedback();
    validatePassword();
  });
  confirmInput.addEventListener("input", () => {
    formValues.confirmPassword = confirmInput.value;
    validateConfirm();
  });
  termsInput.addEventListener("change", () => {
    formValues.termsAccepted = termsInput.checked;
    validateTerms();
  });

  form.querySelectorAll("[data-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      const input = document.getElementById(button.dataset.toggle);
      const shouldShow = input.type === "password";
      input.type = shouldShow ? "text" : "password";
      button.textContent = shouldShow ? "Hide" : "Show";
      button.setAttribute("aria-pressed", String(shouldShow));
      button.setAttribute("aria-label", `${shouldShow ? "Hide" : "Show"} ${button.dataset.toggle === "password" ? "password" : "confirmation password"}`);
      input.focus();
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    formValues.name = nameInput.value.trim();
    formValues.email = emailInput.value.trim();
    formValues.password = passwordInput.value;
    formValues.confirmPassword = confirmInput.value;
    formValues.termsAccepted = termsInput.checked;

    const valid = [
      validateName(),
      validateEmail(),
      validatePassword(),
      validateConfirm(),
      validateTerms(),
    ].every(Boolean);

    if (!valid) {
      document.querySelector("#form-alert").textContent = "Some details need attention before you can continue.";
      form.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }

    document.querySelector("#form-alert").textContent = "";
    setRoute("/review");
  });

  updatePasswordFeedback();
}

function renderReview() {
  const route = "/review";
  app.innerHTML = `
    <section class="flow-card" aria-labelledby="page-title">
      <div class="card-top">
        <div class="step-row">
          <span class="step-caption"><strong>02</strong> / 03 &nbsp; Review details</span>
          <span class="step-track" aria-label="Step 2 of 3"><span class="active"></span><span class="active"></span><span></span></span>
        </div>
        <p class="eyebrow">One last look</p>
        <h1 id="page-title">Does everything look right?</h1>
        <p class="intro">Check your details before finishing. Your password is never shown on this screen.</p>
        <dl class="review-list">
          <div class="review-row"><dt>Name</dt><dd>${escapeHtml(formValues.name)}</dd></div>
          <div class="review-row"><dt>Email</dt><dd>${escapeHtml(formValues.email)}</dd></div>
          <div class="review-row"><dt>Password</dt><dd>Strong password set <span aria-hidden="true">✓</span></dd></div>
        </dl>
      </div>
      <div class="form-body">
        <p class="form-alert" id="review-alert" role="status" aria-live="polite"></p>
        <div class="action-row">
          <a class="button secondary" href="#/signup">← Edit details</a>
          <button class="button" id="finish-button" type="button">Finish setup <span aria-hidden="true">→</span></button>
        </div>
        <p class="privacy-note">This demo validates and displays information in your browser only.</p>
      </div>
    </section>`;

  document.querySelector("#finish-button").addEventListener("click", () => {
    if (!hasValidAccountDetails()) {
      document.querySelector("#review-alert").textContent = "Your form details are missing. Please review and submit them again.";
      setRoute("/signup", { replace: true });
      return;
    }
    setRoute("/home");
  });

  if (currentRoute() !== route) setRoute("/signup", { replace: true });
}

function renderCompanyHome() {
  app.innerHTML = `
    <section class="home-dashboard container-xxl" aria-labelledby="page-title">
      <nav class="home-nav" aria-label="Company home navigation">
        <a class="home-brand" href="#/home"><span class="brand-mark" aria-hidden="true">C</span> cognifyz<span class="brand-dot">.</span></a>
        <a class="home-nav-link" href="#company-services">What we do <span aria-hidden="true">↓</span></a>
      </nav>
      <div class="welcome-banner">
        <div class="welcome-copy">
          <p class="eyebrow"><span class="welcome-check" aria-hidden="true">✓</span> YOUR COGNIFYZ SPACE</p>
          <h1 id="page-title">Welcome, ${escapeHtml(formValues.name.split(" ")[0] || "friend")}.</h1>
          <p>Your journey starts with a good idea. We bring the right people and tools together to help it grow into something meaningful.</p>
          <a class="button" href="#company-services">Explore Cognifyz <span aria-hidden="true">↓</span></a>
        </div>
        <img class="welcome-image img-fluid" src="./images/hero-workspace.svg" alt="Illustration of a digital workspace with a strategy dashboard">
      </div>

      <section class="home-services" id="company-services" aria-labelledby="services-heading">
        <div class="services-heading">
          <div><p class="eyebrow">HOW WE MAKE A DIFFERENCE</p><h2 id="services-heading">Good ideas deserve great execution.</h2></div>
          <p>We connect insight, creativity and engineering to help teams move forward with confidence.</p>
        </div>
        <div class="row g-3">
          <div class="col-12 col-md-4">
            <article class="home-service-card card h-100">
              <img class="service-image card-img-top" src="./images/strategy.svg" alt="Abstract roadmap and rising growth line">
              <div class="card-body"><span class="service-index">01 / STRATEGY</span><h3 class="card-title">Find your direction.</h3><p class="card-text">Turn possibilities into a clear plan, with thoughtful research and practical priorities.</p></div>
            </article>
          </div>
          <div class="col-12 col-md-4">
            <article class="home-service-card card h-100">
              <img class="service-image card-img-top" src="./images/design.svg" alt="Responsive interface designs on overlapping screens">
              <div class="card-body"><span class="service-index">02 / DESIGN</span><h3 class="card-title">Make it feel effortless.</h3><p class="card-text">Create useful, welcoming experiences that make complex things easier to understand.</p></div>
            </article>
          </div>
          <div class="col-12 col-md-4">
            <article class="home-service-card card h-100">
              <img class="service-image card-img-top" src="./images/technology.svg" alt="Code symbols on a digital display with connected nodes">
              <div class="card-body"><span class="service-index">03 / TECHNOLOGY</span><h3 class="card-title">Build for what’s next.</h3><p class="card-text">Use reliable technology to make bold ideas real and keep them ready to grow.</p></div>
            </article>
          </div>
        </div>
      </section>

      <footer class="home-footer">
        <span>Thoughtful strategy. Human-centred design. Technology with purpose.</span>
        <a href="mailto:hello@cognifyz.com">Let’s talk <span aria-hidden="true">↗</span></a>
      </footer>
      <p class="local-notice home-demo-note">Demo experience only: no account was created and no information was sent to a server. <a href="#/signup" id="sign-out">Restart demo</a>.</p>
    </section>`;

  document.querySelector("#sign-out").addEventListener("click", () => {
    Object.assign(formValues, { name: "", email: "", password: "", confirmPassword: "", termsAccepted: false });
  });
}

function renderRoute() {
  const route = currentRoute();
  document.querySelector(".main-content").classList.toggle("home-layout", route === "/home");
  document.querySelector(".page-shell").classList.toggle("authenticated-home", route === "/home");
  document.title = route === "/home" ? "Cognifyz | Company home" : "Create your account | Cognifyz";
  if (route === "/review") {
    if (!hasValidAccountDetails()) {
      setRoute("/signup", { replace: true });
      return;
    }
    renderReview();
  } else if (route === "/complete") {
    setRoute("/home", { replace: true });
    return;
  } else if (route === "/home") {
    if (!hasValidAccountDetails()) {
      setRoute("/signup", { replace: true });
      return;
    }
    renderCompanyHome();
  } else {
    renderSignup();
  }

  app.focus({ preventScroll: true });
}

window.addEventListener("hashchange", () => {
  if (window.location.hash.startsWith("#/")) renderRoute();
});
window.addEventListener("DOMContentLoaded", renderRoute);
