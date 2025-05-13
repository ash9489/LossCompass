import * as React from "react";
import { cn } from "@/lib/utils";

interface ButtonGroupProps {
  children: React.ReactNode;
  className?: string;
}

interface ButtonGroupItemProps {
  active?: boolean;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

const ButtonGroupContext = React.createContext<{ active?: string; setActive?: (value: string) => void }>({});

export function ButtonGroup({ className, children, ...props }: ButtonGroupProps) {
  const [active, setActive] = React.useState<string>("");

  return (
    <ButtonGroupContext.Provider value={{ active, setActive }}>
      <div
        className={cn(
          "inline-flex items-center overflow-x-auto pb-1 gap-2",
          className
        )}
        {...props}
      >
        {children}
      </div>
    </ButtonGroupContext.Provider>
  );
}

export function ButtonGroupItem({ className, children, active, onClick, ...props }: ButtonGroupItemProps) {
  const { active: activeContext, setActive } = React.useContext(ButtonGroupContext);
  const id = React.useId();
  const isActive = active || activeContext === id;

  return (
    <button
      className={cn(
        "px-3 py-1 rounded-full text-xs bg-white border border-neutral-light hover:bg-primary-light hover:text-white transition-colors",
        isActive && "bg-primary text-white",
        className
      )}
      onClick={() => {
        onClick?.();
        setActive?.(id);
      }}
      {...props}
    >
      {children}
    </button>
  );
}
