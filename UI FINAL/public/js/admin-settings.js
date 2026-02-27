/**
 * Admin Settings Page
 * Handles store settings management
 */

let currentSettings = null;

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
  initAdminPage();
  setupEventHandlers();
  loadSettings();
});

// Setup event handlers
function setupEventHandlers() {
  // Save settings button
  const saveButton = document.querySelector('.btn-primary');
  if (saveButton) {
    saveButton.addEventListener('click', handleSaveSettings);
  }
  
  // Toggle switches
  const toggles = document.querySelectorAll('.toggle');
  toggles.forEach(toggle => {
    toggle.addEventListener('click', handleToggleClick);
    // Keyboard accessibility
    toggle.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleToggleClick.call(toggle, e);
      }
    });
  });
}

// Handle toggle switch click
function handleToggleClick(e) {
  const toggle = e.currentTarget;
  const isActive = toggle.classList.contains('active');
  
  if (isActive) {
    toggle.classList.remove('active');
    toggle.setAttribute('aria-checked', 'false');
  } else {
    toggle.classList.add('active');
    toggle.setAttribute('aria-checked', 'true');
  }
}

// Load settings from API
async function loadSettings() {
  try {
    showLoading('Loading settings...');
    
    const settings = await adminGetSettings();
    currentSettings = settings;
    
    // Populate form fields
    populateSettings(settings);
    
    showSuccess('Settings loaded');
    
  } catch (error) {
    console.error('Failed to load settings:', error);
    showError('Failed to load settings. Using defaults.');
    // Use default values already in HTML
  }
}

// Populate settings form
function populateSettings(settings) {
  // General settings
  if (settings.storeName) {
    const storeNameInput = document.getElementById('store-name');
    if (storeNameInput) storeNameInput.value = settings.storeName;
  }
  
  if (settings.storeEmail) {
    const storeEmailInput = document.getElementById('store-email');
    if (storeEmailInput) storeEmailInput.value = settings.storeEmail;
  }
  
  if (settings.currency) {
    const currencySelect = document.getElementById('currency');
    if (currencySelect) currencySelect.value = settings.currency;
  }
  
  // Notification toggles
  const toggles = document.querySelectorAll('.toggle');
  const notificationSettings = {
    orderNotifications: settings.orderNotifications !== false,
    lowStockAlerts: settings.lowStockAlerts !== false,
    marketingEmails: settings.marketingEmails === true,
    newUserSignups: settings.newUserSignups !== false
  };
  
  if (toggles.length >= 4) {
    updateToggle(toggles[0], notificationSettings.orderNotifications);
    updateToggle(toggles[1], notificationSettings.lowStockAlerts);
    updateToggle(toggles[2], notificationSettings.marketingEmails);
    updateToggle(toggles[3], notificationSettings.newUserSignups);
  }
  
  // Shipping settings
  if (settings.flatRateShipping !== undefined) {
    const flatRateInput = document.getElementById('flat-rate');
    if (flatRateInput) flatRateInput.value = settings.flatRateShipping.toFixed(2);
  }
  
  if (settings.freeShippingThreshold !== undefined) {
    const thresholdInput = document.getElementById('free-threshold');
    if (thresholdInput) thresholdInput.value = settings.freeShippingThreshold.toFixed(2);
  }
}

// Update toggle state
function updateToggle(toggle, isActive) {
  if (isActive) {
    toggle.classList.add('active');
    toggle.setAttribute('aria-checked', 'true');
  } else {
    toggle.classList.remove('active');
    toggle.setAttribute('aria-checked', 'false');
  }
}

// Handle save settings
async function handleSaveSettings(e) {
  e.preventDefault();
  
  // Collect form data
  const settings = {
    storeName: document.getElementById('store-name').value.trim(),
    storeEmail: document.getElementById('store-email').value.trim(),
    currency: document.getElementById('currency').value,
    flatRateShipping: parseFloat(document.getElementById('flat-rate').value),
    freeShippingThreshold: parseFloat(document.getElementById('free-threshold').value)
  };
  
  // Get toggle states
  const toggles = document.querySelectorAll('.toggle');
  if (toggles.length >= 4) {
    settings.orderNotifications = toggles[0].classList.contains('active');
    settings.lowStockAlerts = toggles[1].classList.contains('active');
    settings.marketingEmails = toggles[2].classList.contains('active');
    settings.newUserSignups = toggles[3].classList.contains('active');
  }
  
  // Validate
  if (!validateSettings(settings)) {
    return;
  }
  
  try {
    showLoading('Saving settings...');
    
    await adminUpdateSettings(settings);
    
    showSuccess('Settings saved successfully!');
    
    // Reload settings to sync with backend
    setTimeout(() => {
      loadSettings();
    }, 1000);
    
  } catch (error) {
    console.error('Failed to save settings:', error);
    showError(error.message || 'Failed to save settings');
  }
}

// Validate settings
function validateSettings(settings) {
  if (!settings.storeName) {
    showError('Store name is required');
    return false;
  }
  
  if (!settings.storeEmail) {
    showError('Store email is required');
    return false;
  }
  
  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(settings.storeEmail)) {
    showError('Please enter a valid email address');
    return false;
  }
  
  if (isNaN(settings.flatRateShipping) || settings.flatRateShipping < 0) {
    showError('Please enter a valid flat rate shipping price');
    return false;
  }
  
  if (isNaN(settings.freeShippingThreshold) || settings.freeShippingThreshold < 0) {
    showError('Please enter a valid free shipping threshold');
    return false;
  }
  
  return true;
}
