// Preloader - Hide immediately if data is already loaded/cached
(function() {
    // Check immediately if page was loaded before
    const hasLoadedBefore = localStorage.getItem('pravoo_page_loaded');
    
    // Function to hide preloader immediately
    function hidePreloaderImmediately() {
        const preloader = document.getElementById('preloader');
        const body = document.body;
        
        if (preloader) {
            preloader.style.display = 'none';
            preloader.style.opacity = '0';
            preloader.style.visibility = 'hidden';
            preloader.classList.add('hidden');
        }
        if (body) {
            body.classList.remove('preloader-active');
            body.classList.add('preload-complete');
            body.style.overflow = 'auto';
        }
    }
    
    // If page was loaded before, hide preloader immediately
    if (hasLoadedBefore) {
        // Try to hide immediately if DOM is ready
        if (document.readyState === 'loading') {
            // DOM is still loading, wait for it
            document.addEventListener('DOMContentLoaded', hidePreloaderImmediately);
        } else {
            // DOM is already ready, hide immediately
            hidePreloaderImmediately();
        }
        return; // Exit early, don't show preloader at all
    }
    
    // First time loading - show preloader
    const preloader = document.getElementById('preloader');
    const body = document.body;
    
    // Function to hide preloader
    function hidePreloader() {
        if (preloader) {
            preloader.classList.add('hidden');
            if (body) {
                body.classList.remove('preloader-active');
                body.classList.add('preload-complete');
            }
            setTimeout(function() {
                if (preloader && preloader.parentNode) {
                    preloader.remove();
                }
            }, 500);
        }
    }
    
    // Wait for page to load, then hide preloader and mark as loaded
    window.addEventListener('load', function() {
        // Mark as loaded for future visits
        localStorage.setItem('pravoo_page_loaded', 'true');
        
        // Hide preloader after brief display
        setTimeout(function() {
            hidePreloader();
        }, 1000); // Show for 1 second on first load
    });
    
    // Fallback: if DOMContentLoaded fires and preloader still exists, ensure it's handled
    document.addEventListener('DOMContentLoaded', function() {
        if (hasLoadedBefore && preloader) {
            preloader.style.display = 'none';
            if (body) {
                body.classList.remove('preloader-active');
                body.classList.add('preload-complete');
            }
        }
    });
})();

// Mobile Navigation Toggle
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('navMenu');

hamburger.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    hamburger.classList.toggle('active');
});

// Close mobile menu when clicking on a link
document.querySelectorAll('.nav-menu a').forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        hamburger.classList.remove('active');
    });
});

// Smooth scroll for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const offsetTop = target.offsetTop - 70;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

// Navbar background on scroll
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        navbar.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.15)';
    } else {
        navbar.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
    }
});

// Contact Form Handling
const contactForm = document.getElementById('contactForm');
const submitButton = contactForm.querySelector('button[type="submit"]');

contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Get form values
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    const message = document.getElementById('message').value;
    
    // Disable submit button and show loading state
    const originalButtonText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = 'Sending...';
    
    try {
        console.log('Submitting form...', { name, email, phone, message });
        
        // Send data to backend
        const response = await fetch('http://localhost:8000/api/contact/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                name,
                email,
                phone: phone || '',
                message
            })
        });
        
        // IMPORTANT: Capture status code BEFORE reading response body
        const responseStatus = response.status;
        const responseOk = response.ok;
        
        console.log('=== RESPONSE RECEIVED ===');
        console.log('Response status:', responseStatus);
        console.log('Response ok:', responseOk);
        console.log('Response statusText:', response.statusText);
        
        // Get response as text first, then parse JSON (to avoid double-read issues)
        let responseText;
        let data;
        
        try {
            // Read response as text first
            responseText = await response.text();
            console.log('Raw response text:', responseText);
            
            // Try to parse as JSON
            try {
                data = JSON.parse(responseText);
                console.log('Parsed JSON data:', data);
            } catch (parseError) {
                console.error('JSON parse error:', parseError);
                // If status is success (201 Created), treat as success even if JSON parsing fails
                if (responseStatus >= 200 && responseStatus < 300) {
                    console.log('Response status is OK (201) but JSON parse failed - treating as success');
                    alert(`Thank you, ${name}! Your message has been received. We'll get back to you at ${email} soon.`);
                    contactForm.reset();
                    return;
                }
                throw new Error('Invalid JSON response: ' + responseText.substring(0, 100));
            }
        } catch (readError) {
            console.error('Error reading response:', readError);
            // If status indicates success (201 Created), assume message was saved
            if (responseStatus >= 200 && responseStatus < 300) {
                console.log('Response read error but status is OK (201) - assuming success');
                alert(`Thank you, ${name}! Your message has been received. We'll get back to you at ${email} soon.`);
                contactForm.reset();
                return;
            }
            throw readError;
        }
        
        // SUCCESS CHECK: Multiple ways to detect success
        // Check status code FIRST (201 Created = success)
        const statusOk = responseStatus >= 200 && responseStatus < 300;
        const hasSuccessFlag = data && data.success === true;
        const hasMessageId = data && data.data && data.data.id;
        
        console.log('Success checks:', {
            statusOk,
            responseStatus,
            responseOk,
            hasSuccessFlag,
            hasMessageId,
            dataKeys: data ? Object.keys(data) : 'no data',
            dataSuccess: data ? data.success : 'no data'
        });
        
        // CRITICAL: If status is 201 (Created) or 200-299, ALWAYS treat as success
        // This ensures messages are recognized as saved even if response structure is unexpected
        if (statusOk || hasSuccessFlag || hasMessageId || responseStatus === 201) {
            const messageId = data?.data?.id || 'unknown';
            console.log('✓✓✓ SUCCESS! Message saved with ID:', messageId);
            alert(`Thank you, ${name}! Your message has been received${messageId !== 'unknown' ? ' (ID: ' + messageId + ')' : ''}. We'll get back to you at ${email} soon.`);
            contactForm.reset();
            return; // SUCCESS - exit early
        }
        
        // ERROR HANDLING: If we get here, something went wrong
        console.error('✗✗✗ ERROR DETECTED');
        console.error('Response status:', responseStatus);
        console.error('Response ok:', responseOk);
        console.error('Response data:', data);
        console.error('Response text:', responseText);
        
        // Extract error message
        let errorMsg = 'Unknown error occurred';
        if (data) {
            if (data.error) {
                errorMsg = data.error;
            } else if (data.message && data.success === false) {
                errorMsg = data.message;
            } else if (data.details) {
                errorMsg = 'Validation error: ' + JSON.stringify(data.details);
            } else {
                // If we have data but no clear error, and status is not OK, it's unexpected
                errorMsg = `Unexpected response format. Status: ${responseStatus}, Data keys: ${Object.keys(data).join(', ')}, Success flag: ${data.success}`;
            }
        } else if (responseStatus >= 400) {
            errorMsg = `Server returned status ${responseStatus}: ${responseText ? responseText.substring(0, 100) : 'No response body'}`;
        } else {
            errorMsg = `Unexpected response. Status: ${responseStatus}, No data received`;
        }
        
        throw new Error(errorMsg);
    } catch (error) {
        console.error('=== FORM SUBMISSION ERROR ===');
        console.error('Error name:', error.name);
        console.error('Error message:', error.message);
        console.error('Error stack:', error.stack);
        console.error('Full error object:', error);
        
        // Check if it's a network error
        if (error.name === 'TypeError' && (error.message.includes('Failed to fetch') || error.message.includes('NetworkError') || error.message.includes('Network request failed'))) {
            console.error('Network error detected');
            alert('Unable to connect to server. Please make sure the Django server is running on port 8000 and try again.\n\nCheck the browser console (F12) for more details.');
        } else if (error.message && (error.message.includes('Server error') || error.message.includes('500'))) {
            console.error('Server error detected:', error.message);
            alert('Server error occurred. Please check the browser console (F12) for details.\n\nError: ' + error.message + '\n\nPlease try again or contact us directly at mukteshreddy4636@gmail.com');
        } else {
            console.error('Other error:', error.message);
            alert(`Error: ${error.message}\n\nPlease check the browser console (F12) for more details.\n\nIf the problem persists, contact us directly at mukteshreddy4636@gmail.com`);
        }
    } finally {
        // Re-enable submit button
        submitButton.disabled = false;
        submitButton.textContent = originalButtonText;
    }
});

// Intersection Observer for fade-in animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe service cards and feature items
document.querySelectorAll('.service-card, .feature-item').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
});

// Add active state to current section in navigation
const sections = document.querySelectorAll('section[id]');

window.addEventListener('scroll', () => {
    const scrollY = window.pageYOffset;

    sections.forEach(section => {
        const sectionHeight = section.offsetHeight;
        const sectionTop = section.offsetTop - 100;
        const sectionId = section.getAttribute('id');

        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
            document.querySelectorAll('.nav-menu a').forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${sectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });
});

