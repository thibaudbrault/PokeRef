import { toast } from 'react-hot-toast';

// The pages call this while rendering: the toast is shown right after the
// render, as updating the Toaster during another component's render makes
// React re-render in a loop (React error #185)
export const errorToast = (error?: string, id?: string) => {
  if (typeof window === `undefined`) {
    return;
  }
  queueMicrotask(() => {
    toast.error(error ? error : `Something went wrong`, {
      style: {
        fontSize: `1.7rem`,
      },
      id: id,
    });
  });
};
