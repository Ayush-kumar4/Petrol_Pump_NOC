import { Duo } from "@/components/duo";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { Item } from "@/lib/content";
export function Faq({ items }: { items: Item[] }) {
  return (
    <Accordion multiple>
      {items.map((x, i) => (
        <AccordionItem key={i} value={i}>
          <AccordionTrigger><Duo as="span" en={x.title} hi={x.titleHi} /></AccordionTrigger>
          <AccordionContent><Duo en={x.text} hi={x.textHi} /></AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
