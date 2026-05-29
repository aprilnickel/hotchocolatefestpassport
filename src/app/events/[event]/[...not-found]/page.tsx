import { notFound } from 'next/navigation';

export default function CatchAllNotFound() {
  notFound(); // Triggers the nearest not-found.tsx
}
