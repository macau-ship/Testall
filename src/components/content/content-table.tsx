"use client";

import * as React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MoreHorizontal, ListVideo, Star } from 'lucide-react';
import type { Content, Category } from '@/lib/definitions';
import Image from 'next/image';
import Link from 'next/link';
import ContentFormSheet from './content-form-sheet';
import { deleteContent } from '@/lib/content-service';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { cn } from '@/lib/utils';

export default function ContentTable({ data, categories }: { data: Content[], categories: Category[] }) {
  const { toast } = useToast();
  const [isDeleting, setIsDeleting] = React.useState(false);

  const handleDelete = async (id: string) => {
    setIsDeleting(true);
    const result = await deleteContent(id);
    if (result.success) {
      toast({
        title: 'Success',
        description: 'Content deleted successfully!',
      });
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: result.error,
      });
    }
    setIsDeleting(false);
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[40%]">Title</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Genre</TableHead>
          <TableHead>Year</TableHead>
          <TableHead>
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((item) => (
          <TableRow key={item.id}>
            <TableCell>
              <div className="flex items-center gap-4">
                 <div className="relative">
                  <Image
                    src={item.posterUrl}
                    alt={item.title}
                    width={40}
                    height={60}
                    className="rounded-sm object-cover"
                    data-ai-hint="movie poster"
                  />
                  {item.isFeatured && (
                    <div className="absolute -top-2 -right-2 bg-primary rounded-full p-0.5">
                        <Star className="h-3 w-3 text-primary-foreground fill-primary-foreground" />
                    </div>
                  )}
                </div>
                <span className="font-medium">{item.title}</span>
              </div>
            </TableCell>
            <TableCell>
              <Badge variant={item.type === 'Movie' ? 'default' : 'secondary'}>
                {item.type}
              </Badge>
            </TableCell>
            <TableCell>
                <div className="flex flex-wrap gap-1">
                    {item.genres.map(g => <Badge key={g} variant="outline" className="text-xs">{g}</Badge>)}
                </div>
            </TableCell>
            <TableCell>{item.year}</TableCell>
            <TableCell>
              <div className="flex justify-end">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button aria-haspopup="true" size="icon" variant="ghost">
                      <MoreHorizontal className="h-4 w-4" />
                      <span className="sr-only">Toggle menu</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <ContentFormSheet content={item} categories={categories}>
                       <button className="relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 w-full">
                           Edit
                        </button>
                    </ContentFormSheet>
                    {item.type === 'Series' && (
                        <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem asChild>
                                <Link href={`/episodes?seriesId=${item.id}`} className="flex items-center gap-2">
                                    <ListVideo className="h-4 w-4" />
                                    Manage Episodes
                                </Link>
                            </DropdownMenuItem>
                        </>
                    )}
                    <DropdownMenuSeparator />
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <button className="relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 w-full text-destructive">
                          Delete
                        </button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the content.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDelete(item.id)} disabled={isDeleting}>
                            {isDeleting ? 'Deleting...' : 'Continue'}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
