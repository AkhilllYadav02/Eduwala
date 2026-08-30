"use client";

import { useEffect, useState } from "react";
import { influencerService } from "@/services/influencer.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { IndianRupee } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function InfluencerEarnings() {
  const [commissions, setCommissions] = useState<any[]>([]);
  const [payouts, setPayouts] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [payoutAmount, setPayoutAmount] = useState("");
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [cRes, pRes, sRes] = await Promise.all([
        influencerService.getCommissions(),
        influencerService.getPayouts(),
        influencerService.getDashboardStats()
      ]);
      setCommissions(cRes);
      setPayouts(pRes);
      setStats(sRes);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handlePayoutRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(payoutAmount);
    if (!amount || amount < 1000) {
      toast.error("Minimum payout is ₹1000");
      return;
    }
    if (amount > (stats?.availableEarned || 0)) {
      toast.error("Amount exceeds available balance");
      return;
    }

    try {
      await influencerService.requestPayout(amount);
      toast.success("Payout requested successfully");
      setPayoutAmount("");
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to request payout");
    }
  };

  if (loading) return <div>Loading earnings...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Earnings & Payouts</h1>
          <p className="text-muted-foreground">Manage your commissions and withdrawals.</p>
        </div>
        
        <Dialog>
          <DialogTrigger asChild>
            <Button disabled={(stats?.availableEarned || 0) < 1000}>Request Payout</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Request Payout</DialogTitle>
            </DialogHeader>
            <form onSubmit={handlePayoutRequest} className="space-y-4 pt-4">
              <div className="bg-primary/5 p-4 rounded-md">
                <p className="text-sm font-medium">Available Balance: <span className="text-green-600 font-bold">₹{stats?.availableEarned}</span></p>
                <p className="text-xs text-muted-foreground mt-1">Minimum payout: ₹1000</p>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Amount to withdraw</label>
                <Input 
                  type="number" 
                  min="1000" 
                  max={stats?.availableEarned || 0}
                  value={payoutAmount} 
                  onChange={(e) => setPayoutAmount(e.target.value)} 
                  placeholder="e.g. 1500" 
                  required 
                />
              </div>
              <Button type="submit" className="w-full">Submit Request</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-primary/5">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Earned</CardTitle>
            <IndianRupee className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{stats?.totalEarned}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-orange-600">Pending</CardTitle>
            <IndianRupee className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">₹{stats?.pendingEarned}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-600">Available Balance</CardTitle>
            <IndianRupee className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">₹{stats?.availableEarned}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Paid</CardTitle>
            <IndianRupee className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{stats?.paidEarned}</div>
          </CardContent>
        </Card>
      </div>

      <h2 className="text-2xl font-bold mt-8 mb-4">Payout History</h2>
      <div className="bg-white rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Transaction ID</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payouts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                  No payouts requested yet.
                </TableCell>
              </TableRow>
            ) : payouts.map((p) => (
              <TableRow key={p.id}>
                <TableCell>{new Date(p.createdAt).toLocaleDateString()}</TableCell>
                <TableCell className="font-medium">₹{p.amount}</TableCell>
                <TableCell>
                  <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                    {p.status}
                  </span>
                </TableCell>
                <TableCell>{p.transactionId || "-"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      
      <h2 className="text-2xl font-bold mt-8 mb-4">Commission History</h2>
      <div className="bg-white rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {commissions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
                  No commissions earned yet.
                </TableCell>
              </TableRow>
            ) : commissions.map((c) => (
              <TableRow key={c.id}>
                <TableCell>{new Date(c.createdAt).toLocaleDateString()}</TableCell>
                <TableCell className="font-medium">₹{c.amount}</TableCell>
                <TableCell>
                  <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                    {c.status}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
