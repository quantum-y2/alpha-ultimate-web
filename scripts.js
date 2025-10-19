/*
 * scripts.js
 * Alpha Ultimate Ltd. - Core Functionality, 3D Visualizer, and Form Handling
 * FINAL VERSION with Admin API Integration.
 */

document.addEventListener("DOMContentLoaded", () => {

    const isThreeJsAvailable = typeof THREE !== 'undefined';
    const API_BASE_URL = 'http://127.0.0.1:3000';

    // ===== 1. Three.js 3D Background (AI Globe) =====
    const container = document.getElementById('canvas-container');
    if (container && isThreeJsAvailable) {
        let scene, camera, renderer, globe, particles;

        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.z = 5;

        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); 
        container.appendChild(renderer.domElement);
        renderer.setClearColor(0x000000, 0); 

        const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
        scene.add(ambientLight);
        const pointLight = new THREE.PointLight(0x00f0ff, 1.8, 100); 
        pointLight.position.set(5, 5, 5);
        scene.add(pointLight);

        const geometry = new THREE.IcosahedronGeometry(1.5, 3);
        const material = new THREE.MeshPhongMaterial({
            color: 0x00f0ff,
            emissive: 0x003f4f,
            wireframe: true,
            transparent: true,
            opacity: 0.7
        });
        globe = new THREE.Mesh(geometry, material);
        scene.add(globe);

        const particlesGeometry = new THREE.BufferGeometry();
        const particlesCount = 5000;
        const posArray = new Float32Array(particlesCount * 3);
        const randomRange = 25; 
        for (let i = 0; i < particlesCount * 3; i++) {
            posArray[i] = (Math.random() - 0.5) * randomRange;
        }
        particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
        const particlesMaterial = new THREE.PointsMaterial({
            size: 0.05,
            color: 0xffffff,
            transparent: true,
            opacity: 0.8
        });
        particles = new THREE.Points(particlesGeometry, particlesMaterial);
        scene.add(particles);

        const clock = new THREE.Clock();
        const animate = () => {
            requestAnimationFrame(animate);
            const elapsedTime = clock.getElapsedTime();
            
            // Increased rotation speed
            globe.rotation.y = elapsedTime * 0.1;
            globe.rotation.x = Math.sin(elapsedTime * 0.1) * 0.1;
            particles.rotation.y = elapsedTime * 0.02;

            renderer.render(scene, camera);
        };
        animate();

        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    // ===== 2. Automatic Image Slider (Enhanced Logic) =====
    const sliders = document.querySelectorAll('.image-slider');
    const TRANSITION_DURATION = 3500;
    const GLITCH_DURATION = 300;
    const syncableCards = document.querySelectorAll('[data-sync-id]'); 

    function syncCard(syncId) {
        if (!syncId) return;
        syncableCards.forEach(card => card.classList.remove('active'));
        const activeCard = document.querySelector(`[data-sync-id="${syncId}"]`);
        if (activeCard) {
            activeCard.classList.add('active');
        }
    }

    sliders.forEach(slider => {
        const images = slider.querySelectorAll('img');
        if (images.length === 0) return;

        let currentImageIndex = 0;
        images[currentImageIndex].classList.add('active');
        syncCard(images[currentImageIndex].dataset.syncId);


        const changeImage = () => {
            slider.classList.add('glitch-active');
            images[currentImageIndex].classList.remove('active');
            currentImageIndex = (currentImageIndex + 1) % images.length;
            images[currentImageIndex].classList.add('active');
            syncCard(images[currentImageIndex].dataset.syncId);
            
            setTimeout(() => {
                slider.classList.remove('glitch-active');
            }, GLITCH_DURATION);
        };

        setInterval(changeImage, TRANSITION_DURATION);
    });
    
    // ===== 3. Active Navigation Link Logic (CSS-based) =====
    // No code needed here, as the active state is handled entirely by CSS body#ID selectors.


    // ===== 4. Admin Panel Secret Trigger and Contact Form Submission =====
    const contactForm = document.getElementById('contact-form');

    if (contactForm) {
        contactForm.insertAdjacentHTML('beforeend', '<div id="form-loading" style="text-align:center; color:var(--primary-color); margin-top:15px; display:none;">Sending message...</div>');
        const loadingIndicator = document.getElementById('form-loading');

        contactForm.addEventListener('submit', function(event) {
            event.preventDefault(); 
            
            const messageField = document.getElementById('form-message');
            const message = messageField ? messageField.value.trim() : '';
            const submitButton = contactForm.querySelector('.cta-button');
            const originalButtonText = submitButton.innerText;

            // --- Admin Secret Check ---
            if (message.toLowerCase() === 'alpha admin 2025' || message.toLowerCase() === 'admin') {
                window.location.href = 'admin.html';
                return;
            }

            // --- Normal Form Submission (Placeholder) ---
            loadingIndicator.style.display = 'block';
            submitButton.innerText = 'Sending...';
            submitButton.disabled = true;

            setTimeout(() => {
                alert('Success! Your inquiry has been logged. We will contact you soon.');
                contactForm.reset();
                loadingIndicator.style.display = 'none';
                submitButton.innerText = originalButtonText;
                submitButton.disabled = false;
            }, 1500);
        });
    }

    // ===== 5. Admin Login Page Logic (The API Connector) =====
    const adminLoginForm = document.getElementById('admin-login-form');

    if (adminLoginForm) {
        adminLoginForm.insertAdjacentHTML('afterend', '<p id="login-status" style="text-align:center; margin-top:15px; font-size: 14px;"></p>');
        const loginStatus = document.getElementById('login-status');
        const submitButton = adminLoginForm.querySelector('.cta-button');
        const originalButtonText = submitButton.innerText;

        adminLoginForm.addEventListener('submit', async function(event) {
            event.preventDefault();

            loginStatus.innerText = '';
            
            const username = document.getElementById('admin-username').value.trim();
            const password = document.getElementById('admin-password').value.trim();

            if (!username || !password) {
                loginStatus.innerText = 'Please enter both username and password.';
                loginStatus.style.color = 'yellow';
                return;
            }
            
            submitButton.innerText = 'Authenticating...';
            submitButton.disabled = true;

            const API_ENDPOINT = `${API_BASE_URL}/api/login`; 

            try {
                const response = await fetch(API_ENDPOINT, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, password })
                });

                const data = await response.json();

                if (response.ok && data.success) {
                    localStorage.setItem('adminToken', data.token);
                    loginStatus.innerText = 'Login successful! Redirecting...';
                    loginStatus.style.color = 'var(--primary-color)';
                    
                    window.location.href = 'admin_panel.html'; 

                } else {
                    loginStatus.innerText = data.message || 'Authentication failed. Check your username and password.';
                    loginStatus.style.color = 'red';
                }
            } catch (error) {
                console.error("Network or Fetch Error:", error);
                loginStatus.innerText = 'Could not connect to the backend server. Is "node server.js" running?';
                loginStatus.style.color = 'red';
            } finally {
                submitButton.innerText = originalButtonText;
                submitButton.disabled = false;
            }
        });
    }
});