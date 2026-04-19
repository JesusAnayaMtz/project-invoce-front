import { ClassicTemplate } from './ClassicTemplate';
import { EmeraldTemplate } from './EmeraldTemplate';
import { MinimalTemplate } from './MinimalTemplate';
import { ModernTemplate } from './ModernTemplate';
import type { TemplateProps } from './shared';

export type TemplateId = 'emerald' | 'classic' | 'minimal' | 'modern';

export type TemplateMeta = {
  id: TemplateId;
  label: string;
  description: string;
  accent: string;
  component: React.ComponentType<TemplateProps>;
};

export const TEMPLATES: TemplateMeta[] = [
  {
    id: 'emerald',
    label: 'Emerald',
    description: 'Limpia y profesional, con acentos en verde.',
    accent: '#0d8a7a',
    component: EmeraldTemplate,
  },
  {
    id: 'classic',
    label: 'Classic',
    description: 'Estilo formal tipo papelería, tipografía con serifas.',
    accent: '#111111',
    component: ClassicTemplate,
  },
  {
    id: 'minimal',
    label: 'Minimal',
    description: 'Máximo espacio en blanco, sin colores, enfoque en contenido.',
    accent: '#0a0a0a',
    component: MinimalTemplate,
  },
  {
    id: 'modern',
    label: 'Modern',
    description: 'Banner de color, cards suaves, acentos en morado.',
    accent: '#6d28d9',
    component: ModernTemplate,
  },
];

export const DEFAULT_TEMPLATE: TemplateId = 'emerald';

export function getTemplate(id: string | null | undefined): TemplateMeta {
  return (
    TEMPLATES.find((t) => t.id === id) ??
    TEMPLATES.find((t) => t.id === DEFAULT_TEMPLATE)!
  );
}
