// Contact Page JavaScript
document.addEventListener('DOMContentLoaded', () => {
  setupEventListeners();
});

function setupEventListeners() {
  const contactForm = document.querySelector('[data-contact-form]') ||
                      document.querySelector('form[id*="contact"]');
  if (contactForm) {
    contactForm.addEventListener('submit', handleContactSubmit);
  }
}

async function handleContactSubmit(e) {
  e.preventDefault();

  const firstName = document.getElementById('firstName')?.value?.trim() || '';
  const lastName  = document.getElementById('lastName')?.value?.trim()  || '';
  const name      = lastName ? `${firstName} ${lastName}` : firstName;
  const email     = document.getElementById('contactEmail')?.value?.trim() || '';
  const subject   = document.getElementById('subject')?.value?.trim() || '';
  const message   = document.getElementById('message')?.value?.trim() || '';

  if (!name || !email || !subject || !message) {
    API.showNotification('Lutfen butun melumatları doldurun', 'warning');
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    API.showNotification('Lutfen duzgun e-mail adresi daxil edin', 'error');
    return;
  }

  try {
    await API.sendContactMessage(name, email, subject, message);
    API.showNotification('Mesajiniz gonderildi! Tezlikle cavab alacaqsiniz.', 'success');
    e.target.reset();
  } catch (error) {
    API.handleAPIError(error);
  }
}