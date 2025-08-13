import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle } from 'lucide-react';
import { getEpisodes } from '@/lib/episode-service';
import { getContent } from '@/lib/content-service';
import EpisodesTable from '@/components/episodes/episodes-table';
import EpisodeFormSheet from '@/components/episodes/episode-form-sheet';
import SeriesSelector from '@/components/episodes/series-selector';
import type { Content } from '@/lib/definitions';

export default async function EpisodesPage({ searchParams }: { searchParams: { seriesId?: string } }) {
  const allContent = await getContent();
  const series = allContent.filter(c => c.type === 'Series');
  
  const selectedSeriesId = searchParams.seriesId || (series.length > 0 ? series[0].id : undefined);
  
  const episodes = selectedSeriesId ? await getEpisodes(selectedSeriesId) : [];

  const selectedSeries = series.find(s => s.id === selectedSeriesId) as Content;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-3xl font-bold tracking-tight">Episode Management</h1>
            {selectedSeries && <p className="text-muted-foreground">Managing episodes for: {selectedSeries.title}</p>}
        </div>
        <div className="flex items-center gap-4">
            <SeriesSelector series={series} selectedSeriesId={selectedSeriesId} />
            <EpisodeFormSheet seriesId={selectedSeriesId} series={series}>
                <Button disabled={!selectedSeriesId}>
                    <PlusCircle className="mr-2 h-4 w-4" /> Add Episode
                </Button>
            </EpisodeFormSheet>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Episodes</CardTitle>
          <CardDescription>Manage episodes for the selected series.</CardDescription>
        </CardHeader>
        <CardContent>
            {selectedSeriesId ? (
                <EpisodesTable data={episodes} series={series} />
            ) : (
                <div className="text-center py-12 text-muted-foreground">
                    <p>No series found. Please add a series first.</p>
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
