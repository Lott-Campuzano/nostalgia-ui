/**
 * Tipos compartidos de estados y contrato completo de capacidades de Nostalgia v1
 * aceptado por los 13 componentes compartidos en `@nostalgia/react`.
 */

import type {
  ColorMode,
  ContrastTier,
  ExpressiveVariant,
} from "../../../engines/pigmento/index.ts";
import type { NeutralFontPresetId, SerifaMood } from "../../../selectors/serifa/index.ts";
import type { EditableGlassOverrides, GlassPresetId } from "../../../src/glass/index.ts";
import type { BokehConfig } from "../../../engines/bokeh/index.ts";
import type {
  BakedLightOptions,
  BakedLightPreset,
  MaterialSurfaceKind,
  MaterialSurfaceOptions,
  ParticleKind,
  ParticleSheetOptions,
} from "../../../src/helpers/index.ts";
import type { NostalgiaSpringName } from "../../../src/motion/index.ts";

export type ComponentState =
  | "default"
  | "hover"
  | "active"
  | "focus-visible"
  | "disabled"
  | "loading"
  | "error"
  | "empty";

export interface StatefulProps {
  state?: ComponentState;
  loading?: boolean;
  error?: string | boolean;
  disabled?: boolean;
  empty?: boolean;
  emptyLabel?: string;
}

export interface PigmentoProp {
  accents?: string | readonly string[];
  mode?: ColorMode;
  variant?: ExpressiveVariant;
  contrast?: ContrastTier;
  opacity?: number;
}

export interface SerifaProp {
  fontPreset?: NeutralFontPresetId;
  seedFont?: string;
  mood?: SerifaMood;
}

export interface MotionCapabilityProp {
  spring?: NostalgiaSpringName;
  motionBlur?: boolean;
  maxBlurPx?: number;
  disabled?: boolean;
}

export interface GlassCapabilityProp extends EditableGlassOverrides {
  enabled?: boolean;
  preset?: GlassPresetId;
  mode?: "wrap" | "backdrop";
}

export interface LightCapabilityProp extends BakedLightOptions {
  preset?: BakedLightPreset;
  intensity?: number;
}

export interface MaterialCapabilityProp extends MaterialSurfaceOptions {
  kind?: MaterialSurfaceKind | string;
}

export interface ParticleCapabilityProp extends ParticleSheetOptions {
  kind?: ParticleKind;
}

/**
 * Contrato de capacidades completas que todos los 13 componentes compartidos
 * de Nostalgia v1 aceptan y degradan con accesibilidad intacta.
 */
export interface NostalgiaCapabilityProps {
  pigmento?: PigmentoProp;
  serifa?: SerifaProp;
  motionConfig?: MotionCapabilityProp;
  glass?: boolean | GlassPresetId | GlassCapabilityProp;
  bokeh?: boolean | Partial<BokehConfig>;
  light?: BakedLightPreset | LightCapabilityProp;
  material?: MaterialSurfaceKind | MaterialCapabilityProp;
  particles?: ParticleKind | ParticleCapabilityProp;
  /** Anula efectos ópticos pesados en esta instancia o hereda del contexto global. */
  lowPower?: boolean;
}

export function resolveComponentState(props: StatefulProps): ComponentState {
  if (props.state) return props.state;
  if (props.disabled) return "disabled";
  if (props.loading) return "loading";
  if (props.error) return "error";
  if (props.empty) return "empty";
  return "default";
}
