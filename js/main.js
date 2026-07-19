document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================
       MOBILE NAVIGATION MENU
       ========================================== */
    const mobileToggle = document.getElementById('mobile-toggle');
    const primaryNav = document.getElementById('primary-navigation');
    const navLinks = document.querySelectorAll('.nav-link');

    if (mobileToggle && primaryNav) {
        mobileToggle.addEventListener('click', () => {
            const visibility = primaryNav.getAttribute('data-visible');
            
            if (visibility === 'false') {
                primaryNav.setAttribute('data-visible', 'true');
                mobileToggle.setAttribute('aria-expanded', 'true');
            } else {
                primaryNav.setAttribute('data-visible', 'false');
                mobileToggle.setAttribute('aria-expanded', 'false');
            }
        });

        // Close menu when a navigation link is clicked
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                primaryNav.setAttribute('data-visible', 'false');
                mobileToggle.setAttribute('aria-expanded', 'false');
            });
        });

        // Close menu when clicking outside of it
        document.addEventListener('click', (e) => {
            const isClickInsideMenu = primaryNav.contains(e.target);
            const isClickOnToggle = mobileToggle.contains(e.target);
            
            if (!isClickInsideMenu && !isClickOnToggle && primaryNav.getAttribute('data-visible') === 'true') {
                primaryNav.setAttribute('data-visible', 'false');
                mobileToggle.setAttribute('aria-expanded', 'false');
            }
        });
    }

    /* ==========================================
       SCROLL INDICATORS & STICKY NAVBAR
       ========================================== */
    const navbar = document.getElementById('navbar');
    const scrollProgress = document.getElementById('scroll-progress');
    const scrollToTopBtn = document.getElementById('scroll-to-top-btn');

    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolledPercentage = (scrollTop / scrollHeight) * 100;

        // Update Scroll Progress Bar Width
        if (scrollProgress) {
            scrollProgress.style.width = `${scrolledPercentage}%`;
        }

        // Sticky Navbar Toggle scrolled class
        if (navbar) {
            if (scrollTop > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        }

        // Scroll to Top Button Visibility
        if (scrollToTopBtn) {
            if (scrollTop > 300) {
                scrollToTopBtn.classList.add('visible');
            } else {
                scrollToTopBtn.classList.remove('visible');
            }
        }
    });

    // Scroll to Top Action
    if (scrollToTopBtn) {
        scrollToTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    /* ==========================================
       SCROLL-TRIGGERED FADE IN ANIMATIONS
       ========================================== */
    const fadeInElements = document.querySelectorAll('.fade-in-element');

    const fadeInOptions = {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    };

    const fadeInObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target); // Trigger only once
            }
        });
    }, fadeInOptions);

    fadeInElements.forEach(element => {
        fadeInObserver.observe(element);
    });

    /* ==========================================
       SKILL PROGRESS BARS ANIMATION
       ========================================== */
    const skillCards = document.querySelectorAll('.skill-card');

    const skillObserverOptions = {
        threshold: 0.2,
        rootMargin: '0px 0px -30px 0px'
    };

    const skillObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const card = entry.target;
                const progressFill = card.querySelector('.progress-bar-fill');
                const skillValue = card.getAttribute('data-skill-value');
                
                if (progressFill && skillValue) {
                    progressFill.style.width = `${skillValue}%`;
                }
                observer.unobserve(card); // Animate once
            }
        });
    }, skillObserverOptions);

    skillCards.forEach(card => {
        skillObserver.observe(card);
    });

    /* ==========================================
       ACTIVE NAV HIGH-LIGHTING ON SCROLL
       ========================================== */
    const sections = document.querySelectorAll('section[id]');
    
    function activeNavOnScroll() {
        const scrollPosition = window.scrollY + 120; // Offset for sticky header

        sections.forEach(section => {
            const sectionHeight = section.offsetHeight;
            const sectionTop = section.offsetTop;
            const sectionId = section.getAttribute('id');
            const targetNavLink = document.querySelector(`.nav-link[href="#${sectionId}"]`);

            if (targetNavLink) {
                if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                    navLinks.forEach(link => link.classList.remove('active'));
                    targetNavLink.classList.add('active');
                }
            }
        });
    }

    window.addEventListener('scroll', activeNavOnScroll);

    /* ==========================================
       CONTACT FORM SUBMISSION & VALIDATION
       ========================================== */
    const contactForm = document.getElementById('contact-form');
    const formStatus = document.getElementById('form-status');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Elements
            const nameInput = document.getElementById('name');
            const emailInput = document.getElementById('email');
            const messageInput = document.getElementById('message');
            const submitBtn = document.getElementById('form-submit-btn');

            let isValid = true;

            // Simple validations helper
            const checkField = (input, errorId) => {
                const errorSpan = document.getElementById(errorId);
                const parent = input.parentElement;
                
                if (!input.value.trim()) {
                    parent.classList.add('invalid');
                    isValid = false;
                } else if (input.type === 'email' && !validateEmail(input.value.trim())) {
                    parent.classList.add('invalid');
                    errorSpan.textContent = 'Please enter a valid email address';
                    isValid = false;
                } else {
                    parent.classList.remove('invalid');
                }
            };

            // Validate
            checkField(nameInput, 'name-error');
            checkField(emailInput, 'email-error');
            checkField(messageInput, 'message-error');

            if (isValid) {
                // Show loading state
                const originalBtnHTML = submitBtn.innerHTML;
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<span>Sending...</span> <i class="fa-solid fa-spinner fa-spin"></i>';

                // Simulate server response delay
                setTimeout(() => {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalBtnHTML;

                    // Display success status
                    if (formStatus) {
                        formStatus.className = 'form-status success';
                        formStatus.textContent = 'Thank you! Your message has been sent successfully.';
                        
                        // Clear status and inputs after 5 seconds
                        setTimeout(() => {
                            formStatus.style.display = 'none';
                            formStatus.className = 'form-status';
                        }, 5000);
                    }

                    // Reset form inputs
                    contactForm.reset();
                }, 1500);
            }
        });

        // Clear error class on input
        const formInputs = contactForm.querySelectorAll('.form-input');
        formInputs.forEach(input => {
            input.addEventListener('input', () => {
                input.parentElement.classList.remove('invalid');
            });
        });
    }

    // Helper: Email format regex validation
    function validateEmail(email) {
        const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        return re.test(String(email).toLowerCase());
    }
});
