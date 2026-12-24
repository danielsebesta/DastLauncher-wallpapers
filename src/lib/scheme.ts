import {
  Hct,
  MaterialDynamicColors,
  SchemeTonalSpot,
  argbFromHex,
  hexFromArgb,
} from '@material/material-color-utilities';

export const DEFAULT_SEED = '#2F6F8F';

const roles = new MaterialDynamicColors();

const USED_ROLES = {
  primary: roles.primary(),
  'on-primary': roles.onPrimary(),
  secondary: roles.secondary(),
  'secondary-container': roles.secondaryContainer(),
  'on-secondary-container': roles.onSecondaryContainer(),
  surface: roles.surface(),
  'on-surface': roles.onSurface(),
  'on-surface-variant': roles.onSurfaceVariant(),
  'surface-container-low': roles.surfaceContainerLow(),
  'surface-container-high': roles.surfaceContainerHigh(),
  outline: roles.outline(),
  'outline-variant': roles.outlineVariant(),
  'primary-fixed': roles.primaryFixed(),
  'primary-fixed-dim': roles.primaryFixedDim(),
  'on-primary-fixed': roles.onPrimaryFixed(),
  'on-primary-fixed-variant': roles.onPrimaryFixedVariant(),
};

export type Role = keyof typeof USED_ROLES;

export function schemeFrom(seed: string, isDark: boolean) {
  const scheme = new SchemeTonalSpot(Hct.fromInt(argbFromHex(seed)), isDark, 0, '2021', 'phone');
  return Object.fromEntries(
    Object.entries(USED_ROLES).map(([role, color]) => [role, hexFromArgb(color.getArgb(scheme))]),
  ) as Record<Role, string>;
}

const declarations = (scheme: Record<Role, string>) =>
  Object.entries(scheme)
    .map(([role, hex]) => `--md-${role}:${hex}`)
    .join(';');

export function schemeCss(seed: string) {
  const light = declarations(schemeFrom(seed, false));
  const dark = declarations(schemeFrom(seed, true));
  return `:root{${light}}@media(prefers-color-scheme:dark){:root{${dark}}}`;
}
