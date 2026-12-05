import { getAllInvoices, getInvoice, getInvoicePdf } from '@/api/invoice';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import ClearableInput from '@/components/common/ClearableInput';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import PaginationControls from '@/components/common/PaginationControls';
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

  //dropdown state - which invoice's details are being viewed
  const [viewInvoice, setViewInvoice] = useState<InvoiceSummary | null>(null);

  //pagination state
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  //get all invoices - backend already sorts by createdAt desc
  const fetchInvoiceSummary = useCallback(() => {
    getAllInvoices(invoiceNo || undefined, phone || undefined, status === "all" ? undefined : (status as InvoiceStatus), page)
      .then((res) => {
        setInvoices(res.data.content);
        setTotalPages(res.data.totalPages);
        setTotalElements(res.data.totalElements);
      })
      .catch(() => toast.error("Failed to load invoices."));
  }, [invoiceNo, phone, status, page]);

  useEffect(() => {
    fetchInvoiceSummary();
  }, [fetchInvoiceSummary]);

  //jump back to page 0 whenever a filter changes
  const handlePhoneChange = (value: string) => {
    setPhone(value);
    setPage(0);
  };

  const handleInvoiceNoChange = (value: string) => {
    setInvoiceNo(value);
    setPage(0);
  };

  const handleStatusChange = (value: string) => {
    setStatus(value);
    setPage(0);
  };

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

  //handle view - go fetch the latest numbers for just this one invoice
  const handleView = (uuid: string) => {
    getInvoice(uuid)
      .then((res) => setViewInvoice(res.data))
      .catch(() => toast.error("Failed to load invoice details."));
  };

  return (
    <div className="grid grid-cols-1">
      <h1 className="font-outfit text-2xl mb-3 md:text-3xl font-bold">Invoices</h1>
      <Card className="w-full maxw-sm">
        <CardHeader>
          <div className="inline-flex gap-2 flex-wrap">
            <Select value={status} onValueChange={(value) => handleStatusChange(value as InvoiceStatus)}>
              <SelectTrigger className="w-full lg:w-1/8">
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
              containerClassName="w-full lg:w-1/8"
              id='phone'
              placeholder='Customer Phone No.'
              type='text'
              value={phone}
              onChange={(e) => handlePhoneChange(e.target.value)}
              onClear={() => handlePhoneChange("")}
            />
            <ClearableInput
              containerClassName="w-full lg:w-1/8"
              id='invoice'
              placeholder='Invoice No.'
              type='text'
              value={invoiceNo}
              onChange={(e) => handleInvoiceNoChange(e.target.value)}
              onClear={() => handleInvoiceNoChange("")}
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
                  <TableCell className="border-r border-border text-center text-gray-500" colSpan={7}>No data available.</TableCell>
                </TableRow>
              ) :
                (
                  invoices.map((invoice, index) => (
                    <TableRow className="border-b" key={invoice.uuid}>
                      <TableCell className="border-r border-border">{page * 10 + index + 1}</TableCell>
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
                            <DropdownMenuItem onClick={() => handleView(invoice.uuid)}>View</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDownload(invoice.uuid)}>Download</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
            </TableBody>
          </Table>
          <PaginationControls
            page={page}
            totalPages={totalPages}
            totalElements={totalElements}
            onPageChange={setPage}
          />
        </CardContent>
      </Card >

      {/* invoice details dialog */}
      <Dialog open={!!viewInvoice} onOpenChange={(open) => !open && setViewInvoice(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-bold text-xl">Invoice Details</DialogTitle>
          </DialogHeader>
          {viewInvoice && (
            <Table className="border border-r-0">
              <TableBody>
                <TableRow className="flex">
                  <TableCell className="w-1/3 font-bold border-r">Invoice No.</TableCell>
                  <TableCell className="flex-1 border-r">{viewInvoice.invNo}</TableCell>
                </TableRow>
                <TableRow className="flex">
                  <TableCell className="w-1/3 font-bold border-r">Order No.</TableCell>
                  <TableCell className="flex-1 border-r">{viewInvoice.orderNo}</TableCell>
                </TableRow>
                <TableRow className="flex">
                  <TableCell className="w-1/3 font-bold border-r">Customer</TableCell>
                  <TableCell className="flex-1 border-r">{viewInvoice.customer}</TableCell>
                </TableRow>
                <TableRow className="flex">
                  <TableCell className="w-1/3 font-bold border-r">Net Total</TableCell>
                  <TableCell className="flex-1 border-r">Rs. {viewInvoice.netTotal}</TableCell>
                </TableRow>
                <TableRow className="flex">
                  <TableCell className="w-1/3 font-bold border-r">Paid</TableCell>
                  <TableCell className="flex-1 border-r">Rs. {viewInvoice.paid}</TableCell>
                </TableRow>
                <TableRow className="flex">
                  <TableCell className="w-1/3 font-bold border-r">Balance Due</TableCell>
                  <TableCell className="flex-1 border-r">Rs. {viewInvoice.netTotal - viewInvoice.paid}</TableCell>
                </TableRow>
                <TableRow className="flex">
                  <TableCell className="w-1/3 font-bold border-r">Status</TableCell>
                  <TableCell className="flex-1 border-r">
                    <Badge className="text-md font-semibold" variant={viewInvoice.status === InvoiceStatus.PAID ? "success" : viewInvoice.status === InvoiceStatus.PARTIAL ? "warning" : "destructive"}>
                      {viewInvoice.status}
                    </Badge>
                  </TableCell>
                </TableRow>
                <TableRow className="flex">
                  <TableCell className="w-1/3 font-bold border-r">Created At</TableCell>
                  <TableCell className="flex-1 border-r">{FormatDate(viewInvoice.createdAt)}</TableCell>
                </TableRow>
                <TableRow className="flex">
                  <TableCell className="w-1/3 font-bold border-r">Updated At</TableCell>
                  <TableCell className="flex-1 border-r">{FormatDate(viewInvoice.updatedAt)}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default Invoice