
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
import { useForm, useFieldArray, useWatch } from 'react-hook-form';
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
import { Checkbox } from '@/components/ui/checkbox';
import { Wand2, Loader2, Trash2, Star, Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { tagContent } from '@/ai/flows/tag-content';
import { findTrailer } from '@/ai/flows/find-trailer';
import { addContent, updateContent } from '@/lib/content-service';
import type { Content, Category } from '@/lib/definitions';
import { ScrollArea } from '../ui/scroll-area';
import { cn } from '@/lib/utils';
import { Switch } from '../ui/switch';
import { Label } from '../ui/label';

const videoSourceSchema = z.object({
  name: z.string().min(1, 'Server name is required'),
  url: z.string().url('Please enter a valid URL.'),
  isPrimary: z.boolean().default(false),
});

const downloadLinkSchema = z.object({
    name: z.string().min(1, 'Server name is required'),
    url: z.string().url('Please enter a valid URL.'),
});

const contentSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  type: z.enum(['Movie', 'Series']),
  genres: z.array(z.string()).refine(value => value.some(item => item), {
    message: "You have to select at least one genre.",
  }),
  releaseDate: z.string().min(1, 'Release date is required'),
  tags: z.string(), // comma separated
  posterUrl: z.string().url('Please enter a valid URL for the poster.'),
  backdropUrl: z.string().url('Please enter a valid URL for the backdrop.').optional().or(z.literal('')),
  cast: z.string(), // comma separated
  director: z.string().min(1, "Director is required"),
  country: z.string().min(1, "Country is required"),
  year: z.coerce.number().min(1888, "Year must be after 1888"),
  duration: z.coerce.number().min(1, "Duration is required"),
  rating: z.coerce.number().min(0).max(10),
  ageRating: z.string().min(1, "Age rating is required"),
  trailerUrl: z.string().url("Please enter a valid URL."),
  isFeatured: z.boolean().default(false),
  videoSources: z.array(videoSourceSchema).optional(),
  downloadLinks: z.array(downloadLinkSchema).optional(),
}).refine(data => {
    if (data.type === 'Movie') {
        const validSources = data.videoSources?.filter(source => source.url) ?? [];
        return validSources.length > 0;
    }
    return true;
}, {
    message: 'At least one video source is required for movies.',
    path: ['videoSources'],
});


type ContentFormValues = z.infer<typeof contentSchema>;

interface ContentFormSheetProps {
    children: ReactNode;
    content?: Content;
    categories: Category[];
}

export default function ContentFormSheet({ children, content, categories }: ContentFormSheetProps) {
  const [isGeneratingTags, setIsGeneratingTags] = useState(false);
  const [isFindingTrailer, setIsFindingTrailer] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const genreCategories = categories.filter(c => c.type === 'Genre');

  const form = useForm<ContentFormValues>({
    resolver: zodResolver(contentSchema),
    defaultValues: {
      title: content?.title || '',
      description: content?.description || '',
      type: content?.type || 'Movie',
      genres: content?.genres || [],
      releaseDate: content?.releaseDate ? new Date(content.releaseDate).toISOString().split('T')[0] : '',
      tags: content?.tags?.join(', ') || '',
      posterUrl: content?.posterUrl || '',
      backdropUrl: content?.backdropUrl || '',
      cast: content?.cast?.join(', ') || '',
      director: content?.director || '',
      country: content?.country || '',
      year: content?.year || new Date().getFullYear(),
      duration: content?.duration || 0,
      rating: content?.rating || 0,
      ageRating: content?.ageRating || 'PG-13',
      trailerUrl: content?.trailerUrl || '',
      isFeatured: content?.isFeatured || false,
      videoSources: content?.videoSources?.length ? content.videoSources : [{ name: '', url: '', isPrimary: true }],
      downloadLinks: content?.downloadLinks?.length ? content.downloadLinks : [{ name: '', url: '' }],
    },
  });

  const contentType = useWatch({ control: form.control, name: 'type' });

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

  const handleGenerateTags = async () => {
    const description = form.getValues('description');
    if (!description || description.length < 10) {
      form.setError('description', { message: 'Please provide a description of at least 10 characters.' });
      return;
    }
    setIsGeneratingTags(true);
    try {
      const result = await tagContent({ description });
      if (result.tags) {
        form.setValue('tags', result.tags.join(', '));
        toast({
            title: 'Success',
            description: 'Tags generated successfully!',
        });
      }
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to generate tags. Please try again.',
      });
    } finally {
      setIsGeneratingTags(false);
    }
  };

  const handleFindTrailer = async () => {
    const title = form.getValues('title');
    if (!title) {
        form.setError('title', { message: 'Please provide a title first.' });
        return;
    }
    setIsFindingTrailer(true);
    try {
        const result = await findTrailer({ title });
        if (result.url) {
            form.setValue('trailerUrl', result.url, { shouldValidate: true });
            toast({
                title: 'Success',
                description: 'Trailer URL found and filled in!',
            });
        }
    } catch (error) {
        console.error(error);
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Failed to find a trailer. Please try again.',
        });
    } finally {
        setIsFindingTrailer(false);
    }
  }
  
  const onSubmit = async (data: ContentFormValues) => {
    setIsSaving(true);
    const contentData = {
        ...data,
        tags: data.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
        cast: data.cast.split(',').map(actor => actor.trim()).filter(actor => actor),
        videoSources: data.videoSources?.filter(source => source.url && source.name),
        downloadLinks: data.downloadLinks?.filter(link => link.url && link.name),
    };

    if (data.type === 'Series') {
        delete (contentData as any).videoSources;
    }

    try {
        if(content) {
            await updateContent(content.id, contentData);
        } else {
            await addContent(contentData as Omit<Content, 'id'>);
        }
        
        toast({
            title: "Content Saved",
            description: `"${data.title}" has been saved.`
        });
        setOpen(false);
        form.reset();
    } catch (error) {
        toast({
            variant: "destructive",
            title: "Error saving content",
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
              <SheetTitle>{content ? 'Edit Content' : 'Add New Content'}</SheetTitle>
              <SheetDescription>
                Fill in the details for the movie or series. Click save when you're done.
              </SheetDescription>
            </SheetHeader>
            <ScrollArea className="flex-1 pr-6">
            <div className="py-4 space-y-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Cosmic Odyssey" {...field} />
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
                        <Textarea placeholder="A thrilling journey through space and time..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Type</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select content type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="Movie">Movie</SelectItem>
                              <SelectItem value="Series">Series</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                     <FormField
                        control={form.control}
                        name="genres"
                        render={() => (
                            <FormItem>
                                <FormLabel>Genres</FormLabel>
                                <ScrollArea className="h-24 rounded-md border p-4">
                                <div className="grid grid-cols-2 gap-2">
                                {genreCategories.map((item) => (
                                    <FormField
                                    key={item.id}
                                    control={form.control}
                                    name="genres"
                                    render={({ field }) => {
                                        return (
                                        <FormItem
                                            key={item.id}
                                            className="flex flex-row items-start space-x-3 space-y-0"
                                        >
                                            <FormControl>
                                            <Checkbox
                                                checked={field.value?.includes(item.name)}
                                                onCheckedChange={(checked) => {
                                                return checked
                                                    ? field.onChange([...(field.value || []), item.name])
                                                    : field.onChange(
                                                        field.value?.filter(
                                                        (value) => value !== item.name
                                                        )
                                                    )
                                                }}
                                            />
                                            </FormControl>
                                            <FormLabel className="font-normal">
                                                {item.name}
                                            </FormLabel>
                                        </FormItem>
                                        )
                                    }}
                                    />
                                ))}
                                </div>
                                </ScrollArea>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
                 <div className="grid grid-cols-2 gap-4">
                     <FormField
                      control={form.control}
                      name="posterUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Poster URL</FormLabel>
                          <FormControl>
                            <Input placeholder="https://image.tmdb.org/t/p/w500/..." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                     <FormField
                      control={form.control}
                      name="backdropUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Backdrop URL</FormLabel>
                          <FormControl>
                            <Input placeholder="https://image.tmdb.org/t/p/original/..." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                </div>
                 <div className="grid grid-cols-2 gap-4">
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
                     <FormField
                    control={form.control}
                    name="year"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Year</FormLabel>
                        <FormControl>
                            <Input type="number" placeholder="e.g. 2024" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <FormField
                        control={form.control}
                        name="director"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Director</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g. Christopher Nolan" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                    <FormField
                        control={form.control}
                        name="country"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Country</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g. South Korea" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                 </div>
                 <FormField
                  control={form.control}
                  name="cast"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cast</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Tom Hanks, Scarlett Johansson" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-3 gap-4">
                     <FormField
                        control={form.control}
                        name="duration"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Duration (mins)</FormLabel>
                            <FormControl>
                                <Input type="number" placeholder="e.g. 120" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                     <FormField
                        control={form.control}
                        name="rating"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Rating (IMDb)</FormLabel>
                            <FormControl>
                                <Input type="number" step="0.1" placeholder="e.g. 8.5" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                     <FormField
                        control={form.control}
                        name="ageRating"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Age Rating</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g. 18+" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                </div>
                 <FormField
                    control={form.control}
                    name="trailerUrl"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Trailer URL</FormLabel>
                        <div className="flex items-center gap-2">
                            <FormControl>
                                <Input placeholder="https://youtube.com/watch?v=..." {...field} />
                            </FormControl>
                            <Button type="button" variant="outline" size="icon" onClick={handleFindTrailer} disabled={isFindingTrailer}>
                                {isFindingTrailer ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
                                <span className="sr-only">Find Trailer with AI</span>
                            </Button>
                        </div>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                <FormField
                  control={form.control}
                  name="tags"
                  render={({ field }) => (
                    <FormItem>
                        <div className="flex items-center justify-between">
                            <FormLabel>Tags</FormLabel>
                            <Button type="button" variant="outline" size="sm" onClick={handleGenerateTags} disabled={isGeneratingTags}>
                                {isGeneratingTags ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
                                Generate with AI
                            </Button>
                        </div>
                      <FormControl>
                        <Input placeholder="e.g. space, adventure, aliens" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="isFeatured"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">
                          Featured Content
                        </FormLabel>
                        <FormMessage />
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />


                {contentType === 'Movie' && (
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
                )}
                
                {(contentType === 'Movie' || contentType === 'Series') && (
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
                )}
            </div>
            </ScrollArea>
            <SheetFooter className="mt-auto pt-4 border-t">
              <SheetClose asChild>
                <Button type="button" variant="outline">Cancel</Button>
              </SheetClose>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Save Content
              </Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
