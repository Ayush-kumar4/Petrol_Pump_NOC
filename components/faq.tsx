import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { Item } from "@/lib/content";
export function Faq({ items }: { items: Item[] }) {
  return (
    <Accordion multiple>
      {items.map((x, i) => (
        <AccordionItem key={i} value={i}>
          <AccordionTrigger>{x.title}</AccordionTrigger>
          <AccordionContent>{x.text}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
