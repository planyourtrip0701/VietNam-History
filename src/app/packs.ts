import * as THREE from 'three';
import { fetchBin } from '../core/bin.ts';
import type { Site } from '../data/types.ts';
import type { OsmPlan } from '../kit/osm.ts';
import type { VungPlan } from '../kit/vung.ts';
import type { Backdrop } from '../world/realize.ts';

export const DATA = new URL('./data/', document.baseURI).href;
interface Terrain { ids: string[]; elev: number[]; n: number; size: number }
type Kind = 'sat' | 'osm' | 'vung';

const json = async <T>(path: string): Promise<T> => { const r = await fetch(DATA + path); if (!r.ok) throw new Error(`${path}: ${r.status}`); return r.json(); };

/** Dữ liệu theo tỉnh: địa hình, ảnh vệ tinh, mặt bằng OSM, vùng xa. Thiếu gói nào thì cảnh vẫn dựng được, chỉ bớt phần đó. */
export class Packs {
  private terrain: Record<string, Terrain> = {};
  private plans = new Set<string>();
  private regions: Promise<Set<string>> | null = null;
  /** Giữ lại tỉnh vừa xem để đi tiếp trong tỉnh không phải tải lại. */
  private cache = new Map<Kind, { prov: string; data: Promise<Record<string, unknown>> }>();

  async load() {
    const [t, o] = await Promise.all([json<Record<string, Terrain>>('terrain/index.json').catch(() => ({})), json<string[]>('osm/index.json').catch(() => [])]);
    this.terrain = t; this.plans = new Set(o);
  }
  private pack<T>(kind: Kind, prov: string): Promise<Record<string, T>> {
    let c = this.cache.get(kind);
    if (c?.prov !== prov) { c = { prov, data: json<Record<string, unknown>>(`${kind}/${prov}.json`) }; c.data.catch(() => this.cache.delete(kind)); this.cache.set(kind, c); }
    return c.data as Promise<Record<string, T>>;
  }
  private async photo(s: Site): Promise<THREE.Texture | null> {
    try {
      const b64 = (await this.pack<string>('sat', s.prov))[s.id]; if (!b64) return null;
      const t = await new THREE.TextureLoader().loadAsync('data:image/jpeg;base64,' + b64); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
    } catch { return null; }
  }
  async backdrop(s: Site): Promise<Backdrop | null> {
    const t = this.terrain[s.prov], i = t?.ids.indexOf(s.id) ?? -1; if (i < 0) return null;
    try {
      const [bin, sat] = await Promise.all([fetchBin(`${DATA}terrain/${s.prov}.json`), this.photo(s)]), all = new Int16Array(bin), n = t.n;
      return { sat, n, size: t.size, elev: t.elev[i], data: all.slice(i * n * n, (i + 1) * n * n) };
    } catch { return null; }
  }
  async plan(s: Site): Promise<OsmPlan | null> {
    if (!this.plans.has(s.id)) return null;
    try { return (await this.pack<OsmPlan>('osm', s.prov))[s.id] ?? null; } catch { return null; }
  }
  async region(s: Site): Promise<VungPlan | null> {
    this.regions ??= json<string[]>('vung/index.json').then((l) => new Set(l)).catch(() => new Set<string>());
    if (!(await this.regions).has(s.id)) return null;
    try { return (await this.pack<VungPlan>('vung', s.prov))[s.id] ?? null; } catch { return null; }
  }
}
