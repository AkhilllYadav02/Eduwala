'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Activity, TrendingUp, Globe, Eye, Clock } from 'lucide-react';
import adminService from '@/services/admin.service';

interface TrafficSource {
  source: string;
  visits: number;
  uniqueVisitors: number;
  bounceRate: number;
  conversionRate: number;
  revenue: number;
}

interface TrafficTrend {
  date: string;
  organic: number;
  direct: number;
  referral: number;
  social: number;
  paid: number;
}

export default function TrafficSourcePage() {
  const [trafficData, setTrafficData] = useState<TrafficSource[]>([]);
  const [trendData, setTrendData] = useState<TrafficTrend[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrafficData = async () => {
      try {
        const [sources, trends] = await Promise.all([
          adminService.getTrafficSources(),
          adminService.getTrafficTrends(),
        ]);
        setTrafficData(sources || []);
        setTrendData(trends || []);
      } catch (error) {
        console.error('Failed to fetch traffic data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTrafficData();
  }, []);

  if (loading) return <div className="p-6 text-gray-500">Loading traffic data...</div>;

  const totalVisits = trafficData.reduce((sum, t) => sum + t.visits, 0);
  const totalRevenue = trafficData.reduce((sum, t) => sum + t.revenue, 0);
  const avgConversionRate = (trafficData.reduce((sum, t) => sum + t.conversionRate, 0) / trafficData.length).toFixed(2);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Traffic Source Analytics</h1>
        <p className="text-gray-500 mt-1">Monitor where your website visitors come from</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <Eye className="h-4 w-4" /> Total Visits
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(totalVisits / 1000).toFixed(1)}K</div>
            <p className="text-xs text-gray-500">+12% vs last week</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <Globe className="h-4 w-4" /> Avg Conversion
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgConversionRate}%</div>
            <p className="text-xs text-gray-500">from all sources</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <TrendingUp className="h-4 w-4" /> Total Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{(totalRevenue / 1000).toFixed(1)}K</div>
            <p className="text-xs text-gray-500">from traffic</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <Activity className="h-4 w-4" /> Bounce Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">34%</div>
            <p className="text-xs text-gray-500">average rate</p>
          </CardContent>
        </Card>
      </div>

      {/* Traffic Trend */}
      <Card>
        <CardHeader>
          <CardTitle>Traffic Trends (7 Days)</CardTitle>
          <CardDescription>Daily visitor distribution by source</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="organic" stroke="#3b82f6" name="Organic" />
              <Line type="monotone" dataKey="direct" stroke="#10b981" name="Direct" />
              <Line type="monotone" dataKey="referral" stroke="#f59e0b" name="Referral" />
              <Line type="monotone" dataKey="social" stroke="#ef4444" name="Social" />
              <Line type="monotone" dataKey="paid" stroke="#8b5cf6" name="Paid" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Traffic by Source */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Visits by Source</CardTitle>
            <CardDescription>Breakdown of traffic by source</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={trafficData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="source" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="visits" fill="#3b82f6" name="Visits" />
                <Bar dataKey="uniqueVisitors" fill="#10b981" name="Unique Visitors" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Conversation Rate</CardTitle>
            <CardDescription>By traffic source</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={trafficData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(props: any) => `${props.source}: ${props.conversionRate}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="conversionRate"
                >
                  <Cell fill="#3b82f6" />
                  <Cell fill="#10b981" />
                  <Cell fill="#f59e0b" />
                  <Cell fill="#ef4444" />
                  <Cell fill="#8b5cf6" />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Table */}
      <Card>
        <CardHeader>
          <CardTitle>Detailed Traffic Metrics</CardTitle>
          <CardDescription>Performance metrics for each traffic source</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 px-4 font-medium">Source</th>
                  <th className="text-right py-2 px-4 font-medium">Visits</th>
                  <th className="text-right py-2 px-4 font-medium">Unique</th>
                  <th className="text-right py-2 px-4 font-medium">Bounce %</th>
                  <th className="text-right py-2 px-4 font-medium">Conversion %</th>
                  <th className="text-right py-2 px-4 font-medium">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {trafficData.map((row) => (
                  <tr key={row.source} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium">{row.source}</td>
                    <td className="text-right py-3 px-4">{row.visits.toLocaleString()}</td>
                    <td className="text-right py-3 px-4">{row.uniqueVisitors.toLocaleString()}</td>
                    <td className="text-right py-3 px-4">{row.bounceRate}%</td>
                    <td className="text-right py-3 px-4 text-green-600 font-medium">{row.conversionRate}%</td>
                    <td className="text-right py-3 px-4 font-medium">₹{row.revenue.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
