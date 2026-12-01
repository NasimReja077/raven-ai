// src/features/saves/pages/AllSavesPage.jsx
//
// FIX: Semantic search was not sending the "semantic" query param correctly.
// The params object was building `semantic: "true"` only when search was present,
// but the useSaves hook received it and the backend needed it as a query param.
// Also: clicking a SaveCard now navigates to /saves/:id instead of opening a panel.

import { useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useSaves, useResurface } from "../hooks/useSaves";
import { useDebounce } from "../../../hooks/useDebounce";
import SaveCard from "../../../components/common/SaveCard";
import FilterTabs from "../../../components/common/FilterTabs";
import { SaveCardSkeleton } from "../../../components/ui/skeleton";
import { EmptyState } from "../../../components/ui/EmptyState";
import ResurfaceCard from "../components/ResurfaceCard";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { RiSaveLine } from "react-icons/ri";

const PAGE_SIZE = 12;

export default function AllSavesPage() {
  const { search, semantic, activeType } = useSelector((s) => s.ui);
  const debouncedSearch = useDebounce(search, 400);
  const [pageState, setPageState] = useState({ filterKey: "", page: 1 });
  const nav = useNavigate();
  const filterKey = JSON.stringify([search, semantic, activeType]);
  const page = pageState.filterKey === filterKey ? pageState.page : 1;
  const setPage = (nextPage) => setPageState({ filterKey, page: nextPage });

  // FIX: Always include semantic param when search is present.
  // Backend uses `semantic === "true"` to switch to vector search.
  const params = {
    page,
    limit: PAGE_SIZE,
    ...(debouncedSearch && {
      search: debouncedSearch,
      semantic: semantic ? "true" : "false",
    }),
    ...(activeType !== "all" && { type: activeType }),
  };

  const { data, isLoading } = useSaves(params);
  const { data: resurface = [] } = useResurface(3);
  const saves = data?.saves || [];
  const pagination = data?.pagination;
  const totalSaves = pagination?.total ?? saves.length;
  const totalPages = pagination?.totalPages ?? 1;
  const getVisiblePages = () => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, index) => index + 1);
    }
    if (page <= 3) return [1, 2, 3, 4, "ellipsis", totalPages];
    if (page >= totalPages - 2) {
      return [1, "ellipsis", totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    }
    return [1, "ellipsis", page - 1, page, page + 1, "ellipsis", totalPages];
  };
  const visiblePages = getVisiblePages();

  const handleCardClick = (save) => {
    // Open side panel on desktop, navigate on mobile (or just always navigate)
    nav(`/saves/${save._id}`);
  };

  return (
    <div className="flex h-full gap-4">
      <div className="flex-1 min-w-0 space-y-4">
        {/* Resurfaced memories */}
        {!debouncedSearch && resurface.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2">
              ✨ Resurfaced Memories
            </p>
            <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
              {resurface.map((s) => (
                <ResurfaceCard key={s._id} save={s} onClick={handleCardClick} />
              ))}
            </div>
          </div>
        )}

        {/* Stats pill when searching */}
        {debouncedSearch && (
          <div className="flex items-center gap-2">
            <p className="text-xs text-muted-foreground">
              {isLoading ? "Searching…" : `${totalSaves} result${totalSaves !== 1 ? "s" : ""}`}
              {semantic && <span className="ml-1 text-violet-400">(AI semantic)</span>}
            </p>
          </div>
        )}

        {/* Filters (hidden when searching) */}
        {!debouncedSearch && <FilterTabs />}

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {[...Array(PAGE_SIZE)].map((_, i) => <SaveCardSkeleton key={i} />)}
          </div>
        ) : saves.length === 0 ? (
          <EmptyState
            icon={RiSaveLine}
            title={debouncedSearch ? "No results found" : "No saves yet"}
            description={
              debouncedSearch
                ? semantic
                  ? "Try different keywords or disable AI search."
                  : "Try different keywords or enable AI search."
                : "Save your first link, article, or file to get started."
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {saves.map((save) => (
                <SaveCard key={save._id} save={save} onClick={handleCardClick} />
              ))}
            </div>
            <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-border/70 bg-card/50 px-4 py-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-5">
              <p className="m-0 text-xs text-muted-foreground" aria-live="polite">
                Showing {(page - 1) * PAGE_SIZE + 1}–
                {Math.min(page * PAGE_SIZE, totalSaves)} of {totalSaves} saves
              </p>
              {totalPages > 1 && (
                <Pagination className="mx-0 w-full max-w-full justify-start overflow-x-auto py-0.5 sm:w-auto sm:justify-end">
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        href="#"
                        onClick={(event) => {
                          event.preventDefault();
                          if (page > 1 && !isLoading) setPage(page - 1);
                        }}
                        aria-disabled={page <= 1 || isLoading}
                        tabIndex={page <= 1 || isLoading ? -1 : undefined}
                        className={
                          page <= 1 || isLoading
                            ? "pointer-events-none opacity-50"
                            : undefined
                        }
                      />
                    </PaginationItem>
                    {visiblePages.map((visiblePage, index) =>
                      visiblePage === "ellipsis" ? (
                        <PaginationItem key={`ellipsis-${index}`}>
                          <PaginationEllipsis />
                        </PaginationItem>
                      ) : (
                        <PaginationItem key={visiblePage}>
                          <PaginationLink
                            href="#"
                            isActive={visiblePage === page}
                            onClick={(event) => {
                              event.preventDefault();
                              if (!isLoading) setPage(visiblePage);
                            }}
                          >
                            {visiblePage}
                          </PaginationLink>
                        </PaginationItem>
                      ),
                    )}
                    <PaginationItem>
                      <PaginationNext
                        href="#"
                        onClick={(event) => {
                          event.preventDefault();
                          if (page < totalPages && !isLoading) setPage(page + 1);
                        }}
                        aria-disabled={page >= totalPages || isLoading}
                        tabIndex={page >= totalPages || isLoading ? -1 : undefined}
                        className={
                          page >= totalPages || isLoading
                            ? "pointer-events-none opacity-50"
                            : undefined
                        }
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}