/**
 * NEBULA MAIN ORCHESTRATOR
 * Handles Routing, UI Rendering, and Global Events
 */
const UI = (() => {
    const root = document.getElementById('nebula-root');
    const nav = document.getElementById('bottom-nav');

    const render = (html) => {
        root.innerHTML = `<div id="screen">${html}</div>`;
    };

    const showToast = (text) => {
        const host = document.getElementById('toast-host');
        const el = document.createElement('div');
        el.className = 'toast';
        el.textContent = text;
        host.appendChild(el);
        setTimeout(() => el.remove(), 3000);
    };

    const showXPGain = (amount) => {
        const fx = document.getElementById('fx-layer');
        const el = document.createElement('div');
        el.className = 'xp-toast';
        el.textContent = `+${amount} XP`;
        fx.appendChild(el);
        setTimeout(() => el.remove(), 1000);
    };

    const updateHeader = () => {
        // Logic to update shared UI elements like level bars
    };

    const showLevelUp = (lv) => {
        showToast(`🎉 Level Up! You are now Level ${lv}`);
        // Trigger confetti
    };

    return { render, nav, showToast, showXPGain, updateHeader, showLevelUp };
})();

const App = (() => {
    let currentView = 'auth';

    const init = () => {
        const user = NebulaAuth.getCurrentUser();
        if (user) {
            gotoView('home');
            UI.nav.classList.remove('hidden');
            renderNav();
        } else {
            gotoView('auth');
        }
        bindGlobalEvents();
    };

    const gotoView = (view) => {
        currentView = view;
        switch (view) {
            case 'auth': renderAuth('login'); break;
            case 'home': renderHome(); break;
            case 'reels': renderReels(); break;
            case 'chat': renderChatList(); break;
            case 'pet': renderPet(); break;
            case 'profile': renderProfile(); break;
        }
        updateNavActive();
    };

    // VIEWS
    const renderAuth = (mode) => {
        UI.render(`
            <div class="auth-screen">
                <div class="auth-container glass-card">
                    <div class="logo-main">NEBULA</div>
                    <p style="color: var(--text-muted); margin-bottom: 30px;">
                        ${mode === 'login' ? 'Welcome back to the universe.' : 'Join the next generation of social.'}
                    </p>
                    
                    <div class="input-group">
                        <input type="text" id="auth-user" class="input-nebula" placeholder="Username">
                    </div>
                    <div class="input-group">
                        <input type="password" id="auth-pass" class="input-nebula" placeholder="Password">
                    </div>

                    <button id="auth-submit" class="btn-nebula btn-primary">
                        ${mode === 'login' ? 'Log In' : 'Create Account'}
                    </button>

                    <div style="margin-top: 20px; font-size: 14px; color: var(--text-dim);">
                        ${mode === 'login' ? "Don't have an account? <a id='toggle-auth' href='#'>Register</a>" : "Already have an account? <a id='toggle-auth' href='#'>Login</a>"}
                    </div>

                    <div class="hr" style="margin: 30px 0; height: 1px; background: var(--stroke);"></div>
                    
                    <div style="display: flex; gap: 10px;">
                        <button class="btn-nebula glass" style="margin:0; flex:1" onclick="NebulaAuth.socialLogin('Google')">G</button>
                        <button class="btn-nebula glass" style="margin:0; flex:1" onclick="NebulaAuth.socialLogin('Apple')">A</button>
                        <button class="btn-nebula glass" style="margin:0; flex:1" onclick="NebulaAuth.socialLogin('Meta')">M</button>
                    </div>
                </div>
            </div>
        `);

        document.getElementById('auth-submit').onclick = () => {
            const u = document.getElementById('auth-user').value;
            const p = document.getElementById('auth-pass').value;
            try {
                if (mode === 'login') NebulaAuth.login(u, p);
                else NebulaAuth.register(u, p, `${u}@nebula.com`);
                location.reload();
            } catch (e) { UI.showToast(e.message); }
        };

        document.getElementById('toggle-auth').onclick = (e) => {
            e.preventDefault();
            renderAuth(mode === 'login' ? 'register' : 'login');
        };
    };

    const renderHome = () => {
        const user = NebulaAuth.getCurrentUser();
        UI.render(`
            <div class="stories-container">
                <div class="story-circle">
                    <div class="story-inner"><img src="${user.avatar}"></div>
                    <div class="story-name">You</div>
                </div>
                ${[1, 2, 3, 4, 5].map(i => `
                    <div class="story-circle" style="background: var(--stroke-light)">
                        <div class="story-inner"><img src="https://i.pravatar.cc/150?u=${i}"></div>
                        <div class="story-name">Friend_${i}</div>
                    </div>
                `).join('')}
            </div>
            <div id="feed-container">
                ${FeedSystem.getPosts().map(post => FeedSystem.renderPost(post)).join('')}
            </div>
        `);
    };

    const renderReels = () => {
        UI.render(`
            <div class="video-feed" id="video-feed">
                ${[1, 2, 3].map(i => `
                    <div class="video-container">
                        <video class="video-player" loop playsinline src="https://assets.mixkit.co/videos/preview/mixkit-girl-in-neon-light-1282-large.mp4"></video>
                        <div class="video-sidebar">
                            <div class="sidebar-btn">
                                <div class="icon-bg"><svg><use href="#icon-heart"></use></svg></div>
                                <span>1.2M</span>
                            </div>
                            <div class="sidebar-btn">
                                <div class="icon-bg"><svg><use href="#icon-comment"></use></svg></div>
                                <span>45K</span>
                            </div>
                            <div class="sidebar-btn">
                                <div class="icon-bg"><svg><use href="#icon-share"></use></svg></div>
                                <span>Share</span>
                            </div>
                        </div>
                        <div class="video-overlay">
                            <div class="post-user" style="color: #fff; font-size: 18px;">@cyber_punk_2077</div>
                            <div class="post-content" style="color: #fff; margin-bottom: 80px;">Night City vibes #neon #future #tech</div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `);

        // Auto-play first video
        const videos = document.querySelectorAll('.video-player');
        if (videos[0]) videos[0].play();

        // Intersection Observer for scroll play
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) entry.target.play();
                else entry.target.pause();
            });
        }, { threshold: 0.8 });
        videos.forEach(v => observer.observe(v));
    };

    const renderChatList = () => {
        const user = NebulaAuth.getCurrentUser();
        UI.render(`
            <div style="padding: 20px 16px;">
                <h1 style="margin: 0; font-size: 28px; font-weight: 800;">Messages</h1>
                <div class="input-group" style="margin-top: 15px;">
                    <input type="text" class="input-nebula" placeholder="Search chats...">
                </div>
            </div>
            <div class="chat-list">
                ${[1, 2, 3, 4].map(i => `
                    <div class="chat-item" onclick="App.openChat('Friend_${i}')">
                        <img src="https://i.pravatar.cc/150?u=${i}" class="avatar" style="width: 54px; height: 54px;">
                        <div class="chat-info">
                            <div class="chat-name">Friend_${i}</div>
                            <div class="chat-last">Hey! Did you see the new pet evolution? ⚡️</div>
                        </div>
                        <div class="streak-badge">
                            <svg style="width:16px; height:16px;"><use href="#icon-fire"></use></svg>
                            ${10 + i}
                        </div>
                    </div>
                `).join('')}
            </div>
        `);
    };

    const renderPet = () => {
        const user = NebulaAuth.getCurrentUser();
        const pet = user.pet;
        UI.render(`
            <div class="pet-screen">
                <h1 style="font-weight: 800;">Your Companion</h1>
                <p style="color: var(--text-muted);">XP + Evolution tied to your social activity.</p>
                
                <div class="pet-display glass-card">
                    <div class="pet-avatar">${PetSystem.getPetEmoji(pet.stage)}</div>
                </div>

                <div style="margin-bottom: 30px;">
                    <div style="font-weight: 800; font-size: 20px;">${pet.name}</div>
                    <div style="color: var(--accent-secondary); font-weight: 600; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">
                        Level ${pet.level} ${pet.stage}
                    </div>
                </div>

                <div class="pet-stats">
                    <div class="stat-card glass">
                        <div style="font-size: 12px; color: var(--text-dim);">Evolution</div>
                        <div class="progress-nebula">
                            <div class="progress-fill" style="width: ${pet.xp}%"></div>
                        </div>
                    </div>
                    <div class="stat-card glass">
                        <div style="font-size: 12px; color: var(--text-dim);">Mood</div>
                        <div class="progress-nebula">
                            <div class="progress-fill" style="width: ${pet.mood}%; background: var(--accent-success);"></div>
                        </div>
                    </div>
                </div>

                <div style="margin-top: 20px; display: flex; gap: 10px;">
                    <button class="btn-nebula glass" style="flex:1" onclick="PetSystem.feed()">Feed 🍎</button>
                    <button class="btn-nebula glass" style="flex:1" onclick="PetSystem.play()">Play 🧶</button>
                </div>
            </div>
        `);
    };

    const renderProfile = () => {
        const user = NebulaAuth.getCurrentUser();
        UI.render(`
            <div style="padding: 30px 20px;">
                <div style="text-align: center;">
                    <img src="${user.avatar}" class="avatar" style="width: 100px; height: 100px; margin-bottom: 16px; border: 4px solid var(--accent-primary);">
                    <h1 style="margin: 0;">${user.username}</h1>
                    <div class="chip" style="margin-top: 8px; background: var(--accent-discord); display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 800;">
                        ${user.stats.rank} Tier
                    </div>
                </div>

                <div class="pet-stats" style="margin-top: 40px;">
                    <div class="stat-card glass" style="text-align: center">
                        <div style="font-size: 24px; font-weight: 800;">${user.stats.level}</div>
                        <div style="font-size: 12px; color: var(--text-dim);">Level</div>
                    </div>
                    <div class="stat-card glass" style="text-align: center">
                        <div style="font-size: 24px; font-weight: 800;">${user.friends.length}</div>
                        <div style="font-size: 12px; color: var(--text-dim);">Friends</div>
                    </div>
                </div>

                <div class="glass-card" style="margin-top: 20px; padding: 16px;">
                    <div style="font-weight: 700; margin-bottom: 12px;">Settings</div>
                    <button class="btn-nebula glass" style="text-align: left; padding: 12px; font-size: 14px;" onclick="NebulaStorage.exportData()">Export Universe Backup</button>
                    <button class="btn-nebula glass" style="text-align: left; padding: 12px; font-size: 14px; margin-top: 10px; color: #ff4444;" onclick="NebulaAuth.logout()">Log Out</button>
                </div>
            </div>
        `);
    };

    const openChat = (targetName) => {
        const chatEl = document.createElement('div');
        chatEl.className = 'chat-view';
        chatEl.innerHTML = `
            <div class="chat-header">
                <button class="btn-nebula" style="width: auto; margin: 0; background: transparent;" onclick="this.closest('.chat-view').remove()">←</button>
                <img src="https://i.pravatar.cc/150?u=${targetName}" class="avatar" style="width: 32px; height: 32px;">
                <div style="font-weight: 800;">${targetName}</div>
            </div>
            <div class="messages-area" id="msg-container">
                <div class="msg msg-received">Hey! How's your pet doing?</div>
                <div class="msg msg-sent">Going great, just hit Level 5! 🚀</div>
            </div>
            <div class="chat-input-bar">
                <button class="btn-nebula glass" style="width: 40px; padding: 0; margin: 0;">+</button>
                <input type="text" id="chat-input" class="input-nebula" placeholder="Type a message..." style="margin: 0;">
                <button id="chat-send" class="btn-nebula btn-primary" style="width: 60px; padding: 0; margin: 0;">Send</button>
            </div>
        `;
        document.body.appendChild(chatEl);

        const input = chatEl.querySelector('#chat-input');
        const send = chatEl.querySelector('#chat-send');
        const container = chatEl.querySelector('#msg-container');

        send.onclick = () => {
            if (!input.value) return;
            const m = document.createElement('div');
            m.className = 'msg msg-sent';
            m.textContent = input.value;
            container.appendChild(m);
            container.scrollTop = container.scrollHeight;
            NebulaAuth.addXP(5);
            input.value = '';

            // Mock reply
            setTimeout(() => {
                const r = document.createElement('div');
                r.className = 'msg msg-received';
                r.textContent = "That's awesome! Check out my latest reel.";
                container.appendChild(r);
                container.scrollTop = container.scrollHeight;
            }, 1500);
        };
    };

    const renderNav = () => {
        UI.nav.innerHTML = `
            <div class="nav-item active" data-view="home">
                <svg><use href="#icon-home"></use></svg>
                <span class="hidden">Home</span>
            </div>
            <div class="nav-item" data-view="reels">
                <svg><use href="#icon-video"></use></svg>
                <span class="hidden">Reels</span>
            </div>
            <div class="nav-item" data-view="add">
                <div class="nav-center"><svg><use href="#icon-plus"></use></svg></div>
            </div>
            <div class="nav-item" data-view="chat">
                <svg><use href="#icon-chat"></use></svg>
                <span class="hidden">Chat</span>
            </div>
            <div class="nav-item" data-view="pet">
                <svg><use href="#icon-pet"></use></svg>
                <span class="hidden">Pet</span>
            </div>
        `;

        UI.nav.querySelectorAll('.nav-item').forEach(el => {
            el.onclick = () => {
                const view = el.getAttribute('data-view');
                if (view === 'add') {
                    UI.showToast("Upload system initialized ☁️");
                    return;
                }
                gotoView(view);
            };
        });
    };

    const updateNavActive = () => {
        UI.nav.querySelectorAll('.nav-item').forEach(el => {
            el.classList.toggle('active', el.getAttribute('data-view') === currentView);
        });
    };

    const bindGlobalEvents = () => {
        // Global interactions like double tap to like can be added here
    };

    return { init, gotoView, openChat };
})();

window.onload = App.init;
window.App = App;