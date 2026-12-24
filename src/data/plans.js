// Build-time fetch of real plans from Supabase (api_plans view, publishable key).
// The view is read-only and RLS-protected; the key is public by design.
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './supabase.js';

const INF = 1e9; // "Fri data" sentinel for sorting/filtering

// Operators with a logo asset we ship; everyone else renders as styled text.
export const LOGOS = {
  Telenor: '/assets/telenor.svg',
  Telia: '/assets/telia.svg',
  ice: '/assets/ice-fd61c649.svg',
  OneCall: '/assets/onecall.svg',
  Talkmore: '/assets/talkmore.svg',
  Chilimobil: '/assets/chilimobil.svg',
  'Fjordkraft Mobil': '/assets/fjordkraft.svg',
  Happybytes: '/assets/happybytes.svg',
  'Lyca Mobile': '/assets/lyca.svg',
  MyCall: '/assets/mycall.svg',
  PlussMobil: '/assets/plussmobil.svg',
  'Saga Mobil': '/assets/sagamobil.png',
  'Trøndermobil': '/assets/trondermobil.svg',
  'Xplora Mobil': '/assets/xplora.png',
};
export const NET_LOGOS = {
  Telenor: '/assets/telenor.svg',
  Telia: '/assets/telia.svg',
  Ice: '/assets/ice.svg',
};
export const BRAND_COLORS = {
  Telenor: '#00ACE7', Telia: '#990AE3', ice: '#1B1464', OneCall: '#E4002B',
  Talkmore: '#00A9A5', Chilimobil: '#FF3E17', Happybytes: '#F5A623',
  MyCall: '#00B5E2', 'Fjordkraft Mobil': '#0057B8', 'Saga Mobil': '#C8102E',
  PlussMobil: '#0057B8', 'Trøndermobil': '#2E7D32', 'Lyca Mobile': '#003DA5',
  'Xplora Mobil': '#FF6F42',
};

export const DATA_STEPS = [0, 1, 2, 5, 10, 15, 20, 30, 50, 100, INF];

function num(v) { return v === null || v === undefined ? null : Number(v); }

export async function fetchPlans() {
  const url = `${SUPABASE_URL}/rest/v1/api_plans?select=*&order=operator.asc`;
  const res = await fetch(url, {
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
  });
  if (!res.ok) throw new Error(`api_plans fetch failed: ${res.status}`);
  const rows = await res.json();

  return rows
    .filter((r) => r.price_nok !== null)
    .map((r, i) => {
      const unlimited = !!r.data_unlimited;
      const dataGb = unlimited ? INF : num(r.data_gb) ?? 0;
      const price = num(r.price_nok);
      const camp = num(r.campaign_price_nok);
      // "Maks hastighet": no speed cap on record. Capped unlimited tiers (10/100 Mbit/s
      // etc.) are NOT maks; fixed-data plans usually run at full network speed.
      const maks = r.speed_cap_mbps === null;
      return {
        id: i,
        name: r.plan_name,
        provider: r.operator,
        net: r.network || '',
        url: r.plan_url,
        data: dataGb,
        dataLabel: unlimited ? 'Fri data' : `${num(r.data_gb) ?? 0} GB`,
        unlimited,
        capGb: num(r.data_unlimited_cap_gb),
        throttle: num(r.throttle_speed_mbps),
        speedCap: num(r.speed_cap_mbps),
        g5: r.has_5g === true,
        friTale: r.calls_unlimited === true,
        euGb: num(r.eu_roaming_gb),
        rollover: r.data_rollover === true,
        esim: r.esim_supported === true,
        kontant: r.is_prepaid === true,
        familie: r.is_family_plan === true,
        famDiscount: num(r.family_discount_nok),
        minAge: num(r.min_age),
        maxAge: num(r.max_age),
        segment: r.target_segment || 'standard',
        binding: num(r.binding_months) ?? 0,
        price,
        camp,
        campMonths: num(r.campaign_months),
        campEnd: r.campaign_end_date,
        priceNote: r.price_note,
        perks: r.perks_note,
        streamingPerk: r.has_streaming_perk === true ? r.streaming_perk_note : null,
        updated: r.price_updated_at,
      };
    });
}

export function fmtPrice(n) {
  if (n === null || n === undefined) return '–';
  const s = n.toFixed(2).replace('.', ',').replace(',00', ',–');
  return s;
}
