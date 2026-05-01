document.addEventListener('DOMContentLoaded', () => {
    const startBtn = document.getElementById('start-btn');
    const startOverlay = document.getElementById('start-overlay');
    const hbdVideo = document.getElementById('hbd-video');
    const hbdMusic = document.getElementById('hbd-music');
    const stageVideo = document.getElementById('stage-video');
    const stageCake = document.getElementById('stage-cake');
    const stageMemories = document.getElementById('stage-memories');
    const stageFinal = document.getElementById('stage-final');
    const flame = document.getElementById('flame');
    const scene = document.getElementById('gallery-scene');
    const introScroll = document.getElementById('intro-scroll');
    const scrollProgress = document.querySelector('.scroll-progress');

    // 3D Distribution parameters
    const zSpacing = 1500;
    const photoCount = 27;

    // ========================
    // Birthday Decorations
    // ========================
    function initDecorations() {
        const balloonLayer = document.getElementById('balloon-layer');
        const balloonEmojis = ['🎈', '🎀', '🎊', '💖', '🎈', '🌸', '🎉', '💕'];

        // Launch a balloon on a random interval
        function launchBalloon() {
            const el = document.createElement('span');
            el.className = 'balloon-item';
            el.textContent = balloonEmojis[Math.floor(Math.random() * balloonEmojis.length)];
            const size = 1.8 + Math.random() * 1.4;        // 1.8–3.2rem
            const left = 5 + Math.random() * 90;           // 5%–95% from left
            const dur = 6 + Math.random() * 8;            // 6–14s
            const delay = Math.random() * 3;
            el.style.cssText = `left:${left}%;font-size:${size}rem;animation-duration:${dur}s;animation-delay:${delay}s`;
            balloonLayer.appendChild(el);
            // Remove after animation completes
            setTimeout(() => el.remove(), (dur + delay + 0.5) * 1000);
        }

        // Initial burst of balloons
        for (let i = 0; i < 12; i++) setTimeout(launchBalloon, i * 400);
        // Then keep launching periodically
        setInterval(launchBalloon, 1800);

        // Side confetti columns
        const sideEmojisLeft = ['🎈', '🌸', '💕', '✨', '🎊', '💖', '🎀'];
        const sideEmojisRight = ['🎉', '💖', '🌸', '🎈', '✨', '💕', '🎊'];

        function makeSide(side, emojis) {
            const div = document.createElement('div');
            div.className = `confetti-side ${side}`;
            emojis.forEach(e => {
                const s = document.createElement('span');
                s.textContent = e;
                div.appendChild(s);
            });
            document.body.appendChild(div);
        }
        makeSide('left', sideEmojisLeft);
        makeSide('right', sideEmojisRight);
    }

    initDecorations();

    // Video queue — plays in order, then goes to cake stage
    const videoQueue = [
        { src: 'assets/video/message-1.mp4', label: '🎥 Presiden Indonesia ke-8' },
        { src: 'assets/video/message-2.mp4', label: '🎥 Jungkok BTS' },
    ];
    let videoIndex = 0;

    const videoBadge = document.getElementById('video-badge');
    const videoBadgeText = document.getElementById('video-badge-text');

    function playNextVideo() {
        if (videoIndex >= videoQueue.length) {
            // All videos done → go to cake
            transitionToStage(stageCake);
            hbdMusic.play();
            initBlowDetection();
            return;
        }

        const current = videoQueue[videoIndex];
        hbdVideo.src = current.src;
        hbdVideo.load();

        // Show badge
        videoBadgeText.textContent = current.label;
        videoBadge.classList.remove('hidden');

        hbdVideo.play().catch(e => console.warn('Video play error:', e));
        videoIndex++;
    }

    hbdVideo.addEventListener('ended', playNextVideo);

    // Start Button Logic
    startBtn.addEventListener('click', () => {
        startOverlay.classList.add('hidden');
        setTimeout(() => {
            startOverlay.style.display = 'none';
            transitionToStage(stageVideo);
            playNextVideo();
        }, 800);
    });

    function transitionToStage(targetStage) {
        document.querySelectorAll('.stage').forEach(s => s.classList.add('hidden'));
        targetStage.classList.remove('hidden');
    }

    // Gimmick: tap screen to "say" each word, candle blows after both lit
    function initBlowDetection() {
        const wordJamjam = document.getElementById('word-jamjam');
        const wordGanteng = document.getElementById('word-ganteng');
        let clickCount = 0;

        stageCake.addEventListener('click', () => {
            clickCount++;

            if (clickCount === 1) {
                // First tap — "Jamjam" lights up
                wordJamjam.classList.add('active');
            } else if (clickCount === 2) {
                // Second tap — "Ganteng" lights up, then blow
                wordGanteng.classList.add('active');
                document.getElementById('instruction-text').innerText = 'Yeayyy!! 🎉';
                setTimeout(blowCandle, 700);
            }
        });
    }

    function blowCandle() {
        flame.classList.add('off');
        document.getElementById('instruction-text').innerText = 'Yeeeaaay! Happy Birthday Kalida! 🎂🎉';
        const prompt = document.getElementById('speech-prompt');
        if (prompt) prompt.style.display = 'none';
        setTimeout(() => {
            transitionToStage(stageMemories);
            init3DGallery();
        }, 2000);
    }

    // Stage 3: 3D Gallery
    function init3DGallery() {
        // Set body height to enable scrolling
        document.body.style.height = (photoCount * 120) + "vh";

        // Adjust spread for mobile
        const currentSpread = window.innerWidth < 600 ? 150 : 350;

        // Inject Photos
        for (let i = 1; i <= photoCount; i++) {
            const frame = document.createElement('div');
            frame.className = 'photo-frame';

            const zPos = -(i - 1) * zSpacing;
            const xPos = (Math.random() - 0.5) * currentSpread;
            const yPos = (Math.random() - 0.5) * currentSpread;
            const rotation = (Math.random() - 0.5) * 15;

            frame.style.transform = `translate3d(${xPos}px, ${yPos}px, ${zPos}px) translate(-50%, -50%) rotate(${rotation}deg)`;

            const img = document.createElement('img');
            // Try different extensions since we renamed them
            // In a real scenario we'd know the ext, but I'll use a safer approach
            // Since I renamed them to .jpg, .JPG, .png, .PNG... 
            // Wait, I should have standardized the extension too. 
            // Let's assume I know them or just find them.
            // Actually, I'll just use a list of actual filenames I got from list_dir.
            const filename = getPhotoFilename(i);
            img.src = `assets/img/${filename}`;
            img.loading = 'lazy';

            const caption = document.createElement('div');
            caption.className = 'photo-caption';
            caption.innerText = `Memories #${i}`;

            frame.appendChild(img);
            frame.appendChild(caption);
            scene.appendChild(frame);
        }

        window.addEventListener('scroll', handle3DScroll);
        window.addEventListener('mousemove', handleMouseMove);
    }

    // Helper to get actual filenames from the move operation
    function getPhotoFilename(index) {
        const files = [
            'memories-1.JPG', 'memories-2.JPG', 'memories-3.JPG', 'memories-4.JPG', 'memories-5.JPG',
            'memories-6.jpg', 'memories-7.png', 'memories-8.PNG', 'memories-9.PNG', 'memories-10.PNG',
            'memories-11.jpg', 'memories-12.JPG', 'memories-13.jpg', 'memories-14.png', 'memories-15.png',
            'memories-16.png', 'memories-17.png', 'memories-18.png', 'memories-19.png', 'memories-20.png',
            'memories-21.png', 'memories-22.png', 'memories-23.png', 'memories-24.png', 'memories-25.png',
            'memories-26.png', 'memories-27.jpg'
        ];
        return files[index - 1];
    }

    let currentZ = 0;
    let mouseX = 0;
    let mouseY = 0;

    function handle3DScroll() {
        const scrolled = window.scrollY;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrolled / maxScroll;

        const totalDistance = (photoCount - 1) * zSpacing;
        currentZ = progress * (totalDistance + zSpacing);

        updateSceneTransform();
        scrollProgress.style.width = `${progress * 100}%`;

        if (scrolled > 100) introScroll.style.opacity = '0';
        else introScroll.style.opacity = '1';

        // Check if we reached the end
        if (progress > 0.995) {
            transitionToStage(stageFinal);
            // Allow stage-final to handle its own scrolling
            document.body.style.height = '100vh';
            document.body.style.overflow = 'hidden';
            window.removeEventListener('scroll', handle3DScroll);
        }

        // Fade photos based on distance
        const frames = document.querySelectorAll('.photo-frame');
        frames.forEach((frame, i) => {
            const frameZ = -i * zSpacing;
            const distance = currentZ + frameZ;

            if (distance > 300) {
                frame.style.opacity = '0';
                frame.style.pointerEvents = 'none';
            } else {
                let opacity = 1 - (Math.abs(distance) / 2500);
                if (distance > 0) opacity = 1 - (distance / 300);
                frame.style.opacity = Math.max(0, opacity);
                frame.style.pointerEvents = 'auto';
            }
        });
    }

    function handleMouseMove(e) {
        mouseX = (e.clientX - window.innerWidth / 2) / 40;
        mouseY = (e.clientY - window.innerHeight / 2) / 40;
        updateSceneTransform();
    }

    function updateSceneTransform() {
        scene.style.transform = `translateZ(${currentZ}px) rotateY(${mouseX}deg) rotateX(${-mouseY}deg)`;
    }
});
