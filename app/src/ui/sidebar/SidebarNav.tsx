import type { HostSidebarItem } from '../../plugin-engine/load-plugins';
import { SidebarNavButton } from './SidebarNavButton';
import {PuzzlePiece01} from "@untitledui/icons"

type SidebarNavProps = {
  items: HostSidebarItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

export function SidebarNav({ items, selectedId, onSelect }: SidebarNavProps) {
  return (
    <nav class="flex flex-col gap-1">
      {items.map((item) => (
        <SidebarNavButton key={item.id} active={item.id === selectedId} onClick={() => onSelect(item.id)}>
          <PuzzlePiece01 size=".95rem" />
          {item.title}
        </SidebarNavButton>
      ))}
    </nav>
  );
}
