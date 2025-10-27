const form = document.querySelector('.form');
const emailInput = document.querySelector('.form__email-input');
const checkbox = document.querySelector('.form__terms-checkbox');
const submitButton = document.querySelector('.form__submit');
const errorPlaceholder = document.querySelector('.form__email-error');
let agreedAtTimestamp = null;

checkbox.addEventListener('change', () => {
  checkbox.checked ? agreedAtTimestamp = new Date().toISOString() : agreedAtTimestamp = null;
  submitButton.disabled = !checkbox.checked;
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const email = emailInput.value;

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

    if (response.status === 201) {
      window.location.href = '/thank_you.html';
    } else {
      const errorData = await response.json();
      errorPlaceholder.textContent = `Error: ${errorData.message}`
    }

    if (response.status === 409) {
      errorPlaceholder.textContent = 'User with this email already exists.';
    }
  } catch (error) {
    console.error('Failed to submit the form:', error);
    errorPlaceholder.textContent = 'A network error occurred. Please try again.';
  } finally {
    submitButton.textContent = 'Join the Beta!';
    checkbox.checked = false;
    submitButton.disabled = true;
  }
});