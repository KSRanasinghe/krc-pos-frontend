import { getAllCustomers } from '@/api/customer';
import { createPayment, getAllPayments, getPaymentPdf } from '@/api/payment';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardHeader } from '@/components/ui/card';
import ClearableInput from '@/components/common/ClearableInput';
import PaginationControls from '@/components/common/PaginationControls';
import { Command, CommandEmpty, CommandItem, CommandList } from '@/components/ui/command';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { InvoiceStatus, PAYMENT_METHODS, PaymentMethod, type CustomerRes, type PaymentRes } from '@/types';
import { downloadFile } from '@/utils/downloadFile';
import { getErrorMessage } from '@/lib/errors';
import { FormatDate } from '@/utils/FormatDate';
import { EllipsisVertical, PlusIcon } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';

function Payment() {
  //table filter & sort values
  const [searchPhone, setSearchPhone] = useState<string>("");
  const [sortDir, setSortDir] = useState<string>("desc");
  const [payments, setPayments] = useState<PaymentRes[]>([]);

  //dropdown state - which payment's details are being viewed
  const [viewPayment, setViewPayment] = useState<PaymentRes | null>(null);

  //new payment dialog
  const [npOpen, setNpOpen] = useState(false);
  const [npDiscardOpen, setNpDiscardOpen] = useState(false);

  //customer search, same pattern as the "new order" dialog
  const [phone, setPhone] = useState<string>("");
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [customers, setCustomers] = useState<CustomerRes[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerRes | null>(null);

  //the actual payment being made
  const [amount, setAmount] = useState<number>(0);
  const [method, setMethod] = useState<PaymentMethod>(PaymentMethod.CASH);

  //pagination state
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  //get all payments, filtered by phone, sorted and paginated server-side
  const fetchPayments = useCallback(() => {
    getAllPayments(searchPhone || undefined, sortDir as 'asc' | 'desc', page)
      .then((res) => {
        setPayments(res.data.content);
        setTotalPages(res.data.totalPages);
        setTotalElements(res.data.totalElements);
      })
      .catch(() => toast.error("Failed to load payments."));
  }, [searchPhone, sortDir, page]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  //jump back to page 0 whenever a filter/sort changes
  const handleSearchPhoneChange = (value: string) => {
    setSearchPhone(value);
    setPage(0);
  };

  const handleSortDirChange = (value: string) => {
    setSortDir(value);
    setPage(0);
  };

  //handle receipt download
  const handleDownload = async (uuid: string) => {
    const promise = getPaymentPdf(uuid);

    toast.promise(promise, {
      loading: "Downloading...",
      success: "Receipt downloaded!",
      error: (err) => getErrorMessage(err, "Failed to download receipt"),
    });

    try {
      const response = await promise;
      downloadFile(response, "receipt.pdf");
    } catch (error) {
      console.log(error);
    }
  };

  //search customers as the phone number is typed - debounced so we don't spam the api
  useEffect(() => {
    const timer = setTimeout(() => {
      if (phone.length < 3) {
        setCustomers([]);
        return;
      }

      getAllCustomers(phone)
        .then((res) => {
          setCustomers(res.data.content);
          setPopoverOpen(res.data.content.length > 0);
        })
        .catch(() => toast.error("Search failed"));
    }, 300); // debounce

    return () => clearTimeout(timer);
  }, [phone]);

  const resetNewPaymentForm = () => {
    setPhone("");
    setCustomers([]);
    setSelectedCustomer(null);
    setAmount(0);
    setMethod(PaymentMethod.CASH);
  };

  const handleNewPaymentClick = () => {
    resetNewPaymentForm();
    setNpOpen(true);
  };

  //runs whenever the new payment dialog is closing, no matter how it closes
  //(the Discard button, the Escape key, clicking outside, or the x button) - this way
  //leftover form values can never carry over into the next time the dialog is opened
  const handleNpOpenChange = (open: boolean) => {
    if (!open) {
      resetNewPaymentForm();
    }
    setNpOpen(open);
  };

  //cancel just asks for confirmation first, same as discarding a new order
  const handleDiscardConfirm = () => {
    setNpDiscardOpen(false);
    handleNpOpenChange(false);
  };

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedCustomer) {
      toast.error("Please select a customer.");
      return;
    }

    const promise = createPayment({ phone: selectedCustomer.phone, amount, method });

    toast.promise(promise, {
      loading: "Please wait...",
      success: "Payment successful!",
      error: (err) => getErrorMessage(err),
    });

    try {
      const response = await promise;
      downloadFile(response, "receipt.pdf");

      fetchPayments();
      handleNpOpenChange(false);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="grid grid-cols-1">
      <h1 className="font-outfit text-2xl mb-3 md:text-3xl font-bold">Payments</h1>
      <Card className="w-full maxw-sm">
        <CardHeader className="has-data-[slot=card-action]:grid-cols-1 lg:has-data-[slot=card-action]:grid-cols-[1fr_auto] gap-2 lg:gap-1">
          <div className="inline-flex gap-2 flex-wrap">
            <ClearableInput
              containerClassName="w-full lg:w-1/8"
              id="s_phone"
              placeholder="Customer Phone No."
              type="text"
              value={searchPhone}
              onChange={(e) => handleSearchPhoneChange(e.target.value)}
              onClear={() => handleSearchPhoneChange("")}
            />
            <Select value={sortDir} onValueChange={handleSortDirChange}>
              <SelectTrigger className="w-full lg:w-1/8">
                <SelectValue placeholder="Sort by date" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="desc">Newest First</SelectItem>
                <SelectItem value="asc">Oldest First</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {/* below lg: own row, under the filters. from lg up: back to its normal spot beside them */}
          <CardAction className="col-start-1 row-start-2 row-span-1 lg:col-start-2 lg:row-start-1 lg:row-span-2">
            <Button variant="outline" className="flex items-center gap-2" onClick={handleNewPaymentClick}>
              <PlusIcon size={18} />
              New Payment
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <Table className="border border-r-0">
            <TableHeader>
              <TableRow className="border-b">
                <TableHead className="border-r border-border font-bold">#</TableHead>
                <TableHead className="border-r border-border font-bold">Customer</TableHead>
                <TableHead className="border-r border-border font-bold">Phone No.</TableHead>
                <TableHead className="border-r border-border font-bold">Paid Amount (Rs.)</TableHead>
                <TableHead className="font-bold">Paid At</TableHead>
                <TableHead className="border-r border-border font-bold"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.length === 0 ? (
                <TableRow className="border-b">
                  <TableCell className="border-r border-border text-center text-gray-500" colSpan={6}>No payments found.</TableCell>
                </TableRow>
              ) : (
                payments.map((payment, index) => (
                  <TableRow className="border-b" key={payment.uuid}>
                    <TableCell className="border-r border-border">{page * 10 + index + 1}</TableCell>
                    <TableCell className="border-r border-border">{payment.customerName}</TableCell>
                    <TableCell className="border-r border-border">{payment.phone}</TableCell>
                    <TableCell className="border-r border-border">{payment.amount}</TableCell>
                    <TableCell>{FormatDate(payment.paidAt)}</TableCell>
                    <TableCell className="border-r border-border text-center">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant='ghost' size='icon'>
                            <EllipsisVertical size={18} />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align='end' className='w-fit'>
                          <DropdownMenuItem onClick={() => setViewPayment(payment)}>View</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDownload(payment.uuid)}>Download Receipt</DropdownMenuItem>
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
      </Card>

      {/* new payment dialog */}
      <Dialog open={npOpen} onOpenChange={handleNpOpenChange}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-bold">New Payment</DialogTitle>
          </DialogHeader>
          <form onSubmit={handlePay} className="contents">
            <FieldGroup className="gap-4">
              <Field>
                <FieldLabel>Customer Phone No.</FieldLabel>
                <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
                  <PopoverTrigger asChild>
                    <Input
                      id="np_phone"
                      type="text"
                      required
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        setSelectedCustomer(null);
                      }}
                    />
                  </PopoverTrigger>
                  <PopoverContent className="p-0" onOpenAutoFocus={(e) => e.preventDefault()}>
                    <Command>
                      <CommandList>
                        <CommandEmpty className="py-3">Customer not found.</CommandEmpty>
                        {customers.map((customer) => (
                          <CommandItem
                            key={customer.uuid}
                            onSelect={() => {
                              setSelectedCustomer(customer);
                              setPhone(customer.phone);
                              setPopoverOpen(false);
                              //default the amount to the full due, so paying it off is a single step
                              setAmount(customer.due);
                            }}
                          >
                            {customer.name} - {customer.phone}
                          </CommandItem>
                        ))}
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </Field>

              <Field>
                <FieldLabel>Customer Name</FieldLabel>
                <Input id="np_name" type="text" value={selectedCustomer?.name ?? ""} disabled />
              </Field>

              {/* only show this once a customer is actually picked */}
              {selectedCustomer && (
                <div className="flex items-center justify-between rounded-xl border bg-muted/40 px-4 py-3">
                  <span className="text-sm text-muted-foreground">Total Due</span>
                  <span className="text-lg font-bold">Rs. {selectedCustomer.due}</span>
                </div>
              )}

              <Field>
                <FieldLabel>Amount to Pay</FieldLabel>
                <Input
                  id="np_amount"
                  type="number"
                  min="1"
                  required
                  disabled={!selectedCustomer}
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                />
              </Field>

              <Field>
                <FieldLabel>Payment Method</FieldLabel>
                <Select value={method} onValueChange={(value) => setMethod(value as PaymentMethod)}>
                  <SelectTrigger className="w-full" disabled={!selectedCustomer}>
                    <SelectValue placeholder="Select a method" />
                  </SelectTrigger>
                  <SelectContent>
                    {/* wallet deduction isn't something a customer can just choose to pay with */}
                    {PAYMENT_METHODS.filter((m) => m !== PaymentMethod.WALLET_DEDUCTION).map((m) => (
                      <SelectItem key={m} value={m}>{m}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </FieldGroup>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setNpDiscardOpen(true)}>Cancel</Button>
              {/* no due = nothing to pay, so don't let this get submitted */}
              <Button type="submit" disabled={!selectedCustomer || !selectedCustomer.due}>Pay</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* confirm before closing the new payment dialog */}
      <AlertDialog open={npDiscardOpen} onOpenChange={setNpDiscardOpen}>
        <AlertDialogContent className="p-4">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-bold text-xl">Discard this payment?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. All entered details will be lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="-mx-4 -mb-4 p-4 bg-muted/50 border-t">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDiscardConfirm} variant="destructive">Discard</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* payment details dialog */}
      <Dialog open={!!viewPayment} onOpenChange={(open) => !open && setViewPayment(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-bold text-xl">Payment Details</DialogTitle>
          </DialogHeader>
          {viewPayment && (
            <div className="flex flex-col gap-6">
              <Table className="border border-r-0">
                <TableBody>
                  <TableRow className="flex">
                    <TableCell className="w-1/3 font-bold border-r">Customer</TableCell>
                    <TableCell className="flex-1 border-r">{viewPayment.customerName}</TableCell>
                  </TableRow>
                  <TableRow className="flex">
                    <TableCell className="w-1/3 font-bold border-r">Phone No.</TableCell>
                    <TableCell className="flex-1 border-r">{viewPayment.phone}</TableCell>
                  </TableRow>
                  <TableRow className="flex">
                    <TableCell className="w-1/3 font-bold border-r">Amount Paid</TableCell>
                    <TableCell className="flex-1 border-r">Rs. {viewPayment.amount}</TableCell>
                  </TableRow>
                  <TableRow className="flex">
                    <TableCell className="w-1/3 font-bold border-r">Method</TableCell>
                    <TableCell className="flex-1 border-r">{viewPayment.method}</TableCell>
                  </TableRow>
                  <TableRow className="flex">
                    <TableCell className="w-1/3 font-bold border-r">Paid At</TableCell>
                    <TableCell className="flex-1 border-r">{FormatDate(viewPayment.paidAt)}</TableCell>
                  </TableRow>
                  <TableRow className="flex">
                    <TableCell className="w-1/3 font-bold border-r">Wallet Balance After</TableCell>
                    <TableCell className="flex-1 border-r">Rs. {viewPayment.walletBalance}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>

              <div>
                <h3 className="font-bold text-lg font-outfit mb-3">Invoices Settled</h3>
                <Table className="border">
                  <TableHeader>
                    <TableRow className="border-b">
                      <TableHead className="border-r border-border font-bold">Invoice No.</TableHead>
                      <TableHead className="border-r border-border font-bold">Amount Applied (Rs.)</TableHead>
                      <TableHead className="font-bold">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {viewPayment.settledInvoices.length === 0 ? (
                      <TableRow className="border-b">
                        <TableCell className="border-r border-border text-center text-gray-500" colSpan={3}>No invoices were settled.</TableCell>
                      </TableRow>
                    ) : (
                      viewPayment.settledInvoices.map((settled) => (
                        <TableRow className="border-b" key={settled.invNo}>
                          <TableCell className="border-r border-border">{settled.invNo}</TableCell>
                          <TableCell className="border-r border-border">{settled.amountApplied}</TableCell>
                          <TableCell>
                            <Badge className="text-md font-semibold" variant={settled.status === InvoiceStatus.PAID ? "success" : settled.status === InvoiceStatus.PARTIAL ? "warning" : "destructive"}>
                              {settled.status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default Payment
