import { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";

export function SearchWithSuggestions() {
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [, setLocation] = useLocation();
  const wrapperRef = useRef<HTMLDivElement>(null);

  const { data: allBrands } = trpc.brands.list.useQuery();

  // Filter brands based on search query
  const suggestions = searchQuery.trim()
    ? allBrands?.filter(brand =>
        brand.name.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 8) || []
    : [];

  // Close suggestions when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (query: string) => {
    if (query.trim()) {
      setLocation(`/search?q=${encodeURIComponent(query.trim())}`);
      setShowSuggestions(false);
      setSearchQuery("");
    }
  };

  const handleSuggestionClick = (brandSlug: string) => {
    setLocation(`/brand/${brandSlug}`);
    setShowSuggestions(false);
    setSearchQuery("");
  };

  return (
    <div ref={wrapperRef} className="relative flex-1">
      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4 z-10" />
      <Input
        type="text"
        placeholder="Cari produk..."
        value={searchQuery}
        onChange={(e) => {
          setSearchQuery(e.target.value);
          setShowSuggestions(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            handleSearch(searchQuery);
          }
        }}
        onFocus={() => setShowSuggestions(true)}
        className="pl-10 bg-secondary border-border"
      />

      {/* Suggestions Dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-lg shadow-lg max-h-96 overflow-y-auto z-50">
          {suggestions.map((brand) => (
            <button
              key={brand.id}
              onClick={() => handleSuggestionClick(brand.slug)}
              className="w-full px-4 py-3 text-left hover:bg-accent transition-colors flex items-center gap-3 border-b border-border last:border-b-0"
            >
              {brand.logoUrl && (
                <img
                  src={brand.logoUrl}
                  alt={brand.name}
                  className="w-10 h-10 rounded object-cover flex-shrink-0"
                />
              )}
              <div className="flex-1 min-w-0">
                <div className="font-medium text-foreground truncate">{brand.name}</div>
                <div className="text-sm text-muted-foreground">
                  {brand.categoryId === 1 && "Games"}
                  {brand.categoryId === 2 && "Vouchers"}
                  {brand.categoryId === 3 && "PPOB"}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* No results message */}
      {showSuggestions && searchQuery.trim() && suggestions.length === 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-lg shadow-lg p-4 z-50">
          <p className="text-muted-foreground text-center">
            Tidak ada produk yang cocok dengan "{searchQuery}"
          </p>
        </div>
      )}
    </div>
  );
}
