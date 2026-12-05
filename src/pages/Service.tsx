import { addTask, addVariant, findByDesignTaskUuid, getAllTasks, updateTaskState, updateVariant, updateVariantState } from "@/api/task"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardHeader } from "@/components/ui/card"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { DesignTask, TaskVariantRes } from "@/types"
import { getErrorMessage } from "@/lib/errors"
import { Pencil, PlusIcon } from "lucide-react"
import { useEffect, useState } from "react"
import toast from "react-hot-toast"

function Service() {
  //load all tasks
  const [tasks, setTasks] = useState<DesignTask[]>([]);

  //handle dialog open
  const [tdOpen, setTDOpen] = useState(false);
  const [vdOpen, setVDOpen] = useState(false);
  const [editingVariant, setEditingVariant] = useState<TaskVariantRes | null>(null);

  //add new task
  const [taskName, setTaskName] = useState("");

  //add/update variant
  const [taskUuid, setTaskUuid] = useState<string>("");
  const [label, setLabel] = useState<string>("");
  const [price, setPrice] = useState<number>(0);

  //get variant(s) under selected task
  const [filteredTaskId, setFilteredTaskId] = useState<string>("");
  const [variants, setVariants] = useState<TaskVariantRes[]>([]);

  //load all tasks
  const fetchData = () => {
    getAllTasks()
      .then((res) => setTasks(res.data))
      .catch(() => toast.error("Failed to load services."))
  };

  useEffect(() => {
    fetchData();
  }, []);

  //update tasks status
  const handleTaskToggle = async (uuid: string) => {
    try {
      await updateTaskState(uuid);
      toast.success("Status updated.");
      fetchData();
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to update status"));
    }
  }

  //add new task
  const handleTaskSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();

    const savePromise = addTask(taskName);

    toast.promise(savePromise, {
      loading: "Please wait...",
      success: "New service added.",
      error: (err) => getErrorMessage(err)
    });

    try {
      await savePromise;
      setTaskName("");
      setTDOpen(false);
      fetchData();
    } catch (error) {
      console.log(error);
    }
  }

  //get variant(s) under selected task
  useEffect(() => {
    if (!filteredTaskId) return;

    findByDesignTaskUuid(filteredTaskId)
      .then((res) => setVariants(res.data))
      .catch(() => toast.error("Failed to load task variants."))

  }, [filteredTaskId]);

  //add/update variant
  const handleVariantSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();

    try {
      if (editingVariant) {
        await updateVariant(editingVariant.uuid, { label, price, taskUuid });
        toast.success("Variant updated.")
      } else {
        await addVariant({ label, price, taskUuid });
        toast.success("New variant added.")
      }
      setFilteredTaskId("");
      setVariants([]);
      setVDOpen(false);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  //handle dialog open
  const openVAddDialog = () => {
    setEditingVariant(null);
    setTaskUuid("");
    setLabel("");
    setPrice(0);
    setVDOpen(true);
  }

  const openVEditDialog = (variant: TaskVariantRes) => {
    setEditingVariant(variant);
    setTaskUuid(variant.taskUuid);
    setLabel(variant.label);
    setPrice(variant.price);
    setVDOpen(true);
  }

  //update variant status
  const handleVariantToggle = async (uuid: string) => {
    try {
      await updateVariantState(uuid);
      setFilteredTaskId("");
      setVariants([]);
      toast.success("Status updated.");
    } catch {
      toast.error("Failed to update status");
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div>
        <h1 className="font-outfit text-2xl mb-3 md:text-3xl font-bold">Service</h1>
        <Card className="w-full maxw-sm">
          <CardHeader>
            <CardAction>
              <Button variant="outline" className="flex items-center gap-2" onClick={() => setTDOpen(true)}>
                <PlusIcon size={18} />
                Add
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            <Table className="border border-r-0">
              <TableHeader>
                <TableRow className="border-b">
                  <TableHead className="border-r border-border font-bold">Service</TableHead>
                  <TableHead className="border-r border-border font-bold">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {
                  tasks.length === 0 ? (
                    <TableRow className="border-b">
                      <TableCell className="border-r border-border text-center text-gray-500" colSpan={2}>No data available.</TableCell>
                    </TableRow>
                  ) : (
                    tasks.map((service) => (
                      <TableRow key={service.uuid} className="border-b">
                        <TableCell className="border-r border-border">{service.name}</TableCell>
                        <TableCell className="border-r border-border flex items-center gap-4">
                          {service.isActive ? "Active" : "Inactive"}
                          <Switch
                            checked={service.isActive}
                            onCheckedChange={() => handleTaskToggle(service.uuid)}
                          />
                        </TableCell>
                      </TableRow>
                    ))
                  )
                }
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Dialog open={tdOpen} onOpenChange={setTDOpen}>
          <DialogContent className="sm:max-w-sm">
            <DialogHeader>
              <DialogTitle className="font-bold">Add New Service</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleTaskSubmit} className="contents">
              <Field>
                <FieldLabel>Service Name</FieldLabel>
                <Input
                  id='taskName'
                  type='text'
                  required
                  value={taskName}
                  onChange={(e) => setTaskName(e.target.value)}
                />
              </Field>
              <DialogFooter>
                <Button type="submit">Save</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div>
        <h2 className="font-outfit text-2xl mb-3 md:text-3xl font-bold">Service Variants</h2>
        <Card className="w-full maxw-sm">
          <CardHeader className="has-data-[slot=card-action]:grid-cols-1 lg:has-data-[slot=card-action]:grid-cols-[1fr_auto] gap-2 lg:gap-1">
            <Select value={filteredTaskId} onValueChange={setFilteredTaskId}>
              <SelectTrigger className="w-full lg:w-1/3">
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
            {/* below lg: own row, under the filter. from lg up: back to its normal spot beside it */}
            <CardAction className="col-start-1 row-start-2 row-span-1 lg:col-start-2 lg:row-start-1 lg:row-span-2">
              <Button variant="outline" className="flex items-center gap-2" onClick={() => openVAddDialog()}>
                <PlusIcon size={18} />
                Add
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            <Table className="border border-r-0">
              <TableHeader>
                <TableRow className="border-b">
                  <TableHead className="border-r border-border font-bold">Service Variant</TableHead>
                  <TableHead className="border-r border-border font-bold">Price (Rs.)</TableHead>
                  <TableHead className="font-bold">Status</TableHead>
                  <TableHead className="border-r border-border font-bold"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {
                  variants.length === 0 ? (
                    <TableRow className="border-b">
                      <TableCell className="border-r border-border text-center text-gray-500" colSpan={4}>Select a task to see the data.</TableCell>
                    </TableRow>
                  ) : (
                    variants.map((variant) => (
                      <TableRow key={variant.uuid} className="border-b">
                        <TableCell className="border-r border-border">{variant.label}</TableCell>
                        <TableCell className="border-r border-border">{variant.price}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {variant.isActive ? "Active" : "Inactive"}
                            <Switch
                              checked={variant.isActive}
                              onCheckedChange={() => handleVariantToggle(variant.uuid)}
                            />
                          </div>
                        </TableCell>
                        <TableCell className="border-r border-border text-center">
                          <Button variant="outline" onClick={() => openVEditDialog(variant)}>
                            <Pencil size={18} />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )
                }
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Dialog open={vdOpen} onOpenChange={setVDOpen}>
          <DialogContent className="sm:max-w-sm">
            <DialogHeader>
              <DialogTitle className="font-bold">
                {editingVariant ? "Edit variant" : "Add new variant"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleVariantSubmit} className="contents">
              <FieldGroup className="gap-4">
                <Field>
                  <FieldLabel>Service</FieldLabel>
                  <Select value={taskUuid} onValueChange={setTaskUuid}>
                    <SelectTrigger className="w-full" disabled={editingVariant !== null}>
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
                  <FieldLabel>Variant Name</FieldLabel>
                  <Input
                    id='label'
                    type='text'
                    required
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                  />
                </Field>
                <Field>
                  <FieldLabel>Price</FieldLabel>
                  <Input
                    id='price'
                    type='number'
                    min="0"
                    required
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                  />
                </Field>
              </FieldGroup>
              <DialogFooter>
                <Button type="submit">
                  {editingVariant ? "Update" : "Save"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}

export default Service