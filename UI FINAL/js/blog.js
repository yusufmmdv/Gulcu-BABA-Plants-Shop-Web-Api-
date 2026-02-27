document.addEventListener('DOMContentLoaded', function () {
    loadBlogs();
});

async function loadBlogs() {
    const grid = document.getElementById('blog-posts-grid');
    if (!grid) return;

    try {
        const blogs = await API.getBlogs();

        if (!blogs || blogs.length === 0) {
            grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;padding:40px;color:#6b7280;">No blog posts yet. Check back soon!</p>';
            return;
        }

        grid.innerHTML = blogs.map(post => renderBlogCard(post)).join('');
    } catch (error) {
        console.error('Failed to load blogs:', error);
        grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;padding:40px;color:#e53e3e;">Failed to load posts. Please try again later.</p>';
    }
}

function renderBlogCard(post) {
    const date = post.publishedAt
        ? new Date(post.publishedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
        : new Date(post.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

    const image = post.imageUrl
        ? (post.imageUrl.startsWith('http') ? post.imageUrl : post.imageUrl)
        : 'assets/images/blog-1.jpg';

    const firstTag = post.tags ? post.tags.split(',')[0].trim() : '';
    const excerpt = post.excerpt || post.content.substring(0, 120) + '...';
    const author = post.author || 'GÜLÇÜ BABA';

    return `
        <article class="blog-card">
            <a href="blog-post.html?id=${post.id}">
                <div class="blog-card-image">
                    <img src="${image}" alt="${post.title}" onerror="this.src='assets/images/blog-1.jpg'">
                </div>
            </a>
            <div class="blog-card-body">
                <div class="blog-card-meta">
                    ${firstTag ? `<span class="tag">${firstTag}</span>` : ''}
                    <span>${date}</span>
                </div>
                <h3><a href="blog-post.html?id=${post.id}">${post.title}</a></h3>
                <p>${excerpt}</p>
                <a href="blog-post.html?id=${post.id}" class="btn btn-secondary" style="margin-top:0.75rem;">Read More</a>
            </div>
        </article>
    `;
}
