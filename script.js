(function () {
    const header = document.getElementById('site-header');
    if (!header) {
        return;
    }
    function onScroll() {
        header.classList.toggle('is-scrolled', window.scrollY > 12);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
})();

(function () {
    const toggle = document.getElementById('nav-toggle');
    const panel = document.getElementById('nav-panel');
    const mq = window.matchMedia('(max-width: 767px)');

    function setOpen(open) {
        if (!toggle || !panel) {
            return;
        }
        panel.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }

    function closeIfMobile() {
        if (mq.matches) {
            setOpen(false);
        }
    }

    if (toggle && panel) {
        toggle.addEventListener('click', function () {
            const open = !panel.classList.contains('is-open');
            setOpen(open);
        });

        panel.querySelectorAll('a[href^="#"]').forEach(function (link) {
            link.addEventListener('click', closeIfMobile);
        });

        function onMqChange(e) {
            if (!e.matches) {
                setOpen(false);
            }
        }

        if (typeof mq.addEventListener === 'function') {
            mq.addEventListener('change', onMqChange);
        } else if (typeof mq.addListener === 'function') {
            mq.addListener(onMqChange);
        }
    }
})();

(function () {
    const startBtn = document.getElementById('btn-plan-trip');
    const nameField = document.getElementById('name');
    if (startBtn && nameField) {
        startBtn.addEventListener('click', function () {
            nameField.focus();
        });
    }
})();

(function () {
    const form = document.getElementById('contact-form');
    const success = document.getElementById('form-success');
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const messageInput = document.getElementById('message');

    if (!form || !success || !nameInput || !emailInput || !messageInput) {
        return;
    }

    const fields = [nameInput, emailInput, messageInput];
    const STORAGE_KEY = 'sacred_steps_travel_inquiries';

    /** Practical format check — aligns with UX, not exhaustive RFC parsing. */
    const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function showInlineError(el, msg) {
        const wrap = el.closest('.field');
        const slot = wrap.querySelector('.field-error');
        slot.textContent = msg;
        wrap.classList.toggle('field--invalid', Boolean(msg));
        el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    }

    function clearInlineErrors() {
        fields.forEach(function (el) {
            showInlineError(el, '');
        });
    }

    function messageFor(el) {
        if (!el.classList.contains('touched')) {
            return '';
        }
        if (el.id === 'name') {
            if (!nameInput.value.trim()) {
                return 'Please enter your name.';
            }
            return '';
        }
        if (el.id === 'email') {
            const addr = emailInput.value.trim();
            if (!addr) {
                return 'Please enter your email address.';
            }
            if (!EMAIL_REGEX.test(addr)) {
                return 'Use a valid email format (example: name@company.com).';
            }
            return '';
        }
        if (el.id === 'message') {
            const text = messageInput.value.trim();
            if (!text) {
                return 'Please enter your message.';
            }
            if (text.length < 10) {
                const remain = 10 - text.length;
                return remain === 1
                    ? 'Message must be at least 10 characters (1 more needed).'
                    : 'Message must be at least 10 characters (' + remain + ' more needed).';
            }
            return '';
        }
        return '';
    }

    function refreshField(el) {
        showInlineError(el, messageFor(el));
    }

    nameInput.addEventListener('blur', function () {
        nameInput.value = nameInput.value.trim();
        nameInput.classList.add('touched');
        refreshField(nameInput);
    });
    nameInput.addEventListener('input', function () {
        if (nameInput.classList.contains('touched')) {
            refreshField(nameInput);
        }
    });

    emailInput.addEventListener('blur', function () {
        emailInput.value = emailInput.value.trim();
        emailInput.classList.add('touched');
        refreshField(emailInput);
    });
    emailInput.addEventListener('input', function () {
        if (emailInput.classList.contains('touched')) {
            refreshField(emailInput);
        }
    });

    messageInput.addEventListener('blur', function () {
        messageInput.value = messageInput.value.trim();
        messageInput.classList.add('touched');
        refreshField(messageInput);
    });
    messageInput.addEventListener('input', function () {
        if (messageInput.classList.contains('touched')) {
            refreshField(messageInput);
        }
    });

    function saveSubmission(payload) {
        try {
            const prev = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
            prev.push(payload);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(prev));
        } catch (err) {
            /* quota or privacy mode — still OK */
        }
    }

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        success.hidden = true;
        success.textContent = '';

        nameInput.value = nameInput.value.trim();
        emailInput.value = emailInput.value.trim();
        messageInput.value = messageInput.value.trim();

        fields.forEach(function (el) {
            el.classList.add('touched');
        });

        let ok = true;
        fields.forEach(function (el) {
            const msg = messageFor(el);
            showInlineError(el, msg);
            if (msg) {
                ok = false;
            }
        });

        if (!ok) {
            for (let i = 0; i < fields.length; i++) {
                if (messageFor(fields[i])) {
                    fields[i].focus();
                    break;
                }
            }
            return;
        }

        const capturedName = nameInput.value;
        const capturedEmail = emailInput.value;
        const capturedMessage = messageInput.value;

        saveSubmission({
            name: capturedName,
            email: capturedEmail,
            message: capturedMessage,
            savedAt: new Date().toISOString()
        });

        form.reset();
        fields.forEach(function (el) {
            el.classList.remove('touched');
        });
        clearInlineErrors();

        const firstName = capturedName.split(/\s+/)[0];
        success.textContent =
            'Thanks' +
            (firstName ? ', ' + firstName : '') +
            '! Your inquiry was received—we will reply with options within one business day.';
        success.hidden = false;
        success.focus({ preventScroll: true });
        const reduceMotion =
            typeof window.matchMedia === 'function' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        success.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
    });
})();
