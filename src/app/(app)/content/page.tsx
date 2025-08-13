import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import ContentTable from '@/components/content/content-table';
import { PlusCircle, Upload } from 'lucide-react';
import ContentFormSheet from '@/components/content/content-form-sheet';
import { getContent } from '@/lib/content-service';
import { getCategories } from '@/lib/category-service';
import TmdbImportSheet from '@/components/content/tmdb-import-sheet';

export default async function ContentPage() {
  const content = await getContent();
  const categories = await getCategories();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Content Management</h1>
        <div className='flex items-center gap-2'>
            <TmdbImportSheet>
                <Button variant="outline">
                    <Upload className="mr-2 h-4 w-4" /> Import from TMDB
                </Button>
            </TmdbImportSheet>
            <ContentFormSheet categories={categories}>
                <Button>
                    <PlusCircle className="mr-2 h-4 w-4" /> Add Content
                </Button>
            </ContentFormSheet>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Movies & Series</CardTitle>
          <CardDescription>Manage your content library. Edit or delete existing content.</CardDescription>
        </CardHeader>
        <CardContent>
          <ContentTable data={content} categories={categories} />
        </CardContent>
      </Card>
    </div>
  );
}
