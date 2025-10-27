const form = document.querySelector('.form');
const emailInput = document.querySelector('.form__email-input');
const checkbox = document.querySelector('.form__terms-checkbox');
const submitButton = document.querySelector('.form__submit');
const errorPlaceholder = document.querySelector('.form__email-error');
let agreedAtTimestamp = null;

const resetButtonState = () => {
  submitButton.textContent = 'Join the Beta!';
  submitButton.disabled = !checkbox.checked;
};

checkbox.addEventListener('change', () => {
  if (checkbox.checked) {
    agreedAtTimestamp = new Date().toISOString();
    submitButton.disabled = false;
  } else {
    agreedAtTimestamp = null;
    submitButton.disabled = true;
  }
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const email = emailInput.value;

  errorPlaceholder.textContent = '';

  if (!email || !agreedAtTimestamp) {
    errorPlaceholder.textContent = 'Please provide your email and agree to the terms and conditions.';
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = 'Submitting...';

  try {
    const response = await fetch('http://localhost:8080/beta-waitlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: email,
        agreedToTermsAt: agreedAtTimestamp,
      }),
    });

    if (response.ok) {
      window.location.href = '/thank_you.html';
      return;
    }

    const errorData = await response.json();

    if (response.status === 409) {
      errorPlaceholder.textContent = 'A user with this email has already registered.';
    } else if (response.status === 429) {
      errorPlaceholder.textContent = 'Too many requests. Please try again in 10 minutes.';
    } else if (errorData && errorData.message) {
      const message = Array.isArray(errorData.message) ? errorData.message.join(' ') : errorData.message;
      errorPlaceholder.textContent = message;
    } else {
      errorPlaceholder.textContent = 'An unexpected error occurred. Please try again.';
    }

  } catch (error) {
    console.error('Failed to submit the form:', error);
    errorPlaceholder.textContent = 'A network error occurred. Please check your connection and try again.';
  } finally {
    if (window.location.pathname.endsWith('beta-signup.html')) {
      resetButtonState();
    }
  }
});