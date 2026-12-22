document.addEventListener('DOMContentLoaded', () => {
    // --- Floating Animation Generation (Hearts & Petals) ---
    const container = document.getElementById('animationContainer');
    const symbols = ['<i class="fa-solid fa-heart"></i>', '<i class="fa-solid fa-seedling"></i>', '🌸', '💖', '✨'];
    const maxItems = 25;

    function createFloatingItem() {
        if (container.children.length >= maxItems) return;
        
        const item = document.createElement('div');
        item.classList.add('floating-item');
        
        // Random properties
        const symbol = symbols[Math.floor(Math.random() * symbols.length)];
        item.innerHTML = symbol;
        
        const startLeft = Math.random() * 100;
        const duration = Math.random() * 6 + 6; // 6s to 12s
        const size = Math.random() * 1.2 + 0.8; // 0.8rem to 2rem
        
        item.style.left = `${startLeft}%`;
        item.style.fontSize = `${size}rem`;
        item.style.animationDuration = `${duration}s`;
        
        // Random color variation for rose gold feel
        if(symbol.includes('fa-')) {
            item.style.color = Math.random() > 0.5 ? '#d81b60' : '#b76e79';
        }

        container.appendChild(item);

        // Remove after animation ends
        setTimeout(() => {
            item.remove();
        }, duration * 1000);
    }

    // Interval to generate items
    setInterval(createFloatingItem, 600);

    // --- YouTube Music Player Logic (No Autoplay) ---
    let player;
    window.onYouTubeIframeAPIReady = function() {
        player = new YT.Player('youtubePlayerContainer', {
            height: '0',
            width: '0',
            videoId: '2EHy7rafNgY',
            playerVars: {
                'autoplay': 0,
                'controls': 0,
                'loop': 1,
                'playlist': '2EHy7rafNgY'
            }
        });
    };

    const playMusicBtn = document.getElementById('playMusicBtn');
    const pauseMusicBtn = document.getElementById('pauseMusicBtn');

    playMusicBtn.addEventListener('click', () => {
        if (player && typeof player.playVideo === 'function') {
            player.playVideo();
            playMusicBtn.style.display = 'none';
            pauseMusicBtn.style.display = 'flex';
        }
    });

    pauseMusicBtn.addEventListener('click', () => {
        if (player && typeof player.pauseVideo === 'function') {
            player.pauseVideo();
            pauseMusicBtn.style.display = 'none';
            playMusicBtn.style.display = 'flex';
        }
    });

    // --- Surprise Button Logic ---
    const surpriseBtn = document.getElementById('surpriseBtn');
    const hiddenMessage = document.getElementById('hiddenMessage');

    surpriseBtn.addEventListener('click', () => {
        hiddenMessage.classList.toggle('show');
        if (hiddenMessage.classList.contains('show')) {
            surpriseBtn.innerHTML = '<i class="fa-solid fa-gift"></i> Sembunyikan Kejutan';
            // Trigger extra burst of floating hearts
            for(let i = 0; i < 8; i++) {
                setTimeout(createFloatingItem, i * 150);
            }
        } else {
            surpriseBtn.innerHTML = '<i class="fa-solid fa-gift"></i> Buka Kejutan';
        }
    });
});
