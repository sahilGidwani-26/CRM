export default function Alert({ message, variant }: { message: string, variant: 'destructive' | 'success' }) {
  const bg = variant === 'destructive' ? 'bg-red-500' : 'bg-green-500';
  return <div className={`${bg} text-white p-2 rounded my-2`}>{message}</div>;
}
