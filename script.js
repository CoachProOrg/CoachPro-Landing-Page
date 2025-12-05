// Theme Toggle
const themeToggle = document.getElementById('themeToggle');
const body = document.body;

// Check for saved theme preference or default to dark
const currentTheme = localStorage.getItem('theme') || 'dark';
body.setAttribute('data-theme', currentTheme);

// Initialize theme toggle icon visibility
const moonIcon = themeToggle.querySelector('.moon-icon');
const sunIcon = themeToggle.querySelector('.sun-icon');

function updateThemeIcons() {
    const currentTheme = body.getAttribute('data-theme');
    if (currentTheme === 'light') {
        moonIcon.style.opacity = '0';
        sunIcon.style.opacity = '1';
    } else {
        moonIcon.style.opacity = '1';
        sunIcon.style.opacity = '0';
    }
}

themeToggle.addEventListener('click', () => {
    const currentTheme = body.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    body.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    
    // Update theme toggle icon rotation and visibility
    themeToggle.style.transform = newTheme === 'light' ? 'rotate(180deg)' : 'rotate(0deg)';
    updateThemeIcons();
});

// Initialize icons on page load
updateThemeIcons();

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Form submission handling
const contactForm = document.getElementById('contactForm');
const submitButton = contactForm.querySelector('.submit-button');

// Function to check if all required fields are filled
function checkFormValidity() {
    const players = contactForm.querySelector('input[name="players"]:checked');
    const adminTime = contactForm.querySelector('input[name="admin-time"]:checked');
    const attendance = contactForm.querySelector('textarea[name="attendance"]').value.trim();
    const email = contactForm.querySelector('input[name="email"]').value.trim();
    
    const isValid = players && adminTime && attendance && email;
    
    submitButton.disabled = !isValid;
    return isValid;
}

// Check form validity on input/change
contactForm.addEventListener('input', checkFormValidity);
contactForm.addEventListener('change', checkFormValidity);

// Initialize button as disabled
submitButton.disabled = true;

contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Get form data
    const formData = new FormData(contactForm);
    const data = {
        players: formData.get('players'),
        adminTime: formData.get('admin-time'),
        attendance: formData.get('attendance'),
        email: formData.get('email')
    };
    
    // Log form data (in production, this would be sent to a server)
    console.log('Form submitted:', data);
    
    // Show success message
    const originalText = submitButton.textContent;
    
    submitButton.textContent = 'Submitted!';
    submitButton.style.backgroundColor = '#2d5a6b';
    submitButton.disabled = true;
    
    // Reset form after 3 seconds
    setTimeout(() => {
        contactForm.reset();
        submitButton.textContent = originalText;
        submitButton.style.backgroundColor = '';
        checkFormValidity(); // Re-check form validity after reset
    }, 3000);
    
    // In a real application, you would send this data to your backend
    // Example:
    // fetch('/api/contact', {
    //     method: 'POST',
    //     headers: {
    //         'Content-Type': 'application/json',
    //     },
    //     body: JSON.stringify(data)
    // })
    // .then(response => response.json())
    // .then(data => {
    //     console.log('Success:', data);
    // })
    // .catch((error) => {
    //     console.error('Error:', error);
    // });
});

// Add active state to navigation links on scroll
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');

function updateActiveNavLink() {
    const scrollY = window.pageYOffset;
    
    sections.forEach(section => {
        const sectionHeight = section.offsetHeight;
        const sectionTop = section.offsetTop - 100;
        const sectionId = section.getAttribute('id');
        
        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${sectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });
}

window.addEventListener('scroll', updateActiveNavLink);

// Add fade-in animation on scroll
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

// Observe feature cards and steps
document.querySelectorAll('.feature-card, .step').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
});

// Initialize theme toggle icon rotation
if (body.getAttribute('data-theme') === 'light') {
    themeToggle.style.transform = 'rotate(180deg)';
}

