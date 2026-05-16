/**
 * SOCIAL FEED SYSTEM
 * Handles posts, likes, and comments
 */
const FeedSystem = (() => {
    const MOCK_POSTS = [
        {
            id: 'p1',
            user: 'nebula_official',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=nebula',
            content: 'Welcome to the Nebula Universe! Build your streaks and evolve your pets. 🚀',
            image: 'https://images.unsplash.com/photo-1614728263952-84ea256f9679?auto=format&fit=crop&w=800&q=80',
            likes: 1240,
            comments: 89
        },
        {
            id: 'p2',
            user: 'pixel_art_daily',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=pixel',
            content: 'Check out this neon landscape I generated with AI! #digitalart #neon',
            image: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=800&q=80',
            likes: 850,
            comments: 12
        }
    ];

    const renderPost = (post) => {
        return `
            <div class="post-card glass-card">
                <div class="post-header">
                    <img src="${post.avatar}" class="avatar">
                    <div>
                        <div class="post-user">${post.user}</div>
                        <div class="post-time">2 hours ago</div>
                    </div>
                </div>
                <div class="post-content">${post.content}</div>
                <div class="post-media">
                    <img src="${post.image}">
                </div>
                <div class="post-actions">
                    <div class="action-item" onclick="NebulaAuth.addXP(2); this.classList.toggle('liked')"><svg><use href="#icon-heart"></use></svg> ${post.likes}</div>
                    <div class="action-item"><svg><use href="#icon-comment"></use></svg> ${post.comments}</div>
                    <div class="action-item"><svg><use href="#icon-share"></use></svg> Share</div>
                </div>
            </div>
        `;
    };

    return { getPosts: () => MOCK_POSTS, renderPost };
})();

window.FeedSystem = FeedSystem;