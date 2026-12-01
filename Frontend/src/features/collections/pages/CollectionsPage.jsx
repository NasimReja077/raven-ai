import { useState } from "react";
import { Link } from "react-router-dom";
import { RiFolderAddLine, RiFolderLine } from "react-icons/ri";
import { Button } from "@/components/ui/button";
import { EmptyState } from "../../../components/ui/EmptyState";
import CreateCollectionModal from "../../../components/common/CreateCollectionModal";
import { getIcon } from "../../../components/common/IconMap";
import { useCollections } from "../hooks/useCollections";

export default function CollectionsPage() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const { data: collections = [], isLoading, isError, error } = useCollections();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-foreground">Collections</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Organize your saved knowledge into collections.
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          className="gap-2 rounded-xl"
          onClick={() => setIsCreateOpen(true)}
        >
          <RiFolderAddLine />
          New collection
        </Button>
      </header>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, index) => (
            <div
              key={index}
              className="h-24 animate-pulse rounded-2xl border border-border bg-muted/40"
            />
          ))}
        </div>
      ) : isError ? (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error?.response?.data?.message || error?.message || "Could not load collections."}
        </p>
      ) : collections.length === 0 ? (
        <EmptyState
          icon={RiFolderLine}
          title="No collections yet"
          description="Create a collection to organize your saved links, notes, and files."
          action={
            <Button
              type="button"
              size="sm"
              className="gap-2 rounded-xl"
              onClick={() => setIsCreateOpen(true)}
            >
              <RiFolderAddLine />
              Create collection
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {collections.map((collection) => (
            <Link
              key={collection._id}
              to={`/collections/${collection._id}`}
              className="group flex min-w-0 items-center gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-accent/30"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-xl text-primary">
                {getIcon(collection.icon)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-foreground">
                  {collection.name}
                </span>
                {collection.description && (
                  <span className="mt-1 block truncate text-xs text-muted-foreground">
                    {collection.description}
                  </span>
                )}
              </span>
              <span className="shrink-0 text-xs text-muted-foreground">
                {collection.itemCount ?? 0} saves
              </span>
            </Link>
          ))}
        </div>
      )}

      <CreateCollectionModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
      />
    </div>
  );
}
