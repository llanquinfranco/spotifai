const envUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
export const API_URL = envUrl ? envUrl.replace(/\/+$/, "") : "http://localhost:5000";

export async function parseJsonSafe(res) {
    const text = await res.text();
    try {
        return text ? JSON.parse(text) : {};
    } catch {
        return {};
    }
}
