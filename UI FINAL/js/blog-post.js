document.addEventListener('DOMContentLoaded', function () {
    loadBlogPost();
});

async function loadBlogPost() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');

    if (!id) {
        window.location.href = 'blog.html';
        return;
    }

    try {
        const post = await API.getBlog(id);
        renderPost(post);
        loadRelatedPosts(post.id);
    } catch (error) {
        console.error('Failed to load blog post:', error);
        document.querySelector('.blog-post-page .container').innerHTML =
            '<p style="text-align:center;padding:60px;color:#e53e3e;">Post not found or failed to load.</p>';
    }
}

function renderPost(post) {
    const date = post.publishedAt
        ? new Date(post.publishedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
        : new Date(post.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    const author = post.author || 'GÜLÇÜ BABA';
    const image = post.imageUrl || 'assets/images/blog-1.jpg';

    document.title = `${post.title} - GÜLÇÜ BABA`;

    const breadcrumb = document.querySelector('[data-blog-breadcrumb]');
    if (breadcrumb) breadcrumb.textContent = post.title;

    const tagEl = document.querySelector('[data-blog-tag]');
    if (tagEl) {
        const firstTag = post.tags ? post.tags.split(',')[0].trim() : '';
        tagEl.textContent = firstTag;
        tagEl.style.display = firstTag ? '' : 'none';
    }

    const titleEl = document.querySelector('[data-blog-title]');
    if (titleEl) titleEl.textContent = post.title;

    const metaEl = document.querySelector('[data-blog-meta]');
    if (metaEl) metaEl.innerHTML = `By ${author} &middot; ${date}`;

    const imgEl = document.querySelector('[data-blog-image]');
    if (imgEl) {
        imgEl.src = image;
        imgEl.alt = post.title;
        imgEl.onerror = function () { this.src = 'assets/images/blog-1.jpg'; };
    }

    const contentEl = document.querySelector('[data-blog-content]');
    if (contentEl) {
        contentEl.innerHTML = post.content.replace(/\n/g, '<br>');
    }

    const tagsEl = document.querySelector('[data-blog-tags]');
    if (tagsEl && post.tags) {
        const tags = post.tags.split(',').map(t => t.trim()).filter(Boolean);
        tagsEl.innerHTML = tags.map(t => `<span class="tag">${t}</span>`).join(' ');
        tagsEl.style.display = '';
    } else if (tagsEl) {
        tagsEl.style.display = 'none';
    }
}

async function loadRelatedPosts(currentId) {
    const grid = document.getElementById('related-posts-grid');
    if (!grid) return;

    try {
        const all = await API.getBlogs();
        const related = all.filter(p => p.id !== parseInt(currentId)).slice(0, 3);

        if (related.length === 0) {
            grid.closest('.related-posts').style.display = 'none';
            return;
        }

        grid.innerHTML = related.map(post => {
            const date = post.publishedAt
                ? new Date(post.publishedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
                : new Date(post.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
            const image = post.imageUrl || 'assets/images/blog-1.jpg';
            const firstTag = post.tags ? post.tags.split(',')[0].trim() : '';
            const excerpt = post.excerpt || post.content.substring(0, 100) + '...';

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
                    </div>
                </article>
            `;
        }).join('');
    } catch (error) {
        console.error('Failed to load related posts:', error);
        if (grid.closest('.related-posts')) {
            grid.closest('.related-posts').style.display = 'none';
        }
    }
}
