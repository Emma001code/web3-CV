import * as THREE from 'three';

// Debug: Check if THREE is loaded
console.log('THREE.js loaded:', THREE);

// Scene setup
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, 400 / 400, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ 
    canvas: document.getElementById('globe-canvas'),
    antialias: true,
    alpha: true
});

// Debug: Check if canvas exists
const canvas = document.getElementById('globe-canvas');
if (!canvas) {
    console.error('Canvas not found!');
} else {
    console.log('Canvas found:', canvas);
}

renderer.setSize(400, 400);
renderer.setClearColor(0x000000, 0);

// Lighting for black and white theme
const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(5, 5, 5);
scene.add(directionalLight);

const pointLight = new THREE.PointLight(0xffffff, 0.6, 100);
pointLight.position.set(-5, -5, 5);
scene.add(pointLight);

// Create larger sphere geometry (no profile picture)
const geometry = new THREE.SphereGeometry(3.5, 64, 64);

// Create wireframe material for the globe with cloudy black color
const material = new THREE.MeshBasicMaterial({ 
    color: 0x333333,
    wireframe: true,
    transparent: true,
    opacity: 0.8
});

const sphere = new THREE.Mesh(geometry, material);
scene.add(sphere);

// Add inner glow sphere with cloudy black
const innerGeometry = new THREE.SphereGeometry(3.2, 32, 32);
const innerMaterial = new THREE.MeshBasicMaterial({
    color: 0x222222,
    transparent: true,
    opacity: 0.3,
    side: THREE.BackSide
});
const innerSphere = new THREE.Mesh(innerGeometry, innerMaterial);
scene.add(innerSphere);

// Add outer ring with darker color
const ringGeometry = new THREE.RingGeometry(4.5, 5, 32);
const ringMaterial = new THREE.MeshBasicMaterial({
    color: 0x444444,
    transparent: true,
    opacity: 0.4,
    side: THREE.DoubleSide
});
const ring = new THREE.Mesh(ringGeometry, ringMaterial);
ring.rotation.x = Math.PI / 2;
scene.add(ring);

// Create orbiting text elements
const cryptoTexts = ['Moderator', 'Ambassador', 'Yapper', 'Crypto', 'Defi', 'NFT'];
const orbitingTexts = [];

cryptoTexts.forEach((text, index) => {
    // Create text using HTML canvas with proper transparency
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.width = 512;
    canvas.height = 128;
    
    // Ensure canvas has transparent background
    context.globalCompositeOperation = 'source-over';
    context.clearRect(0, 0, canvas.width, canvas.height);
    
    // Set up text rendering with no background
    context.fillStyle = '#ffffff';
    context.font = 'bold 72px Arial';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    
    // Draw only the text, no background
    context.fillText(text, canvas.width / 2, canvas.height / 2);
    
    // Create texture with proper alpha handling
    const texture = new THREE.CanvasTexture(canvas);
    texture.premultiplyAlpha = false;
    
    const spriteMaterial = new THREE.SpriteMaterial({ 
        map: texture,
        transparent: true,
        alphaTest: 0.01,
        opacity: 1.0
    });
    
            const sprite = new THREE.Sprite(spriteMaterial);
            sprite.scale.set(3.5, 0.8, 1); // Much larger text sprites
    
            // Position text in a circle around the sphere (further out)
            const angle = (index / cryptoTexts.length) * Math.PI * 2;
            const radius = 7.5; // Increased radius to keep text clearly outside globe
            sprite.position.set(
                Math.cos(angle) * radius,
                Math.sin(angle) * radius * 0.3,
                Math.sin(angle) * radius * 0.2
            );
    
    scene.add(sprite);
    orbitingTexts.push({ mesh: sprite, angle: angle, radius: radius });
});

// Create particle system
const particleCount = 100;
const particles = new THREE.BufferGeometry();
const particlePositions = new Float32Array(particleCount * 3);
const particleColors = new Float32Array(particleCount * 3);

for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    
    // Random positions around the sphere
    const radius = 4 + Math.random() * 2;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI;
    
    particlePositions[i3] = radius * Math.sin(phi) * Math.cos(theta);
    particlePositions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    particlePositions[i3 + 2] = radius * Math.cos(phi);
    
    // White particles for black and white theme
    particleColors[i3] = 1; // R
    particleColors[i3 + 1] = 1; // G
    particleColors[i3 + 2] = 1; // B
}

particles.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
particles.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

const particleMaterial = new THREE.PointsMaterial({
    size: 0.02,
    vertexColors: true,
    transparent: true,
    opacity: 0.6
});

const particleSystem = new THREE.Points(particles, particleMaterial);
scene.add(particleSystem);

// Set camera position for larger globe
camera.position.z = 8;

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    
            // Rotate sphere and related elements (slower)
            sphere.rotation.y += 0.005;
            sphere.rotation.x += 0.002;
            innerSphere.rotation.y += 0.005;
            innerSphere.rotation.x += 0.002;
            ring.rotation.z += 0.002;
    
            // Rotate orbiting texts (slower speed)
            orbitingTexts.forEach((textObj, index) => {
                textObj.angle += 0.005; // Much slower rotation
                textObj.mesh.position.x = Math.cos(textObj.angle) * textObj.radius;
                textObj.mesh.position.y = Math.sin(textObj.angle) * textObj.radius * 0.3;
                textObj.mesh.position.z = Math.sin(textObj.angle) * textObj.radius * 0.2;
                // Keep text facing camera
                textObj.mesh.lookAt(camera.position);
            });
    
    // Rotate particle system
    particleSystem.rotation.y += 0.005;
    particleSystem.rotation.x += 0.002;
    
    // Animate particles
    const positions = particleSystem.geometry.attributes.position.array;
    for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        positions[i3 + 1] += Math.sin(Date.now() * 0.001 + i) * 0.001;
    }
    particleSystem.geometry.attributes.position.needsUpdate = true;
    
    renderer.render(scene, camera);
}

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(400, 400);
});

// Start animation
animate();

// Smooth scrolling for navigation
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

// Update active navigation link on scroll
window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    
    let current = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (window.pageYOffset >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
});

// Add hover effects to globe
const globeCanvas = document.getElementById('globe-canvas');
globeCanvas.addEventListener('mouseenter', () => {
    // Speed up rotation
    sphere.rotation.y += 0.05;
});

globeCanvas.addEventListener('mouseleave', () => {
    // Return to normal speed
    sphere.rotation.y += 0.01;
});

// Add click interaction
globeCanvas.addEventListener('click', () => {
    // Change text opacity for effect
    orbitingTexts.forEach(textObj => {
        textObj.mesh.material.opacity = Math.random() * 0.5 + 0.5;
    });
});

// Add keyboard controls
document.addEventListener('keydown', (event) => {
    switch(event.key) {
        case 'ArrowUp':
            camera.position.z -= 0.5;
            break;
        case 'ArrowDown':
            camera.position.z += 0.5;
            break;
        case 'ArrowLeft':
            camera.position.x -= 0.5;
            break;
        case 'ArrowRight':
            camera.position.x += 0.5;
            break;
    }
});

// Add touch controls for mobile
let isDragging = false;
let previousMousePosition = { x: 0, y: 0 };

globeCanvas.addEventListener('mousedown', (event) => {
    isDragging = true;
    previousMousePosition = { x: event.clientX, y: event.clientY };
});

globeCanvas.addEventListener('mousemove', (event) => {
    if (isDragging) {
        const deltaMove = {
            x: event.clientX - previousMousePosition.x,
            y: event.clientY - previousMousePosition.y
        };
        
        sphere.rotation.y += deltaMove.x * 0.01;
        sphere.rotation.x += deltaMove.y * 0.01;
        
        previousMousePosition = { x: event.clientX, y: event.clientY };
    }
});

globeCanvas.addEventListener('mouseup', () => {
    isDragging = false;
});

// Add mobile touch support
globeCanvas.addEventListener('touchstart', (event) => {
    event.preventDefault();
    isDragging = true;
    previousMousePosition = { x: event.touches[0].clientX, y: event.touches[0].clientY };
});

globeCanvas.addEventListener('touchmove', (event) => {
    event.preventDefault();
    if (isDragging) {
        const deltaMove = {
            x: event.touches[0].clientX - previousMousePosition.x,
            y: event.touches[0].clientY - previousMousePosition.y
        };
        
        sphere.rotation.y += deltaMove.x * 0.01;
        sphere.rotation.x += deltaMove.y * 0.01;
        
        previousMousePosition = { x: event.touches[0].clientX, y: event.touches[0].clientY };
    }
});

globeCanvas.addEventListener('touchend', (event) => {
    event.preventDefault();
    isDragging = false;
});

// Performance optimization
let frameCount = 0;
function optimizePerformance() {
    frameCount++;
    if (frameCount % 60 === 0) {
        // Reduce quality on slower devices
        if (performance.now() > 16.67) {
            particleSystem.material.size = 0.015;
        }
    }
}

// Add performance monitoring
setInterval(optimizePerformance, 1000);

// Glitch effect for hero title
function createGlitchEffect() {
    const titleLines = document.querySelectorAll('.title-line');
    
    titleLines.forEach(line => {
        const text = line.textContent;
        const letters = text.split('');
        
        // Wrap each letter in a span for individual control
        line.innerHTML = letters.map(letter => 
            `<span class="glitch-letter">${letter}</span>`
        ).join('');
        
        // Add random flicker to letters
        const lettersElements = line.querySelectorAll('.glitch-letter');
        lettersElements.forEach((letterEl, index) => {
            if (Math.random() < 0.3) { // 30% chance to have flicker
                letterEl.classList.add('glitch-flicker');
                // Randomize animation delay
                letterEl.style.animationDelay = `${Math.random() * 0.5}s`;
            }
        });
    });
}

// Initialize glitch effect when page loads
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(createGlitchEffect, 1000); // Delay to let title animate in first
});

// Scroll-triggered card animations
function initScrollAnimations() {
    const cards = document.querySelectorAll('.card');
    
    const observerOptions = {
        threshold: 0.3,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('slide-in');
                }, index * 200); // Stagger the animations
            }
        });
    }, observerOptions);
    
    cards.forEach(card => {
        observer.observe(card);
    });
}

// Initialize scroll animations when DOM is loaded
document.addEventListener('DOMContentLoaded', initScrollAnimations);

// Project cards glitch reveal animation
function initProjectCardAnimations() {
    const projectCards = document.querySelectorAll('.project-card');
    
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                // Stagger the glitch animations with delays
                setTimeout(() => {
                    entry.target.classList.add('glitch-reveal');
                }, index * 200); // 200ms delay between each card for more dramatic effect
            }
        });
    }, observerOptions);
    
    projectCards.forEach(card => {
        observer.observe(card);
    });
}

// Initialize project card animations when DOM is loaded
document.addEventListener('DOMContentLoaded', initProjectCardAnimations);

// Skills section slide and bubble animations
function initSkillsAnimations() {
    const skillCategories = document.querySelectorAll('.skill-category');
    
    const observerOptions = {
        threshold: 0.3,
        rootMargin: '0px 0px -100px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                // Stagger the slide-in animations
                setTimeout(() => {
                    entry.target.classList.add('slide-in');
                }, index * 300); // 300ms delay between each card
            }
        });
    }, observerOptions);
    
    skillCategories.forEach(category => {
        observer.observe(category);
    });
}

// Initialize skills animations when DOM is loaded
document.addEventListener('DOMContentLoaded', initSkillsAnimations);

console.log('🚀 Web3 Portfolio loaded successfully!');
console.log('🌍 3D Globe with orbiting text initialized');
console.log('⚡ Particle system active');
console.log('🎮 Interactive controls enabled');
console.log('⚡ Glitch effect initialized');
