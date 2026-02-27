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

  const formData = new FormData(e.target);
  const data = Object.fromEntries(formData);

  // Validation
  if (!data.name || !data.email || !data.message) {
    API.showNotification('Lütfən bütün məlumatları doldurun', 'warning');
    return;
  }

  if (!isValidEmail(data.email)) {
    API.showNotification('Lütfən düzgün e-mail adresi daxil edin', 'error');
    return;
  }

  try {
    const response = await API.sendContactMessage(data);
    
    API.showNotification('Mesajınız göndərildi! Tezliklə cavab alacaqsınız.', 'success');
    e.target.reset();
  } catch (error) {
    API.handleAPIError(error);
  }
}

function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}
