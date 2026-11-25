import { X } from "lucide-react";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import type { ComponentProps } from "react";

interface ClearableInputProps extends Omit<ComponentProps<typeof InputGroupInput>, "onClear"> {
  //called when the little x button is clicked - just clear your own state in here
  onClear: () => void;
  //this goes on the outer InputGroup wrapper, not the input itself (for stuff like width classes)
  containerClassName?: string;
}

//a normal filter input, but with a small x button that only shows up once something is typed,
//and clicking it resets the field back to empty
function ClearableInput({ value, onClear, containerClassName, ...props }: ClearableInputProps) {
  return (
    <InputGroup className={containerClassName}>
      <InputGroupInput value={value} {...props} />
      {!!value && (
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="icon-xs" type="button" onClick={onClear}>
            <X size={14} />
          </InputGroupButton>
        </InputGroupAddon>
      )}
    </InputGroup>
  );
}

export default ClearableInput;
