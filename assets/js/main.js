// Mobile menu toggle
const toggle = document.querySelector('.mobile-menu-toggle');
const nav = document.querySelector('.main-nav');

if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });

  // Tap dropdown on mobile
  nav.querySelectorAll('.has-dropdown > a').forEach(link => {
    link.addEventListener('click', e => {
      if (window.innerWidth <= 768) {
        e.preventDefault();
        link.parentElement.classList.toggle('open');
      }
    });
  });
}

// Product gallery thumbnail switcher (click + keyboard, alt kept in sync)
const mainImg = document.querySelector('.product-main-img img');
const thumbs = Array.from(document.querySelectorAll('.product-thumbs img'));

function selectThumb(thumb) {
  if (!mainImg) return;
  mainImg.src = thumb.currentSrc || thumb.src;
  if (thumb.alt) mainImg.alt = thumb.alt;
  thumbs.forEach(t => {
    const on = t === thumb;
    t.classList.toggle('active', on);
    t.setAttribute('aria-current', on ? 'true' : 'false');
  });
}

thumbs.forEach(thumb => {
  thumb.setAttribute('tabindex', '0');
  thumb.setAttribute('role', 'button');
  thumb.setAttribute('aria-current', thumb.classList.contains('active') ? 'true' : 'false');
  thumb.addEventListener('click', () => selectThumb(thumb));
  thumb.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      selectThumb(thumb);
    }
  });
});

// WhatsApp click tracking (form leads are tracked on submit, this covers chat)
document.querySelectorAll('a[href*="wa.me"], a[href*="whatsapp.com"]').forEach(link => {
  link.addEventListener('click', () => {
    if (typeof gtag !== 'function') return;
    const page = document.querySelector('h1');
    gtag('event', 'whatsapp_click', {
      page_title: page ? page.textContent.trim() : document.title,
      page_path: window.location.pathname,
      link_text: (link.textContent || link.getAttribute('aria-label') || 'whatsapp').trim().slice(0, 40)
    });
  });
});

// Contact form submission feedback
const contactForm = document.querySelector('form[action*="web3forms"]');
if (contactForm) {
  const submitBtn = contactForm.querySelector('button[type="submit"]');
  const msgDiv = document.createElement('div');
  msgDiv.style.cssText = 'margin-top:16px;padding:14px 18px;border-radius:8px;font-size:0.95rem;display:none;';
  contactForm.appendChild(msgDiv);

  contactForm.addEventListener('submit', async e => {
    e.preventDefault();
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';

    // Subject carries the SKU/product so the inbox line reads like a real inquiry,
    // not the default "New Form Submission from your Website".
    const fd = new FormData(contactForm);
    const skuVal = (fd.get('sku') || '').toString().trim();
    const prodVal = (fd.get('product') || '').toString().trim();
    const subjField = contactForm.querySelector('input[name="subject"]');
    if (subjField) {
      const tag = [skuVal, prodVal].filter(Boolean).join(' · ');
      subjField.value = tag ? 'Inquiry — ' + tag : 'New Inquiry from Top Slow Feeder Website';
      fd.set('subject', subjField.value);
    }

    try {
      const res = await fetch(contactForm.action, {
        method: 'POST',
        body: fd
      });
      const data = await res.json();
      if (data.success) {
        msgDiv.style.cssText += 'background:#e6f4ea;color:#1e7e34;border:1px solid #a8d5b0;display:block;';
        msgDiv.textContent = '✓ Your inquiry has been sent. We\'ll reply within 12 hours on business days.';
        // Lead measured only after the server confirms the submission (no PII sent).
        if (typeof gtag === 'function') {
          const fd = new FormData(contactForm);
          gtag('event', 'generate_lead', {
            form_id: 'contact_form',
            product_interest: fd.get('product') || 'not_selected',
            sku: fd.get('sku') || 'none',
            source_page: fd.get('source_page') || 'contact'
          });
        }
        contactForm.reset();
        const skuNote = document.getElementById('skuNote');
        if (skuNote) { skuNote.style.display = 'none'; skuNote.textContent = ''; }
        submitBtn.textContent = 'Sent';
      } else {
        throw new Error('failed');
      }
    } catch {
      msgDiv.style.cssText += 'background:#fdecea;color:#c0392b;border:1px solid #f5c6cb;display:block;';
      msgDiv.innerHTML = '✕ Something went wrong. Please email us directly at <a href="mailto:marvin@szqidian.net">marvin@szqidian.net</a>.';
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Inquiry';
    }
  });
}

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});
