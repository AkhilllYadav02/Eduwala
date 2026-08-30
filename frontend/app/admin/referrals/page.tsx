"use client";

import { useEffect, useState } from "react";
import { adminReferralService } from "@/services/admin-referral.service";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";

export default function AdminReferrals() {
  const [influencers, setInfluencers] = useState<any[]>([]);
  const [commissions, setCommissions] = useState<any[]>([]);
  const [payouts, setPayouts] = useState<any[]>([]);

  const loadData = () => {
    adminReferralService.getInfluencers().then(setInfluencers).catch(console.error);
    adminReferralService.getCommissions().then(setCommissions).catch(console.error);
    adminReferralService.getPayouts().then(setPayouts).catch(console.error);
  };

  useEffect(() => {
    loadData();
  }, []);

  const updateInfluencerStatus = async (id: string, status: string) => {
    try {
      await adminReferralService.updateInfluencerStatus(id, status);
      toast.success(`Influencer marked as ${status}`);
      loadData();
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  const updateCommissionStatus = async (id: string, status: string) => {
    try {
      await adminReferralService.updateCommissionStatus(id, status);
      toast.success(`Commission marked as ${status}`);
      loadData();
    } catch (err) {
      toast.error("Failed to update commission");
    }
  };

  const handlePayoutUpdate = async (id: string, status: string, transactionId?: string) => {
    try {
      await adminReferralService.updatePayoutStatus(id, { status, transactionId });
      toast.success(`Payout marked as ${status}`);
      loadData();
    } catch (err) {
      toast.error("Failed to update payout");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Referral Program Admin</h1>
        <p className="text-muted-foreground">Manage influencers, commissions, and payouts.</p>
      </div>

      <Tabs defaultValue="influencers" className="w-full">
        <TabsList>
          <TabsTrigger value="influencers">Influencers</TabsTrigger>
          <TabsTrigger value="commissions">Commissions</TabsTrigger>
          <TabsTrigger value="payouts">Payouts</TabsTrigger>
        </TabsList>
        
        <TabsContent value="influencers" className="bg-white rounded-md border mt-4 p-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Codes</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {influencers.map(inf => (
                <TableRow key={inf.id}>
                  <TableCell className="font-medium">{inf.name}</TableCell>
                  <TableCell>{inf.email}</TableCell>
                  <TableCell>
                    <Badge variant={inf.influencerProfile?.status === 'ACTIVE' ? 'default' : 'secondary'}>
                      {inf.influencerProfile?.status || 'UNKNOWN'}
                    </Badge>
                  </TableCell>
                  <TableCell>{inf._count.referralCodes}</TableCell>
                  <TableCell className="space-x-2">
                    {inf.influencerProfile?.status === 'PENDING' && (
                      <Button size="sm" onClick={() => updateInfluencerStatus(inf.id, 'ACTIVE')}>Approve</Button>
                    )}
                    {inf.influencerProfile?.status === 'ACTIVE' && (
                      <Button size="sm" variant="destructive" onClick={() => updateInfluencerStatus(inf.id, 'SUSPENDED')}>Suspend</Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TabsContent>

        <TabsContent value="commissions" className="bg-white rounded-md border mt-4 p-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Influencer</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {commissions.map(c => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.influencer?.name}</TableCell>
                  <TableCell>₹{c.amount}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{c.status}</Badge>
                  </TableCell>
                  <TableCell>{new Date(c.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell className="space-x-2">
                    {c.status === 'PENDING' && (
                      <Button size="sm" onClick={() => updateCommissionStatus(c.id, 'AVAILABLE')}>Approve</Button>
                    )}
                    {(c.status === 'PENDING' || c.status === 'AVAILABLE') && (
                      <Button size="sm" variant="destructive" onClick={() => updateCommissionStatus(c.id, 'CANCELLED')}>Cancel</Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TabsContent>

        <TabsContent value="payouts" className="bg-white rounded-md border mt-4 p-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Influencer</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payouts.map(p => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.influencer?.name}</TableCell>
                  <TableCell>₹{p.amount}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{p.status}</Badge>
                  </TableCell>
                  <TableCell>{new Date(p.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell className="space-x-2">
                    {p.status === 'REQUESTED' && (
                      <Button size="sm" onClick={() => handlePayoutUpdate(p.id, 'APPROVED')}>Approve</Button>
                    )}
                    {p.status === 'APPROVED' && (
                      <Button size="sm" onClick={() => handlePayoutUpdate(p.id, 'PAID', 'TXN_ID_HERE')}>Mark Paid</Button>
                    )}
                    {p.status === 'REQUESTED' && (
                      <Button size="sm" variant="destructive" onClick={() => handlePayoutUpdate(p.id, 'REJECTED')}>Reject</Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TabsContent>
      </Tabs>
    </div>
  );
}
