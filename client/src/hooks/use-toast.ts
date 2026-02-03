// Simple toast implementation
export function useToast() {
  return {
    toast: ({ title, description, variant }: { title: string; description?: string; variant?: 'default' | 'destructive' }) => {
      if (variant === 'destructive') {
        alert(`${title}${description ? '\n' + description : ''}`);
      } else {
        console.log(`${title}${description ? ': ' + description : ''}`);
      }
    }
  };
}
