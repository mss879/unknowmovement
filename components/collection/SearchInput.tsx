"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { SearchIcon } from "@/components/ui/icons";

/** Search box on /search. Submits to the same route as a GET-style query. */
export function SearchInput({ defaultValue = "" }: { defaultValue?: string }) {
  const router = useRouter();
  const [value, setValue] = useState(defaultValue);

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const q = value.trim();
        router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
      }}
      className="flex max-w-md items-center gap-3 border-b border-line pb-2 focus-within:border-ink"
    >
      <SearchIcon className="shrink-0 text-fog" />
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        type="search"
        name="q"
        autoFocus
        placeholder="Search jerseys, bibs, caps…"
        aria-label="Search products"
        className="w-full bg-transparent py-1 text-sm placeholder:text-fog focus:outline-none"
      />
      <button type="submit" className="label shrink-0 text-fog hover:text-ink">
        Go
      </button>
    </form>
  );
}
