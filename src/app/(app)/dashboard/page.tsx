import StatCard from '@/components/dashboard/stat-card';
import ContentChart from '@/components/dashboard/content-chart';
import { Film, Users, Shapes } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { getContent } from '@/lib/content-service';
import { getCategories } from '@/lib/category-service';
import { mockUsers } from '@/lib/data';

export default async function DashboardPage() {
  const content = await getContent();
  const categories = await getCategories();
  const users = mockUsers;
  const recentContent = content.slice(0, 5);

  return (
    <div className="flex-1 space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <StatCard title="Total Content" value={content.length} icon={Film} />
        <StatCard title="Total Users" value={users.length} icon={Users} />
        <StatCard title="Total Categories" value={categories.length} icon={Shapes} />
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <ContentChart />
        <Card className="col-span-1 lg:col-span-3">
          <CardHeader>
            <CardTitle>Recent Content</CardTitle>
            <CardDescription>
              Recently added movies and series.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead className="hidden md:table-cell">Type</TableHead>
                  <TableHead>Genre</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentContent.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="flex items-center gap-4">
                        <Image
                          src={item.posterUrl}
                          alt={item.title}
                          width={40}
                          height={60}
                          className="rounded-sm object-cover"
                          data-ai-hint="movie poster"
                        />
                        <span className="font-medium">{item.title}</span>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Badge variant={item.type === 'Movie' ? 'default' : 'secondary'}>
                        {item.type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                        <div className="flex flex-wrap gap-1">
                            {item.genres.slice(0, 2).map(g => <Badge key={g} variant="outline" className="text-xs">{g}</Badge>)}
                        </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
