import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Calculator, Menu, X, Search } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { SearchWithSuggestions } from "@/components/SearchWithSuggestions";


export default function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [, setLocation] = useLocation();
  const { data: settings } = trpc.settings.getAll.useQuery();
  const logoUrl = settings?.find(s => s.key === 'logo_url')?.value || '';

  return (
    <nav className="bg-card border-b border-border sticky top-0 z-50">
      <div className="container">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            {logoUrl ? (
              <img src={logoUrl} alt="Logo" className="w-10 h-10 rounded-lg object-cover" />
            ) : (
              <div className="w-10 h-10 gaming-gradient rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">L</span>
              </div>
            )}
            <span className="text-xl font-bold text-foreground hidden sm:inline">
              Lootsphere ID
            </span>
          </Link>

          {/* Search Bar - Visible on all devices */}
          <div className="flex items-center space-x-4 flex-1 max-w-md md:max-w-2xl mx-4 md:mx-8">
            <SearchWithSuggestions />
          </div>

          {/* Desktop Menu Items */}
          <div className="hidden md:flex items-center space-x-4">
            <Link href="/check-transaction" className="text-foreground hover:text-primary transition-colors">
              Cek Transaksi
            </Link>


            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="text-foreground">
                  <img src="https://files.manuscdn.com/user_upload_by_module/session_file/310519663330970657/KzyfdXenodhEbNsD.png" alt="MLBB" className="h-4 w-4 mr-2" />
                  Kalkulator MLBB
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem 
                  className="w-full cursor-pointer"
                  onClick={() => setLocation('/calculator/winrate')}
                >
                  Win Rate
                </DropdownMenuItem>
                <DropdownMenuItem 
                  className="w-full cursor-pointer"
                  onClick={() => setLocation('/calculator/magic-wheel')}
                >
                  Magic Wheel
                </DropdownMenuItem>
                <DropdownMenuItem 
                  className="w-full cursor-pointer"
                  onClick={() => setLocation('/calculator/zodiac')}
                >
                  Zodiac Skins
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="sm"
            className="md:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden pb-4 space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                type="text"
                placeholder="Cari produk..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-secondary border-border"
              />
            </div>

            <div className="space-y-2">
              <Link href="/check-transaction" className="block py-2 text-foreground hover:text-primary transition-colors">
                Cek Transaksi
              </Link>
              
              <div className="text-sm font-semibold text-muted-foreground py-2 flex items-center gap-2">
                <img src="https://files.manuscdn.com/user_upload_by_module/session_file/310519663330970657/KzyfdXenodhEbNsD.png" alt="MLBB" className="h-4 w-4" />
                Kalkulator MLBB
              </div>
              <Link href="/calculator/winrate" className="block py-2 pl-4 text-foreground hover:text-primary transition-colors">
                Win Rate
              </Link>
              <Link href="/calculator/magic-wheel" className="block py-2 pl-4 text-foreground hover:text-primary transition-colors">
                Magic Wheel
              </Link>
              <Link href="/calculator/zodiac" className="block py-2 pl-4 text-foreground hover:text-primary transition-colors">
                Zodiac Skins
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
