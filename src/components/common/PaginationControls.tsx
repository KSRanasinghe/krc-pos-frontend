import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationControlsProps {
  page: number; // 0-indexed, matches the backend
  totalPages: number;
  totalElements: number;
  onPageChange: (page: number) => void;
}

//shown under a paginated table - prev/next plus a "Page X of Y (N total)" label
function PaginationControls({ page, totalPages, totalElements, onPageChange }: PaginationControlsProps) {
  if (totalElements === 0) return null;

  return (
    <div className="flex items-center justify-end gap-3 pt-3">
      <span className="text-sm text-muted-foreground">
        Page {page + 1} of {totalPages} ({totalElements} total)
      </span>
      <Button
        variant="outline"
        size="icon-sm"
        type="button"
        disabled={page <= 0}
        onClick={() => onPageChange(page - 1)}
      >
        <ChevronLeft size={16} />
      </Button>
      <Button
        variant="outline"
        size="icon-sm"
        type="button"
        disabled={page + 1 >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        <ChevronRight size={16} />
      </Button>
    </div>
  );
}

export default PaginationControls;
