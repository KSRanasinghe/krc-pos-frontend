import { getAllInvoices, getInvoicePdf } from '@/api/invoice';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import ClearableInput from '@/components/common/ClearableInput';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { INV_STATUSES, InvoiceStatus, type InvoiceSummary } from '@/types';
import { downloadFile } from '@/utils/downloadFile';
import { FormatDate } from '@/utils/FormatDate';
import { EllipsisVertical } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast';

function Invoice() {
  //table states
  const [phone, setPhone] = useState<string>("");
  const [invoiceNo, setInvoiceNo] = useState<string>("");
  const [status, setStatus] = useState<string>("all");
  const [invoices, setInvoices] = useState<InvoiceSummary[]>([]);

  //get all invoices
  const fetchInvoiceSummary = useCallback(() => {
    getAllInvoices(invoiceNo || undefined, phone || undefined, status === "all" ? undefined : (status as InvoiceStatus))
      .then((res) => {
        const sorted = [...res.data].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setInvoices(sorted);
      })
      .catch(() => toast.error("Failed to load invoices."));
  }, [invoiceNo, phone, status]);

  useEffect(() => {
    fetchInvoiceSummary();
  }, [fetchInvoiceSummary]);

  //handle invoice download
  const handleDownload = async (uuid: string) => {
    const promise = getInvoicePdf(uuid);

    toast.promise(promise, {
      loading: "Downloading...",
      success: "Invoice downloaded!",
      error: "Failed to download invoice",
    });

    try {
      const response = await promise;
      downloadFile(response, "invoice.pdf");
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="grid grid-cols-1">
      <h1 className="font-outfit text-2xl mb-3 md:text-3xl font-bold">Invoices</h1>
      <Card className="w-full maxw-sm">
        <CardHeader>
          <div className="inline-flex gap-2 flex-wrap">
            <Select value={status} onValueChange={(value) => setStatus(value as InvoiceStatus)}>
              <SelectTrigger className="w-1/2 md:w-1/8">
                <SelectValue placeholder="Select a status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='all'>All</SelectItem>
                {INV_STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <ClearableInput
              containerClassName="w-1/2 md:w-1/8"
              id='phone'
              placeholder='Customer Phone No.'
              type='text'
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              onClear={() => setPhone("")}
            />
            <ClearableInput
              containerClassName="w-1/2 md:w-1/8"
              id='invoice'
              placeholder='Invoice No.'
              type='text'
              value={invoiceNo}
              onChange={(e) => setInvoiceNo(e.target.value)}
              onClear={() => setInvoiceNo("")}
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table className="border border-r-0">
            <TableHeader>
              <TableRow className="border-b">
                <TableHead className="border-r border-border font-bold">#</TableHead>
                <TableHead className="border-r border-border font-bold">Invoice No.</TableHead>
                <TableHead className="border-r border-border font-bold">Order No.</TableHead>
                <TableHead className="border-r border-border font-bold">Customer</TableHead>
                <TableHead className="border-r border-border font-bold">Status</TableHead>
                <TableHead className="font-bold">Created At</TableHead>
                <TableHead className="border-r border-border font-bold"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.length === 0 ? (
                <TableRow className="border-b">
                  <TableCell className="border-r border-border text-center text-gray-500" colSpan={8}>No data available.</TableCell>
                </TableRow>
              ) :
                (
                  invoices.map((invoice, index) => (
                    <TableRow className="border-b" key={invoice.uuid}>
                      <TableCell className="border-r border-border">{index + 1}</TableCell>
                      <TableCell className="border-r border-border">{invoice.invNo}</TableCell>
                      <TableCell className="border-r border-border">{invoice.orderNo}</TableCell>
                      <TableCell className="border-r border-border">{invoice.customer}</TableCell>
                      <TableCell className="border-r border-border">
                        <Badge className='text-md font-semibold' variant={invoice.status === InvoiceStatus.PAID ? "success" : invoice.status === InvoiceStatus.PARTIAL ? "warning" : "destructive"}>
                          {invoice.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{FormatDate(invoice.createdAt)}</TableCell>
                      <TableCell className="border-r border-border text-center">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant='ghost' size='icon'>
                              <EllipsisVertical size={18} />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align='end' className='w-fit'>
                            <DropdownMenuItem onClick={() => handleDownload(invoice.uuid)}>Download Invoice</DropdownMenuItem>
                            {invoice.status !== InvoiceStatus.PAID &&
                              <DropdownMenuItem>Pay</DropdownMenuItem>
                            }
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
            </TableBody>
          </Table>
        </CardContent>
      </Card >
    </div>
  )
}

export default Invoice