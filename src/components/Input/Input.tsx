import { type ComponentProps } from 'react';

// In React 19 `ref` is a regular prop: it is passed to the input with the rest
interface InputProps extends ComponentProps<`input`> {
  type: `text` | `email` | `password` | `number`;
}

export function Input({ className, type, ...props }: InputProps) {
  return <input type={type} className={className} {...props} />;
}
