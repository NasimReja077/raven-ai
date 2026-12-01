// src/components/layout/Topbar.jsx
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  RiSearchLine,
  RiAddLine,
  RiLinkM,
  RiUpload2Line,
  RiFolderAddLine,
  RiPriceTag3Line,
  RiMoonLine,
  RiSunLine,
  RiChat3Line,
} from "react-icons/ri";
import { HiOutlineSparkles } from "react-icons/hi2";
import { setSearch, setSemantic } from "../../app/ui.slice";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import SaveModal from "../../features/saves/components/SaveModal";
import UploadFileModal from "../common/UploadFileModal";
import CreateCollectionModal from "../common/CreateCollectionModal";
import CreateTagModal from "../common/CreateTagModal";
import { cn } from "../../lib/utils";
import { useTheme } from "@/hooks/useTheme";

export default function Topbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { search, semantic } = useSelector((s) => s.ui);
  const [modal, setModal] = useState(null);
  const { dark, toggle } = useTheme();

  return (
    <>
      <header className="sticky top-0 z-10 grid h-14 shrink-0 grid-cols-[minmax(0,1fr)_minmax(0,min(36rem,calc(100%_-_200px)))_minmax(0,1fr)] items-center gap-3 border-b border-border bg-background/90 px-3 backdrop-blur-sm">
        <div className="flex min-w-0 items-center gap-2">
          <SidebarTrigger className="text-muted-foreground hover:text-foreground shrink-0" />
          <Separator orientation="vertical" className="h-5 mx-0.5" />
        </div>

        {/* Search */}
        <div className="relative w-full min-w-0">
          <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-3.5 h-3.5 pointer-events-none" />
          <input
            type="text"
            placeholder={
              semantic ? "Describe what you saved… (AI)" : "Search saves…"
            }
            value={search}
            onChange={(e) => dispatch(setSearch(e.target.value))}
            className={cn(
              "w-full pl-8 pr-20 py-1.5 text-sm rounded-xl border bg-muted/50 text-foreground",
              "placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-ring",
              "border-input transition-all",
              semantic && "border-primary/50 bg-primary/5",
            )}
          />
          {/* AI toggle pill */}
          <button
            onClick={() => dispatch(setSemantic(!semantic))}
            className={cn(
              "absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-lg border transition-all",
              semantic
                ? "bg-primary text-primary-foreground border-primary shadow-sm"
                : "text-muted-foreground border-border hover:border-primary/50 hover:text-primary",
            )}
          >
            <HiOutlineSparkles size={10} />
            AI
          </button>
        </div>

        {/* Right controls */}
        <div className="flex min-w-0 items-center justify-self-end gap-1.5">
          <Button
            size="sm"
            variant="outline"
            onClick={() => navigate("/chat")}
            className="hidden h-8 gap-1.5 rounded-xl px-2.5 text-xs xl:flex"
          >
            <RiChat3Line size={14} />
            <span>Ask Raven</span>
          </Button>

          {/* Theme toggle */}
          <button
            onClick={toggle}
            className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-accent transition-all"
            title={dark ? "Light mode" : "Dark mode"}
          >
            {dark ? <RiSunLine size={15} /> : <RiMoonLine size={15} />}
          </button>

          {/* New dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                size="sm"
                className="gap-1.5 text-xs font-semibold h-8 px-2.5 rounded-xl"
              >
                <RiAddLine size={14} /> <span className="hidden xl:inline">New</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuLabel className="text-[10px] uppercase tracking-widest text-muted-foreground/60">
                Create
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => setModal("save")}
                className="gap-2 text-sm cursor-pointer"
              >
                <RiLinkM size={13} /> Save URL
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setModal("upload")}
                className="gap-2 text-sm cursor-pointer"
              >
                <RiUpload2Line size={13} /> Upload file
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => setModal("collection")}
                className="gap-2 text-sm cursor-pointer"
              >
                <RiFolderAddLine size={13} /> New collection
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setModal("tag")}
                className="gap-2 text-sm cursor-pointer"
              >
                <RiPriceTag3Line size={13} /> New tag
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Modals */}
      <SaveModal isOpen={modal === "save"} onClose={() => setModal(null)} />
      <UploadFileModal
        isOpen={modal === "upload"}
        onClose={() => setModal(null)}
      />
      <CreateCollectionModal
        isOpen={modal === "collection"}
        onClose={() => setModal(null)}
      />
      <CreateTagModal isOpen={modal === "tag"} onClose={() => setModal(null)} />
    </>
  );
}
