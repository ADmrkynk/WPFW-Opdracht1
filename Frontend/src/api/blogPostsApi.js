import { request } from './client';

export function getBlogPosts(signal) {
    return request('/api/blogposts', { signal });
}

export function getBlogPostById(id, signal) {
    return request(`/api/blogposts/${id}`, { signal });
}

export function createBlogPost(blogPost) {
    return request('/api/blogposts', {
        method: 'POST',
        body: blogPost,
    });
}

export function updateBlogPost(id, blogPost) {
    return request(`/api/blogposts/${id}`, {
        method: 'PUT',
        body: blogPost,
    });
}

export function deleteBlogPost(id) {
    return request(`/api/blogposts/${id}`, {
        method: 'DELETE',
    });
}