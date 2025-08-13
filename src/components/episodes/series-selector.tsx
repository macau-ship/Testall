"use client"

import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Content } from '@/lib/definitions';

interface SeriesSelectorProps {
    series: Content[];
    selectedSeriesId?: string;
}

export default function SeriesSelector({ series, selectedSeriesId }: SeriesSelectorProps) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const handleSeriesChange = (seriesId: string) => {
        const params = new URLSearchParams(searchParams);
        params.set('seriesId', seriesId);
        router.replace(`${pathname}?${params.toString()}`);
    }

    return (
        <Select onValueChange={handleSeriesChange} value={selectedSeriesId}>
            <SelectTrigger className="w-[280px]">
                <SelectValue placeholder="Select a series..." />
            </SelectTrigger>
            <SelectContent>
                {series.map(s => (
                    <SelectItem key={s.id} value={s.id}>{s.title}</SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}
