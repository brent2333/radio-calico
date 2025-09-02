class RadioPlayer {
    constructor() {
        this.audio = document.getElementById('audioPlayer');
        this.playButton = document.getElementById('playButton');
        this.status = document.getElementById('status');
        this.volumeSlider = document.getElementById('volumeSlider');
        this.errorMessage = document.getElementById('errorMessage');
        
        this.currentTitle = document.getElementById('currentTitle');
        this.currentArtist = document.getElementById('currentArtist');
        this.currentAlbum = document.getElementById('currentAlbum');
        this.currentInfo = document.getElementById('currentInfo');
        this.recentTracksList = document.getElementById('recentTracksList');
        this.albumArt = document.getElementById('albumArt');
        this.albumArtPlaceholder = document.getElementById('albumArtPlaceholder');
        
        this.thumbsUpBtn = document.getElementById('thumbsUpBtn');
        this.thumbsDownBtn = document.getElementById('thumbsDownBtn');
        this.thumbsUpCount = document.getElementById('thumbsUpCount');
        this.thumbsDownCount = document.getElementById('thumbsDownCount');
        
        this.hls = null;
        this.isPlaying = false;
        this.metadataInterval = null;
        this.currentSongId = null;
        this.userFingerprint = null;
        
        this.streamUrl = 'https://d3d4yli4hf5bmh.cloudfront.net/hls/live.m3u8';
        this.metadataUrl = 'https://d3d4yli4hf5bmh.cloudfront.net/metadatav2.json';
        this.albumArtUrl = 'https://d3d4yli4hf5bmh.cloudfront.net/cover.jpg';
        
        this.initialize();
    }

    async initialize() {
        try {
            this.userFingerprint = await this.generateUserFingerprint();
            this.initializePlayer();
            this.setupEventListeners();
            this.startMetadataUpdates();
        } catch (error) {
            console.error('Failed to initialize player:', error);
            this.userFingerprint = 'fallback_' + Date.now();
            this.initializePlayer();
            this.setupEventListeners();
            this.startMetadataUpdates();
        }
    }

    initializePlayer() {
        if (Hls.isSupported()) {
            this.hls = new Hls({
                enableWorker: true,
                lowLatencyMode: false,
                backBufferLength: 90
            });
            
            this.hls.loadSource(this.streamUrl);
            this.hls.attachMedia(this.audio);
            
            this.hls.on(Hls.Events.MANIFEST_PARSED, () => {
                console.log('HLS manifest parsed successfully');
            });
            
            this.hls.on(Hls.Events.ERROR, (_, data) => {
                console.error('HLS error:', data);
                this.showError('Stream error: ' + (data.details || 'Unknown error'));
            });
            
        } else if (this.audio.canPlayType('application/vnd.apple.mpegurl')) {
            this.audio.src = this.streamUrl;
        } else {
            this.showError('HLS is not supported in this browser');
        }
    }

    setupEventListeners() {
        this.playButton.addEventListener('click', () => this.togglePlayback());
        
        this.volumeSlider.addEventListener('input', (e) => {
            this.audio.volume = e.target.value;
        });

        this.thumbsUpBtn.addEventListener('click', () => this.rateSong(1));
        this.thumbsDownBtn.addEventListener('click', () => this.rateSong(-1));
        
        this.audio.addEventListener('loadstart', () => {
            this.updateStatus('Loading...', 'loading');
        });
        
        this.audio.addEventListener('canplay', () => {
            this.updateStatus('Ready to play', 'stopped');
        });
        
        this.audio.addEventListener('playing', () => {
            this.updateStatus('Now Playing', 'playing');
            this.playButton.textContent = '⏸';
            this.isPlaying = true;
        });
        
        this.audio.addEventListener('pause', () => {
            this.updateStatus('Paused', 'stopped');
            this.playButton.textContent = '▶';
            this.isPlaying = false;
        });
        
        this.audio.addEventListener('waiting', () => {
            this.updateStatus('Buffering...', 'loading');
        });
        
        this.audio.addEventListener('error', (e) => {
            console.error('Audio error:', e);
            this.showError('Audio playback error');
            this.updateStatus('Error', 'stopped');
        });

        this.audio.volume = this.volumeSlider.value;
    }

    async togglePlayback() {
        try {
            if (this.isPlaying) {
                this.audio.pause();
            } else {
                await this.audio.play();
            }
        } catch (error) {
            console.error('Playback error:', error);
            this.showError('Failed to start playback: ' + error.message);
        }
    }

    updateStatus(message, type) {
        this.status.textContent = message;
        this.status.className = `status ${type}`;
    }

    showError(message) {
        this.errorMessage.textContent = message;
        this.errorMessage.style.display = 'block';
        setTimeout(() => {
            this.errorMessage.style.display = 'none';
        }, 5000);
    }

    async fetchMetadata() {
        try {
            const response = await fetch(this.metadataUrl);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            const metadata = await response.json();
            this.updateNowPlaying(metadata);
            this.updateRecentlyPlayed(metadata);
        } catch (error) {
            console.error('Failed to fetch metadata:', error);
            this.showMetadataError();
        }
    }

    updateNowPlaying(metadata) {
        this.currentArtist.textContent = metadata.artist || 'Unknown Artist';
        this.currentArtist.className = 'artist-name';
        
        const titleText = metadata.title || 'Unknown Track';
        const yearText = metadata.date ? ` (${metadata.date})` : '';
        this.currentTitle.textContent = titleText + yearText;
        this.currentTitle.className = 'song-title';
        
        this.currentAlbum.textContent = metadata.album || '';
        
        const infoText = [];
        if (metadata.bit_depth && metadata.sample_rate) {
            infoText.push(`Source quality: ${metadata.bit_depth}-bit ${metadata.sample_rate.toLocaleString()}Hz`);
        }
        
        this.currentInfo.textContent = infoText.join(' • ');
        
        const newSongId = this.generateSongId(metadata);
        if (this.currentSongId !== newSongId) {
            this.currentSongId = newSongId;
            this.loadRatings();
        }
        
        this.updateAlbumArt();
    }

    updateRecentlyPlayed(metadata) {
        const recentTracks = [];
        for (let i = 1; i <= 5; i++) {
            const artist = metadata[`prev_artist_${i}`];
            const title = metadata[`prev_title_${i}`];
            if (artist && title) {
                recentTracks.push({ artist, title, number: i });
            }
        }

        if (recentTracks.length > 0) {
            this.recentTracksList.innerHTML = recentTracks.map(track => `
                <div class="prev-track-item">
                    <div><span class="prev-track-name">${this.escapeHtml(track.artist)}:</span> <span class="prev-track-artist">${this.escapeHtml(track.title)}</span></div>
                </div>
            `).join('');
        } else {
            this.recentTracksList.innerHTML = '<div class="metadata-loading">No recent tracks available</div>';
        }
    }

    updateAlbumArt() {
        const timestamp = Date.now();
        const artUrl = `${this.albumArtUrl}?t=${timestamp}`;
        
        const tempImg = new Image();
        tempImg.onload = () => {
            this.albumArt.src = artUrl;
            this.albumArt.style.display = 'block';
            this.albumArtPlaceholder.style.display = 'none';
        };
        
        tempImg.onerror = () => {
            this.albumArt.style.display = 'none';
            this.albumArtPlaceholder.style.display = 'flex';
        };
        
        tempImg.src = artUrl;
    }

    showMetadataError() {
        this.currentTitle.textContent = 'Unable to load track info';
        this.currentTitle.className = 'song-title metadata-loading';
        this.currentArtist.textContent = 'Unknown Artist';
        this.currentArtist.className = 'artist-name metadata-loading';
        this.currentAlbum.textContent = '';
        this.currentInfo.textContent = '';
        this.recentTracksList.innerHTML = '<div class="metadata-loading">Unable to load recent tracks</div>';
        
        this.albumArt.style.display = 'none';
        this.albumArtPlaceholder.style.display = 'flex';
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    startMetadataUpdates() {
        this.fetchMetadata();
        this.metadataInterval = setInterval(() => {
            this.fetchMetadata();
        }, 10000);
    }

    stopMetadataUpdates() {
        if (this.metadataInterval) {
            clearInterval(this.metadataInterval);
            this.metadataInterval = null;
        }
    }

    async generateUserFingerprint() {
        let fingerprint = localStorage.getItem('userFingerprint');
        if (!fingerprint) {
            const components = [];
            
            // Screen resolution and color depth
            components.push(screen.width + 'x' + screen.height);
            components.push(screen.colorDepth);
            
            // Timezone
            components.push(Intl.DateTimeFormat().resolvedOptions().timeZone);
            
            // Language preferences
            components.push(navigator.language);
            components.push(navigator.languages ? navigator.languages.join(',') : '');
            
            // Platform and user agent (stable parts)
            components.push(navigator.userAgentData?.platform || navigator.platform);
            components.push(navigator.hardwareConcurrency || '');
            
            // IP address
            try {
                const ipResponse = await fetch('https://api.ipify.org?format=json');
                const ipData = await ipResponse.json();
                components.push(ipData.ip);
                console.log('Fetched IP address for fingerprint:', ipData.ip);
            } catch (e) {
                console.warn('Failed to fetch IP address:', e);
                components.push('ip-unavailable');
            }
            
            // Canvas fingerprinting (basic)
            try {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                ctx.textBaseline = 'top';
                ctx.font = '14px Arial';
                ctx.fillText('Browser fingerprint test 🎵', 2, 2);
                components.push(canvas.toDataURL().slice(-50)); // Last 50 chars for brevity
            } catch (e) {
                components.push('canvas-error');
            }
            
            // WebGL renderer info
            try {
                const gl = document.createElement('canvas').getContext('webgl');
                if (gl) {
                    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
                    if (debugInfo) {
                        components.push(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL));
                    }
                }
            } catch (e) {
                components.push('webgl-error');
            }
            
            // Create hash from all components
            const combinedString = components.join('|');
            fingerprint = this.simpleHash(combinedString);
            
            localStorage.setItem('userFingerprint', fingerprint);
            console.log('Generated browser fingerprint with IP:', fingerprint);
        }
        return fingerprint;
    }

    simpleHash(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32-bit integer
        }
        return 'fp_' + Math.abs(hash).toString(36);
    }

    generateSongId(metadata) {
        const artist = (metadata.artist || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        const title = (metadata.title || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        const songId = `${artist}-${title}`;
        console.log('Generated song ID:', songId, 'from metadata:', metadata);
        return songId;
    }

    async loadRatings() {
        if (!this.currentSongId) return;

        try {
            const [ratingsResponse, userRatingResponse] = await Promise.all([
                fetch(`/api/ratings/${encodeURIComponent(this.currentSongId)}`),
                fetch(`/api/user-rating/${encodeURIComponent(this.currentSongId)}/${encodeURIComponent(this.userFingerprint)}`)
            ]);

            if (ratingsResponse.ok && userRatingResponse.ok) {
                const ratings = await ratingsResponse.json();
                const userRating = await userRatingResponse.json();

                this.thumbsUpCount.textContent = ratings.thumbs_up || 0;
                this.thumbsDownCount.textContent = ratings.thumbs_down || 0;

                this.thumbsUpBtn.classList.toggle('active', userRating.rating === 1);
                this.thumbsDownBtn.classList.toggle('active', userRating.rating === -1);
            }
        } catch (error) {
            console.error('Failed to load ratings:', error);
        }
    }

    async rateSong(rating) {
        if (!this.currentSongId) {
            console.error('No current song ID available');
            this.showError('Please wait for song information to load');
            return;
        }

        const wasActive = rating === 1 ? 
            this.thumbsUpBtn.classList.contains('active') : 
            this.thumbsDownBtn.classList.contains('active');

        if (wasActive) return;

        this.thumbsUpBtn.disabled = true;
        this.thumbsDownBtn.disabled = true;

        try {
            console.log('Submitting rating:', {
                songId: this.currentSongId,
                userFingerprint: this.userFingerprint,
                rating: rating
            });

            const response = await fetch('/api/ratings', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    songId: this.currentSongId,
                    userFingerprint: this.userFingerprint,
                    rating: rating
                })
            });

            const responseData = await response.json();
            console.log('Rating response:', responseData);

            if (response.ok) {
                this.loadRatings();
            } else {
                throw new Error(`Server error: ${responseData.error || 'Unknown error'}`);
            }
        } catch (error) {
            console.error('Rating submission failed:', error);
            this.showError(`Failed to submit rating: ${error.message}`);
        } finally {
            this.thumbsUpBtn.disabled = false;
            this.thumbsDownBtn.disabled = false;
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new RadioPlayer();
});