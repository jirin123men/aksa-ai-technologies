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

    // --- Music Control Logic (No Autoplay) ---
    const music = document.getElementById('bgMusic');
    const musicControl = document.getElementById('musicControl');
    const musicText = document.getElementById('musicText');
    let isPlaying = false;

    musicControl.addEventListener('click', () => {
        if (!isPlaying) {
            music.play().then(() => {
                isPlaying = true;
                musicControl.classList.add('playing');
                musicText.textContent = 'Jeda Musik';
                musicControl.querySelector('i').className = 'fa-solid fa-pause';
            }).catch(e => {
                console.log('Audio playback prevented:', e);
            });
        } else {
            music.pause();
            isPlaying = false;
            musicControl.classList.remove('playing');
            musicText.textContent = 'Putar Musik';
            musicControl.querySelector('i').className = 'fa-solid fa-music';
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
