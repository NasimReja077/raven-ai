import { RiArrowLeftSLine, RiArrowRightSLine, RiMoreLine } from "react-icons/ri";

import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

function Pagination({ className, ...props }) {
  return (
    <nav
      role="navigation"
      aria-label="Pagination"
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    />
  );
}

function PaginationContent({ className, ...props }) {
  return (
    <ul
      className={cn("flex flex-nowrap flex-row items-center gap-2", className)}
      {...props}
    />
  );
}

function PaginationItem({ className, ...props }) {
  return <li className={cn("shrink-0", className)} {...props} />;
}

function PaginationLink({
  className,
  isActive,
  size = "icon",
  ...props
}) {
  return (
    <a
      aria-current={isActive ? "page" : undefined}
      className={cn(
        buttonVariants({
          variant: isActive ? "default" : "outline",
          size,
        }),
        size === "icon"
          ? "size-10 rounded-xl"
          : "h-9 w-auto min-w-9 whitespace-nowrap rounded-xl",
        isActive &&
          "border-transparent shadow-none hover:bg-primary/90 hover:text-primary-foreground",
        className,
      )}
      {...props}
    />
  );
}

function PaginationPrevious({ className, ...props }) {
  return (
    <PaginationLink
      aria-label="Go to previous page"
      size="default"
      className={cn("gap-2 px-4", className)}
      {...props}
    >
      <RiArrowLeftSLine />
      <span className="hidden sm:inline">Previous</span>
    </PaginationLink>
  );
}

function PaginationNext({ className, ...props }) {
  return (
    <PaginationLink
      aria-label="Go to next page"
      size="default"
      className={cn("gap-2 px-4", className)}
      {...props}
    >
      <span className="hidden sm:inline">Next</span>
      <RiArrowRightSLine />
    </PaginationLink>
  );
}

function PaginationEllipsis({ className, ...props }) {
  return (
    <span
      aria-hidden
      className={cn("grid size-9 place-items-center text-muted-foreground", className)}
      {...props}
    >
      <RiMoreLine size={16} />
      <span className="sr-only">More pages</span>
    </span>
  );
}

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
};
