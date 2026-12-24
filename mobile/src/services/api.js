const envUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

// En Expo Go / celular físico usá la IP LAN de tu PC en .env, ej: http://192.168.0.10:3000
export const API_URL = envUrl ? envUrl.replace(/\/+$/, '') : 'http://localhost:3000';
