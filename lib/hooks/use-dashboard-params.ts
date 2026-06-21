import { useRouter, useSearchParams } from "next/navigation";
import { DocTableFilters } from "../api/schemas";

const DEFAULT_FILTERS: DocTableFilters = {
  sort_by: "created_at",
  sort_dir: "desc",
  page: 1,
  page_size: 20,
};

export function useDashboardParams(): [DocTableFilters, (patch: Partial<DocTableFilters>) => void] {
  const router = useRouter();
  const searchParams = useSearchParams();

  const filters: DocTableFilters = {
    status: searchParams.get("status") || undefined,
    sector: searchParams.get("sector") || undefined,
    decision: searchParams.get("decision") || undefined,
    fairness_flag: searchParams.get("fairness_flag") || undefined,
    anomaly_category: searchParams.get("anomaly_category") || undefined, // added for Phase 6
    search: searchParams.get("search") || undefined,
    date_from: searchParams.get("date_from") || undefined,
    date_to: searchParams.get("date_to") || undefined,
    sort_by: searchParams.get("sort_by") || DEFAULT_FILTERS.sort_by,
    sort_dir: (searchParams.get("sort_dir") || DEFAULT_FILTERS.sort_dir) as "asc" | "desc",
    page: Number(searchParams.get("page")) || DEFAULT_FILTERS.page,
    page_size: Number(searchParams.get("page_size")) || DEFAULT_FILTERS.page_size,
  };

  const setFilters = (patch: Partial<DocTableFilters>) => {
    const nextParams = new URLSearchParams(searchParams.toString());
    const merged = { ...filters, ...patch };

    const isFilterChanging = Object.keys(patch).some(
      (key) => key !== "page" && key !== "page_size" && key !== "sort_by" && key !== "sort_dir"
    );
    if (isFilterChanging && patch.page === undefined) {
      merged.page = 1;
    }

    Object.entries(merged).forEach(([key, value]) => {
      const isDefault =
        DEFAULT_FILTERS[key as keyof DocTableFilters] !== undefined &&
        DEFAULT_FILTERS[key as keyof DocTableFilters] === value;

      if (value !== undefined && value !== null && value !== "" && !isDefault) {
        nextParams.set(key, String(value));
      } else {
        nextParams.delete(key);
      }
    });

    const queryString = nextParams.toString();
    const newUrl = queryString ? `/dashboard?${queryString}` : "/dashboard";
    router.push(newUrl, { scroll: false });
  };

  return [filters, setFilters];
}
