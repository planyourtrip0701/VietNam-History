import type { Quality } from '../world/site.ts';
export interface Save { outfit: string; localOutfit: boolean; quality: Quality | 'auto'; sound: boolean; seen: Record<string, number[]> }
const KEY = 'vn3d-1';
const init: Save = { outfit: 'aodai', localOutfit: true, quality: 'auto', sound: false, seen: {} };
export const save: Save = (() => { try { return { ...init, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { return { ...init }; } })();
export function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* chế độ riêng tư */ } }
