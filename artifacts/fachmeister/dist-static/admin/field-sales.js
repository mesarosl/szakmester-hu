(function (root) {
    'use strict';

    var templates = Array.isArray(root.FIELD_SALES_TEMPLATES) ? root.FIELD_SALES_TEMPLATES : [];
    if (typeof module !== 'undefined' && module.exports && typeof require === 'function') {
        try {
            templates = require('./field-sales-templates.json');
        } catch (error) {
            templates = [];
        }
    }

    function buildIntent(channel, text, destination) {
        var message = String(text == null ? '' : text);
        var target = String(destination == null ? '' : destination).trim();
        if (channel === 'whatsapp') {
            var digits = target.replace(/\D/g, '');
            if (digits.length < 7 || digits.length > 15) {
                return { error: 'Érvényes, országkódot is tartalmazó telefonszám szükséges.' };
            }
            return { url: 'whatsapp://send?phone=' + digits + '&text=' + encodeURIComponent(message) };
        }
        if (channel === 'viber') {
            return { url: 'viber://forward?text=' + encodeURIComponent(message) };
        }
        if (channel === 'email') {
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(target)) {
                return { error: 'Adj meg egy érvényes e-mail-címet.' };
            }
            return {
                url: 'mailto:' + encodeURIComponent(target).replace('%40', '@') +
                    '?subject=' + encodeURIComponent('Üzenet') +
                    '&body=' + encodeURIComponent(message)
            };
        }
        return { error: 'Ismeretlen csatorna.' };
    }

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = { buildIntent: buildIntent, templates: templates };
    }
    root.FieldSales = { buildIntent: buildIntent, templates: templates };

    if (!root.document) return;

    var editor = root.document.getElementById('editable-message');
    var select = root.document.getElementById('field-sales-template');
    if (!editor || !select) return;

    var pageTemplates = Array.isArray(root.FIELD_SALES_TEMPLATES) ? root.FIELD_SALES_TEMPLATES : templates;
    var count = root.document.getElementById('message-count');
    var status = root.document.getElementById('launch-status');
    var phone = root.document.getElementById('field-sales-phone');
    var email = root.document.getElementById('field-sales-email');

    function updateCount() {
        if (count) count.textContent = editor.value.length + ' karakter';
    }

    function clearError(input, errorId) {
        input.classList.remove('is-invalid');
        input.removeAttribute('aria-invalid');
        root.document.getElementById(errorId).textContent = '';
    }

    function showError(input, errorId, message) {
        input.classList.add('is-invalid');
        input.setAttribute('aria-invalid', 'true');
        root.document.getElementById(errorId).textContent = message;
        input.focus();
    }

    function openChannel(channel) {
        var input = channel === 'whatsapp' ? phone : (channel === 'email' ? email : null);
        var errorId = channel === 'whatsapp' ? 'phone-error' : 'email-error';
        if (input) clearError(input, errorId);
        var intent = buildIntent(channel, editor.value, input ? input.value : '');
        if (intent.error) {
            showError(input, errorId, intent.error);
            if (status) status.textContent = '';
            return;
        }
        if (status) {
            status.textContent = channel === 'viber'
                ? 'A Viber címzettválasztó nyílik meg; a Viber nem támogat előre kitöltött beszélgetést.'
                : 'A kiválasztott alkalmazás megnyílik. Az üzenetet ott ellenőrizheted és küldheted el.';
        }
        root.location.href = intent.url;
    }

    select.addEventListener('change', function () {
        var selected = pageTemplates.find(function (template) { return template.id === select.value; });
        editor.value = selected ? selected.body : '';
        updateCount();
        if (status) status.textContent = '';
    });
    editor.addEventListener('input', updateCount);
    phone.addEventListener('input', function () { clearError(phone, 'phone-error'); });
    email.addEventListener('input', function () { clearError(email, 'email-error'); });
    root.document.getElementById('launch-whatsapp').addEventListener('click', function () { openChannel('whatsapp'); });
    root.document.getElementById('launch-viber').addEventListener('click', function () { openChannel('viber'); });
    root.document.getElementById('launch-email').addEventListener('click', function () { openChannel('email'); });

    // Initialize from the first selected template; the custom template remains truly empty.
    var initial = pageTemplates.find(function (template) { return template.id === select.value; });
    editor.value = initial ? initial.body : '';
    updateCount();
})(typeof window !== 'undefined' ? window : globalThis);
