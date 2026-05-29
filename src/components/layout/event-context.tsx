"use client";

import { EventRow } from "@/lib/queries";
import { createContext, useContext } from "react";

const EventContext = createContext<EventRow | undefined>(undefined);

export function CurrentEventProvider({
  value,
  children,
}: {
  value: EventRow | undefined;
  children: React.ReactNode;
}) {
  return (
    <EventContext value={value}>
      {children}
    </EventContext>
  );
}

export function useCurrentEvent(): EventRow | undefined {
  return useContext(EventContext);
}
