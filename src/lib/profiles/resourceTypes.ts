/** Request resource types supported by both Chrome and Firefox `declarativeNetRequest`. */
export type ResourceType =
  | 'main_frame'
  | 'sub_frame'
  | 'stylesheet'
  | 'script'
  | 'image'
  | 'font'
  | 'object'
  | 'xmlhttprequest'
  | 'ping'
  | 'csp_report'
  | 'media'
  | 'websocket'
  | 'other';

/** Every supported resource type with a friendly label, in display order. */
export const RESOURCE_TYPES: { value: ResourceType; label: string }[] = [
  { value: 'main_frame', label: 'Pages' },
  { value: 'sub_frame', label: 'Frames' },
  { value: 'xmlhttprequest', label: 'Fetch/XHR' },
  { value: 'script', label: 'Scripts' },
  { value: 'stylesheet', label: 'Stylesheets' },
  { value: 'image', label: 'Images' },
  { value: 'font', label: 'Fonts' },
  { value: 'media', label: 'Media' },
  { value: 'websocket', label: 'WebSockets' },
  { value: 'object', label: 'Plugins' },
  { value: 'ping', label: 'Pings' },
  { value: 'csp_report', label: 'CSP reports' },
  { value: 'other', label: 'Other' },
];

const KNOWN = new Set<string>(RESOURCE_TYPES.map((t) => t.value));

export function isResourceType(value: unknown): value is ResourceType {
  return typeof value === 'string' && KNOWN.has(value);
}
