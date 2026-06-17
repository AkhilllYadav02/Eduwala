/**
 * Resolves an image URL based on whether it's an external URL, 
 * a local frontend asset, or a backend-served upload.
 */
export const resolveImageUrl = (path?: string | null, fallback: string = "/assets/placeholder-blog.jpg") => {
    if (!path) return fallback;

    // If it's already a full URL, return it
    if (path.startsWith("http")) return path;

    // If it's a backend upload path (starts with /uploads/)
    if (path.startsWith("/uploads/")) {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL;
        if (!baseUrl) {
            console.error("NEXT_PUBLIC_API_URL is not set. Cannot resolve backend image path.");
            return fallback;
        }
        // Ensure we don't have double slashes if baseUrl ends with /
        const normalizedBase = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
        return `${normalizedBase}${path}`;
    }

    // Otherwise, assume it's a local frontend asset
    return path;
};