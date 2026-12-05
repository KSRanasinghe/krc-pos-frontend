import { getAllCustomers } from '@/api/customer';
import ClearableInput from '@/components/common/ClearableInput';
import PaginationControls from '@/components/common/PaginationControls';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { CustomerRes } from '@/types';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';

function Customer() {
  //table filter value & table data
  const [phone, setPhone] = useState<string>("");
  const [customers, setCustomers] = useState<CustomerRes[]>([]);

  //pagination state
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  //get all customers, filtered by phone if typed in
  const fetchCustomers = useCallback(() => {
    getAllCustomers(phone || undefined, page)
      .then((res) => {
        setCustomers(res.data.content);
        setTotalPages(res.data.totalPages);
        setTotalElements(res.data.totalElements);
      })
      .catch(() => toast.error("Failed to load customers."));
  }, [phone, page]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  //jump back to page 0 whenever the filter changes
  const handlePhoneChange = (value: string) => {
    setPhone(value);
    setPage(0);
  };

  return (
    <div className="grid grid-cols-1">
      <h1 className="font-outfit text-2xl mb-3 md:text-3xl font-bold">Customers</h1>
      <Card className="w-full maxw-sm">
        <CardHeader>
          <ClearableInput
            containerClassName="w-full lg:w-1/8"
            id="phone"
            placeholder="Customer Phone No."
            type="text"
            value={phone}
            onChange={(e) => handlePhoneChange(e.target.value)}
            onClear={() => handlePhoneChange("")}
          />
        </CardHeader>
        <CardContent>
          <Table className="border">
            <TableHeader>
              <TableRow className="border-b">
                <TableHead className="border-r border-border font-bold">#</TableHead>
                <TableHead className="border-r border-border font-bold">Customer</TableHead>
                <TableHead className="border-r border-border font-bold">Phone No.</TableHead>
                <TableHead className="border-r border-border font-bold">Total Due (Rs.)</TableHead>
                <TableHead className="font-bold">Wallet Balance (Rs.)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customers.length === 0 ? (
                <TableRow className="border-b">
                  <TableCell className="border-r border-border text-center text-gray-500" colSpan={5}>No customers found.</TableCell>
                </TableRow>
              ) : (
                customers.map((customer, index) => (
                  <TableRow className="border-b" key={customer.uuid}>
                    <TableCell className="border-r border-border">{page * 10 + index + 1}</TableCell>
                    <TableCell className="border-r border-border">{`${customer.name} - ${customer.note}`}</TableCell>
                    <TableCell className="border-r border-border">{customer.phone}</TableCell>
                    <TableCell className="border-r border-border">{customer.due}</TableCell>
                    <TableCell>{customer.walletBalance}</TableCell>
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
    </div>
  )
}

export default Customer
