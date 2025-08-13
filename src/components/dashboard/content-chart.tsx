"use client";

import { useMemo } from 'react';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

type ChartData = { name: string; total: number };

const generateChartData = (): ChartData[] => {
    return [
        { name: 'Jan', total: Math.floor(Math.random() * 50) + 10 },
        { name: 'Feb', total: Math.floor(Math.random() * 50) + 10 },
        { name: 'Mar', total: Math.floor(Math.random() * 50) + 10 },
        { name: 'Apr', total: Math.floor(Math.random() * 50) + 10 },
        { name: 'May', total: Math.floor(Math.random() * 50) + 10 },
        { name: 'Jun', total: Math.floor(Math.random() * 50) + 10 },
        { name: 'Jul', total: Math.floor(Math.random() * 50) + 10 },
        { name: 'Aug', total: Math.floor(Math.random() * 50) + 10 },
        { name: 'Sep', total: Math.floor(Math.random() * 50) + 10 },
        { name: 'Oct', total: Math.floor(Math.random() * 50) + 10 },
        { name: 'Nov', total: Math.floor(Math.random() * 50) + 10 },
        { name: 'Dec', total: Math.floor(Math.random() * 50) + 10 },
    ];
}

export default function ContentChart() {
  const data = useMemo(() => generateChartData(), []);

  return (
    <Card className="col-span-1 lg:col-span-4">
      <CardHeader>
        <CardTitle>Content Uploads</CardTitle>
        <CardDescription>Monthly content uploads for the last year.</CardDescription>
      </CardHeader>
      <CardContent className="pl-2">
        <ResponsiveContainer width="100%" height={350}>
          {data.length > 0 ? (
            <BarChart data={data}>
              <XAxis
                dataKey="name"
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${value}`}
              />
              <Tooltip
                cursor={{ fill: 'hsl(var(--secondary))' }}
                contentStyle={{
                  backgroundColor: 'hsl(var(--background))',
                  borderColor: 'hsl(var(--border))',
                }}
              />
              <Bar dataKey="total" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
            </BarChart>
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">Loading chart...</div>
          )}
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
