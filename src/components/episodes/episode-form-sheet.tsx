
"use client";

import { useState, type ReactNode } from 'react';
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
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Loader2, Trash2, Star, Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { addEpisode, updateEpisode } from '@/lib/episode-service';
import type { Episode, Content } from '@/lib/definitions';
import { cn } from '@/lib/utils';

const videoSourceSchema = z.object({
  name: z.string().min(1, 'Server name is required'),
  url: z.string().url('Please enter a valid URL.'),
  isPrimary: z.boolean().default(false),
});

const downloadLinkSchema = z.object({
    name: z.string().min(1, 'Server name is required'),
    url: z.string().url('Please enter a valid URL.'),
});

const episodeSchema = z.object({
  seriesId: z.string().min(1, 'Series is required'),
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  episodeNumber: z.coerce.number().min(1, 'Episode number must be at least 1'),
  releaseDate: z.string().min(1, 'Release date is required'),
  posterUrl: z.string().url().optional().or(z.literal('')),
  videoSources: z.array(videoSourceSchema).optional(),
  downloadLinks: z.array(downloadLinkSchema).optional(),
}).refine(data => {
    const validSources = data.videoSources?.filter(source => source.url) ?? [];
    return validSources.length > 0;
}, {
    message: 'At least one video source is required for episodes.',
    path: ['videoSources'],
});

type EpisodeFormValues = z.infer<typeof episodeSchema>;

interface EpisodeFormSheetProps {
    children: ReactNode;
    episode?: Episode;
    seriesId?: string;
    series: Content[];
}

export default function EpisodeFormSheet({ children, episode, seriesId, series }: EpisodeFormSheetProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm<EpisodeFormValues>({
    resolver: zodResolver(episodeSchema),
    defaultValues: {
      seriesId: episode?.seriesId || seriesId || '',
      title: episode?.title || '',
      description: episode?.description || '',
      episodeNumber: episode?.episodeNumber || 1,
      releaseDate: episode?.releaseDate ? new Date(episode.releaseDate).toISOString().split('T')[0] : '',
      posterUrl: episode?.posterUrl || '',
      videoSources: episode?.videoSources?.length ? episode.videoSources : [{ name: '', url: '', isPrimary: true }],
      downloadLinks: episode?.downloadLinks?.length ? episode.downloadLinks : [{ name: '', url: '' }],
    },
  });

  const { fields: videoSourceFields, append: appendVideoSource, remove: removeVideoSource, update: updateVideoSource } = useFieldArray({
    control: form.control,
    name: "videoSources",
  });
  
  const { fields: downloadLinkFields, append: appendDownloadLink, remove: removeDownloadLink } = useFieldArray({
    control: form.control,
    name: "downloadLinks",
  });

  const handleSetPrimary = (index: number) => {
    videoSourceFields.forEach((field, i) => {
        updateVideoSource(i, { ...field, isPrimary: i === index })
    });
  }

  const onSubmit = async (data: EpisodeFormValues) => {
    setIsSaving(true);
    
    try {
        const episodeData = {
            ...data,
            videoSources: data.videoSources?.filter(source => source.url),
            downloadLinks: data.downloadLinks?.filter(link => link.url)
        }

        if(episode) {
            await updateEpisode(episode.id, episodeData);
        } else {
            await addEpisode(episodeData as Omit<Episode, 'id'>);
        }
        
        toast({
            title: "Episode Saved",
            description: `"${data.title}" has been saved.`
        });
        setOpen(false);
        form.reset({ 
            seriesId: data.seriesId, 
            title: '', 
            description: '', 
            episodeNumber: data.episodeNumber + 1, 
            releaseDate: '',
            posterUrl: '',
            videoSources: [{ name: '', url: '', isPrimary: true }],
            downloadLinks: [{ name: '', url: '' }]
        });
    } catch (error) {
        toast({
            variant: "destructive",
            title: "Error saving episode",
            description: "An unexpected error occurred."
        });
    } finally {
        setIsSaving(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild onClick={() => setOpen(true)}>{children}</SheetTrigger>
      <SheetContent className="sm:max-w-3xl">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col h-full">
            <SheetHeader>
              <SheetTitle>{episode ? 'Edit Episode' : 'Add New Episode'}</SheetTitle>
              <SheetDescription>
                Fill in the details for the episode. Click save when you're done.
              </SheetDescription>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-6">
                <FormField
                  control={form.control}
                  name="seriesId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Series</FormLabel>
                       <Select onValueChange={field.onChange} defaultValue={field.value} disabled={!!episode}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a series" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {series.map(s => <SelectItem key={s.id} value={s.id}>{s.title}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., The Beginning" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea placeholder="A summary of what happens in the episode." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                     <FormField
                        control={form.control}
                        name="episodeNumber"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Episode Number</FormLabel>
                            <FormControl>
                                <Input type="number" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                    <FormField
                    control={form.control}
                    name="releaseDate"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Release Date</FormLabel>
                        <FormControl>
                            <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                </div>
                 <FormField
                  control={form.control}
                  name="posterUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Thumbnail URL</FormLabel>
                      <FormControl>
                        <Input placeholder="https://placehold.co/400x225.png" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="space-y-4 rounded-md border p-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-lg font-medium">Video Sources</h3>
                         <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => appendVideoSource({ name: '', url: '', isPrimary: false })}
                        >
                            Add Source
                        </Button>
                    </div>
                    
                    {videoSourceFields.map((item, index) => (
                        <div key={item.id} className="flex items-end gap-2">
                             <FormField
                                control={form.control}
                                name={`videoSources.${index}.name`}
                                render={({ field }) => (
                                    <FormItem className="w-1/3">
                                        <FormLabel className={cn(index !== 0 && "sr-only")}>
                                            Server Name
                                        </FormLabel>
                                        <FormControl>
                                            <Input placeholder="e.g. Main Server" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                             <FormField
                                control={form.control}
                                name={`videoSources.${index}.url`}
                                render={({ field }) => (
                                    <FormItem className="flex-grow">
                                    <FormLabel className={cn(index !== 0 && "sr-only")}>
                                        Source URL
                                    </FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                                <Star className={cn("h-4 w-4 text-muted-foreground", item.isPrimary && "text-yellow-500 fill-yellow-500")} />
                                            </div>
                                            <Input placeholder="https://example.com/video.mp4" {...field} className="pl-10" />
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                             <FormField
                                control={form.control}
                                name={`videoSources.${index}.isPrimary`}
                                render={({ field }) => (
                                    <FormItem className="flex flex-col items-center justify-center gap-2 pb-1">
                                        <FormControl>
                                            <Button type="button" variant={field.value ? 'secondary' : 'ghost'} size="icon" onClick={() => handleSetPrimary(index)} title="Set as primary source">
                                                <Star className={cn("h-5 w-5", field.value ? "text-yellow-500 fill-yellow-500" : "text-muted-foreground")} />
                                            </Button>
                                        </FormControl>
                                    </FormItem>
                                )}
                                />
                            <Button type="button" variant="destructive" size="icon" onClick={() => removeVideoSource(index)} disabled={videoSourceFields.length <= 1}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    ))}
                    <FormMessage>{form.formState.errors.videoSources?.message}</FormMessage>
                </div>
                
                <div className="space-y-4 rounded-md border p-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-lg font-medium">Download Links</h3>
                         <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => appendDownloadLink({ name: '', url: '' })}
                        >
                            Add Link
                        </Button>
                    </div>
                    
                    {downloadLinkFields.map((item, index) => (
                        <div key={item.id} className="flex items-end gap-2">
                             <FormField
                                control={form.control}
                                name={`downloadLinks.${index}.name`}
                                render={({ field }) => (
                                    <FormItem className="w-1/3">
                                        <FormLabel className={cn(index !== 0 && "sr-only")}>
                                            Server Name
                                        </FormLabel>
                                        <FormControl>
                                            <Input placeholder="e.g. Google Drive" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                             <FormField
                                control={form.control}
                                name={`downloadLinks.${index}.url`}
                                render={({ field }) => (
                                    <FormItem className="flex-grow">
                                    <FormLabel className={cn(index !== 0 && "sr-only")}>
                                        Download URL
                                    </FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                                <Download className="h-4 w-4 text-muted-foreground" />
                                            </div>
                                            <Input placeholder="https://example.com/file.zip" {...field} className="pl-10" />
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <Button type="button" variant="destructive" size="icon" onClick={() => removeDownloadLink(index)}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    ))}
                </div>
            </div>
            <SheetFooter className="mt-auto pt-4 border-t">
              <SheetClose asChild>
                <Button type="button" variant="outline">Cancel</Button>
              </SheetClose>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Save Episode
              </Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
