"use client";

import { useState, type ReactNode, useTransition } from 'react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
  SheetClose
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Search, Import } from 'lucide-react';
import { searchTmdbFlow, importFromTmdb } from '@/ai/flows/import-from-tmdb';
import type { TmdbSearchResult } from '@/lib/definitions';
import Image from 'next/image';
import { Badge } from '../ui/badge';

interface TmdbImportSheetProps {
    children: ReactNode;
}

export default function TmdbImportSheet({ children }: TmdbImportSheetProps) {
  const [isSearching, setIsSearching] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<TmdbSearchResult[]>([]);
  const { toast } = useToast();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query) return;
    setIsSearching(true);
    setResults([]);
    try {
      const response = await searchTmdbFlow({ query });
      setResults(response.results);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error searching TMDB",
        description: "An unexpected error occurred while searching.",
      });
    } finally {
      setIsSearching(false);
    }
  };

  const handleImport = async (tmdbId: number, mediaType: 'movie' | 'tv', title: string) => {
    setIsImporting(true);
    try {
        await importFromTmdb({ tmdbId, mediaType });
        toast({
            title: "Import Successful",
            description: `"${title}" has been imported successfully.`
        });
        setOpen(false);
        setQuery('');
        setResults([]);
    } catch (error) {
         toast({
            variant: "destructive",
            title: "Error importing content",
            description: (error as Error).message || "An unexpected error occurred.",
        });
    } finally {
        setIsImporting(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild onClick={() => setOpen(true)}>{children}</SheetTrigger>
      <SheetContent className="sm:max-w-2xl">
        <div className="flex flex-col h-full">
            <SheetHeader>
              <SheetTitle>Import from TMDB</SheetTitle>
              <SheetDescription>
                Search for a movie or series on The Movie Database and import it directly.
              </SheetDescription>
            </SheetHeader>
            <form onSubmit={handleSearch} className="py-4 flex gap-2">
                <Input 
                    placeholder="Search for a movie or TV show..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
                <Button type="submit" disabled={isSearching || !query}>
                    {isSearching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                </Button>
            </form>

            <div className="flex-1 overflow-y-auto pr-2">
                {isSearching && (
                    <div className="flex justify-center items-center h-full">
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    </div>
                )}
                <div className="space-y-4">
                    {results.map(item => (
                        <div key={item.id} className="flex gap-4 p-2 border rounded-md">
                            <Image 
                                src={item.poster_path ? `https://image.tmdb.org/t/p/w200${item.poster_path}` : "https://placehold.co/100x150.png"}
                                alt={item.title}
                                width={100}
                                height={150}
                                className="rounded-md"
                            />
                            <div className="flex-1">
                                <h3 className="font-bold text-lg">{item.title}</h3>
                                {item.release_date && (
                                    <p className="text-sm text-muted-foreground">{new Date(item.release_date).getFullYear()}</p>
                                )}
                                <Badge variant="outline" className="capitalize mt-2">{item.media_type}</Badge>
                            </div>
                             <Button size="sm" onClick={() => handleImport(item.id, item.media_type, item.title)} disabled={isImporting}>
                                {isImporting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Import className="mr-2 h-4 w-4" />}
                                Import
                            </Button>
                        </div>
                    ))}
                </div>

            </div>

            <SheetFooter className="mt-auto pt-4 border-t">
              <SheetClose asChild>
                <Button type="button" variant="outline">Close</Button>
              </SheetClose>
            </SheetFooter>
        </div>
      </SheetContent>
    </Sheet>
  );
}
