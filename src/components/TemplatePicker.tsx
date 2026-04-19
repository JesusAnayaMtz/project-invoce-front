import { Check, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';
import { TEMPLATES, type TemplateId } from '@/lib/pdf/templates';

type Props = {
  value: string;
  onChange: (id: TemplateId) => void;
};

export function TemplatePicker({ value, onChange }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      {TEMPLATES.map((t) => {
        const selected = value === t.id;
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => onChange(t.id)}
            className={cn(
              'relative text-left rounded-lg border overflow-hidden transition group',
              selected
                ? 'border-primary ring-2 ring-primary shadow-sm'
                : 'border-border hover:border-foreground/30',
            )}
          >
            {selected && (
              <div className="absolute top-2 right-2 size-6 rounded-full bg-primary text-primary-foreground grid place-items-center z-10">
                <Check className="size-3.5" />
              </div>
            )}
            <TemplatePreview id={t.id} accent={t.accent} />
            <div className="p-3 border-t bg-card">
              <div className="font-medium text-sm">{t.label}</div>
              <div className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                {t.description}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}

function TemplatePreview({ id, accent }: { id: TemplateId; accent: string }) {
  if (id === 'emerald') return <EmeraldPreview accent={accent} />;
  if (id === 'classic') return <ClassicPreview accent={accent} />;
  if (id === 'minimal') return <MinimalPreview />;
  return <ModernPreview accent={accent} />;
}

function Box({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return <div className={cn('rounded-sm', className)} style={style} />;
}

function EmeraldPreview({ accent }: { accent: string }) {
  return (
    <div className="bg-white p-4 aspect-[8.5/11] flex flex-col gap-2">
      <div className="flex items-start justify-between">
        <div>
          <Box className="h-2 w-16 mb-1" style={{ background: accent }} />
          <Box className="h-1 w-12 bg-zinc-300 mb-0.5" />
          <Box className="h-1 w-14 bg-zinc-300" />
        </div>
        <div className="text-right">
          <div
            className="text-[7px] tracking-widest font-bold"
            style={{ color: '#18181b' }}
          >
            INVOICE
          </div>
          <Box className="h-1 w-8 bg-zinc-300 ml-auto mt-1" />
        </div>
      </div>
      <div className="h-px bg-zinc-200" />
      <div className="grid grid-cols-2 gap-2">
        <div>
          <Box className="h-1 w-10 bg-zinc-300 mb-1" />
          <Box className="h-1 w-16 bg-zinc-400" />
        </div>
        <div>
          <Box className="h-1 w-10 bg-zinc-300 mb-1" />
          <Box className="h-1 w-16 bg-zinc-400" />
        </div>
      </div>
      <div className="space-y-1 mt-auto">
        <Box className="h-1 w-full bg-zinc-200" />
        <Box className="h-1 w-full bg-zinc-200" />
        <Box className="h-1 w-full bg-zinc-200" />
      </div>
      <div className="flex justify-end mt-1">
        <Box className="h-3 w-16 rounded" style={{ background: accent }} />
      </div>
    </div>
  );
}

function ClassicPreview({ accent }: { accent: string }) {
  return (
    <div className="bg-[#f9f7f2] p-4 aspect-[8.5/11] flex flex-col gap-2 font-serif">
      <div className="border-t-2 border-b pb-1.5 pt-1.5" style={{ borderColor: accent }}>
        <div className="text-center text-[9px] tracking-[0.4em] font-bold">
          INVOICE
        </div>
      </div>
      <div className="flex items-start justify-between mt-1">
        <div>
          <Box className="h-1.5 w-14 bg-zinc-700 mb-1" />
          <Box className="h-1 w-12 bg-zinc-400" />
          <Box className="h-1 w-10 bg-zinc-400 mt-0.5" />
        </div>
        <div className="border border-zinc-800 p-1.5 text-[6px] leading-tight">
          <div>INVOICE #</div>
          <div>DATE</div>
          <div>STATUS</div>
        </div>
      </div>
      <div className="border-t-2 border-b-2 border-zinc-800 h-1 my-1" />
      <div>
        <Box className="h-1 w-8 bg-zinc-500 mb-1" />
        <Box className="h-1.5 w-14 bg-zinc-700" />
      </div>
      <div className="mt-auto">
        <Box className="h-2 w-full bg-zinc-800 mb-0.5" />
        <Box className="h-1 w-full bg-zinc-200" />
        <Box className="h-1 w-full bg-[#f5f5f0]" />
        <Box className="h-1 w-full bg-zinc-200" />
      </div>
    </div>
  );
}

function MinimalPreview() {
  return (
    <div className="bg-white p-4 aspect-[8.5/11] flex flex-col gap-3">
      <div>
        <div className="text-[6px] tracking-[0.3em] text-zinc-400 mb-1">
          INVOICE
        </div>
        <Box className="h-3 w-20 bg-zinc-900" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Box className="h-1 w-8 bg-zinc-300" />
          <Box className="h-1 w-14 bg-zinc-700" />
          <Box className="h-1 w-12 bg-zinc-400" />
        </div>
        <div className="space-y-1">
          <Box className="h-1 w-8 bg-zinc-300" />
          <Box className="h-1 w-14 bg-zinc-700" />
          <Box className="h-1 w-12 bg-zinc-400" />
        </div>
      </div>
      <div className="h-px bg-zinc-200 my-1" />
      <div className="space-y-1.5">
        <Box className="h-1 w-full bg-zinc-200" />
        <Box className="h-1 w-full bg-zinc-200" />
      </div>
      <div className="mt-auto border-t border-zinc-900 pt-1 flex justify-between items-end">
        <Box className="h-1 w-10 bg-zinc-400" />
        <Box className="h-3 w-14 bg-zinc-900" />
      </div>
    </div>
  );
}

function ModernPreview({ accent }: { accent: string }) {
  return (
    <div className="bg-white aspect-[8.5/11] flex flex-col gap-0 overflow-hidden">
      <div
        className="p-3 flex items-start justify-between"
        style={{ background: accent }}
      >
        <div>
          <Box className="h-1.5 w-14 bg-white mb-1" />
          <Box className="h-1 w-10 bg-white/70" />
        </div>
        <div className="text-right">
          <FileText className="size-3 text-white/80 ml-auto mb-0.5" />
          <Box className="h-1 w-8 bg-white" />
        </div>
      </div>
      <div className="p-3 space-y-1.5 flex-1 flex flex-col">
        <div className="grid grid-cols-2 gap-2">
          <div
            className="rounded p-1.5"
            style={{ background: `${accent}15` }}
          >
            <Box className="h-1 w-8 mb-1" style={{ background: accent }} />
            <Box className="h-1 w-12 bg-zinc-400" />
          </div>
          <div
            className="rounded p-1.5"
            style={{ background: `${accent}15` }}
          >
            <Box className="h-1 w-8 mb-1" style={{ background: accent }} />
            <Box className="h-1 w-12 bg-zinc-400" />
          </div>
        </div>
        <div className="space-y-1">
          <div className="h-2 rounded-t" style={{ background: accent }} />
          <Box className="h-1 w-full bg-zinc-200" />
          <Box className="h-1 w-full bg-[#faf9ff]" />
          <Box className="h-1 w-full bg-zinc-200" />
        </div>
        <div
          className="ml-auto rounded p-1.5 mt-auto w-24"
          style={{ background: `${accent}15` }}
        >
          <div className="flex justify-between items-center">
            <Box className="h-1 w-6" style={{ background: accent }} />
            <Box className="h-2 w-10" style={{ background: accent }} />
          </div>
        </div>
      </div>
    </div>
  );
}
