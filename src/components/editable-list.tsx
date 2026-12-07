import { Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface EditableListProps {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  emptyText: string;
}

export function EditableList({ label, items, onChange, emptyText }: EditableListProps) {
  return (
    <div className="space-y-2">
      {items.length === 0 && <p className="text-sm text-muted-foreground">{emptyText}</p>}
      {items.map((item, index) => (
        <div key={index} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-2">
          <span className="mt-2 flex size-6 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground">
            {index + 1}
          </span>
          <Textarea
            aria-label={`${label} ${index + 1}`}
            value={item}
            rows={2}
            onChange={(event) => onChange(items.map((old, i) => (i === index ? event.target.value : old)))}
            className="field-sizing-content min-h-10 resize-none bg-card"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Remove ${label} ${index + 1}`}
            onClick={() => onChange(items.filter((_, i) => i !== index))}
            className="text-muted-foreground"
          >
            <X />
          </Button>
        </div>
      ))}
      <Button type="button" variant="ghost" size="sm" onClick={() => onChange([...items, ""])}>
        <Plus /> Add item
      </Button>
    </div>
  );
}
