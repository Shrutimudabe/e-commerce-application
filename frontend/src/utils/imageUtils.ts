
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const getImageUrl = (image: string | null): string => {
    if (!image) {
        return "/placeholder.png";
    }

    if (image.startsWith("http://") || image.startsWith("https://")) {
        return image;
    }

    return `${API_BASE_URL.replace(/\/$/, "")}/${image.replace(/^\//, "")}`;
};
