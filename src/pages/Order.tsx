import { getAllCustomers } from '@/api/customer';
import { createInvoice } from '@/api/invoice';
import { addNewItems, cancelOrder, createOrder, deleteOrderItem, getAllOrders, getOrder } from '@/api/order';
import { findByDesignTaskUuid, getAllTasks } from '@/api/task';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardHeader } from '@/components/ui/card';
import ClearableInput from '@/components/common/ClearableInput';
import PaginationControls from '@/components/common/PaginationControls';
import { Command, CommandEmpty, CommandItem, CommandList } from '@/components/ui/command';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Field, FieldGroup, FieldLabel, FieldLegend } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ORDER_STATUSES, OrderStatus, type CustomerRes, type DesignTask, type OrderDetails, type OrderItemReq, type OrderSummary, type TaskVariantRes, type TempOrderItem } from '@/types';
import { downloadFile } from '@/utils/downloadFile';
import { getErrorMessage } from '@/lib/errors';
import { FormatDate } from '@/utils/FormatDate';
import { EllipsisVertical, Minus, Plus, PlusIcon, Trash2 } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast';

function Order() {
  //load all tasks
  const [tasks, setTasks] = useState<DesignTask[]>([]);

  //load task variants
  const [variants, setVariants] = useState<TaskVariantRes[]>([]);

  const [dialogOpen, setDialogOpen] = useState(false);

  //table filter values & table related
  const [status, setStatus] = useState<string>("all");
  const [searchPhone, setSearchPhone] = useState<string>("");
  const [orderNo, setOrderNo] = useState<string>("");
  const [orders, setOrders] = useState<OrderSummary[]>([]);

  //new order fields
  const [phone, setPhone] = useState<string>("");
  const [name, setName] = useState<string>("");
  const [note, setNote] = useState<string>("");
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [customers, setCustomers] = useState<CustomerRes[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerRes | null>(null);
  const [taskUuid, setTaskUuid] = useState<string>("");
  const [variantUuid, setVariantUuid] = useState<string>("");
  const [quantity, setQuantity] = useState<number>(1);
  const [itemReqs, setItemReqs] = useState<TempOrderItem[]>([]);

  //dropdown states
  const [viewOrderUuid, setViewOrderUuid] = useState<string | null>(null);
  const [addItemsOrder, setAddItemsOrder] = useState<{ uuid: string, orderNo: string } | null>(null);

  //detailed view of order
  const [orderDetails, setOrderDetails] = useState<OrderDetails | null>(null);

  //order completing states
  const [completingOrder, setCompletingOrder] = useState<{ uuid: string, orderNo: string } | null>(null);
  const [discount, setDiscount] = useState<number>(0);

  //pagination state for the orders table
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  //use same alert for different purpose
  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    description: string;
    onConfirm: () => void;
  } | null>(null);

  //set customers to popover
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

  //get all orders - backend already sorts by createdAt desc
  const fetchOrderSummary = useCallback(() => {
    getAllOrders(status === "all" ? undefined : (status as OrderStatus), searchPhone || undefined, orderNo || undefined, page)
      .then((res) => {
        setOrders(res.data.content);
        setTotalPages(res.data.totalPages);
        setTotalElements(res.data.totalElements);
      })
      .catch(() => toast.error("Failed to load orders"));
  }, [status, searchPhone, orderNo, page]);

  useEffect(() => {
    fetchOrderSummary();
  }, [fetchOrderSummary]);

  //jump back to page 0 whenever a filter changes
  const handleStatusChange = (value: string) => {
    setStatus(value);
    setPage(0);
  };

  const handleSearchPhoneChange = (value: string) => {
    setSearchPhone(value);
    setPage(0);
  };

  const handleOrderNoChange = (value: string) => {
    setOrderNo(value);
    setPage(0);
  };

  //load all tasks
  useEffect(() => {
    getAllTasks()
      .then((res) => setTasks(res.data))
      .catch(() => toast.error("Failed to load services."))
  }, [dialogOpen]);

  //load task variants
  const handleTaskChange = (value: string) => {
    setTaskUuid(value);
    setVariantUuid("");
    setVariants([]);
  }

  useEffect(() => {
    if (!taskUuid) return;

    findByDesignTaskUuid(taskUuid)
      .then((res) => setVariants(res.data))
      .catch(() => toast.error("Failed to load service variants."));
  }, [taskUuid]);

  const handleAddOrderDialog = () => {
    setAddItemsOrder(null);
    setDialogOpen(true);
  }

  //handle add to cart
  const handleAddToCart = () => {
    const selectedTask = tasks.find(t => t.uuid === taskUuid);
    const selectedVariant = variants.find(v => v.uuid === variantUuid);

    if (!selectedTask || !selectedVariant) return;

    if (!Number.isInteger(quantity) || quantity < 1) {
      toast.error('Quantity must be at least 1.');
      return;
    }

    const existingIndex = itemReqs.findIndex(item => item.variantUuid === selectedVariant.uuid);

    if (existingIndex !== -1) {
      // update quantity of existing item
      const updated = [...itemReqs];
      updated[existingIndex] = {
        ...updated[existingIndex],
        quantity: updated[existingIndex].quantity + quantity
      };
      setItemReqs(updated);
    } else {
      // add new item
      const newItem: TempOrderItem = {
        taskName: selectedTask.name,
        variantUuid: selectedVariant.uuid,
        variantLabel: selectedVariant.label,
        price: selectedVariant.price,
        quantity: quantity
      };
      setItemReqs([...itemReqs, newItem]);
    }
    setTaskUuid("");
    setVariantUuid("");
    setQuantity(1);
  }

  const handleDiscard = () => {
    setPhone("");
    setName("");
    setNote("");
    setTaskUuid("");
    setVariantUuid("");
    setVariants([]);
    setQuantity(1);
    setItemReqs([]);
  }

  //runs whenever the new order/add items dialog is closing, no matter how it closes
  //(the Discard button, the Escape key, clicking outside, or the x button) - this way
  //leftover cart items can never carry over into the next time the dialog is opened
  const handleDialogOpenChange = (open: boolean) => {
    if (!open) {
      handleDiscard();
      setAddItemsOrder(null);
    }
    setDialogOpen(open);
  }

  //handle cart item increase
  const handleIncreaseQty = (vuuid: string) => {
    setItemReqs(itemReqs.map(item =>
      item.variantUuid === vuuid ?
        { ...item, quantity: item.quantity + 1 } : item
    ));
  }

  //handle cart item decrease
  const handleDecreaseQty = (variantUuid: string) => {
    const item = itemReqs.find(i => i.variantUuid === variantUuid);

    if ((item?.quantity ?? 0) <= 1) {
      setConfirmAction({
        title: "Remove this item?",
        description: "This item will be removed from the cart.",
        onConfirm: () => {
          setItemReqs(itemReqs.filter(i => i.variantUuid !== variantUuid));
        },
      });
      return;
    }

    setItemReqs(itemReqs.map(item =>
      item.variantUuid === variantUuid
        ? { ...item, quantity: item.quantity - 1 }
        : item
    ));
  };

  //place new order/update order
  const handlePlaceOrder = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();

    if (itemReqs.length === 0) {
      toast.error('No items in cart.');
      return;
    }

    if (!addItemsOrder && (!phone || !name || !note)) {
      toast.error("Customer details are missing.");
      return;
    }

    const orderItemReqs: OrderItemReq[] = itemReqs.map((itemReq) => ({
      quantity: itemReq.quantity,
      variantUuid: itemReq.variantUuid
    }));

    let reqPromise: Promise<unknown>;
    let successMsg: string;

    if (addItemsOrder) {
      successMsg = 'New items added.';
      reqPromise = addNewItems(addItemsOrder.uuid, orderItemReqs);
    } else {
      successMsg = 'New order placed succesfully.';
      const orderData = {
        customer: {
          name: name,
          phone: phone,
          note: note
        },
        orderItems: orderItemReqs
      }
      reqPromise = createOrder(orderData);
    }


    toast.promise(reqPromise, {
      loading: 'Please Wait...',
      success: successMsg,
      error: (err) => getErrorMessage(err)
    });

    try {
      await reqPromise;
      fetchOrderSummary();
      handleDialogOpenChange(false);
    } catch (error) {
      console.log(error);
    }
  }

  //cancel order
  const handleCancelOrderClick = (order: OrderSummary) => {
    setConfirmAction({
      title: "Cancel this order?",
      description: "This action cannot be undone. The selected orde will be canceled permenantly.",
      onConfirm: () => handleCancelOrder(order.uuid)
    });
  }

  const handleCancelOrder = async (uuid: string) => {
    try {
      await cancelOrder(uuid);
      toast.success('Order Cancelled.');
      fetchOrderSummary();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  //get ordr detail view
  const fetchOrderDetails = useCallback(() => {
    if (!viewOrderUuid) return;

    getOrder(viewOrderUuid)
      .then((res) => setOrderDetails(res.data))
      .catch(() => toast.error("Failed to load order details."));
  }, [viewOrderUuid]);

  useEffect(() => {
    fetchOrderDetails();
  }, [fetchOrderDetails]);

  // add items to existing order
  const handleAddItemsDialog = (uuid: string, orderNo: string) => {
    setAddItemsOrder({ uuid, orderNo });
    setViewOrderUuid(null);
    setDialogOpen(true);
  }

  //complete ordr
  const handleCompleteOrder = async () => {
    if (!completingOrder) return;

    const promise = createInvoice(completingOrder.uuid, discount);

    toast.promise(promise, {
      loading: "Generating invoice...",
      success: "Order completed!",
      error: (err) => getErrorMessage(err, "Failed to complete order"),
    });

    try {
      const response = await promise;
      downloadFile(response, "invoice.pdf");

      setCompletingOrder(null);
      setDiscount(0);
      fetchOrderSummary();
    } catch (error) {
      console.log(error);
    }
  }

  //remove item
  const handleItemRemoveClick = (itemUUID: string) => {
    setConfirmAction({
      title: "Remove this item?",
      description: "This action cannot be undone. The selected item will be removed permenantly.",
      onConfirm: () => handleItemRemove(itemUUID)
    });
  }

  const handleItemRemove = async (itemUUID: string) => {
    try {
      await deleteOrderItem(itemUUID);
      toast.success('Item Removed.');
      fetchOrderDetails();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  return (
    <div className="grid grid-cols-1">
      <h1 className="font-outfit text-2xl mb-3 md:text-3xl font-bold">Orders</h1>
      <Card className="w-full maxw-sm">
        <CardHeader className="has-data-[slot=card-action]:grid-cols-1 lg:has-data-[slot=card-action]:grid-cols-[1fr_auto] gap-2 lg:gap-1">
          <div className="inline-flex gap-2 flex-wrap">
            <Select value={status} onValueChange={(value) => handleStatusChange(value as OrderStatus)}>
              <SelectTrigger className="w-full lg:w-1/8">
                <SelectValue placeholder="Select a status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='all'>All</SelectItem>
                {ORDER_STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <ClearableInput
              containerClassName="w-full lg:w-1/8"
              id='s_phone'
              placeholder='Customer Phone No.'
              type='text'
              value={searchPhone}
              onChange={(e) => handleSearchPhoneChange(e.target.value)}
              onClear={() => handleSearchPhoneChange("")}
            />
            <ClearableInput
              containerClassName="w-full lg:w-1/8"
              id='s_order'
              placeholder='Order No.'
              type='text'
              value={orderNo}
              onChange={(e) => handleOrderNoChange(e.target.value)}
              onClear={() => handleOrderNoChange("")}
            />
          </div>
          {/* below lg: own row, under the filters. from lg up: back to its normal spot beside them */}
          <CardAction className="col-start-1 row-start-2 row-span-1 lg:col-start-2 lg:row-start-1 lg:row-span-2">
            <Button variant="outline" className="flex items-center gap-2" onClick={handleAddOrderDialog}>
              <PlusIcon size={18} />
              Add
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <Table className="border border-r-0">
            <TableHeader>
              <TableRow className="border-b">
                <TableHead className="border-r border-border font-bold">#</TableHead>
                <TableHead className="border-r border-border font-bold">Order No.</TableHead>
                <TableHead className="border-r border-border font-bold">Customer</TableHead>
                <TableHead className="border-r border-border font-bold">Phone No.</TableHead>
                <TableHead className="border-r border-border font-bold">Inv. No.</TableHead>
                <TableHead className="border-r border-border font-bold">Status</TableHead>
                <TableHead className="border-r border-border font-bold">Created At</TableHead>
                <TableHead className="font-bold">Updated At</TableHead>
                <TableHead className="border-r border-border font-bold"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.length === 0 ? (
                <TableRow className="border-b">
                  <TableCell className="border-r border-border text-center text-gray-500" colSpan={9}>No data available.</TableCell>
                </TableRow>
              ) :
                (
                  orders.map((order, index) => (
                    <TableRow className="border-b" key={order.uuid}>
                      <TableCell className="border-r border-border">{page * 10 + index + 1}</TableCell>
                      <TableCell className="border-r border-border">{order.orderNo}</TableCell>
                      <TableCell className="border-r border-border">{`${order.customer.name} - ${order.customer.note}`}</TableCell>
                      <TableCell className="border-r border-border">{order.customer.phone}</TableCell>
                      <TableCell className="border-r border-border">
                        {order.invoiceNo ? order.invoiceNo : <Badge variant='default'>Not Created</Badge>}
                      </TableCell>
                      <TableCell className="border-r border-border">
                        <Badge className='text-md font-semibold' variant={order.status === "COMPLETED" ? "success" : order.status === "PENDING" ? "warning" : "destructive"}>
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="border-r border-border">{FormatDate(order.createdAt)}</TableCell>
                      <TableCell>{FormatDate(order.updatedAt)}</TableCell>
                      <TableCell className="border-r border-border text-center">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant='ghost' size='icon'>
                              <EllipsisVertical size={18} />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align='end' className='w-fit'>
                            {order.status === OrderStatus.CANCELLED || order.status === OrderStatus.COMPLETED ? (
                              <DropdownMenuItem onClick={() => setViewOrderUuid(order.uuid)}>View Order</DropdownMenuItem>
                            ) : (
                              <>
                                <DropdownMenuItem onClick={() => setViewOrderUuid(order.uuid)}>View Order</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleAddItemsDialog(order.uuid, order.orderNo)}>Add Items</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setCompletingOrder({ uuid: order.uuid, orderNo: order.orderNo })}>Complete Order</DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem variant='destructive' onClick={() => handleCancelOrderClick(order)}>Cancel Order</DropdownMenuItem>
                              </>
                            )}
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

      {/* order add/update dialog */}
      <Dialog open={dialogOpen} onOpenChange={handleDialogOpenChange} >
        <DialogContent className="sm:max-w-6xl max-h-[90vh] overflow-y-auto gap-4">
          <DialogHeader>
            <DialogTitle className="font-bold text-xl">
              {addItemsOrder ? `Add items to ${addItemsOrder.orderNo}` : `New Order`}
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col md:flex-row gap-6">
            <div className='flex flex-col md:w-1/4 gap-6'>
              {!addItemsOrder && (
                <div>
                  <FieldLegend className='font-medium py-2 px-3 bg-muted rounded-2xl'>Customer Details</FieldLegend>
                  <FieldGroup className='gap-4'>
                    <Field>
                      <FieldLabel>Customer Phone No.</FieldLabel>
                      <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
                        <PopoverTrigger asChild>
                          <Input
                            id='phone'
                            type='text'
                            required
                            value={phone}
                            onChange={(e) => {
                              setPhone(e.target.value);
                              setSelectedCustomer(null);
                              setName("");
                              setNote("");
                            }}
                          />
                        </PopoverTrigger>
                        <PopoverContent className='p-0' onOpenAutoFocus={(e) => e.preventDefault()}>
                          <Command>
                            <CommandList>
                              <CommandEmpty className='py-3'>Customer not found.</CommandEmpty>
                              {customers.map((customer) => (
                                <CommandItem
                                  key={customer.uuid}
                                  onSelect={() => {
                                    // fill customer details
                                    setSelectedCustomer(customer);
                                    setPhone(customer.phone);
                                    setName(customer.name);
                                    setNote(customer.note);
                                    setPopoverOpen(false);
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
                      <Input
                        id='name'
                        type='text'
                        required
                        value={name}
                        disabled={!!selectedCustomer}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </Field>
                    <Field>
                      <FieldLabel>Note</FieldLabel>
                      <Input
                        id='note'
                        type='text'
                        required
                        value={note}
                        disabled={!!selectedCustomer}
                        onChange={(e) => setNote(e.target.value)}
                      />
                    </Field>
                  </FieldGroup>
                </div>
              )}

              <div>
                <FieldLegend className='font-medium py-2 px-3 bg-muted rounded-2xl'>Service Details</FieldLegend>
                <FieldGroup className='gap-4'>
                  <Field>
                    <FieldLabel>Design Service</FieldLabel>
                    <Select value={taskUuid} onValueChange={handleTaskChange}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select a task" />
                      </SelectTrigger>
                      <SelectContent>
                        {tasks
                          .filter((task) => task.isActive)
                          .map((task) => (
                            <SelectItem key={task.uuid} value={task.uuid}>
                              {task.name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field>
                    <FieldLabel>Service Variant</FieldLabel>
                    <Select value={variantUuid} onValueChange={setVariantUuid}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select a variant" />
                      </SelectTrigger>
                      <SelectContent>
                        {variants
                          .filter((variant) => variant.isActive)
                          .map((variant) => (
                            <SelectItem key={variant.uuid} value={variant.uuid}>
                              {variant.label}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field>
                    <FieldLabel>Quantity</FieldLabel>
                    <Input
                      id='quantity'
                      type='number'
                      required
                      value={quantity}
                      min={1}
                      onChange={(e) => setQuantity(Math.max(1, Math.floor(Number(e.target.value)) || 1))}
                    />
                  </Field>
                  <Button onClick={handleAddToCart}>Add to Cart</Button>
                </FieldGroup>
              </div>
            </div>
            <Separator orientation='vertical' className='hidden md:block' />

            <div className='flex-1'>
              <Table className="border border-r-0">
                <TableHeader>
                  <TableRow className="border-b">
                    <TableHead className="border-r border-border font-bold">#</TableHead>
                    <TableHead className="border-r border-border font-bold">Service</TableHead>
                    <TableHead className="border-r border-border font-bold">Service Variant</TableHead>
                    <TableHead className="border-r border-border font-bold">Price</TableHead>
                    <TableHead className="border-r border-border font-bold text-center">Quantity</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {itemReqs.length === 0 ? (
                    <TableRow className="border-b">
                      <TableCell className="border-r border-border text-center text-gray-500" colSpan={5}>No data yet.</TableCell>
                    </TableRow>
                  ) :
                    (
                      itemReqs.map((itemReq, index) => (
                        <TableRow className="border-b" key={itemReq.variantUuid}>
                          <TableCell className="border-r border-border">{index + 1}</TableCell>
                          <TableCell className="border-r border-border">{itemReq.taskName}</TableCell>
                          <TableCell className="border-r border-border">{itemReq.variantLabel}</TableCell>
                          <TableCell className="border-r border-border">{itemReq.price}</TableCell>
                          <TableCell className="border-r border-border">
                            <div className='flex justify-center items-center gap-3.5'>
                              <Button variant='outline' onClick={() => handleDecreaseQty(itemReq.variantUuid)}>
                                <Minus size={18} />
                              </Button>
                              <span>
                                {itemReq.quantity}
                              </span>
                              <Button variant='outline' onClick={() => handleIncreaseQty(itemReq.variantUuid)}>
                                <Plus size={18} />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                </TableBody>
              </Table>
            </div>
          </div>
          <DialogFooter className='p-6 -mx-6 -mb-6 border-t bg-muted/30'>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant='outline'>Discard</Button>
              </AlertDialogTrigger>
              <AlertDialogContent className='p-4'>
                <AlertDialogHeader>
                  <AlertDialogHeader>Discard this order?</AlertDialogHeader>
                  <AlertDialogDescription>
                    This action cannot be undone. All entered details and items will be lost.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter className='-mx-4 -mb-4 p-4 bg-muted/50 border-t'>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => handleDialogOpenChange(false)} variant='destructive'>Discard</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            {/* no color override needed - the button's default color already matches our theme */}
            <Button onClick={handlePlaceOrder}>
              {addItemsOrder ? 'Update Order' : 'Place Order'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* order cancel/item remove confimation dialog */}
      <AlertDialog open={!!confirmAction} onOpenChange={(open) => !open && setConfirmAction(null)}>
        <AlertDialogContent className='p-4'>
          <AlertDialogHeader>
            <AlertDialogHeader>
              <AlertDialogTitle className='font-bold text-xl'>{confirmAction?.title}</AlertDialogTitle>
            </AlertDialogHeader>
            <AlertDialogDescription>{confirmAction?.description}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className='-mx-4 -mb-4 p-4 bg-muted/50 border-t'>
            <AlertDialogCancel onClick={(e) => e.stopPropagation()}>No</AlertDialogCancel>
            <AlertDialogAction onClick={(e) => {
              e.stopPropagation();
              confirmAction?.onConfirm();
              setConfirmAction(null);
            }} variant='destructive'>Yes</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* order details dialog */}
      <Dialog open={!!viewOrderUuid} onOpenChange={(open) => !(open) && setViewOrderUuid(null)} >
        <DialogContent className="sm:max-w-6xl max-h-[90vh] overflow-y-auto gap-4">
          <DialogHeader>
            <DialogTitle className="font-bold text-xl">Order Details</DialogTitle>
          </DialogHeader>
          <div className='flex flex-col gap-6'>
            <div className='w-full grid grid-cols-1 md:grid-cols-3 gap-5'>
              <div>
                <h3 className="font-bold text-lg font-outfit mb-3">Basic Info</h3>
                <Table className='border border-r-0'>
                  {orderDetails && (
                    <TableBody>
                      <TableRow className='flex'>
                        <TableCell className='w-1/3 font-bold border-r'>Order No</TableCell>
                        <TableCell className='flex-1 border-r'>{orderDetails.order.orderNo}</TableCell>
                      </TableRow>
                      <TableRow className='flex'>
                        <TableCell className='w-1/3 font-bold border-r'>Created At</TableCell>
                        <TableCell className='flex-1 border-r'>{FormatDate(orderDetails.order.createdAt)}</TableCell>
                      </TableRow>
                      <TableRow className='flex'>
                        <TableCell className='w-1/3 font-bold border-r'>Status</TableCell>
                        <TableCell className='flex-1 border-r'>{orderDetails.order.status}</TableCell>
                      </TableRow>
                    </TableBody>
                  )}
                </Table>
              </div>
              <div>
                <h3 className="font-bold text-lg font-outfit mb-3">Customer Details</h3>
                <Table className='border border-r-0'>
                  {orderDetails && (
                    <TableBody>
                      <TableRow className='flex'>
                        <TableCell className='w-1/3 font-bold border-r'>Name</TableCell>
                        <TableCell className='flex-1 border-r'>{orderDetails.order.customer.name}</TableCell>
                      </TableRow>
                      <TableRow className='flex'>
                        <TableCell className='w-1/3 font-bold border-r'>Phone No.</TableCell>
                        <TableCell className='flex-1 border-r'>{orderDetails.order.customer.phone}</TableCell>
                      </TableRow>
                      <TableRow className='flex'>
                        <TableCell className='w-1/3 font-bold border-r'>Note</TableCell>
                        <TableCell className='flex-1 border-r'>{orderDetails.order.customer.note}</TableCell>
                      </TableRow>
                    </TableBody>
                  )}
                </Table>
              </div>
            </div>
            <div className='w-full'>
              <h3 className="font-bold text-lg font-outfit mb-3">Items Details</h3>
              <Table className='border border-r-0'>
                <TableHeader>
                  <TableRow className="border-b">
                    <TableHead className="border-r border-border font-bold">#</TableHead>
                    <TableHead className="border-r border-border font-bold">Service</TableHead>
                    <TableHead className="border-r border-border font-bold">Variant</TableHead>
                    <TableHead className="border-r border-border font-bold">Unit Price</TableHead>
                    <TableHead className="font-bold">Quantity</TableHead>
                    <TableHead className="border-r border-border"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orderDetails && (
                    orderDetails.orderItems.map((item, index) => (
                      <TableRow className='border-b' key={item.uuid}>
                        <TableCell className="border-r border-border">{index + 1}</TableCell>
                        <TableCell className="border-r border-border">{item.taskName}</TableCell>
                        <TableCell className="border-r border-border">{item.variantLabel}</TableCell>
                        <TableCell className="border-r border-border">{item.unitPrice}</TableCell>
                        <TableCell>{item.quantity}</TableCell>
                        <TableCell className="border-r border-border text-right pr-8">
                          {
                            orderDetails.orderItems.length > 1 && (
                              <Button variant='destructive' onClick={() => handleItemRemoveClick(item.uuid)}>
                                <Trash2 size={18} />
                              </Button>
                            )
                          }
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
          {(orderDetails && orderDetails.order.status === OrderStatus.PENDING) && (
            <DialogFooter className='p-6 -mx-6 -mb-6 border-t bg-muted/30'>
              <Button variant='outline' onClick={() => handleAddItemsDialog(orderDetails.order.uuid, orderDetails.order.orderNo)}>Add Items</Button>
              <Button onClick={() => setCompletingOrder({ uuid: orderDetails.order.uuid, orderNo: orderDetails.order.orderNo })}>Complete Order</Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>

      {/* order completing confirm dialog */}
      <AlertDialog open={!!completingOrder} onOpenChange={(open) => !open && setCompletingOrder(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className='font-bold text-xl'>Complete Order {completingOrder?.orderNo}</AlertDialogTitle>
            <AlertDialogDescription>
              Enter discount amount if applicable, then generate invoice.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <Input
            type="number"
            placeholder="Discount amount"
            value={discount}
            onChange={(e) => setDiscount(Number(e.target.value))}
          />

          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleCompleteOrder}>Complete & Download Invoice</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div >
  )
}

export default Order