import type { CollectionEntry } from 'astro:content';

export interface PublicationItem {
  title: string;
  authors?: string;
  venue?: string;
  year?: string;
  url?: string;
  doi?: string;
  extra?: Record<string, string>;
}

export interface StructuredLocation {
  building: string;
  floor?: string;
  room?: string;
  desk?: string;
  extra?: Record<string, string>;
  formatted: string;
}

export interface FieldEntry {
  key: string;
  label: string;
  text: string;
  values: string[];
  hasValue: boolean;
  isNumeric: boolean;
  isList: boolean;
  numericValue: number | null;
  count: number;
}

export interface NormalizedProfile {
  id: string;
  name: string;
  initials: string;
  avatarHue: number;
  pronouns?: string;
  researchGroups: string[];
  school?: string;
  cohort?: string;
  location?: StructuredLocation;
  email?: string;
  website?: string;
  portfolio?: string;
  cv?: string;
  profilePicture?: string;
  topic?: string;
  bio?: string;
  supervisors: string[];
  researchInterests: string[];
  personalInterests: string[];
  publications: PublicationItem[];
  links: Array<{ key: string; label: string; href: string }>;
  extraFields: Array<{ key: string; label: string; value: string; values?: string[] }>;
  rawFields: Record<string, FieldEntry>;
  searchText: string;
}

export interface FieldSchemaInfo {
  key: string;
  label: string;
  isNumeric: boolean;
  isList: boolean;
  sortable: boolean;
  distinctValues: string[];
  populatedCount: number;
}

const KNOWN_FIELD_ORDER = [
  'name',
  'research_groups',
  'topic',
  'location',
  'location.building',
  'location.floor',
  'location.room',
  'location.desk',
  'research_interests',
  'personal_interests',
  'publications',
  'bio',
  'email',
  'website',
  'portfolio',
  'cv',
  'profile_picture',
  'school',
  'cohort',
  'supervisors',
  'pronouns',
  'orcid',
  'github',
  'scholar',
  'linkedin',
  'ithchio',
  'itchio',
  'devpost',
  'twitter',
  'mastodon',
  'facebook',
  'instagram',
];

const FIELD_LABEL_OVERRIDES: Record<string, string> = {
  name: 'Name',
  research_groups: 'Research Groups',
  location: 'Location',
  'location.building': 'Location: Building',
  'location.floor': 'Location: Floor',
  'location.room': 'Location: Room',
  'location.desk': 'Location: Desk',
  email: 'Email',
  website: 'Website',
  portfolio: 'Portfolio',
  bio: 'Bio',
  topic: 'Research Topic',
  publications: 'Publications',
  cv: 'CV',
  profile_picture: 'Profile Picture',
  research_interests: 'Research Interests',
  personal_interests: 'Personal Interests',
  pronouns: 'Pronouns',
  school: 'School / Institute',
  cohort: 'Cohort / Start Year',
  supervisors: 'Supervisors',
  orcid: 'ORCID',
  github: 'GitHub',
  scholar: 'Google Scholar',
  linkedin: 'LinkedIn',
  ithchio: 'itch.io',
  itchio: 'itch.io',
  devpost: 'Devpost',
  twitter: 'X / Twitter',
  mastodon: 'Mastodon',
  facebook: 'Facebook',
  instagram: 'Instagram',
};

const CORE_HANDLED_KEYS = new Set([
  ...KNOWN_FIELD_ORDER,
  'research_group',
  'office_location',
  'interests',
]);

const LINK_KEYS = [
  'website',
  'portfolio',
  'orcid',
  'scholar',
  'github',
  'linkedin',
  'ithchio',
  'itchio',
  'devpost',
  'twitter',
  'mastodon',
  'facebook',
  'instagram',
] as const;

const EXCLUDED_FROM_CONTROLS = new Set([
  'profile_picture',
  'email',
  'website',
  'portfolio',
  'cv',
  'orcid',
  'github',
  'scholar',
  'linkedin',
  'ithchio',
  'itchio',
  'devpost',
  'twitter',
  'mastodon',
  'facebook',
  'instagram',
  'pronouns',
  "research_groups",
]);

const EXCLUDED_FROM_SORT = new Set([
  ...EXCLUDED_FROM_CONTROLS,
  'bio',
  "publications",
  "research_interests",
  "personal_interests",
  "supervisors",
  "funding",
]);

/**
 * Resolves an internal route or asset path with the configured Astro `base`.
 * External URLs (`http:`, `https:`, `mailto:`, `tel:`) are returned unchanged.
 */
export function withBase(path: string): string {
  if (/^(https?:|mailto:|tel:|data:)/i.test(path)) {
    return path;
  }
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = path.replace(/^\/+/, '');
  return `${normalizedBase}${cleanPath}`;
}

export function formatFieldLabel(key: string): string {
  if (FIELD_LABEL_OVERRIDES[key]) {
    return FIELD_LABEL_OVERRIDES[key];
  }
  if (key.startsWith('location.')) {
    const subKey = key.slice('location.'.length);
    return `Location: ${formatFieldLabel(subKey)}`;
  }
  return key
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function toStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => stringifyValue(item))
      .map((item) => item.trim())
      .filter(Boolean);
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed ? [trimmed] : [];
  }
  if (typeof value === 'number' || typeof value === 'boolean') {
    return [String(value)];
  }
  return [];
}

function formatLocationObject(loc: Record<string, unknown>): string {
  const parts: string[] = [];
  const building = loc.building !== undefined && loc.building !== null ? String(loc.building).trim() : '';
  const floor = loc.floor !== undefined && loc.floor !== null ? String(loc.floor).trim() : '';
  const room = loc.room !== undefined && loc.room !== null ? String(loc.room).trim() : '';
  const desk = loc.desk !== undefined && loc.desk !== null ? String(loc.desk).trim() : '';

  if (building) parts.push(building);
  if (floor) parts.push(/^floor\b/i.test(floor) ? floor : `Floor ${floor}`);
  if (room) parts.push(/^(room|lab)\b/i.test(room) ? room : `Room ${room}`);
  if (desk) parts.push(/^desk\b/i.test(desk) ? desk : `Desk ${desk}`);

  for (const [k, v] of Object.entries(loc)) {
    if (['building', 'floor', 'room', 'desk'].includes(k)) continue;
    if (v !== undefined && v !== null && String(v).trim() !== '') {
      parts.push(`${formatFieldLabel(k)} ${String(v).trim()}`);
    }
  }

  return parts.join(', ');
}

function normalizeLocation(raw: unknown): StructuredLocation | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const loc = raw as Record<string, unknown>;
  const building =
    loc.building !== undefined && loc.building !== null ? String(loc.building).trim() : '';
  if (!building) return undefined;

  const floor =
    loc.floor !== undefined && loc.floor !== null && String(loc.floor).trim() !== ''
      ? String(loc.floor).trim()
      : undefined;
  const room =
    loc.room !== undefined && loc.room !== null && String(loc.room).trim() !== ''
      ? String(loc.room).trim()
      : undefined;
  const desk =
    loc.desk !== undefined && loc.desk !== null && String(loc.desk).trim() !== ''
      ? String(loc.desk).trim()
      : undefined;

  const extra: Record<string, string> = {};
  for (const [k, v] of Object.entries(loc)) {
    if (['building', 'floor', 'room', 'desk'].includes(k)) continue;
    if (v !== undefined && v !== null && String(v).trim() !== '') {
      extra[k] = String(v).trim();
    }
  }

  return {
    building,
    floor,
    room,
    desk,
    extra: Object.keys(extra).length > 0 ? extra : undefined,
    formatted: formatLocationObject(loc),
  };
}

function stringifyValue(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) {
    return value.map((item) => stringifyValue(item)).filter(Boolean).join(', ');
  }
  if (typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    if (typeof obj.building === 'string') {
      return formatLocationObject(obj);
    }
    if (typeof obj.title === 'string') {
      const parts = [obj.title, obj.authors, obj.venue, obj.year]
        .filter((part) => part !== undefined && part !== null && String(part).trim() !== '')
        .map((part) => String(part).trim());
      return parts.join(' — ');
    }
    return Object.entries(obj)
      .map(([k, v]) => `${formatFieldLabel(k)}: ${stringifyValue(v)}`)
      .join('; ');
  }
  return '';
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getHueFromName(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) % 360;
  }
  return hash;
}

function normalizeUrl(raw?: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (/^(https?:|mailto:|tel:|\/)/i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

function normalizeSocialUrl(key: string, raw?: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  const cleanHandle = trimmed.replace(/^@/, '').replace(/^\/+|\/+$/g, '');
  switch (key) {
    case 'orcid':
      return `https://orcid.org/${cleanHandle}`;
    case 'github':
      return `https://github.com/${cleanHandle}`;
    case 'linkedin':
      return cleanHandle.includes('linkedin.com')
        ? `https://${cleanHandle}`
        : `https://www.linkedin.com/in/${cleanHandle}`;
    case 'instagram':
      return `https://www.instagram.com/${cleanHandle}`;
    case 'twitter':
      return `https://x.com/${cleanHandle}`;
    case 'facebook':
      return `https://www.facebook.com/${cleanHandle}`;
    case 'devpost':
      return `https://devpost.com/${cleanHandle}`;
    case 'ithchio':
    case 'itchio':
      return cleanHandle.includes('.') ? `https://${cleanHandle}` : `https://${cleanHandle}.itch.io`;
    case 'mastodon': {
      const match = trimmed.match(/^@?([^@]+)@([^@]+)$/);
      if (match) return `https://${match[2]}/@${match[1]}`;
      return normalizeUrl(trimmed);
    }
    default:
      return normalizeUrl(trimmed);
  }
}

function normalizePublications(raw: unknown): PublicationItem[] {
  if (!Array.isArray(raw)) return [];
  const items: PublicationItem[] = [];
  for (const entry of raw) {
    if (typeof entry === 'string') {
      const trimmed = entry.trim();
      if (trimmed) items.push({ title: trimmed });
    } else if (entry && typeof entry === 'object') {
      const record = entry as Record<string, unknown>;
      const title = typeof record.title === 'string' ? record.title.trim() : '';
      if (!title) continue;
      const doi = typeof record.doi === 'string' ? record.doi.trim() : undefined;
      let url = typeof record.url === 'string' ? normalizeUrl(record.url) : undefined;
      if (!url && doi) {
        url = doi.startsWith('http') ? doi : `https://doi.org/${doi}`;
      }
      const extra: Record<string, string> = {};
      for (const [k, v] of Object.entries(record)) {
        if (!['title', 'authors', 'venue', 'year', 'url', 'doi'].includes(k)) {
          const s = stringifyValue(v);
          if (s) extra[k] = s;
        }
      }
      items.push({
        title,
        authors: typeof record.authors === 'string' ? record.authors.trim() : undefined,
        venue: typeof record.venue === 'string' ? record.venue.trim() : undefined,
        year:
          record.year !== undefined && record.year !== null
            ? String(record.year).trim()
            : undefined,
        url,
        doi,
        extra: Object.keys(extra).length > 0 ? extra : undefined,
      });
    }
  }
  return items;
}

function buildFieldEntry(key: string, rawValue: unknown): FieldEntry {
  const isList = Array.isArray(rawValue);
  const values = isList
    ? rawValue.map((item) => stringifyValue(item)).filter(Boolean)
    : typeof rawValue === 'string'
      ? rawValue.trim()
        ? [rawValue.trim()]
        : []
      : rawValue !== undefined && rawValue !== null
        ? [stringifyValue(rawValue)].filter(Boolean)
        : [];
  const text = values.join(' · ');
  const hasValue = values.length > 0 && text.length > 0;
  const isNumeric =
    typeof rawValue === 'number' ||
    (typeof rawValue === 'string' && /^-?\d+(\.\d+)?$/.test(rawValue.trim()));
  const numericValue = isNumeric ? Number(rawValue) : null;

  return {
    key,
    label: formatFieldLabel(key),
    text,
    values,
    hasValue,
    isNumeric,
    isList,
    numericValue,
    count: values.length,
  };
}

export function normalizeProfile(entry: CollectionEntry<'profiles'>): NormalizedProfile {
  const data = entry.data as Record<string, unknown>;
  const name = String(data.name).trim();
  const researchGroups = toStringArray(data.research_groups ?? data.research_group);
  const researchInterests = toStringArray(data.research_interests ?? data.interests);
  const personalInterests = toStringArray(data.personal_interests);
  const supervisors = toStringArray(data.supervisors);
  const publications = normalizePublications(data.publications);
  const location = normalizeLocation(data.location);

  const website = typeof data.website === 'string' ? normalizeUrl(data.website) : undefined;
  const portfolio = typeof data.portfolio === 'string' ? normalizeUrl(data.portfolio) : undefined;
  const cv = typeof data.cv === 'string' && data.cv.trim() ? data.cv.trim() : undefined;
  const profilePicture =
    typeof data.profile_picture === 'string' && data.profile_picture.trim()
      ? data.profile_picture.trim()
      : undefined;

  const links: Array<{ key: string; label: string; href: string }> = [];
  for (const linkKey of LINK_KEYS) {
    const raw = data[linkKey];
    if (typeof raw === 'string' && raw.trim()) {
      const href = normalizeSocialUrl(linkKey, raw);
      if (href) {
        links.push({
          key: linkKey,
          label: formatFieldLabel(linkKey),
          href,
        });
      }
    }
  }

  const rawFields: Record<string, FieldEntry> = {};
  const extraFields: Array<{ key: string; label: string; value: string; values?: string[] }> = [];

  for (const [key, value] of Object.entries(data)) {
    if (value === undefined || value === null) continue;
    const fieldEntry = buildFieldEntry(key, value);
    rawFields[key] = fieldEntry;

    if (
      key === 'location' &&
      typeof value === 'object' &&
      !Array.isArray(value)
    ) {
      for (const [subKey, subVal] of Object.entries(value as Record<string, unknown>)) {
        if (subVal === undefined || subVal === null || String(subVal).trim() === '') continue;
        const dottedKey = `location.${subKey}`;
        rawFields[dottedKey] = buildFieldEntry(dottedKey, subVal);
      }
    }

    if (!CORE_HANDLED_KEYS.has(key) && fieldEntry.hasValue) {
      extraFields.push({
        key,
        label: fieldEntry.label,
        value: fieldEntry.text,
        values: Array.isArray(value) ? fieldEntry.values : undefined,
      });
    }
  }

  const searchText = Object.values(rawFields)
    .map((f) => f.text)
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  return {
    id: entry.id,
    name,
    initials: getInitials(name),
    avatarHue: getHueFromName(name),
    pronouns: typeof data.pronouns === 'string' ? data.pronouns.trim() : undefined,
    researchGroups,
    school: typeof data.school === 'string' ? data.school.trim() : undefined,
    cohort:
      data.cohort !== undefined && data.cohort !== null
        ? String(data.cohort).trim()
        : undefined,
    location,
    email: typeof data.email === 'string' ? data.email.trim() : undefined,
    website,
    portfolio,
    cv,
    profilePicture,
    topic: typeof data.topic === 'string' ? data.topic.trim() : undefined,
    bio: typeof data.bio === 'string' ? data.bio.trim() : undefined,
    supervisors,
    researchInterests,
    personalInterests,
    publications,
    links,
    extraFields,
    rawFields,
    searchText,
  };
}

export function buildDirectorySchema(profiles: NormalizedProfile[]): {
  fields: FieldSchemaInfo[];
  researchGroups: Array<{ name: string; count: number }>;
  topResearchInterests: Array<{ name: string; count: number }>;
} {
  const allKeysSet = new Set<string>();
  for (const profile of profiles) {
    for (const key of Object.keys(profile.rawFields)) {
      allKeysSet.add(key);
    }
  }

  const locationSubKeys = Array.from(allKeysSet)
    .filter((k) => k.startsWith('location.') && !KNOWN_FIELD_ORDER.includes(k))
    .sort((a, b) => a.localeCompare(b));

  const customKeys = Array.from(allKeysSet)
    .filter((k) => !CORE_HANDLED_KEYS.has(k) && !k.startsWith('location.'))
    .sort((a, b) => a.localeCompare(b));

  const orderedKeys: string[] = [];
  for (const k of KNOWN_FIELD_ORDER) {
    if (allKeysSet.has(k)) orderedKeys.push(k);
    if (k === 'location.desk') {
      orderedKeys.push(...locationSubKeys);
    }
  }
  orderedKeys.push(...customKeys);

  const fields: FieldSchemaInfo[] = orderedKeys
    .filter((key) => !EXCLUDED_FROM_CONTROLS.has(key))
    .map((key) => {
      const distinctSet = new Set<string>();
      let populatedCount = 0;
      let numericVotes = 0;
      let listVotes = 0;

      for (const profile of profiles) {
        const f = profile.rawFields[key];
        if (!f || !f.hasValue) continue;
        populatedCount++;
        if (f.isNumeric) numericVotes++;
        if (f.isList) listVotes++;
        if (key !== 'bio' && key !== 'publications') {
          for (const v of f.values) {
            if (v.length <= 80) distinctSet.add(v);
          }
        }
      }

      return {
        key,
        label: formatFieldLabel(key),
        isNumeric: populatedCount > 0 && numericVotes === populatedCount,
        isList: listVotes > 0,
        sortable: !EXCLUDED_FROM_SORT.has(key),
        distinctValues: Array.from(distinctSet).sort((a, b) =>
          a.localeCompare(b, undefined, { sensitivity: 'base' })
        ),
        populatedCount,
      };
    });

  const groupCounts = new Map<string, number>();
  const interestCounts = new Map<string, number>();

  for (const profile of profiles) {
    for (const g of profile.researchGroups) {
      groupCounts.set(g, (groupCounts.get(g) ?? 0) + 1);
    }
    for (const interest of profile.researchInterests) {
      interestCounts.set(interest, (interestCounts.get(interest) ?? 0) + 1);
    }
  }

  const researchGroups = Array.from(groupCounts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  const topResearchInterests = Array.from(interestCounts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, 12);

  return { fields, researchGroups, topResearchInterests };
}
