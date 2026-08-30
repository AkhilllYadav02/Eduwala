"use client";

import { useEffect, useState } from "react";
import { influencerService } from "@/services/influencer.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { QRCodeSVG } from "qrcode.react";
import { Copy, Plus, QrCode } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function InfluencerCodes() {
  const [codes, setCodes] = useState<any[]>([]);
  const [newCode, setNewCode] = useState("");
  const [campaign, setCampaign] = useState("");

  const loadCodes = () => {
    influencerService.getCodes().then(setCodes).catch(console.error);
  };

  useEffect(() => {
    loadCodes();
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim()) return;
    try {
      await influencerService.generateCode({ code: newCode.trim(), campaign: campaign.trim() });
      toast.success("Code generated!");
      setNewCode("");
      setCampaign("");
      loadCodes();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to generate code");
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  };

  const getUrl = (code: string) => {
    if (typeof window !== "undefined") {
      return `${window.location.origin}/?ref=${code}`;
    }
    return `https://eduwala.in/?ref=${code}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Referral Codes</h1>
          <p className="text-muted-foreground">Manage your referral codes and links.</p>
        </div>
        
        <Dialog>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-2" /> New Code</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Generate New Referral Code</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleGenerate} className="space-y-4 pt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Code (e.g. RAHUL10)</label>
                <Input 
                  value={newCode} 
                  onChange={(e) => setNewCode(e.target.value.toUpperCase().replace(/\s/g, ''))} 
                  placeholder="Enter unique code" 
                  required 
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Campaign (Optional)</label>
                <Input 
                  value={campaign} 
                  onChange={(e) => setCampaign(e.target.value)} 
                  placeholder="e.g. Instagram Reels" 
                />
              </div>
              <Button type="submit" className="w-full">Generate Code</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Campaign</TableHead>
              <TableHead>Clicks</TableHead>
              <TableHead>Leads</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {codes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  No codes generated yet. Create one to start earning!
                </TableCell>
              </TableRow>
            ) : codes.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="font-medium">{c.code}</TableCell>
                <TableCell>{c.campaign || "-"}</TableCell>
                <TableCell>{c._count.clicks}</TableCell>
                <TableCell>{c._count.leads}</TableCell>
                <TableCell>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${c.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {c.isActive ? 'Active' : 'Disabled'}
                  </span>
                </TableCell>
                <TableCell className="text-right flex justify-end gap-2">
                  <Button variant="outline" size="sm" onClick={() => copyToClipboard(getUrl(c.code))}>
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm"><QrCode className="h-4 w-4" /></Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md flex flex-col items-center">
                      <DialogHeader>
                        <DialogTitle>QR Code for {c.code}</DialogTitle>
                      </DialogHeader>
                      <div className="bg-white p-4 rounded-lg my-4 flex justify-center">
                        <QRCodeSVG value={getUrl(c.code)} size={200} />
                      </div>
                      <p className="text-sm text-center text-muted-foreground">{getUrl(c.code)}</p>
                      <Button className="mt-4" onClick={() => copyToClipboard(getUrl(c.code))}>Copy Link</Button>
                    </DialogContent>
                  </Dialog>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
