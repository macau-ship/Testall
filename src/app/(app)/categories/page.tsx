import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle } from 'lucide-react';
import { getCategories } from '@/lib/category-service';
import CategoriesTable from '@/components/categories/categories-table';
import CategoryFormSheet from '@/components/categories/category-form-sheet';

export default async function CategoriesPage() {
  const categories = await getCategories();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Category Management</h1>
        <CategoryFormSheet>
            <Button>
            <PlusCircle className="mr-2 h-4 w-4" /> Add Category
            </Button>
        </CategoryFormSheet>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Genres</CardTitle>
          <CardDescription>Manage your content categories and genres.</CardDescription>
        </CardHeader>
        <CardContent>
          <CategoriesTable data={categories} />
        </CardContent>
      </Card>
    </div>
  );
}
