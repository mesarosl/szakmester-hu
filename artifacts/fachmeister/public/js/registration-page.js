/* Mounts an additive registration surface without replacing native shell nodes. */
(() => {
  "use strict";

  const mounted = new WeakMap();
  const allowedRoles = new Set(["master", "worker", "customer"]);
  const roleCopy = {
    master: ["roleMaster", "roleMasterDesc", "titleMaster"],
    worker: ["roleWorker", "roleWorkerDesc", "titleWorker"],
    customer: ["roleCustomer", "roleCustomerDesc", "titleCustomer"]
  };

  function node(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function safeHref(value) {
    if (typeof value !== "string" || !value.trim()) return "#";
    try {
      const parsed = new URL(value, window.location.href);
      return parsed.protocol === "http:" || parsed.protocol === "https:" ? value : "#";
    } catch (_) {
      return "#";
    }
  }

  function textFor(context) {
    const all = window.CountryRegistrationCopy;
    if (!all) return null;
    return all[context.locale] || null;
  }

  function sectionTitle(parent, title, description) {
    const section = node("section", "crp-section");
    section.append(node("h3", "", title));
    if (description) section.append(node("p", "", description));
    parent.append(section);
    return section;
  }

  function labeledInput(parent, labelText, type, id, required) {
    const wrapper = node("div", "crp-field");
    const label = node("label", "", labelText);
    label.htmlFor = id;
    const input = document.createElement("input");
    input.id = id;
    input.type = type;
    input.autocomplete = type === "password" ? "new-password" : (type === "email" ? "email" : "off");
    input.required = !!required;
    wrapper.append(label, input);
    parent.append(wrapper);
    return input;
  }

  function addressInput(parent, labelText, id) {
    const wrapper = node("div", "crp-field");
    const label = node("label", "", labelText);
    label.htmlFor = id;
    const input = document.createElement("textarea");
    input.id = id;
    input.rows = 2;
    input.autocomplete = "street-address";
    wrapper.append(label, input);
    parent.append(wrapper);
  }

  function buildPreview(parent, copy, role, instanceId) {
    const preview = node("section", "crp-preview");
    preview.hidden = true;
    preview.id = instanceId + "-preview";
    preview.setAttribute("aria-labelledby", instanceId + "-preview-title");
    const title = node("h2", "", copy.previewTitle);
    title.id = instanceId + "-preview-title";
    title.tabIndex = -1;
    preview.append(title, node("p", "", copy.previewIntro));

    if (role === "master") {
      const sequence = node("section", "crp-section");
      sequence.append(node("h3", "", copy.masterSequenceTitle));
      const list = node("ol", "crp-sequence");
      ["stepEmail", "stepCredentials", "stepBusiness", "stepPackage", "stepPublic"].forEach(key => {
        list.append(node("li", "", copy[key]));
      });
      sequence.append(list);
      preview.append(sequence);

      const account = sectionTitle(preview, copy.stepCredentials);
      const fields = node("div", "crp-preview-fields");
      labeledInput(fields, copy.username, "text", instanceId + "-username", false);
      labeledInput(fields, copy.password, "password", instanceId + "-password", false);
      labeledInput(fields, copy.passwordConfirm, "password", instanceId + "-password-confirm", false);
      account.append(fields);

      const business = sectionTitle(preview, copy.stepBusiness);
      const businessFields = node("div", "crp-preview-fields");
      labeledInput(businessFields, copy.businessName, "text", instanceId + "-business", false);
      labeledInput(businessFields, copy.taxNumber, "text", instanceId + "-tax-number", false);
      labeledInput(businessFields, copy.contactName, "text", instanceId + "-contact", false);
      labeledInput(businessFields, copy.phone, "tel", instanceId + "-phone", false);
      addressInput(businessFields, copy.billingAddress, instanceId + "-billing");
      business.append(businessFields);

      const packageSection = sectionTitle(preview, copy.packageTitle);
      packageSection.append(node("p", "crp-pending", copy.packagePending));
      const publicSection = sectionTitle(preview, copy.publicProfileTitle, copy.publicProfileText);
      publicSection.setAttribute("aria-label", copy.publicProfileTitle);
    } else {
      const heading = role === "worker" ? copy.workerProfileTitle : copy.customerProfileTitle;
      const intro = role === "worker" ? copy.workerProfileText : copy.customerProfileText;
      const privateSection = sectionTitle(preview, heading, intro);
      const fields = node("div", "crp-preview-fields");
      labeledInput(fields, copy.fullName, "text", instanceId + "-fullname", false);
      labeledInput(fields, copy.phone, "tel", instanceId + "-phone", false);
      addressInput(fields, copy.address, instanceId + "-address");
      privateSection.append(fields);
    }

    const actionArea = node("div", "crp-section");
    const action = node("button", "crp-button", copy.disabledAction);
    action.type = "button";
    action.disabled = true;
    action.setAttribute("aria-describedby", instanceId + "-disabled-help");
    const explanation = node("p", "crp-disabled-note", copy.disabledExplanation);
    explanation.id = instanceId + "-disabled-help";
    actionArea.append(action, explanation);
    preview.append(actionArea);
    parent.append(preview);
    return preview;
  }

  function buildRoleSelection(container, context, copy, root, headingTag) {
    root.append(node(headingTag, "", copy.heading));
    root.append(node("p", "crp-lead", copy.intro));
    root.append(node("h2", "", copy.chooseRole));
    const list = node("nav", "crp-role-list");
    list.setAttribute("aria-label", copy.chooseRole);
    ["master", "worker", "customer"].forEach(role => {
      const [nameKey, descKey] = roleCopy[role];
      const link = node("a", "crp-role-link");
      link.href = safeHref(context.links && context.links[role]);
      link.dataset.testid = "link-register-" + role;
      link.append(node("strong", "", copy[nameKey]), node("span", "", copy[descKey]));
      list.append(link);
    });
    root.append(list);
  }

  function hasVisiblePageTitle(container) {
    return Array.from(container.querySelectorAll("h1")).some(heading => {
      if (heading.hidden || heading.getAttribute("aria-hidden") === "true") return false;
      const style = window.getComputedStyle ? window.getComputedStyle(heading) : null;
      if (style && (style.display === "none" || style.visibility === "hidden" || style.opacity === "0")) return false;
      return !!(heading.offsetWidth || heading.offsetHeight || heading.getClientRects().length);
    });
  }

  function mount(container, context) {
    if (!(container instanceof Element)) throw new TypeError("CountryRegistrationPage.mount requires a DOM element.");
    if (mounted.has(container)) destroy(container);
    const options = Object.assign({ locale: "hu", role: null, brand: "", links: {}, backendAvailable: false }, context || {});
    const requestedCopy = textFor(options);
    const copy = requestedCopy || (window.CountryRegistrationCopy && window.CountryRegistrationCopy.hu);
    const headingTag = options.pageTitleExisting === true || hasVisiblePageTitle(container) ? "h2" : "h1";
    const host = node("div");
    host.dataset.countryRegistration = "";
    host.dataset.countryRegistrationPage = "";
    host.dataset.registrationRole = allowedRoles.has(options.role) ? options.role : "selection";
    host.dataset.testid = "registration-surface";
    const shell = node("div", "crp-shell");
    const instanceId = "country-registration-" + Math.random().toString(36).slice(2, 10);
    host.append(shell);
    container.append(host);
    mounted.set(container, host);

    if (!copy) {
      return;
    }

    if (options.brand) shell.append(node("p", "crp-eyebrow", String(options.brand)));
    if (!requestedCopy) {
      shell.append(node(headingTag, "", copy.heading), node("p", "crp-lead", copy.localeUnavailable));
      return;
    }
    if (!allowedRoles.has(options.role)) {
      buildRoleSelection(container, options, copy, shell, headingTag);
      shell.append(node("p", "crp-notice", copy.noActivation));
      return;
    }

    const [, , titleKey] = roleCopy[options.role];
    shell.append(node(headingTag, "", copy[titleKey]));
    shell.append(node("p", "crp-lead", copy.intro));
    shell.append(node("p", "crp-notice", copy.emailOnly));
    shell.append(node("p", "crp-notice", copy.accessRestriction));

    const form = node("form", "crp-email-form");
    form.noValidate = true;
    const emailId = instanceId + "-email";
    const emailLabel = node("label", "", copy.emailLabel);
    emailLabel.htmlFor = emailId;
    const email = document.createElement("input");
    email.type = "email";
    email.id = emailId;
    email.name = "email";
    email.autocomplete = "email";
    email.required = true;
    email.setAttribute("aria-describedby", instanceId + "-email-help " + instanceId + "-email-status");
    email.dataset.testid = "input-registration-email";
    const help = node("p", "crp-help", copy.emailHelp);
    help.id = instanceId + "-email-help";
    const status = node("p", "crp-status");
    status.id = instanceId + "-email-status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    const toggle = node("button", "crp-button", copy.previewButton);
    toggle.type = "button";
    toggle.disabled = true;
    toggle.dataset.testid = "button-open-registration-preview";
    form.append(emailLabel, email, help, status, toggle);
    form.addEventListener("submit", event => event.preventDefault());
    shell.append(form);

    const preview = buildPreview(shell, copy, options.role, instanceId);
    function validEmail() {
      const value = email.value.trim();
      return email.validity.valid && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/u.test(value);
    }
    email.addEventListener("input", () => {
      const valid = validEmail();
      toggle.disabled = !valid;
      if (!email.value.trim()) status.textContent = "";
      else status.textContent = valid ? "" : copy.emailInvalid;
      if (!valid && !preview.hidden) {
        preview.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
        status.textContent = copy.emailInvalid;
      }
    });
    toggle.setAttribute("aria-controls", instanceId + "-preview");
    toggle.setAttribute("aria-expanded", "false");
    toggle.addEventListener("click", () => {
      if (!validEmail()) {
        status.textContent = email.value.trim() ? copy.emailInvalid : copy.emailRequired;
        email.focus();
        return;
      }
      const open = preview.hidden;
      preview.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      status.textContent = open ? copy.previewOpened : copy.previewClosed;
      if (open) preview.querySelector("h2").focus();
    });

    const privacy = node("aside", "crp-privacy");
    privacy.append(node("h2", "", copy.privacyTitle), node("p", "", copy.privacyText), node("p", "", copy.noActivation));
    shell.append(privacy);

  }

  function destroy(container) {
    const host = mounted.get(container);
    if (host && host.parentNode === container) container.removeChild(host);
    mounted.delete(container);
  }

  window.CountryRegistrationPage = { mount, destroy };
})();
