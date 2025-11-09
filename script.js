// ==================== Wait for DOM to load ====================
document.addEventListener('DOMContentLoaded', function() {
    initSmoothScrolling();
    initNavbarEffects();
    initScrollAnimations();
    initActiveNavLink();
    initScrollToTop();
    initResumeFeatures();
});

// ==================== Smooth Scrolling ====================
function initSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            
            if (targetId === '#') return;
            
            const target = document.querySelector(targetId);
            if (target) {
                // Close mobile menu if open
                const navbarCollapse = document.querySelector('.navbar-collapse');
                if (navbarCollapse && navbarCollapse.classList.contains('show')) {
                    const bsCollapse = new bootstrap.Collapse(navbarCollapse, {
                        toggle: false
                    });
                    bsCollapse.hide();
                }
                
                // Smooth scroll to target
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// ==================== Navbar Scroll Effects ====================
function initNavbarEffects() {
    const navbar = document.querySelector('.navbar');
    
    window.addEventListener('scroll', function() {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

// ==================== Scroll Animations ====================
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    // Observe all fade-in elements
    document.querySelectorAll('.fade-in').forEach(element => {
        observer.observe(element);
    });
}

// ==================== Active Nav Link Highlighting ====================
function initActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    
    function updateActiveLink() {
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
    
    window.addEventListener('scroll', updateActiveLink);
    updateActiveLink(); // Call once on load
}

// ==================== Scroll to Top Button ====================
function initScrollToTop() {
    const scrollTopBtn = document.getElementById('scrollTopBtn');
    
    // Show/hide button based on scroll position
    window.addEventListener('scroll', function() {
        if (window.pageYOffset > 300) {
            scrollTopBtn.classList.add('show');
        } else {
            scrollTopBtn.classList.remove('show');
        }
    });
    
    // Scroll to top on click
    scrollTopBtn.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// ==================== Resume Upload/Download Features ====================
function initResumeFeatures() {
    const resumeUpload = document.getElementById('resumeUpload');
    const downloadBtn = document.getElementById('downloadBtn');
    const uploadStatus = document.getElementById('uploadStatus');
    const downloadStatus = document.getElementById('downloadStatus');
    const resumePreview = document.querySelector('.resume-preview-content');
    
    let uploadedResume = null;
    let resumeFileName = '';
    
    // Handle file upload
    if (resumeUpload) {
        resumeUpload.addEventListener('change', function(e) {
            const file = e.target.files[0];
            
            if (!file) {
                return;
            }
            
            // Validate file type
            if (file.type !== 'application/pdf') {
                showUploadStatus('Please upload a PDF file only!', false);
                resumeUpload.value = '';
                return;
            }
            
            // Validate file size (max 5MB)
            const maxSize = 5 * 1024 * 1024; // 5MB in bytes
            if (file.size > maxSize) {
                showUploadStatus('File size must be less than 5MB!', false);
                resumeUpload.value = '';
                return;
            }
            
            // Store file for download
            uploadedResume = file;
            resumeFileName = file.name;
            
            // Show success message
            showUploadStatus(`✓ ${file.name} uploaded successfully!`, true);
            
            // Update preview
            updateResumePreview(file);
            
            // Enable download button
            downloadBtn.disabled = false;
        });
    }
    
    // Handle download
    if (downloadBtn) {
        downloadBtn.addEventListener('click', function() {
            if (uploadedResume) {
                // Download uploaded resume
                downloadFile(uploadedResume, resumeFileName);
                showDownloadStatus('✓ Resume downloaded successfully!', true);
            } else {
                // Download default resume (create a sample)
                downloadDefaultResume();
            }
        });
    }
    
    // Show upload status
    function showUploadStatus(message, isSuccess) {
        uploadStatus.innerHTML = `
            <div class="alert ${isSuccess ? 'alert-success' : 'alert-danger'} alert-dismissible fade show" role="alert">
                ${message}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        `;
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            uploadStatus.innerHTML = '';
        }, 5000);
    }
    
    // Show download status
    function showDownloadStatus(message, isSuccess) {
        downloadStatus.innerHTML = `
            <div class="alert ${isSuccess ? 'alert-success' : 'alert-danger'} alert-dismissible fade show" role="alert">
                ${message}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        `;
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            downloadStatus.innerHTML = '';
        }, 5000);
    }
    
    // Update resume preview
    function updateResumePreview(file) {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            resumePreview.innerHTML = `
                <div class="text-start">
                    <div class="d-flex align-items-center gap-3 mb-3">
                        <i class="fas fa-file-pdf" style="font-size: 3rem; color: #ef4444;"></i>
                        <div>
                            <h6 class="mb-1">${file.name}</h6>
                            <p class="mb-0 text-muted small">Size: ${formatFileSize(file.size)}</p>
                            <p class="mb-0 text-muted small">Type: PDF Document</p>
                        </div>
                    </div>
                    <div class="alert alert-info">
                        <i class="fas fa-info-circle me-2"></i>
                        <strong>Preview:</strong> PDF preview is available. Click the download button to save this resume.
                    </div>
                </div>
            `;
        };
        
        reader.readAsDataURL(file);
    }
    
    // Download file
    function downloadFile(file, fileName) {
        const url = URL.createObjectURL(file);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
    
    // Download default resume
    function downloadDefaultResume() {
        // Create default resume content
        const resumeContent = generateDefaultResume();
        const blob = new Blob([resumeContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'Ankita_Kumari_Resume.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        showDownloadStatus('✓ Default resume downloaded successfully!', true);
    }
    
    // Generate default resume
    function generateDefaultResume() {
        return `
ANKITA KUMARI
Full Stack Web Developer

Contact Information:
Email: ankita1707jalwanshi@gmail.com
Phone: +91-7007710470
GitHub: github.com/ankita1707jalwanshi
Location: Gurugram, Haryana, India

EDUCATION
─────────────────────────────────────────────────────────
B.Tech in Computer Science Engineering (2021-2025)
St Andrews Institute of Technology and Management, Gurugram, Haryana
CGPA: 8.3

Senior Secondary (XII) - 2020
M.P. Senior Secondary School, Gorakhpur, U.P
Percentage: 75%

Class (X) - 2018
M.P. Senior Secondary School, Gorakhpur, U.P
Percentage: 76%

SKILLS
─────────────────────────────────────────────────────────
Programming Languages: Python, JavaScript, SQL, PHP
Web Development: HTML5, CSS3, Bootstrap, React JS, Django
Database: MySQL, DBMS
Concepts: OOPs, Operating System, Computer Networks
Tools: Visual Studio Code, GitHub, Git, MS Office
Soft Skills: Communication, Teamwork, Leadership, Problem Solving

PROJECTS
─────────────────────────────────────────────────────────
1. AKmedical - Healthcare Management System
   Technologies: HTML, CSS, JavaScript, PHP, MySQL
   • Comprehensive healthcare platform with appointment booking
   • 24/7 ambulance service integration
   • Expert doctor consultation features
   • Interactive user interface for enhanced experience

2. Suraksha - Women Safety Platform
   Technologies: HTML, CSS, JavaScript, Python, Django, MySQL
   • Proactive safety platform with instant SOS alerts
   • Real-time location tracking with Google Maps
   • Emergency contact system with instant notifications
   • Built to empower women's safety

3. Weather Application
   Technologies: HTML, CSS, JavaScript, Weather API
   • Real-time weather updates for global locations
   • Accurate weather data including temperature and forecasts
   • User-friendly interface with responsive design

TRAINING & CERTIFICATIONS
─────────────────────────────────────────────────────────
Full Stack Web Development - DUCAT India, Noida (July 2024)
Comprehensive training in HTML, CSS, JavaScript, Python, Django, and SQL

Certifications:
• Introduction to Front-End Development (Cisco)
• Programming Fundamentals using Python
• Frontend Development Internship (IBM CSRBOX)

─────────────────────────────────────────────────────────
Generated from: ankita1707jalwanshi Portfolio Website
        `.trim();
    }
    
    // Format file size
    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    }
}

// ==================== Utility Functions ====================

// Add parallax effect to hero section
window.addEventListener('scroll', function() {
    const hero = document.getElementById('hero');
    if (hero) {
        const scrolled = window.pageYOffset;
        const heroHeight = hero.offsetHeight;
        
        if (scrolled < heroHeight) {
            hero.style.transform = `translateY(${scrolled * 0.5}px)`;
        }
    }
});

// Add typing effect to hero title (optional enhancement)
function typeWriter(element, text, speed = 100) {
    let i = 0;
    element.innerHTML = '';
    
    function type() {
        if (i < text.length) {
            element.innerHTML += text.charAt(i);
            i++;
            setTimeout(type, speed);
        }
    }
    
    type();
}

// Add cursor animation to hero section
function addCursorEffect() {
    const hero = document.getElementById('hero');
    
    if (!hero) return;
    
    hero.addEventListener('mousemove', function(e) {
        const x = e.clientX / window.innerWidth;
        const y = e.clientY / window.innerHeight;
        
        const moveX = (x - 0.5) * 20;
        const moveY = (y - 0.5) * 20;
        
        hero.style.backgroundPosition = `${50 + moveX}% ${50 + moveY}%`;
    });
}

// Initialize cursor effect
addCursorEffect();

// Preloader (optional)
window.addEventListener('load', function() {
    document.body.classList.add('loaded');
});

// Console message for developers
console.log('%c👋 Welcome to Ankita\'s Portfolio!', 'color: #6366f1; font-size: 20px; font-weight: bold;');
console.log('%cInterested in the code? Check out my GitHub!', 'color: #8b5cf6; font-size: 14px;');
console.log('%chttps://github.com/ankita1707jalwanshi', 'color: #10b981; font-size: 12px;');

// ==================== Performance Optimization ====================

// Lazy load images (if you add images later)
function lazyLoadImages() {
    const images = document.querySelectorAll('img[data-src]');
    
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
                observer.unobserve(img);
            }
        });
    });
    
    images.forEach(img => imageObserver.observe(img));
}

// Call lazy load if needed
lazyLoadImages();

// ==================== Error Handling ====================

// Global error handler
window.addEventListener('error', function(e) {
    console.error('An error occurred:', e.error);
    // You can add custom error handling here
});

// Handle offline/online status
window.addEventListener('offline', function() {
    console.warn('You are offline. Some features may not work.');
});

window.addEventListener('online', function() {
    console.log('You are back online!');
});

// ==================== Analytics (Optional) ====================

// Track section views
function trackSectionView(sectionId) {
    // You can integrate Google Analytics or other tracking here
    console.log(`Section viewed: ${sectionId}`);
}

// Track button clicks
document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function() {
        const btnText = this.textContent.trim();
        console.log(`Button clicked: ${btnText}`);
        // Add analytics tracking here
    });
});

// ==================== Accessibility Enhancements ====================

// Add keyboard navigation
document.addEventListener('keydown', function(e) {
    // ESC key to close mobile menu
    if (e.key === 'Escape') {
        const navbarCollapse = document.querySelector('.navbar-collapse');
        if (navbarCollapse && navbarCollapse.classList.contains('show')) {
            const bsCollapse = new bootstrap.Collapse(navbarCollapse, {
                toggle: false
            });
            bsCollapse.hide();
        }
    }
});

// Focus trap for modals (if you add modals later)
function trapFocus(element) {
    const focusableElements = element.querySelectorAll(
        'a[href], button, textarea, input, select, [tabindex]:not([tabindex="-1"])'
    );
    
    const firstFocusable = focusableElements[0];
    const lastFocusable = focusableElements[focusableElements.length - 1];
    
    element.addEventListener('keydown', function(e) {
        if (e.key === 'Tab') {
            if (e.shiftKey) {
                if (document.activeElement === firstFocusable) {
                    lastFocusable.focus();
                    e.preventDefault();
                }
            } else {
                if (document.activeElement === lastFocusable) {
                    firstFocusable.focus();
                    e.preventDefault();
                }
            }
        }
    });
}

// ==================== Easter Egg (Fun Feature) ====================
let konamiCode = [];
const konamiPattern = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

document.addEventListener('keydown', function(e) {
    konamiCode.push(e.key);
    konamiCode.splice(-konamiPattern.length - 1, konamiCode.length - konamiPattern.length);
    
    if (konamiCode.join('') === konamiPattern.join('')) {
        activateEasterEgg();
    }
});

function activateEasterEgg() {
    document.body.style.animation = 'rainbow 2s linear infinite';
    console.log('%c🎉 Easter Egg Activated! 🎉', 'color: #ff0000; font-size: 24px; font-weight: bold;');
    
    setTimeout(() => {
        document.body.style.animation = '';
    }, 5000);
}

// Add rainbow animation keyframes
const style = document.createElement('style');
style.textContent = `
    @keyframes rainbow {
        0% { filter: hue-rotate(0deg); }
        100% { filter: hue-rotate(360deg); }
    }
`;
document.head.appendChild(style);