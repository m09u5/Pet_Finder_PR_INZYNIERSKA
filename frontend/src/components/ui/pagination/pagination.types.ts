export interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChangeAction: (page: number) => void;
}
