export const ICONS = {
  back: '<path d="M14.5 6.5 9 12l5.5 5.5"/>',
  language:
    '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.1 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.1-3.6-8.5s1.2-6.2 3.6-8.5Z"/>',
  check: '<path d="m5.5 12.5 4.3 4.3 8.7-9.3"/>',
  download: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
  search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m14.8 14.8 5 5"/>',
  star: '<path fill="currentColor" d="m12 4 2.4 5.1 5.6.7-4.1 3.9 1 5.5-4.9-2.7-4.9 2.7 1-5.5L4 9.8l5.6-.7Z"/>',
  settings:
    '<circle cx="12" cy="12" r="2.6"/><path d="M10.4 3.5h3.2l.6 2.4 2.1 1.2 2.4-.7 1.6 2.8-1.8 1.7v2.2l1.8 1.7-1.6 2.8-2.4-.7-2.1 1.2-.6 2.4h-3.2l-.6-2.4-2.1-1.2-2.4.7-1.6-2.8 1.8-1.7v-2.2L3.7 9.2l1.6-2.8 2.4.7 2.1-1.2Z"/>',
  phone:
    '<path d="M6.6 4.5h2.2l1.4 3.8-1.9 1.4a11.5 11.5 0 0 0 6 6l1.4-1.9 3.8 1.4v2.2a2.1 2.1 0 0 1-2.2 2.1A13.6 13.6 0 0 1 4.5 6.7a2.1 2.1 0 0 1 2.1-2.2Z"/>',
  messages:
    '<path d="M6.5 5h11A2.5 2.5 0 0 1 20 7.5v6a2.5 2.5 0 0 1-2.5 2.5H9.5L5.5 19.5V16A2.5 2.5 0 0 1 4 13.5v-6A2.5 2.5 0 0 1 6.5 5Z"/>',
  camera:
    '<path d="M6.5 7.5h1.7L9.5 5.5h5l1.3 2h1.7A2.5 2.5 0 0 1 20 10v6.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5V10a2.5 2.5 0 0 1 2.5-2.5Z"/><circle cx="12" cy="13" r="3"/>',
  calendar:
    '<path d="M7 5.5h10a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7.5a2 2 0 0 1 2-2ZM5 10h14M8.5 3.8v3M15.5 3.8v3"/>',
  music:
    '<path d="M9.5 16.5v-10l8-1.7v9.7"/><circle cx="7.3" cy="16.5" r="2.2"/><circle cx="15.3" cy="14.5" r="2.2"/>',
  maps: '<path d="M12 20.5c4-4.3 6-7.7 6-10.3a6 6 0 0 0-12 0c0 2.6 2 6 6 10.3Z"/><circle cx="12" cy="10.2" r="2"/>',
  homeScreen:
    '<rect x="6" y="3" width="12" height="18" rx="2.5"/><path d="M10 8h4M10 12h4M10 16h4"/>',
  wifi: '<path fill="currentColor" stroke="none" d="M12 20 2 8.6a14.4 14.4 0 0 1 20 0Z"/>',
  battery:
    '<path fill="currentColor" stroke="none" d="M10 2.5h4v2h1.5a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 20V6a1.5 1.5 0 0 1 1.5-1.5H10Z"/>',
  picture:
    '<rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="m5 17.5 4.5-5 3.5 3.5 2-2 4 4M15 8.8v.01"/>',
} as const;

export type IconName = keyof typeof ICONS;
